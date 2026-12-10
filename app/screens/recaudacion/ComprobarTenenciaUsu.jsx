/*
 *--------------* ComprobarTenenciaUsu.jsx *------------------------*
 * Desc: Formulario para consultar Tenencia                         *
 * Fecha: 17/09/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState} from 'react';
import {
    View,
    Text,
    Alert,
    Platform,
    TextInput,
    StyleSheet,
    Dimensions,
    ImageBackground,
  } from 'react-native';
import CryptoJS from 'crypto-es';
import {width} from 'react-native-dimension';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import TemaColor from '../../hooks/TemaColor';
import Boton from '../../src/components/Boton';
import Header from '../../src/components/Header';
import Loading from '../../src/components/Loading';
import { url_esit } from '../../constants/conexion';
import { ordenarParametros } from '../../src/utils/Funciones';
import { AbrirVentana, AbrirVentanaParams,ResetearVentana } from '../../navigation/NavigationUtils';


const ComprobarTenenciaUsu = () => {
  const navigation = useNavigation();
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [num_placa, setNum_placa] = useState('');
  const [loading, setLoading] = useState(false);

//----
  const postRecalculo = (params, sesion_id) => {
    const e_params = CryptoJS.HmacSHA256(params, '#Y2.3U86!zKOCk;=C87}1%fP=sFi2^4js9zA~"hxtp4pl58!8rZzSr_5LR6.0Xf0u7:80)n2aYy1kW}&^@~e$5R@K#cEHd7@n03O!3ra):)n9M>d6k9FVfo,-9)8');
    //post del recalculo en caso de ser necesario
    setLoading(true);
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
        if (response.status === 404) {
          Alert.alert('Error', 'Por favor, actualice a la versión más reciente de esta aplicación para continuar.');
          return null;
        }
        return response.json()
          //PENDIENTE2 (SESION INVALIDADA PARA RECALCULO TENENCIA USU)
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
        //console.log("Respuesta recalculo tenencia Usu",res);
        setTimeout(() => {
            if (res.placa_duplicada === 'SI') {
              AbrirVentanaParams(navigation, 'PlacasDuplicadasUsu',
                {
                  placa: num_placa,
                  info_vehiculos: res.info_vehiculos,
                });
            } else {
              if (res.mensaje) {
                Alert.alert('Mensaje', res.mensaje);
              } else {
                AbrirVentanaParams(navigation, 'DetallesTenenciaUsu', res);
              }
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

  const submitRecalculo = (params, sesion_id) => {
    //pasa los datos a _postRecalculo que son los mismos de post
    postRecalculo(params, sesion_id);
  };

  const post = (params,eparams, sesion_id) => {
    //realiza el metodo que trae los datos del adeudo
    const e_params = CryptoJS.HmacSHA256(eparams, '#Y2.3U86!zKOCk;=C87}1%fP=sFi2^4js9zA~"hxtp4pl58!8rZzSr_5LR6.0Xf0u7:80)n2aYy1kW}&^@~e$5R@K#cEHd7@n03O!3ra):)n9M>d6k9FVfo,-9)8');
    setLoading(true);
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
          //PENDIENTE2 (SESION INVALIDADA PARA PAGO TENENCIA USU)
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
        //console.log('Respuesta tenencia Usu: ',res);
        const data = res;
        setLoading(false);
        setTimeout(() => {
          if (data.recalcular === 'SI') {
            Alert.alert(
              'Atención',
              'Usted tiene trámites que ya no se encuentran vigentes, si ya ha realizado el pago le pedimos por favor que espere al menos dos días hábiles para que se encuentre reflejado el pago, ya que si continúa con esta acción estos trámites se recalcularán y tendrán nuevos montos a pagar, posiblemente mayores.\n\n ¿Realmente desea recalcular sus trámites que ya no se encuentran vigentes?',
              [
                {
                  text: 'Si',
                  onPress: () => submitRecalculo(params, sesion_id),
                },
                {
                  text: 'No',
                  onPress: () => console.log('.'),
                },
              ],
            );
          } else {
            if (data.placa_duplicada === 'SI') {
              AbrirVentanaParams(navigation, 'PlacasDuplicadasUsu',
                {
                  placa: num_placa,
                  info_vehiculos: data.info_vehiculos,
                });
            } else {
              if (!data.mensaje) {
                if (data.v_verificacion === 'NO') {
                  Alert.alert(
                    'Atención',
                    'El presente cálculo, no contempla el beneficio por pago de su verificación vehicular, si ya lo realizó, espere a que se actualice la información, de lo contrario puede realizar su pago sin beneficio.',
                  );
                  }
                  AbrirVentanaParams(navigation,'DetallesTenenciaUsu',data);
              } else {
                Alert.alert('Mensaje', data.mensaje);
              }
            }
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

  const submit = () => {
    //pasa los parametros a post
    setNum_placa(num_placa.toUpperCase());
    const cookie = '';
    if (num_placa.trim().length > 0) {
      let params = {
        placa: num_placa.toUpperCase(),
        validar_vehiculo: 'SI'
      };
      let eparams = {
        placa: num_placa.toUpperCase(),
      };
      post(ordenarParametros(params),ordenarParametros(eparams), cookie);
    } else {
      Alert.alert('Datos Incompletos', 'Debe capturar la referencia', [
        {text: 'OK'},
      ]);
    }
  };
//----

  return (
  <View style={styles.container}>
    <ImageBackground
      source={colores.IMAGEN_FONDO}
      style={styles.backgroundImage}
      resizeMode="cover"
    > 
      <Header titulo={'Comprobar Adeudo de Tenencia'} backTo={true} icono={'car'} sesion={true} home={true}/>
      <Loading texto="Enviando..." visible={loading} />

      <KeyboardAwareScrollView
        enableOnAndroid={true}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ alignItems: 'center'}}
        extraScrollHeight={Platform.OS === 'ios' ? 60 : 60}
      >
        <View style={styles.elements}>
          <TextInput
            placeholder="Ingrese número de placa"
            placeholderTextColor= {colores.GRIS}
            value={num_placa}
            onChangeText={text => setNum_placa(text)}
            maxLength={7}
            style={styles.input}
            onSubmitEditing={() => { submit()}}
          />
          <Boton
            containerStyle={{marginTop: '15%'}}
            onPress={() => submit()}
          >
            <Text style={styles.text}>ENVIAR</Text>
            <Icon name="paper-plane-outline" size={35} color='white'/>
          </Boton>
        </View>
      </KeyboardAwareScrollView>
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
    position: 'absolute',
    left: 0,
    top: 0,
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  elements: {
    width: '85%',
    paddingTop: '8%',
    alignItems: 'center'
  },
  input: {
    borderBottomColor: colores.BASE_2,
    borderBottomWidth: 3,
    width: '100%',
    marginTop: '9%',
    fontSize: 26,
    backgroundColor: 'transparent',
    color: colores.TEXTO,
    paddingBottom: 20,
    shadowColor: colores.BASE_2,
  },
  text: {
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontSize: 16,
    paddingRight: 22,
  },
});

export default ComprobarTenenciaUsu;
