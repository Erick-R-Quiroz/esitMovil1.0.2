/*
 *--------------------* ConsultaPinPadUsu.jsx *---------------------*
 * Desc: Consultar pagos con PIN Pad                                *
 * Fecha: 13/10/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useRef,useState, useEffect} from 'react';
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
import DatePicker from 'react-native-date-picker';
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


const ConsultaPinPadUsu = ()  => {
  const navigation = useNavigation();
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [fechaPicker, setFechaPicker] = useState(new Date()); //la fecha mostrada en el selector de fecha
  const [modalFecha, setModalFecha] = useState(false); //Mostrar el modal para seleccionar fecha
  const [fechaInput, setFechaInput] = useState(''); //fecha del textinput
  
  const [referencia, setReferencia] = useState('');
  const [loading, setLoading] = useState(false);

  const InputRef1 = useRef(null);
  const InputRef2 = useRef(null);

  //----
  useEffect(() => {
    //Asigna la fecha de hoy al input
    setFechaInput(formatoFecha(fechaPicker));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatoFecha = (fecha) => {
    const dia = fecha.getDate();
    const mes = fecha.getMonth() + 1;
    const year = fecha.getFullYear();
    return (
      (dia < 10 ? '0' : '') + dia
      + '/' +
      (mes < 10 ? '0' : '') + mes
      + '/' +
      year
    );
  };

  const post = (params, sesion_id) => {
    // realiza la peticion que busca las transacciones realizadas ya sea por fecha o pr la referenci
    setLoading(true);
    fetch(
      url_esit +
        '/eSIT/P2_recaudacion/pago_pinpad/c_servicio_santander.jsp?accion=ejecuta_consulta_movil',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          //Cookie: sesion_id,
        },
        body: params,
      },
    )
      .then(response => response.json())
      .then(res => {
        setLoading(false);
        //console.log("Respuesta consulta pin pad Usu: ",res);
        setTimeout(() => {
            if (res.desc_error_banco || res.respuesta_sistema) {
              Alert.alert(
                'Mensaje',
                res.desc_error_banco || res.respuesta_sistema,
              );
            } else {
              AbrirVentanaParams(
                navigation,
                'TablaPinPadUsu',
                res.transacciones,
              );
            }
        }, 100);
      })
      .catch(() => {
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
    //pasa los datos a post
    const cookie = '';
    if (fechaInput.trim().length > 0) {
      if (referencia.trim().length > 0) {
        const params = {
          fecha_consulta: fechaInput,
          referencia: referencia,
        };
        post(ordenarParametros(params), cookie);
      } else {
        Alert.alert('Datos Incompletos', 'Necesita capturar una referencia.', 
          [{text: 'OK', onPress: () => InputRef1.current.focus()},
        ]);
      }
    } else {
      Alert.alert('Datos Incompletos', 'La fecha es obligatoria.',
        [{text: 'OK', onPress: () => InputRef2.current.focus()},
      ]);
    }
  };

  const actualizarFecha = (date) => {
    setFechaPicker(date); //Cambiar fecha en modal Picker
    setFechaInput(formatoFecha(date)); //Cambiar fecha en input
  };

  const modificarPicker = (string) => {
    //Pasar la fecha de input al DatePicker
    const fecha = string.split('/').reverse();
    if (fecha.length === 3) {
      setFechaPicker(new Date(fecha[0], fecha[1] - 1, fecha[2]));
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
      <Header titulo={'Consulta de Pagos'} backTo={true} icono={'file-tray'} sesion={true} home={true}/>
      <Loading texto="Enviando..." visible={loading}/>

      <KeyboardAwareScrollView
        enableOnAndroid={true}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ alignItems: 'center'}}
        extraScrollHeight={Platform.OS === 'ios' ? 80 : 80}
      >
        <View style={styles.elements}>
          <Text style={[styles.text,{fontSize: 20, fontWeight: 'bold'}]}>
            Consulte transacciones de PIN pad
          </Text>
          <View style={styles.date}>
            <Text style={styles.text}>Fecha:</Text>
            <TextInput
              placeholder="dd/mm/yyyy"
              placeholderTextColor= {colores.GRIS}
              value={fechaInput}
              onChangeText={text => {setFechaInput(text);}}
              ref={InputRef1}
              maxLength={10}
              style={styles.inputDate}
              onBlur={() => {
                modificarPicker(fechaInput);
              }}
            />
            <Icon
              name="calendar-number"
              size={35}
              color={colores.TEXTO}
              onPress={() => {
                setModalFecha(true);
              }}
            />
          </View>
          <TextInput
            placeholder="Capture la referencia"
            placeholderTextColor= {colores.GRIS}
            value={referencia}
            onChangeText={text => setReferencia(text)}
            ref={InputRef2}
            maxLength={20}
            style={styles.input}
            onSubmitEditing={() => { submit()}}
          />
          <Boton
            containerStyle={{marginTop: '13%'}}
            onPress={() => submit()}
          >
            <Text style={styles.buttonText}>ENVIAR</Text>
            <Icon name="paper-plane-outline" size={35} color='white'/>
          </Boton>
        </View>
      </KeyboardAwareScrollView>

      {modalFecha && (
        <View style={styles.modalFecha} >
          <DatePicker
            modal
            mode="date"
            title="Fecha a consultar"
            confirmText="Seleccionar"
            cancelText="Cancelar"
            locale="es" 
            open={modalFecha}
            date={fechaPicker}
            onConfirm={date => {
              setModalFecha(false);
              actualizarFecha(date);
            }}
            onCancel={() => setModalFecha(false)}
          />
        </View>
      )}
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
    width: '90%',
    paddingTop: '5%',
    alignItems: 'center'
  },
  date: {
    flexDirection: 'row',
    width: '100%',
    marginTop: '7%',
    alignItems:'center',
    justifyContent: 'space-around',
  },
  text: {
    color: colores.TEXTO,
    fontSize: 19,
  },
  inputDate: {
    borderBottomColor: colores.BASE_2,
    borderBottomWidth: 3,
    width: '55%',
    fontSize: 19,
    backgroundColor: 'transparent',
    color: colores.TEXTO,
    shadowColor: colores.BASE_2,
  },
  input: {
    borderBottomColor: colores.BASE_2,
    borderBottomWidth: 3,
    width: '100%',
    marginTop: '9%',
    fontSize: 26,
    backgroundColor: 'transparent',
    color: colores.TEXTO,
    paddingBottom: 10,
    shadowColor: colores.BASE_2,
  },
  buttonText: {
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontSize: 16,
    paddingRight: 22,
  },
  modalFecha: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
});

export default ConsultaPinPadUsu;
