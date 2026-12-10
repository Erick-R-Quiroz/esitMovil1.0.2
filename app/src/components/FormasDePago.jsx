/*
 *--------------------* FormasDePago.jsx *--------------------------*
 * Desc: Se muestran las opciones para hacer el pago del tramite.   *
 * Fecha: 24/07/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState} from 'react';
import {View, Text, StyleSheet, Image, Alert} from 'react-native';
import BASE64 from 'react-native-base64';
import {width} from 'react-native-dimension';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import Boton from './Boton';
import TemaColor from '../../hooks/TemaColor';
import { url_esit } from '../../constants/conexion';
import { ordenarParametros } from '../utils/Funciones';
import { AbrirVentanaParams } from '../../navigation/NavigationUtils';


const FormasDePago = ({ticket, scroll, predial,usuario}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);
  const navigation = useNavigation();
  const [formasDePago, setformasDePago] = useState(false);


  const submenuPago = () => {
    return (
      <View style={{flexDirection: 'row', paddingTop: '5%'}}>
        <Boton
          botonStyle={{width: width(45)}}
          onPress={() => {
            AbrirVentanaParams(navigation,'TicketVentanilla',ticket)
        }}>
          <Text style={styles.textSubmenu}>
            TICKET PARA VENTANILLA
          </Text>
        </Boton>
        
        <Boton
          botonStyle={{width: width(45), marginLeft: width(2)}}
          onPress={() => {
            pagoTarjeta();
          }}>
          <Text style={styles.textSubmenu}>TARJETA</Text>
        </Boton>
      </View>
    );
  };

  const pagoTarjeta = () => {
    //pasa los parametros a _postGetURL
    const referencia = ticket.referencia;

    //console.log("Referencia: ",referencia);
    if (referencia.substr(2, 2) === '70') {
      Alert.alert(
        'Atención',
        'Después de realizar su pago. Consulte su REFERENCIA con la que realizó el pago en la opción de CONSULTA DE REFERENCIAS para obtener su comprobante correspondiente',
      );
    } else {
      Alert.alert(
        'Atención',
        'Después de realizar su pago. Su pago puede ser consultado en CONSULTA DE REFERENCIAS, puede ver la información de su pago con su REFERENCIA.',
      );
    }
    let params = {
      accion: 'pagoSantander',
      referencia: referencia,
      sesion: usuario ? 'SI' : 'no'
      //sesion: 'no',
    };
      //Convierte la clave en string a base64
      postTarjeta(
        ordenarParametros(params),
        BASE64.encode('eSITmovil:PagoSantander'),
      );
  }

  const postTarjeta = (params, auth) => {
    //metodo que trae la url del banco para realizar el pago
    fetch(url_esit + '/eSIT/P2_recaudacion/pago_movil/c_pago_movil.jsp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        Authorization: 'Basic ' + auth,
      },
      body: params,
    })
      .then(response => response.json())
      .then(res => {
        let data = res;
        //console.log("Data en formas de pago: ",data);
        setTimeout(() => {
          if (data.alerta) {
            Alert.alert('Mensaje', data.desc_alerta);
          } else {
            AbrirVentanaParams(navigation, 'VentanaPago',
              {url: data.url,}
            );
          }
        }, 100);
      })
      .catch(e => {
        setTimeout(() => {
          Alert.alert(
            'Error de conexión',
            'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
          );
        }, 100);
      })
      .finally(() => {});
  };
//----  

  return (
  <View style={styles.container}>
    <Text
      style={styles.text}>
      Sí ya realizó su pago, espere 2 días hábiles para que el banco reporte el depósito
    </Text>
      
    <Boton
      onPress={() => {
        if(predial){
          Alert.alert('¡Atención!',
            'Verifique que ' + predial + ' y el NOMBRE REGISTRADO EN EL MUNICIPIO, corresponda al predio del cual desea realizar el pago, de lo contrario estaría realizando el pago a una cuenta que no es de su propiedad por lo que no se aceptan reclamaciones de devolución.',
            [{text: 'CANCELAR',},
              {
                text: 'Aceptar',
                onPress: () =>  {setformasDePago(true); scroll();},
              },
            ],
            { cancelable: false }
          );
        }else {
          setformasDePago(true);
          scroll();
        }
      }}
    botonStyle={formasDePago ? styles.pagosOn : {}}> 
      <Text style={{paddingRight: 15,fontWeight: 'bold', color: '#FFFFFF'}}>PAGAR</Text>
      <Image
        source={require('../../assets/images/img_pay.png')}
        resizeMode="stretch"
        style={styles.image}
      />
    </Boton>
        
    {formasDePago && submenuPago()}
  </View>
  );
}

const createStyles = (colores) => StyleSheet.create({
  container:{
    width: '100%',
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
    marginBottom: 30,
    paddingBottom: 10,
  },
  pagosOn: {
    backgroundColor: colores.COLOR_3,
    borderColor: colores.COLOR_4,
  },
  text:{
    textAlign: 'center',
    marginBottom: '10%',
    marginTop: '3%',
    color: colores.TEXTO,
  },
  textSubmenu:{
    fontSize: 15,
    color: '#FFF',
    fontWeight: 'bold',
    textAlign: 'center',

  },
  image: {
    width: '60',
    height:'45',
    tintColor: '#FFFFFF'
  },
});

export default FormasDePago;
