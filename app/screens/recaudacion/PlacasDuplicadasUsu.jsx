/*
 *---------------* PlacasDuplicadasUsu.jsx *------------------------*
 * Desc: Pantalla para elegir un vehiculo con placas duplicadas     *
 * Fecha: 25/09/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/
import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  Alert,
  Image,
  StyleSheet,
  ScrollView,
  ImageBackground,
  TouchableHighlight,
} from 'react-native';
import CryptoJS from 'crypto-es';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import {Table, Row, TableWrapper} from 'react-native-table-component';
import TemaColor from '../../hooks/TemaColor';
import Header from '../../src/components/Header';
import { url_esit } from '../../constants/conexion';
import Loading from '../../src/components/Loading';
import { ordenarParametros } from '../../src/utils/Funciones';
import { AbrirVentana,AbrirVentanaParams,ResetearVentana } from '../../navigation/NavigationUtils';


const PlacasDuplicadasUsu = ({route}) => {
  const navigation = useNavigation();
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const {placa} = route.params;
  const titles = ['', 'Propietario', 'Nº serie', 'Marca', 'Modelo'];
  const widthColumnas = [50, 120, 165, 190, 85];


//----
  useEffect(() => {
    //asigna la informacion que se necesita ne caso de que una placa este duplicada y la acomoda en tablas
    const {info_vehiculos} = route.params;
    const dataTabla = info_vehiculos.map(item => {
      const {propietario, num_serie, marca, modelo} = item;
      const imagen = (
        <Icon name="enter-outline" size={46} color={colores.BASE_3}/>
      );
      return [imagen, propietario, num_serie, marca, modelo];
    });
    setData(dataTabla);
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
        //PENDIENTE5 (SESION INVALIDADA, RECAULCULO TENENCIA PLACAS DUPLICADAS)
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
      /*  
        .then(response => response.json())
        .then(res => {
      */
        setLoading(false);
        //console.log("Respuesta recalculo duplicadas Usu: ",res);
        setTimeout(() => {
          if (res.placa_duplicada === 'SI') {
            AbrirVentanaParams(navigation, 'PlacasDuplicadasUsu', {
              placa: res.num_placa,
              info_vehiculos: res.info_vehiculos,
            });
          } else {
            if (res.mensaje) {
              Alert.alert('Mensaje', res.mensaje);
            } else {
              AbrirVentanaParams(
                navigation,
                'DetallesTenenciaUsu',
                res,
              );
            }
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

  const submitRecalculo = (params,paramsHash, sesion_id) => {
    //pasa los datos a postRecalculo que son los mismos de post
    postRecalculo(params,paramsHash, sesion_id);
  };

  const post = (params,paramsHash,sesion_id) => {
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
        //console.log("Respuesta duplicadas Usu: ",response);
        if (response.status === 404) {
          Alert.alert('Error', 'Por favor, actualice a la versión más reciente de esta aplicación para continuar.');
          return null;
        }
        return response.json()
        //PENDIENTE5 (SESION INVALIDADA, PAGO TENENCIA PLACAS DUPLICADAS)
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
        /*
          .then(response => response.json())
          .then(res => {
        */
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
            if (res.placa_duplicada === 'SI') {
              AbrirVentanaParams(navigation, 'PlacasDuplicadasUsu', {
                placa: res.num_placa,
                info_vehiculos: res.info_vehiculos,
              });
            } else {
              if (!res.mensaje) {
                AbrirVentanaParams(
                  navigation,
                  'DetallesTenenciaUsu',
                  res
                );
              } else {
                Alert.alert('Mensaje', res.mensaje);
              }
            }
          }
        }, 100);
      })
      .catch(e => {
        //console.error(e);
        setLoading(false);
        setTimeout(() => {
          Alert.alert(
            'Error de conexión',
            'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
          );
        }, 100);
      });
  };

  const submit = (dataS) => {
    //pasa los datos a post
    const cookie = '';
    let params = {
      placa: placa.toUpperCase(),
      num_serie: dataS[2],
    };
    let paramsHash = {
      placa: placa.toUpperCase(),
    };
    post(ordenarParametros(params),ordenarParametros(paramsHash),cookie);
  };
//----  

  return (
  <View style={styles.container}>
    <ImageBackground
      source={colores.IMAGEN_FONDO}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <Header titulo={'Placas Duplicadas'} backTo={true} icono={'file-tray-stacked'} sesion={true} home={true}/>   
      <Loading visible={loading} texto="Enviando..."/>
      <View>
        <Text style={styles.text}>
          La placa
            <Text style={{ fontWeight: 'bold'}}> {placa} </Text>
          se encuentra duplicada, seleccione el vehículo deseado.
        </Text>
        
        <View style={styles.warning}>
            <Text style={styles.textWarning}>Desliza para ver más datos </Text>
            <Image
              source={require('../../assets/images/img_pull_arrow.png')}
              resizeMode="stretch"
              style={styles.image}
            />
        </View>
        <ScrollView horizontal>
          <Table style={{margin: 10, paddingBottom: 20}}>
            {data.map((item, i) => {
              return (
                <View key={'fila_' + i} style={{paddingBottom:30}}>
                  <TableWrapper borderStyle={styles.tableWrapper}>
                    <Row data={titles} widthArr={widthColumnas} style={styles.head} textStyle={styles.headText}/>
                  </TableWrapper>
                  <TouchableHighlight
                    underlayColor= {colores.COLOR_4}
                    onPress={() => submit(item)}
                  >
                    <TableWrapper borderStyle={styles.tableWrapper}>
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
    fontSize: 16,
    textAlign: 'justify',
    color: colores.TEXTO,
    paddingTop: 20,
  },
  head: {
    height: 40,
    backgroundColor: colores.TABLA_UNO,
    borderWidth: 1,
    borderColor: colores.GRIS_OSCURO,
  },
  headText: {
    margin: 5,
    fontSize: 15,
    color: colores.TEXTO,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  tableWrapper:{
    borderWidth: 1,
    borderColor: colores.GRIS_OSCURO
  },
  row: {
    height: 90,
    marginTop: 0,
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
    margin: 10,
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
    width: '50',
    height:'40',
  }
});

export default PlacasDuplicadasUsu;
