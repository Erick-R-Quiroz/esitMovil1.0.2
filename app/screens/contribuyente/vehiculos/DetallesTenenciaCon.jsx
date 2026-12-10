/*
 *--------------* DetallesTenenciaUsu.jsx *-------------------------*
 * Desc: Ver los datos y pagar tenencia                             *
 * Fecha: 19/11/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useRef,useState, useEffect} from 'react';
import {
  View,
  Text,
  Alert,
  StyleSheet,
  ScrollView,
  ImageBackground,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import TemaColor from '../../../hooks/TemaColor';
import Boton from '../../../src/components/Boton';
import Header from '../../../src/components/Header';
import { url_esit } from '../../../constants/conexion';
import Loading from '../../../src/components/Loading';
import DatosTabla from '../../../src/components/DatosTabla';
import FormasDePago from '../../../src/components/FormasDePago';
import { ResetearVentana } from '../../../navigation/NavigationUtils';
import { price, ordenarParametros } from '../../../src/utils/Funciones';



const DetallesTenenciaCon = ({route}) => {
  const navigation = useNavigation();
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [data, setData] = useState([]); //Datos para mandar a la tabla
  const [ticket, setTicket] = useState([]); //Datos para mandar a ticket
  const [referencia, setReferencia] = useState(false);
  const [loading, setLoading] = useState(false); // Loading de enviando
  const dataRef = useRef([]);
  const scrollViewRef = useRef(null);

  const datosRoute = route.params;

//----
  useEffect(() => {
    //asigna en las variables correspondientes vistas o datos que seran utilizados

    let dataTabla = [
      {
        label: 'Propietario',
        value: datosRoute.propietario,
      },
      {
        label: 'Vehículo',
        value: datosRoute.vehiculo,
      },
      {
        label: 'Adeudos',
        value: datosRoute.ejercicios_fiscales,
      },
      {
        label: 'Placa',
        value: datosRoute.num_placa,
      },
      {
        label: 'Importe',
        value: price(datosRoute.IMPORTE_TOTAL),
        valueStyle: {fontWeight: 'bold'},
      },
    ];

    if (datosRoute.NUM_REFERENCIA) {
      dataTabla.splice(dataTabla.length - 2, 0, //agrega Referencia y Vigencia si es que existe
        {
          label: 'Referencia',
          value: datosRoute.NUM_REFERENCIA,
          valueStyle: {fontWeight: 'bold'},
        },
        {
          label: 'Vigencia',
          value: datosRoute.FECHA_VIGENCIA,
        },
      );
      setReferencia(true)
      Ticketdata(datosRoute)
    }

    setData(dataTabla);
    dataRef.current = dataTabla; 
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const postReferencia = (params, sesion_id) => {
    //hace la peticion de una referencia en caso de que no tenga una
    //console.log('Parámetros: ',params,);
    setLoading(true);
    fetch(
      url_esit +
        '/eSIT/P2_recaudacion/pago_tenencia/c_pago_tenencia.jsp?accion=registrar_tramite_cs',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          //Cookie: sesion_id,
        },
        body: params,
      },
    )
      .then(response => {
        return response.json()
        //PENDIENTE8 (SESION INVALIDADA, GENERAR REFERNCIA TENENCIA CON)
        .catch(err => {
          //console.warn('Sesion Invalidada:', err);
          Alert.alert('Error', 'La sesión ha terminado.');
          ResetearVentana(navigation,'DrawerNavigator')
          return null;
        });
      })
      .then(res => {
        if (!res) {
          setLoading(false);
          return;
        }
        if (JSON.stringify(res) == '{}' || res.NUM_REFERENCIA === '') {
          setLoading(false);
          Alert.alert(
            'Mensaje',
            'No es posible generar la referencia, vuelva a consultar su adeudo, si el problema persiste, reportelo al Centro de Atención Telefónica.',
          );
        } else {
          const newData = data;
          const {NUM_REFERENCIA, FECHA_VIGENCIA} = res;
          newData.push({label: 'Referencia', value: NUM_REFERENCIA});
          newData.push({label: 'Vigencia', value: FECHA_VIGENCIA});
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

  const submitReferencia = () => {
    //le pasa los datos que necesita postReferencia
    const cookie = '';
    let params = {
      codigo_estatal: datosRoute.codigo_estatal,
      codigo_vehicular: datosRoute.codigo_vehicular,
      aleatorio: datosRoute.aleatorio,
    };
    postReferencia(ordenarParametros(params),cookie);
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
        <Header titulo={'Adeudo de Tenencia (Datos)'} backTo={true} icono={'car-sport-outline'} sesion={true} home={true}/>
        <Loading visible={loading} texto={'Enviando...'} />
        
        <ScrollView ref={scrollViewRef} style={styles.scrollView} contentContainerStyle={{paddingBottom:100}}>   
          <View style={styles.contentArea}>
          <DatosTabla data={data}/>

          {referencia ? (
            <FormasDePago
              ticket={ticket}
              scroll={scrollFinal}
              usuario = {true}/>
          ) : (
            <Boton 
              containerStyle={{marginTop: '5%'}} 
              onPress={() => {submitReferencia()}}
            >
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
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',  
  },
  contentArea: {
    paddingTop: 35,
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: '3%',
    paddingRight: '3%',
  },
  value: {
    width: '68%',
    flexDirection: 'column',
    alignItems: 'flex-start'
  },
  icon: {
    paddingTop: 7,
  },
  buttonText: {
    textAlign: 'center',
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});


export default DetallesTenenciaCon;
