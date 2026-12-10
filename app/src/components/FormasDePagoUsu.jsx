/*
 *--------------------* FormasDePago.jsx *--------------------------*
 * Desc: Se muestran las opciones para hacer el pago del tramite.   *
 *       para ususarios.                                            *
 * Fecha: 23/09/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState} from 'react';
import {
  View,
  Text,
  Modal,
  Alert,
  Image,
  StyleSheet,
  TouchableWithoutFeedback
  } from 'react-native';
import {width} from 'react-native-dimension';
import {StarPRNT} from 'react-native-print-star';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import Boton from './Boton';
import Loading from './Loading';
import { price } from '../utils/Funciones';
import TemaColor from '../../hooks/TemaColor';
import { url_esit } from '../../constants/conexion';
import { ordenarParametros } from '../utils/Funciones';
import { AbrirVentana, AbrirVentanaParams,ResetearVentana } from '../../navigation/NavigationUtils';


//SE PUEDE UNIR TARJETA Y MESES EN UNO MISMO?
const FormasDePagoUsu = ({ticket,permisos, scroll}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);
  const navigation = useNavigation();

  const [formasDePago, setformasDePago] = useState(false); //Sub-menu para formas de pago
  const [tarjeta, setTarjeta] = useState (false); //Sub-menu para pago con tarjeta
  const [meses, setMeses] = useState (null); //Datos para los meses sin intereses
  const [modalVisible, setModalVisible] = useState(false); //Visibilidad de modal
  const [loading, setLoading] = useState (false);
  const [buscarImpresora, setbuscarImpresora] = useState(false);
  const [imprimiendo, setImprimiendo] = useState (false);


//----
  const postTarjeta = (params, sesion_id) => {
    //post que le dice a la aplicacion que opciones de pago estan disponibles
    setLoading(true);
    fetch(
      url_esit +
        '/eSIT/P2_recaudacion/pago_movil/c_pago_movil.jsp?accion=consultar_pagos_moviles',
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
        //PENDIENTE3 (SESION INVALIDADA PARA CONSEGUIR FORMAS DE PAGO TARJETA)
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
        //console.log('Respuesta: ',res);
        setLoading(false);
        setTimeout(() => {
            if (res.alerta !== 'no') {
              Alert.alert('Mensaje', res.alerta);
            } else {
              setMeses(res);
              setModalVisible(true);
              setTimeout(() => {
                scroll();
              }, 100);
            }
        }, 100);
      })
      .catch(e => {
        setLoading(false);
        setTimeout(() => {
          Alert.alert(
            'Mensaje',
            'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
          );
        }, 100);
      });
  };

  const submitTarjeta = () => {
    //pasa la informacion que necesita la peticion postTarjeta
    const cookie = '';
    const {NUM_REFERENCIA, IMPORTE_TOTAL} = ticket;
    let params = {
      referencia: NUM_REFERENCIA,
      importe: IMPORTE_TOTAL,
      sesion: 'si',
    };
    postTarjeta(ordenarParametros(params),cookie);
  };

  //Mostrar el boton adicional para el cobro de tarjeta
  const submenuTarjeta = () => {
    return (
      <View>
        <Boton
          containerStyle={{width: '100%', paddingTop: '5%'}}
          botonStyle={[
            modalVisible ? styles.pagosOn : null
          ]}
          onPress={() => {
            submitTarjeta();
          }}
        >
          <Text style={styles.textSubmenu}>
            COBRO SIN TARJETA
          </Text>
        </Boton>
      </View>
    );
  };

//-
  //Se arma la estructura para el ticket que se va a imprimir
  const armarTicket = () => {
    const {
      BANCOS,
      codigo_vehicular,
      propietario,
      vehiculo,
      ejercicios_fiscales,
      IMPORTE_TOTAL,
      NUM_REFERENCIA,
      FECHA_VIGENCIA,
      num_serie,
      fecha_consulta,
      num_placa,
    } = ticket;

    let commands = [];
    commands.push({appendInternational: 'LatinAmerica'});
    commands.push({appendEncoding: 'UTF-8'});
    commands.push({
      appendAlignment: StarPRNT.AlignmentPosition.Center,
      data: 'Gobierno del Estado de Hidalgo',
    });
    commands.push({append: '       Secretaría de Hacienda'});
    commands.push({enableEmphasis: true});
    commands.push({
      appendAlignment: StarPRNT.AlignmentPosition.Center,
      data: '\nDerechos Vehiculares',
    });
    commands.push({
      append: '\n\nEstimado Contribuyente:\nLe invitamos a realizar el pago correspondiente.',
    });
    commands.push({enableEmphasis: false});
    commands.push({enableMultiple: true, width: 2.8, height: 2.8});
    commands.push({enableEmphasis: true});
    commands.push({
      appendAlignment: StarPRNT.AlignmentPosition.Center,
      data: '\n\nIMPORTE: ' + price(IMPORTE_TOTAL),
    });
    commands.push({enableEmphasis: false});
    commands.push({enableMultiple: false});
    commands.push({append: '\n\nCod. vehicular: ' + codigo_vehicular});
    commands.push({append: 'Placa:       ' + num_placa});
    commands.push({append: 'No. serie:   ' + num_serie});
    commands.push({append: 'Vehículo:    ' + vehiculo});
    commands.push({append: 'Adeudos:     ' + ejercicios_fiscales});
    commands.push({append: 'Vigencia     ' + FECHA_VIGENCIA});
    commands.push({append: 'Usuario:     ' + propietario});
    commands.push({append: 'Fecha consulta: ' + fecha_consulta});
    commands.push({append: '\nPague en sucursales de:\n' + BANCOS});
    commands.push({append: '\nReferencia:\n'});
    commands.push({
      appendBarcode: `{B${NUM_REFERENCIA}`,
      absolutePosition: 50,
      BarcodeSymbology: StarPRNT.BarcodeSymbology.Code128,
      height: 40,
      hri: true,
    });
    commands.push({
      appendAlignment: StarPRNT.AlignmentPosition.Center,
      data: 'Puede pagar a 6,9,12,18 y 24 meses sin intereses\n',
    });
    commands.push({appendCutPaper: StarPRNT.CutPaperAction.PartialCutWithFeed});
    return commands;
  };

  const imprimirTicket = async () => {
    if (!permisos) {
      Alert.alert('Permisos requeridos', 'Se necesita acceso a Bluetooth para conectarse a la impresora. Por favor, concede los permisos Bluetooth para continuar con la impresión.');
      return;
    }

    setbuscarImpresora(true);
    await StarPRNT.portDiscovery('All')
    .then(res => {
      //console.log("respuestaImpresora: ",res);
      setbuscarImpresora(false);
      setImprimiendo(true);

      StarPRNT.print('EscPosMobile',armarTicket(),res[0].portName)
      .then(success => {
          setImprimiendo(false);
          setTimeout(() => {
            Alert.alert('Éxito!', 'La impresión se realizó con éxito.');
          }, 100);
      })
      .catch(error => { //Dispositivo emparejado pero no conectado
        setImprimiendo(false);
        setTimeout(() => {
          Alert.alert('Error', 'Error al imprimir. Verifique que la impresora SM-T300i esté encendida y conectada.');
        }, 100);
      });
    })
    .catch(e => { //Bluetooth apagado/no vinculado
      setbuscarImpresora(false);
      setImprimiendo(false);
      setTimeout(() => {
        Alert.alert(
          'Error',
          'Error al imprimir, verifique que la impresora SM-T300i esté encendida y conectada.',
        );
      }, 100);
    });
  };

  const submenuPago = () => {
    return (
      <View style={{flexDirection: 'row', paddingTop: '5%'}}>
        <Boton
          botonStyle={{width: width(45)}}
          onPress={() => {
            imprimirTicket()
          }}
        >
          <Text style={styles.textSubmenu}>
            SUCURSAL
          </Text>
        </Boton>

        <Boton
          botonStyle={[
            {width: width(45), marginLeft: width(3)},
            tarjeta ? styles.pagosOn2 : null
          ]}
          onPress={() => {
            setTarjeta(true);
            setTimeout(() => {
              scroll();
            }, 100);
          }}
        >
          <Text style={styles.textSubmenu}>TARJETA</Text>
        </Boton>
      </View>
    );
  };
//----

  return (
  <View style={styles.container}>
    <Loading visible={loading} texto={'Enviando...'} />
    <Loading visible={buscarImpresora} texto={'Conectando impresora...'} />
    <Loading visible={imprimiendo} texto={'Imprimiendo...'} />

    <Text style={styles.text}>
      Sí ya realizó su pago, espere 2 días hábiles para que el banco reporte el depósito
    </Text>
    <Boton
      botonStyle={formasDePago ? styles.pagosOn : {}}
      onPress={() => {
          setformasDePago(true);
          scroll();
      }}
    > 
      <Text style={[styles.textSubmenu,{paddingRight: 15}]}>PAGAR</Text>
      <Image
        source={require('../../assets/images/img_pay.png')}
        resizeMode="stretch"
        style={styles.image}
      />
    </Boton>
        
    {formasDePago && submenuPago()}
    {tarjeta && submenuTarjeta()}

    <Modal
      transparent={true}
      animationType="fade"
      visible={modalVisible}
      onRequestClose={() => setModalVisible(false)}
    >
      <TouchableWithoutFeedback
        onPress={() => {
          setModalVisible(false);
        }}
      >
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <View style={{flexDirection: 'row',justifyContent: 'space-between'}}>
              <Text style={styles.textMeses}>Elija su modalidad de pago</Text>
                <Icon
                  name="close-circle"
                  size={43}
                  color= {colores.COLOR_3}
                  onPress={() => setModalVisible(false)}
                />
            </View>
            {meses && meses['un_solo_pago'] === 'si' && (
              <Boton
                containerStyle={styles.buttonMeses}
                botonStyle={{width: '95%'}}
                onPress={() => {
                  AbrirVentanaParams(navigation, 'PagoTarjetaUsu',
                    {...ticket,plazo: 1}
                  );
                  setModalVisible(false);
                }}
              >
                <Text style={styles.textSubmenu}>1 SOLO PAGO</Text>
              </Boton>
            )}
            {meses && meses['3_meses'] === 'si' && (
              <Boton
                containerStyle={styles.buttonMeses}
                botonStyle={{width: '95%'}}
                onPress={() => {
                  AbrirVentanaParams(navigation, 'PagoTarjetaUsu', 
                    {...ticket,plazo: 3}
                  );
                  setModalVisible(false);
                }}
              >
                <Text style={styles.textSubmenu}>3 MESES</Text>
              </Boton>
            )}
            {meses && meses['6_meses'] === 'si' && (
              <Boton
                containerStyle={styles.buttonMeses}
                botonStyle={{width: '95%'}}
                onPress={() => {
                  AbrirVentanaParams(navigation, 'PagoTarjetaUsu',
                    {...ticket,plazo: 6}
                  );
                  setModalVisible(false);
                }}
              >
                <Text style={styles.textSubmenu}>6 MESES</Text>
              </Boton>
            )}
            {meses && meses['9_meses'] === 'si' && (
              <Boton
                containerStyle={styles.buttonMeses}
                botonStyle={{width: '95%'}}
                onPress={() => {
                  AbrirVentanaParams(navigation, 'PagoTarjetaUsu',
                    {...ticket,plazo: 9}
                  );
                  setModalVisible(false);
                }}
              >
                <Text style={styles.textSubmenu}>9 MESES</Text>
              </Boton>
            )}
            {meses && meses['12_meses'] === 'si' && (
              <Boton
                containerStyle={styles.buttonMeses}
                botonStyle={{width: '95%'}}
                onPress={() => {
                  AbrirVentanaParams(navigation, 'PagoTarjetaUsu',
                    {...ticket,plazo: 12}
                  );
                  setModalVisible(false);
                }}
              >
                <Text style={styles.textSubmenu}>12 MESES</Text>
              </Boton>
            )}
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  </View>
  );
}

const createStyles = (colores) => StyleSheet.create({
  container:{
    width: '100%',
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  pagosOn: {
    backgroundColor: colores.COLOR_3,
    borderColor: colores.COLOR_4,
  },
  pagosOn2: {
    backgroundColor: colores.COLOR_4,
    borderColor: colores.COLOR_3,
  },
  text:{
    textAlign: 'center',
    marginBottom: '10%',
    marginTop: '3%',
    color: colores.TEXTO,
  },
  textSubmenu:{
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
  },
  modalBackground: {
    flex: 1,
    padding: 50,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContainer: {
    backgroundColor: colores.COLOR_2,
    borderRadius: 10,
    padding: 10,
    elevation: 15,
    paddingBottom:25,
  },
  buttonMeses: {
    marginTop: 15,
    marginLeft: '10%',
    width: '80%',
    alignItems: 'center'
  },
  textMeses: {
    marginTop: '3%',
    color: colores.TEXTO,
    fontWeight: 'bold',
  },
  image: {
    width: '60',
    height:'45',
    tintColor: '#FFFFFF'
  },
});

export default FormasDePagoUsu;
