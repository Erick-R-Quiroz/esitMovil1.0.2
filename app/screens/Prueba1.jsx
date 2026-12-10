/*
 *------------------* PRUEBA1.jsx *---------------------------------*
 * Desc: Archivo para pruebas                                       *
 * Fecha: 20/01/2026                                                *
 * Autor:                                                           *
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
import {useSelector} from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

import TemaColor from '../hooks/TemaColor';
import Boton from '../src/components/Boton';
import Header from '../src/components/Header';
import Loading from '../src/components/Loading';
import { url_esit } from '../constants/conexion';
import { ordenarParametros } from '../src/utils/Funciones';

const Prueba1 = () => {
  const { width, height } = Dimensions.get('window');
  const colores = TemaColor(); //importar todos los colores
  const styles = createStyles(colores); //poder usar los colores en los estilos
  const navigation = useNavigation(); //ligar todas las pantallas a un mismo navigation
  
  const [num_serie, setNum_serie] = useState(''); //Dato de numero de serie
  const [loading, setLoading] = useState(false); //Estado de la pantalla loading

  const nombre = useSelector((state) => state.sesion.nombre); //nombre completo
  const id_usuario = useSelector((state) => state.sesion.id_usuario); //codigo_estatal
  const id_area = useSelector((state) => state.sesion.id_area); //area si es usuario
  const tipo_persona = useSelector((state) => state.sesion.tipo_persona); //tipo de persona
  
  const InputRef2 = useRef(null);
//----

  const submit = () => {
    setLoading(true);
    let params = {
      codigo_estatal: id_usuario,
    }
    fetch(
      url_esit +
      //'/eSIT/P2_recaudacion/imptos_estatales/c_proceso_declara.jsp?accion=obtener_impuesto_movil',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
        body: ordenarParametros(params),
      },
    )
      .then(response => response.text())
      .then(res => {
        //console.log(`Respuesta Prueba: ${JSON.stringify(res)}`);
        setLoading(false);
        
        if(res.alerta){
            Alert.alert(
            'Error',
            res.desc_alerta,
          );
        }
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
//----

  return (
  <View style={styles.container}>
  <ImageBackground
    source={colores.IMAGEN_FONDO}
    style={styles.backgroundImage}
    resizeMode="cover"
  >
    <Header titulo={'PRUEBA 123'} backTo={true} icono={'cog'} sesion={true} home={true}/>
    <Loading visible={loading} texto="Enviando..." />

    <KeyboardAwareScrollView
      enableOnAndroid={true}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ alignItems: 'center'}}
      extraScrollHeight={Platform.OS === 'ios' ? 80 : 40}
    >
      <View style={styles.form} >
        <TextInput
          placeholder="INPUT DE PRUEBA"
          placeholderTextColor={colores.GRIS}
          value={num_serie}
          onChangeText={text => setNum_serie(text)}
          ref={InputRef2}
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
  container: { //un contenedor de toda la ventana
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  backgroundImage: { // de la imagen de fondo
    position: 'absolute',
    left: 0,
    top: 0,
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  form: { //de los datos que se muestran
    width: '85%',
    alignItems: 'center'
  },
  input: { //de los input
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
  buttonText: { //el texto del boton
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontSize: 16,
    paddingRight: 22
  },
});

export default Prueba1;
