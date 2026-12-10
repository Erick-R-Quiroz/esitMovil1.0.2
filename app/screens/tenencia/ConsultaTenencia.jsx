/*
 *------------------* ConsultaTenencia.jsx *------------------------*
 * Desc: Pantalla para consultar la tenencia                        *
 * Fecha: 28/06/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState,useRef} from 'react';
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
import { CheckBox } from 'react-native-elements';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

import TemaColor from '../../hooks/TemaColor';
import Boton from '../../src/components/Boton';
import Header from '../../src/components/Header';
import { ordenarParametros } from '../../src/utils/Funciones';
import Loading from '../../src/components/Loading';
import { url_esit } from '../../constants/conexion';
import { AbrirVentanaParams } from '../../navigation/NavigationUtils';

const ConsultaTenencia = () => {
  const { width, height } = Dimensions.get('window');
  const colores = TemaColor();
  const styles = createStyles(colores);
  const navigation = useNavigation();
  
  const [placa, setPlaca] = useState(''); //Dato de placa
  const [num_serie, setNum_serie] = useState(''); //Dato de numero de serie
  const [checked, setChecked] = useState(false); //Estado del checkbox
  const [loading, setLoading] = useState(false); //Estado de la pantalla loading

  const InputRef1 = useRef(null);
  const InputRef2 = useRef(null);

//----
  //Realiza el metodo post de la opcion del recalculo con los parametros que le envia _submitRecalculo que son los mismos de _post  
  const postRecalculo = (params) => {
    const e_params = CryptoJS.HmacSHA256(params, '#Y2.3U86!zKOCk;=C87}1%fP=sFi2^4js9zA~"hxtp4pl58!8rZzSr_5LR6.0Xf0u7:80)n2aYy1kW}&^@~e$5R@K#cEHd7@n03O!3ra):)n9M>d6k9FVfo,-9)8');
    setLoading(true);
    fetch(
      url_esit +
      '/eSIT/P2_recaudacion/pago_tenencia/c_pago_tenencia.jsp?react-native=1&accion=recalculo_android',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'user-agent': 'eSITmovil/',
          'Authorization' : 'Bearer ' + e_params,
        },
        body: params,
      },
    )
    .then(response => {
      if (response.status === 404) {
        Alert.alert('Error de conexión', 'Por favor, actualice a la versión más reciente de esta aplicación para continuar.');
      return null;
      }
      return response.json();
    })
    .then(res => {
      if (!res) {
        setLoading(false);
        return;
      }
      setLoading(false);
      setTimeout(() => {
        //console.log("res",res);
        if (res.mensaje) {
          Alert.alert('Mensaje', res.mensaje);
        } else {
          AbrirVentanaParams(navigation,'DatosTenencia',{res,cookie: ''});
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

  //Pasa los parametros a postRecalculo
  const submitRecalculo = (params) => {
    postRecalculo(params);
  };

  //Enviar y recibir respuesta de los datos de tenencia
  const post = (params) => {
    const e_params = CryptoJS.HmacSHA256(params, '#Y2.3U86!zKOCk;=C87}1%fP=sFi2^4js9zA~"hxtp4pl58!8rZzSr_5LR6.0Xf0u7:80)n2aYy1kW}&^@~e$5R@K#cEHd7@n03O!3ra):)n9M>d6k9FVfo,-9)8');
    
    fetch(
      url_esit +
      '/eSIT/P2_recaudacion/pago_tenencia/c_pago_tenencia.jsp?react-native=1&accion=consulta_android',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'user-agent': 'eSITmovil/',
          'Authorization' : 'Bearer ' + e_params,
        },
        body: params,
      },
    )
    .then(response => {
      if (response.status === 404) {
        Alert.alert('Error', 'Por favor, actualice a la versión más reciente de esta aplicación para continuar.');
        return null;
      }
      return response.json();
    })
    .then(res => {
      if (!res) {
        setLoading(false);
        return;
      }
      //console.log(`Respuesta ConsultaTenencia: ${JSON.stringify(res)}`);

      setLoading(false);
      setTimeout(() => {
        if (res.alCorrienteSN === 'SI') { //Pago al corriente
          Alert.alert('Mensaje', res.mensaje);
        } else if (res.mensaje) { //Error
          Alert.alert('Mensaje', res.mensaje);
        } else if (res.recalcular === 'SI') { //Necesita recalcular tramite
          Alert.alert(
            'Atención',
            'Usted tiene trámites que ya no se encuentran vigentes, si ya ha realizado el pago le pedimos por favor que espere al menos dos días hábiles para que se encuentre reflejado el pago, ya que si continúa con esta acción estos trámites se recalcularán y tendrán nuevos montos a pagar, posiblemente mayores.\n\n ¿Realmente desea recalcular sus trámites que ya no se encuentran vigentes?',
            [
              {text: 'Si', onPress: () => submitRecalculo(params)},
              {
                text: 'No',
                onPress: () => console.log('.'),
              },
            ],
          );
        } else { //Aun no se paga, no necesita recalcular
            if (res.v_verificacion === 'NO') {
              Alert.alert(
                'Atención',
                'El presente cálculo, no contempla el beneficio por pago de su verificación vehicular, si ya lo realizó, espere a que se actualice la información, de lo contrario puede realizar su pago sin beneficio.',
              );
            }
            AbrirVentanaParams(navigation,'DatosTenencia',{res,cookie: ''});
          }
      }, 100);
    })
    .catch(err => {
      setLoading(false);
      setTimeout(() => {
        Alert.alert(
          'Error de conexión',
          'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
        );
      }, 100);
    })
    .finally(() => {
      setLoading(false);
    });
  };

  //Validaciones de pantalla
  const submit = () => {
    setLoading(true);
    const vehiculo = checked ? '141' : '';
    setPlaca(placa.toUpperCase());
    let params = {
      placa: placa.toUpperCase().trim(),
      num_serie: num_serie.trim(),
      validar_vehiculo: 'si',
      clase_vehiculo: vehiculo,
    };
    //Valida placa vacia
    if (placa.trim().length > 0) {
      //validar chebox y num_serie
      if (!checked) {
        if (num_serie.trim().length > 0) {
          //Manda a Post
          post(ordenarParametros(params));
        } else {
          setLoading(false);
          Alert.alert('Datos Incompletos','Necesita colocar los 5 últimos dígitos de serie.',
            [
              {text: 'OK',
                onPress: () => InputRef2.current.focus(),
                style:'cancel',
              },
            ],
            {cancelable: true}
          );
        }
      } else {
        //Manda a Post
        post(ordenarParametros(params));
      }
    } else {
      setLoading(false);
      Alert.alert('Datos Incompletos','Necesita colocar un número de placa.',
        [
          {text: 'OK',
               onPress: () => InputRef1.current.focus(),
            style: 'cancel',
          },
        ],
        {cancelable: true}
      );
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
    <Header titulo={'Consulta de Tenencia'} backTo={true} icono={'car'} sesion={false} home={true}/>
    <Loading visible={loading} texto="Enviando..." />

    <KeyboardAwareScrollView
      enableOnAndroid={true}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ alignItems: 'center'}}
      extraScrollHeight={Platform.OS === 'ios' ? 80 : 40}
    >
      <View style={styles.form} >
        <CheckBox
          title="Marque si es REMOLQUE para capturar sólo la placa"
          checked={checked}
          onPress={() => setChecked(!checked)}
          size={40}
          activeOpacity={0.7}
          checkedIcon="checkbox"
          uncheckedIcon="square-outline"
          iconType="ionicon" 
          checkedColor= {colores.BASE_3}
          uncheckedColor= {colores.COLOR_4}
          containerStyle={{
            backgroundColor: 'transparent',
            borderWidth: 0,
            width: '90%',
          }}
          textStyle={{ fontSize: 17, color: colores.TEXTO}}
        />

        <TextInput
          placeholder="Ingrese número de placa"
          placeholderTextColor= {colores.GRIS}
          value={placa}
          onChangeText={text => setPlaca(text)}
          ref={InputRef1}
          maxLength={10}
          style={styles.input}
          returnKeyType={!checked ? 'next' : 'done'}
          onSubmitEditing={() => {
            return !checked ? InputRef2.current?.focus() : submit();
          }}
        />

        <TextInput
          placeholder="5 últimos dígitos de serie"
          placeholderTextColor={colores.GRIS}
          value={num_serie}
          onChangeText={text => setNum_serie(text)}
          ref={InputRef2}
          editable={!checked}
          maxLength={5}
          style={styles.input}
          returnKeyType="done"
          onSubmitEditing={submit}
        />

        <Boton
          containerStyle={{marginTop: '20%'}}
          onPress={() => submit()}>
          <Text style={styles.buttonText}>ENVIAR</Text>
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
  form: {
    width: '85%',
    paddingTop: '10%',
    alignItems: 'center'
  },
  input: {
    borderBottomColor: colores.BASE_2,
    borderBottomWidth: 3,
    width: '100%',
    marginTop: '10%',
    fontSize: 26,
    backgroundColor: 'transparent',
    color: colores.TEXTO,
    paddingBottom: 20,
    shadowColor: colores.BASE_2,
  },
  buttonText: {
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontSize: 16,
    paddingRight: 22
  },
});

export default ConsultaTenencia;
