/*
 *--------------------* DatosTenencia.jsx *-------------------------*
 * Desc: Pantalla para visualizar y generar referencia de pago      *
 *       de tenencia.                                                *
 * Fecha: 10/07/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useEffect, useState, useRef} from 'react';
import {View, ScrollView, Text, StyleSheet,ImageBackground,Alert} from 'react-native';
import {width} from 'react-native-dimension';
import TemaColor from '../../hooks/TemaColor';
import Boton from '../../src/components/Boton';
import Header from '../../src/components/Header';
import Loading from '../../src/components/Loading';
import { url_esit } from '../../constants/conexion';
import DatosTabla from '../../src/components/DatosTabla';
import { price, ordenarParametros } from '../../src/utils/Funciones';
import FormasDePago from '../../src/components/FormasDePago';


const DatosTenencia = ({route}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);
  const [loading, setLoading] = useState(false); //loading
  const [data, setData] = useState([]); //datos para la tabla
  const [referencia, setReferencia] = useState (false); //saber si ya hay referencia
  const [ticket, setTicket] = useState(null); //datos que van a voucher
  const scrollViewRef = useRef(null);
  
  const cookie = route.params.cookie
  const datosRoute = route.params.res;

//----
  useEffect(() => {
    const datos = [
      {label: 'Vehículo',value: datosRoute.vehiculo,},
      {label: 'Adeudos' ,value: datosRoute.ejercicios_fiscales,},
      {label: 'Placa'   ,value: datosRoute.num_placa,},
      {label: 'Importe' ,value: price(datosRoute.IMPORTE_TOTAL),
        valueStyle: {fontWeight: 'bold'},
        labelStyle: {fontWeight: 'bold'}
      },
    ];
    if (datosRoute.NUM_REFERENCIA) {
      datos.push({label: 'Referencia',value: datosRoute.NUM_REFERENCIA,
                  valueStyle: {fontWeight: 'bold'},
                  labelStyle: {fontWeight: 'bold'},});
      datos.push({label: 'Vigencia'  ,value: datosRoute.FECHA_VIGENCIA});
      setReferencia (true); //hay referencia, se activan botones para pagar
      Ticketdata(datosRoute); //se mandan los datos para generar el ticket
    }
    setData(datos); //se mandan los datos para crear la tabla
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  const Ticketdata = (dataT) => {
    const ticketDatos = [
      {
        label: 'Importe',
        value: price(dataT.IMPORTE_TOTAL),
        valueStyle: {fontWeight: 'bold'},
        labelStyle: {fontWeight: 'bold'},
      },
      {
        label: 'Placa',
        value: dataT.num_placa,
      },
      {
        label: 'Vehículo',
        value: dataT.vehiculo,
      },
      {
        label: 'Adeudos',
        value: dataT.ejercicios_fiscales,
      },
      {
        label: 'Trámite',
        value: dataT.NUM_TRAMITE,
      },
      {
        label: 'Referencia',
        value: dataT.NUM_REFERENCIA,
        valueStyle: {fontWeight: 'bold'},
        labelStyle: {fontWeight: 'bold'},
      },
      {
        label: 'Vigencia',
        value: dataT.FECHA_VIGENCIA,
      },
      {
        label: 'Fecha consulta',
        value: dataT.fecha_consulta,
      },
    ];

    const ticketD = {
      ticketData: ticketDatos,
      bancos: dataT.BANCOS,
      referencia: dataT.NUM_REFERENCIA,
    };
    setTicket(ticketD);
  };

  const submitReferencia = () => {
    //pasa los parametros a postRecalculo
    let params = {
      codigo_estatal: datosRoute.codigo_estatal,
      codigo_vehicular: datosRoute.codigo_vehicular,
      aleatorio: datosRoute.aleatorio,
    };
    postReferencia(ordenarParametros(params),cookie);
  };

  const postReferencia = (params) => {
    //esta funcion se llama cuando no tiene una referencia para pago y genera una
    setLoading(true);
    fetch(
      url_esit +
        '/eSIT/P2_recaudacion/pago_tenencia/c_pago_tenencia.jsp?accion=registrar_tramite_ss',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          //Cookie: cookie,
        },
        body: params,
      },
    )
    .then(response => response.json())
      .then(res => {
        //console.log(`respuesta esit:  ${JSON.stringify(res)}`);
        setLoading(false);
        setTimeout(() => {
          if (JSON.stringify(res) === '{}') {
            Alert.alert(
              'Mensaje',
              'No fue posible generar su referencia de pago por este medio, por favor comuniquese con nuestro centro de atención telefónica',
            );
          } else {
            const newData = [...data]; 
            newData.push({label: 'Referencia', value: res.NUM_REFERENCIA});
            newData.push({label: 'Vigencia', value: res.FECHA_VIGENCIA});
            
            const newTicket = {
              ...res,
              num_placa: datosRoute.num_placa,
              vehiculo: datosRoute.vehiculo,
              ejercicios_fiscales: datosRoute.ejercicios_fiscales
            };
            Ticketdata(newTicket);
            setData(newData);
            setLoading(false);
            setReferencia(true);
          }
        }, 100);
      })
      .catch(e => {
        setLoading(false);
        setTimeout(() => {
          Alert.alert(
            'Error de conexión',
            'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
          );
        }, 100);
      });
  };

  const scrollFinal = () => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };
//----

    return (
    <View style={styles.container}>
    <ImageBackground
      source={colores.IMAGEN_FONDO}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <Header titulo={'Consulta de Tenencia (Datos)'} backTo={true} icono={'car-outline'} sesion={false} home={true}/>
      <Loading visible={loading} texto="Enviando..." />
      <ScrollView  ref={scrollViewRef}>
        <View style={styles.contentArea}>
          <DatosTabla data={data} />
          
          {referencia ? (
            <FormasDePago
              ticket={ticket}
              scroll={scrollFinal}/>
          ) : (        
            <Boton onPress={() => {submitReferencia()}}>
              <Text style={styles.buttonText}>
                GENERAR REFERENCIA
              </Text>
            </Boton>
          )}
        </View>
      </ScrollView>
    </ImageBackground>
    </View>
    );
};

const createStyles = (colores) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    justifyContent: 'flex-start',
  },
  contentArea: {
    paddingTop: 30,
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: width(5),
    paddingRight: width(5),
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',  
  },
  buttonText:{
    textAlign: 'center',
    color: '#FFFFFF',
    fontWeight: 'bold',
  }
});

export default DatosTenencia;
