/*
 *------------------------* MisVehiculos.jsx *----------------------*
 * Desc: Para ver todos los vehiculos de el contribuyente           *
 * Fecha: 14/11/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/
import React, {useState, useEffect} from 'react';
import {
  Text,
  View,
  Modal,
  Alert,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  ScrollView,
  ImageBackground,
  TouchableHighlight,
  TouchableWithoutFeedback,
} from 'react-native';
import CryptoJS from 'crypto-es';
import {useSelector} from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import {Table, Row, TableWrapper} from 'react-native-table-component';
import TemaColor from '../../../hooks/TemaColor';
import Header from '../../../src/components/Header';
import Loading from '../../../src/components/Loading';
import { url_esit } from '../../../constants/conexion';
import { ordenarParametros, permisosGuardarImagen } from '../../../src/utils/Funciones';
import { ResetearVentana,AbrirVentanaParams } from '../../../navigation/NavigationUtils';


const MisVehiculosCon = ()  => {
  const navigation = useNavigation();
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [vehiculos, setVehiculos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [itemVehiculo, setItemVehiculo] = useState ([]);
  
  const nombre = useSelector((state) => state.sesion.nombre);
  const id_usuario = useSelector((state) => state.sesion.id_usuario); //codigo_estatal

  const titles = ['', 'Nº Placa', 'Modelo', 'Año', 'Situación Fiscal'];
  const widthColumnas = [52, 90, 150, 60, 110];
  const situacionVehiculo = {"CON ADEUDO": 1, "AL CORRIENTE DE PAGO": 2};

//----
  useEffect(() => {
    setLoading(true);
    let params = {
      codigo_estatal: id_usuario,
    };
    fetch(
      url_esit +
      '/eSIT/P1_mov_vehiculo/vehiculo/c_vehiculos.jsp?accion=ver_movil',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          //Cookie: cookie,
        },
        body: ordenarParametros(params),
      },
    )
      .then(response => {
        return response.json()
        //PENDIENTE15 (SESION INVALIDADA, PARA MIS VEHICULOS CON)
        .catch(err => {
          console.warn('Sesion Invalidada:', err);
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
        //console.log("Respuesta mis vehiculos: ",res);
        setLoading(false);
        setTimeout(() => {
          if (res.alerta) {
            Alert.alert('Mensaje', res.alerta);
          } else {
            const listaVehiculos = res.vehiculos.map(item => {
              const {NUM_PLACA, MARCA_MODELO, ANIO_MODELO, SIT_FISCAL,NUM_SERIE,CODIGO_VEHICULAR,TIPO_TRANSPORTE,CLASE_TIPO,PROCEDENCIA} = item;
              const imagen = (
                  <Image
                    source={require('../../../assets/images/img_select.png')}
                    resizeMode="cover"
                    style={styles.imageSelect}
                  />
              );
              return [imagen,NUM_PLACA,MARCA_MODELO,ANIO_MODELO,SIT_FISCAL,NUM_SERIE,CODIGO_VEHICULAR,TIPO_TRANSPORTE,CLASE_TIPO,PROCEDENCIA];
            });
            //console.log("Data tabla mis vehiculos: ",listaVehiculos);
            setVehiculos(listaVehiculos);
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const postRecalculo = (params,paramsHash, sesion_id) => {
    //post del recalculo en caso de ser necesario
    setLoading(true);
    const e_params = CryptoJS.HmacSHA256(paramsHash, '#Y2.3U86!zKOCk;=C87}1%fP=sFi2^4js9zA~"hxtp4pl58!8rZzSr_5LR6.0Xf0u7:80)n2aYy1kW}&^@~e$5R@K#cEHd7@n03O!3ra):)n9M>d6k9FVfo,-9)8');
    fetch(
      url_esit +
        '/eSIT/P2_recaudacion/pago_tenencia/c_pago_tenencia.jsp?react-native=1&accion=recalculo_android_cs',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'user-agent': 'eSITmovil/',
          'Authorization' : 'Bearer ' + e_params,
          //Cookie: sesion_id,
        },
        body: params,
      },
    )
      .then(response => {
        return response.json()
        //PENDIENTE7 (SESION INVALIDADA, RECAULCULO TENENCIA CON)
        .catch(err => {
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
        setLoading(false);
        setTimeout(() => {
          if (res.mensaje) {
            Alert.alert('Mensaje', res.mensaje);
          } else {
            AbrirVentanaParams(
              navigation,
              'DetallesTenenciaCon',
              res,
            );
          }
        }, 600);
      })
      .catch(e => {
        setLoading(false);
        setTimeout(() => {
          Alert.alert(
            'Mensaje',
            'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
          );
        }, 600);
      });
  };

  const submitRecalculo = (params,paramsHash, sesion_id) => {
    //pasa los datos a postRecalculo que son los mismos de post
    setModal(false);
    postRecalculo(params,paramsHash, sesion_id);
  };

  const postAdeudo = (params,paramsHash,sesion_id) => {
    //cuando se selecciona una opcion se realiza la peticion de los datos y se envia a la pantalla siguiente
    setLoading(true);
    const e_params = CryptoJS.HmacSHA256(paramsHash, '#Y2.3U86!zKOCk;=C87}1%fP=sFi2^4js9zA~"hxtp4pl58!8rZzSr_5LR6.0Xf0u7:80)n2aYy1kW}&^@~e$5R@K#cEHd7@n03O!3ra):)n9M>d6k9FVfo,-9)8');
    fetch(
      url_esit +
        '/eSIT/P2_recaudacion/pago_tenencia/c_pago_tenencia.jsp?react-native=1&accion=consulta_android_cs',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'user-agent': 'eSITmovil/',
          'Authorization' : 'Bearer ' + e_params,
          //Cookie: sesion_id,
        },
        body: params,
      },
    )
      .then(response => {
        if (response.status === 404) {
          Alert.alert('Error', 'Por favor, actualice a la versión más reciente de esta aplicación para continuar.');
          return null;
        }
        return response.json()
        //PENDIENTE7 (SESION INVALIDADA, PAGO TENENCIA CON)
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
        setLoading(false);
        setTimeout(() => {
          if (res.recalcular === 'SI') {
              Alert.alert(
                'Mensaje',
                'Usted tiene trámites que ya no se encuentran vigentes, si ya ha realizado el pago le pedimos por favor que espere al menos dos días hábiles para que se encuentre reflejado el pago, ya que si continúa con esta acción estos trámites se recalcularán y tendrán nuevos montos a pagar, posiblemente mayores.\n\n ¿Realmente desea recalcular sus trámites que ya no se encuentran vigentes?',
                [
                  { text: 'Si', onPress: () => submitRecalculo(params, paramsHash, sesion_id) },
                  { text: 'No',
                    onPress: () => console.log('.'),
                  },
                ],
              );
          } else {
            if (!res.mensaje) {
              AbrirVentanaParams(
                navigation,
                'DetallesTenenciaCon',
                res
              );
            } else {
              Alert.alert('Mensaje', res.mensaje);
            }
          }
        }, 600);
      })
      .catch(e => {
        setLoading(false);
        setTimeout(() => {
          Alert.alert(
            'Error de conexión',
            'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
          );
        }, 600);
      });
  };
  
  const submitAdeudo = (item) => {
    //pasa los datos a post
    setModal(false);

    setTimeout(() => {
      const cookie = '';
      let params = {
        placa: item[1],
        num_serie: item[5],
        validar_vehiculo: 'SI'
      };
      let paramsHash = {
        placa: item[1],
      };
      //Alerta de confirmacion
      Alert.alert(
        'Atención',
        'Se va a procesar su adeudo.',
        [{
          text: 'Ok',
          onPress: () => {
            postAdeudo(ordenarParametros(params), ordenarParametros(paramsHash), cookie);
          },
        }],
      );
    }, 350);
  }

  const obtenerFormato = async () => {
    // Verificar permisos si la plataforma es Android
    if (Platform.OS === 'android' && !(await permisosGuardarImagen())) {
      return;
    }
    AbrirVentanaParams(
      navigation,
      'ObtenerComprobante',
      {codigo_vehicular: itemVehiculo[6], cookie: '', sesion: true},
    );
  }
//----

  return (
  <View style={styles.container}>
    <ImageBackground
      source={colores.IMAGEN_FONDO}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <Header titulo={' Ver Vehículos'} backTo={true} icono={'car-sport'} sesion={true} home={true}/>
      <Loading texto="Enviando..." visible={loading} />

      <ScrollView>
        <View>
          {vehiculos.length > 0 ? (
          <View>
            <Text style={styles.text}>
              Propietario:
                <Text style={{fontWeight: 'bold'}}> {nombre}</Text>
            </Text>
            <View style={styles.warning}>
              <Text style={styles.textWarning}>Desliza para ver más datos </Text>
              <Image
                source={require('../../../assets/images/img_pull_arrow.png')}
                resizeMode="stretch"
                style={styles.image}
              />
            </View>
          </View>
          ): (null)}

          <ScrollView horizontal>
            <Table style={{margin: 10, paddingBottom: 50}}>
              {vehiculos.length > 0 ? (
                <View>
                  <TableWrapper borderStyle={styles.tableWrapper}>
                    <Row data={titles} widthArr={widthColumnas} style={styles.head} textStyle={styles.headText}/>
                  </TableWrapper>
                </View>
              ): (<View/>)}
              {vehiculos
              .slice(0,100)
              .sort((a, b) => situacionVehiculo[a[4]] - situacionVehiculo[b[4]])
              .map((item,i) => {
                return (
                  <View key={'fila_' + i}>
                    <TouchableHighlight
                      activeOpacity = {0.70}
                      onPress={() => {
                        setModal(true)
                        setItemVehiculo(item)
                      }}
                    >
                      <TableWrapper borderStyle={styles.tableWrapper} style={styles.row} >
                        <Row
                          data={item}
                          style={styles.row}
                          widthArr={widthColumnas}
                          textStyle={styles.textRow} 
                        />
                      </TableWrapper>
                    </TouchableHighlight>
                  </View>  
                );
              })}
            </Table>
          </ScrollView>
        </View>
      </ScrollView>
    
      <Modal
        transparent={true}
        animationType="fade"
        visible={modal}
        onRequestClose={() => setModal(false)}
      >
        <TouchableWithoutFeedback
          onPress={() => {
            setModal(false);
          }}
        >
          <View style={styles.modalBackground}>
            <View style={styles.modalContainer}>
              <View style={{flexDirection: 'row',justifyContent: 'space-between'}}>
                <Text style={[styles.textSubmenu,{ fontWeight: '', color: colores.TEXTO}]}> Placa:
                  <Text style={[styles.textSubmenu,{color: colores.TEXTO}]}> {itemVehiculo[1]}</Text>
                </Text>
                  <Icon
                    name="close-circle"
                    size={40}
                    color= {colores.COLOR_3}
                    onPress={() => setModal(false)}
                  />
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.buttonModal,
                  {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
                ]}
                onPress={() => {
                  setModal(false);
                  AbrirVentanaParams(
                    navigation,
                    'DatosVehiculoCon',
                    itemVehiculo.slice(1, 10),
                  );
                }}
              >
                <Icon name="document-text-sharp" size={35} color={colores.BASE_3}/>
                <Text style={styles.textButton}>  Ver Datos</Text>
              </Pressable>
              <View style={styles.lineModal} />

              {itemVehiculo[4] === 'CON ADEUDO' ? (
                <View>
                  <Pressable
                    style={({ pressed }) => [
                      styles.buttonModal,
                      {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
                    ]}
                    onPress={() => {
                      setModal(false);
                      submitAdeudo(itemVehiculo);
                    }}
                  >
                    <Image
                      source={require('../../../assets/images/img_pay_fill.png')}
                      resizeMode="stretch"
                      style={styles.imagePay}
                    />
                    <Text style={styles.textButton}>Pagar adeudo</Text>
                  </Pressable>
                  <View style={styles.lineModal} />
                </View>
              ) : (
                <View>
                  <Pressable
                    style={({ pressed }) => [
                      styles.buttonModal,
                      {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
                    ]}
                    onPress={() => {
                      setModal(false);
                      obtenerFormato();
                    }}
                  >

                    <Icon
                      name="document-attach"
                      size={35}
                      color= {colores.BASE_3}
                    />
                    <Text style={styles.textButton}>Obtener Comprobantes</Text>
                  </Pressable>
                  <View style={styles.lineModal} />
                </View>
              )}

            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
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
  text: {
    margin: 10,
    fontSize: 15,
    textAlign: 'justify',
    color: colores.TEXTO,
    paddingTop: 20,
  },
  head: {
    height: 50,
    backgroundColor: colores.TABLA_UNO,
    borderWidth: 1,
    borderColor: colores.GRIS_OSCURO,
  },
  headText: {
    margin: 5,
    fontSize: 14,
    color: colores.TEXTO,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  tableWrapper:{
    borderWidth: 2,
    borderColor: colores.GRIS_OSCURO,
  },
  row: {
    height: 130,
    borderWidth: 1,
    borderTopWidth: 1,
    borderColor: colores.GRIS_OSCURO,
    backgroundColor: colores.TABLA_DOS,
  },
  textRow: {
    margin: 5,
    fontSize: 14,
    textAlign: 'center',
    color: colores.TEXTO,
  },
  warning:{
    margin: 5,
    flexDirection:'row',
    alignItems:'center',
    justifyContent: 'flex-end',
  },
  textWarning:{
    margin: 5,
    fontSize: 14,
    fontWeight: 'bold',
    color: colores.BASE_3,
  },
  image: {
    width: '55',
    height:'40',
  },
  imageSelect: {
    width: 47,
    height: 47, 
    tintColor: colores.BASE_3
  },
  imagePay: {
    width: '42',
    height:'35',
  },
  modalBackground: {
    flex: 1,
    padding: 40,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalContainer: {
    backgroundColor: colores.COLOR_2,
    borderRadius: 10,
    padding: 15,
    elevation: 15,
    paddingBottom: 25,
  },
  textSubmenu: {
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  buttonModal: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 15,
  },
  textButton: {
    width: '61%',
    fontSize: 15,
    fontWeight: 'bold',
    color: colores.TEXTO,
    marginBottom: 2,
    marginLeft: 20,
  },
  lineModal: {
    paddingVertical: 8,
    borderBottomWidth: 2,
    borderBottomColor: colores.COLOR_3,
  },
});

export default MisVehiculosCon;
