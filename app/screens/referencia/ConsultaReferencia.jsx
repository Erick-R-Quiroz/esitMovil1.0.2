/*
 *---------------* ConsultaReferencia.jsx *-------------------------*
 * Desc: Pantalla para consultar las referencias                    *
 * Fecha: 22/08/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState} from 'react';
import {
  View, 
  Text, 
  Alert,
  Image,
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
import { url_esit } from '../../constants/conexion';
import Loading from '../../src/components/Loading';
import { ordenarParametros } from '../../src/utils/Funciones';
import { AbrirVentanaParams } from '../../navigation/NavigationUtils';


const ConsultaReferencia = () => {
  const { width, height } = Dimensions.get('window');
  const colores = TemaColor();
  const styles = createStyles(colores);
  const navigation = useNavigation();

  const [referencia, setReferencia] = useState('');
  const [loading, setLoading] = useState(false);

//----
    const post = params => {
    //realiza la peticion que trae los datos de la referencia
    setLoading(true);
    fetch(
      url_esit +
        '/eSIT/P2_recaudacion/consulta_referencia/c_consulta_referencia.jsp?accion=referencia_android',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
        body: params,
      },
    )
      .then(response => response.json())
      .then(res => {
        //console.log("Respuesta consulta referencia: ",res);
        setLoading(false);
        setTimeout(() => {
          if (res.mensaje) {
            Alert.alert('Mensaje', res.mensaje);
          } else {
            if (res.estatus_tramite === 'C') {
              Alert.alert('Atención', 'Esta referencia ha sido CANCELADA');
            } else {
              if (
                res.referencia !== res.referencia_pagada &&
                res.estatus_tramite === 'P'
              ) {
                Alert.alert(
                  'Atención',
                  `El trámite de la referencia consultada: ${res.referencia} fue pagado con la referencia: ${res.referencia_pagada} `,
                );
              }
              AbrirVentanaParams(
                navigation,
                'DatosReferencia',
                res,
              );
            }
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

  const submit = () => {
    //envia los parametros que necesita post
    if (referencia.trim()) {
      let params = {
        referencia: referencia.trim(),
      };
      post(ordenarParametros(params));
    } else {
      Alert.alert('Datos Incompletos', 'Debe capturar la referencia.');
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
      <Header titulo={' Consulta de Referencias'} backTo={true} icono={'receipt'} sesion={false} home={true}/>
      <Loading visible={loading} texto="Enviando..."/>

      <KeyboardAwareScrollView
        enableOnAndroid={true}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ alignItems: 'center'}}
        extraScrollHeight={Platform.OS === 'ios' ? 60 : 60}
      >
        <View style={{  width: '88%', paddingTop: '12%',alignItems:'center'}}>
          <Text style={styles.text}>
            Consulte el estatus de la referencia o realice el pago con tarjeta de crédito.{'\n'}
          </Text>

          <TextInput
            placeholder="Capture la referencia"
            placeholderTextColor= {colores.GRIS}
            style={styles.input}
            value={referencia}
            onChangeText={text => setReferencia(text)}
            onSubmitEditing={() => {
              return submit();
            }}
            keyboardType="numeric"
            maxLength={20}
          />

          <Boton
            containerStyle={{marginTop: '5%'}}
            onPress={() => submit()}
          > 
            <Text style={{fontWeight: 'bold', color: '#FFFFFF', fontSize: 16, paddingRight: 22}}>ENVIAR</Text>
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
  text: {
    color: colores.TEXTO,
    textAlign: 'justify',
    fontWeight: 'bold',
    fontSize: 19,
  },
  input: {
    borderBottomColor: colores.BASE_2,
    borderBottomWidth: 3,
    width: '100%',
    marginTop: '8%',
    fontSize: 20,
    backgroundColor: 'transparent',
    color: colores.TEXTO,
    paddingBottom: 12,
    shadowColor: colores.BASE_2,
    marginBottom: 45
  },
});

export default ConsultaReferencia;

