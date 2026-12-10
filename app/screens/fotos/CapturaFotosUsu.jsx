import React, {useState, useRef} from 'react';
import {
  View,
  Text,
  Alert,
  Platform,
  TextInput,
  Dimensions,
  StyleSheet,
  ImageBackground,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import TemaColor from '../../hooks/TemaColor';
import Boton from '../../src/components/Boton';
import Header from '../../src/components/Header';
import {url_esit} from '../../constants/conexion';
import Loading from '../../src/components/Loading';
import { ordenarParametros } from '../../src/utils/Funciones';
import { ResetearVentana,AbrirVentana, AbrirVentanaParams } from '../../navigation/NavigationUtils';


const CapturaFotosUsu = ()  => {
  const navigation = useNavigation();
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [codigo_vehicular, setCodigo_vehicular] = useState('');
  const [num_placa, setNum_placa] = useState('');
  const [numero_serie, setNumero_serie] = useState('');
  const [loading, setLoading] = useState(false);

  const InputRef2 = useRef(null);
  const InputRef3 = useRef(null);

//----  
  const post = (params, sesion_id) => {
    //funcion que realiza el metodo post que trae los datos del vehiculo solicitado
    setLoading(true);
    fetch(
      url_esit +
        '/eSIT/P1_mov_vehiculo/doc_num_serie/c_consulta_doc.jsp?accion=consulta_docto',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          //Cookie: sesion_id
        },
        body: params,
      },
    )
      .then(response => {
        return response.json()
        //PENDIENTE6 (SESION INVALIDADA, PARA CONSULTAR FOTOS USU)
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
        //console.log("Respuesta consultar fotos: ",res);
        setLoading(false);
        setTimeout(() => {
          if (res.alerta) {
            Alert.alert('Mensaje', res.alerta);
          } else {
            if (res.datos_vehic_serie || numero_serie) {
              AbrirVentanaParams(navigation, 'TomarFotosUsu',
              {
                num_serie:
                  res.datos_vehic_serie || numero_serie.toUpperCase(),
              });
            } else {
              Alert.alert('Error', 'Ocurrió un error, vuelva a intentarlo.');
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
    setNumero_serie(numero_serie.toUpperCase());
    setNum_placa(num_placa.toUpperCase());
    const cookie = '';
    if (
      codigo_vehicular.trim().length > 0 ||
      numero_serie.trim().length > 0 ||
      num_placa.trim().length > 0
    ) {
      let params = {
        codigo_vehicular: codigo_vehicular.trim(),
        numero_serie: numero_serie.toUpperCase().trim(),
        num_placa: num_placa.toUpperCase().trim(),
      };
      post(ordenarParametros(params), cookie);
    } else {
      Alert.alert('Datos incompletos', 'Debe capturar por lo menos un campo', [
        { text: 'OK' },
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
      <Header titulo={'Capturar Fotos'} backTo={true} icono={'image-outline'} sesion={true} home={true}/>
      <Loading texto="Enviando..." visible={loading}/>
      <KeyboardAwareScrollView
        enableOnAndroid={true}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ alignItems: 'center'}}
        extraScrollHeight={Platform.OS === 'ios' ? 60 : 80}
      >
        <View style={styles.form}>
          <Text style={styles.text}>Escriba los datos del vehículo sin guiones ni espacios</Text>
          <TextInput
            placeholder="Código vehicular"
            placeholderTextColor= {colores.GRIS}
            style={styles.input}
            value={codigo_vehicular}
            maxLength={22}
            keyboardType="numeric"
            returnKeyType={'next'}
            onChangeText={text => setCodigo_vehicular(text)}
            onSubmitEditing={() => {
              return InputRef2.current?.focus();
            }}
          />
          <TextInput
            placeholder="Número de serie"
            placeholderTextColor= {colores.GRIS}
            style={styles.input}
            ref={InputRef2}
            value={numero_serie}
            maxLength={22}
            returnKeyType={'next'}
            onChangeText={text => setNumero_serie(text)}
            onSubmitEditing={() => {
              return InputRef3.current?.focus();
            }}
          />
          <TextInput
            placeholder="Placa"
            placeholderTextColor= {colores.GRIS}
            style={styles.input}
            ref={InputRef3}
            value={num_placa}
            maxLength={7}
            onChangeText={text => setNum_placa(text)}
            onSubmitEditing={() => submit()}
          />
          <Boton
            containerStyle={{marginTop: '15%'}}
            onPress={() => submit()}
          >
            <Text style={styles.textButton}> ENVIAR </Text>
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
    width: '90%',
    paddingTop: '9%',
    alignItems: 'center'
  },
  text: {
    color: colores.TEXTO,
    fontWeight: 'bold',
    fontSize: 18,
  },
  input: {
    borderBottomColor: colores.BASE_2,
    borderBottomWidth: 3,
    width: '100%',
    marginTop: '10%',
    fontSize: 19,
    backgroundColor: 'transparent',
    color: colores.TEXTO,
    paddingBottom: 10,
    shadowColor: colores.BASE_2,
  },
  textButton: {
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontSize: 16,
    paddingRight: 10,
  }
});

export default CapturaFotosUsu;
