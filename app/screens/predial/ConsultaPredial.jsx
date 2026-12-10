/*
 *------------------* ConsultaPredial.jsx *-------------------------*
 * Desc: Pantalla para consultar el pago de predial.                *
 * Fecha: 04/08/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState, useEffect,useRef} from 'react';
import {
  View,
  Text,
  Alert,
  Keyboard,
  Platform,
  Pressable,
  TextInput,
  Dimensions,
  StyleSheet,
  ImageBackground,
} from 'react-native';
import CryptoJS from 'crypto-es';
import {width} from 'react-native-dimension';
import { CheckBox } from 'react-native-elements';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import DropDownPicker from 'react-native-dropdown-picker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import TemaColor from '../../hooks/TemaColor';
import Boton from '../../src/components/Boton';
import Header from '../../src/components/Header';
import Loading from '../../src/components/Loading';
import { url_esit } from '../../constants/conexion';
import { ordenarParametros } from '../../src/utils/Funciones';
import { AbrirVentanaParams } from '../../navigation/NavigationUtils';


const ConsultaPredial = () => {
  const { width, height } = Dimensions.get('window');
  const colores = TemaColor();
  const styles = createStyles(colores);
  const navigation = useNavigation();
  ///-

  const [cuenta_predial, setCuentaPredial] = useState('');
  const [municipio, setMunicipio] = useState(null);
  const [persona_f, setPersona_f] = useState(false);
  const [persona_m, setPersona_m] = useState(false);
  const [menuPersona, setMenuPersona] = useState(0);
  const [CURP, setCURP] = useState('');
  const [RFC, setRFC] = useState('');
  const [razon_Social, setRazon_Social] = useState('');
  const [loading, setLoading] = useState(false);
  const [mensajeRFC, setMensajeRFC] = useState(false);

  //para el Select de los combos de municipios
  const [municipioOpen, setMunicipioOpen] = useState(false);
  const [municipioValue, setMunicipioValue] = useState(null);
  const [municipioData, setMunicipioData] = useState([]);

  const scrollViewRef = useRef(null);
  const InputRef2 = useRef(null);
  const InputRef4 = useRef(null);

//----  
  //Quitar el teclado o Select al salir del area
  const areaSinActividad = () => {
    Keyboard.dismiss();
    if (municipioOpen) {
      setMunicipioOpen(false);
    }
  };

  const scrollFinal = () => {
    scrollViewRef.current?.scrollToPosition(0, 430, true);
    //scrollViewRef.current?.scrollToEnd({ animated: true });
  };

  //CheckBox seleccionado PERSONA FISICA, mostrar menu, resetear datos
  const checkBoxF = () => {
    setPersona_f(prev => !prev);
    setPersona_m(false);
    setCURP('');
    setRFC('');
    setRazon_Social('');
    setMensajeRFC(false);
    if (!persona_f) {
      setMenuPersona(1);
    } else if (persona_f && !persona_m) {
      setMenuPersona(0);
    }
  };

  //CheckBox seleccionado PERSONA MORAL, mostrar menu, resetear datos
  const checkBoxM = () => {
    setPersona_m(prev => !prev);
    setPersona_f(false);
    setCURP('');
    setRFC('');
    setRazon_Social('');
    setMensajeRFC(false);
    if (!persona_m) {
      setMenuPersona(2);
    } else if (persona_m && !persona_f) {
      setMenuPersona(0);
    }
  };

  useEffect(() => {
    fetch(
      url_esit +
        '/eSIT/P2_recaudacion/predial/c_predial.jsp?accion=getMunicipios',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
      },
    )
      .then(response => response.json())
      .then(res => {
        //console.log(`Respuesta Municipio predial: ${JSON.stringify(res)}`);
        setTimeout(() => {
          const listaMunicipios = res.map(muni => ({
            label: muni.desc_asentamiento,
            value: String(muni.id_municipio),
          }));
          setMunicipioData(listaMunicipios);
        }, 100);
      })
      .catch(err => {
        setTimeout(() => {
          Alert.alert(
            'Error de conexión',
            'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
          );
        }, 100);
      });
  }, []);

  //realiza la peticion de los datos y manda a la siguiente pantalla, recibe los parametros de submit
  const post = params => {
    const e_params = CryptoJS.HmacSHA256(decodeURIComponent(params), '#Y2.3U86!zKOCk;=C87}1%fP=sFi2^4js9zA~"hxtp4pl58!8rZzSr_5LR6.0Xf0u7:80)n2aYy1kW}&^@~e$5R@K#cEHd7@n03O!3ra):)n9M>d6k9FVfo,-9)8');
    fetch(
      url_esit +
        '/eSIT/P2_recaudacion/predial/c_predial.jsp?accion=getConsultaPredial',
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
        //console.log(`Respuesta consulta predial: ${JSON.stringify(res)}`);
        setLoading(false);
        setTimeout(() => {
          const data = res;
          if (data.error === 'N') {
            if (data.estatus === 'Pagado') {
              Alert.alert('Atención ', data.mensaje_error);
            } else {
              AbrirVentanaParams(navigation, 'DatosPredial', {
                res,
                cookie: '',
                menuPersona: menuPersona,
              });
            }
          } else {
            Alert.alert('Mensaje', data.mensaje_error);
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

  const submit = async () => {
    setCuentaPredial(cuenta_predial.toUpperCase());
    setCURP(CURP.toUpperCase());
    setRFC(RFC.toUpperCase());
    //Verifica y pasa los parametros a post
    setLoading(true);
    if (cuenta_predial.trim() != '') {
      if (municipio) {
        if (menuPersona != 0) {
          if (
            menuPersona === 1 &&
            (CURP.trim().length != 18 ||
              (RFC.trim().length > 0 && RFC.trim().length < 13))
          ) {
            setLoading(false);
            Alert.alert(
              'Datos Incompletos',
              'Necesita colocar el CURP y RFC completos para poder continuar.',
            );
          } else if (
            menuPersona == 2 &&
            (RFC.trim().length !== 12 || razon_Social.trim().length === 0)
          ) {
            setLoading(false);
            Alert.alert(
              'Datos Incompletos',
              'Necesita colocar todos los datos para poder continuar.',
            );
          } else {
            //DATOS CORRECTOS
            let tipoPropietario = menuPersona === 1 ? 'F' : 'M';
            let params = {
              id_municipio: municipio,
              cuenta_predial: cuenta_predial
                .replace(/[^a-zA-Z0-9]/g, '')
                .toUpperCase(),
              curp: CURP.toUpperCase().trim(),
              rfc: RFC.toUpperCase().trim(),
              tipo_propietario: tipoPropietario,
              razon_social: razon_Social.trim(),
              id_area: 277,
            };
            post(ordenarParametros(params));
          }
        } else {
          setLoading(false);
          Alert.alert(
            'Datos Incompletos',
            'Seleccione el tipo de propietario para poder continuar.',
          );
        }
      } else {
        setLoading(false);
        if (municipioData.length === 0) {
          Alert.alert(
            'Error de conexión',
            'Error de comunicación. Por favor, inténtelo de nuevo más tarde.',
          );
        } else {
          Alert.alert(
            'Datos Incompletos',
            'Seleccione el municipio de la cuenta para poder continuar.',
          );
        }
      }
    } else {
      setLoading(false);
      Alert.alert(
        'Datos Incompletos',
        'Necesita colocar la cuenta predial para poder continuar.',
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
      <Header titulo={'Consulta de Predial'} backTo={true} icono={'business'} sesion={false} home={true}/>
      <Loading visible={loading} texto="Enviando..." />

        <KeyboardAwareScrollView
          enableOnAndroid={true}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ alignItems: 'center'}}
          extraScrollHeight={Platform.OS === 'ios' ? 60 : 110}
          ref={scrollViewRef}
        >
        <Pressable style={{ flex: 1, width: '100%', alignItems: 'center'}} onPress={areaSinActividad}>
          <View
            style={{width: '90%', paddingTop: '5%', paddingBottom: 55, ...(Platform.OS !== 'android' && {zIndex: 20})}}
          >
          
            <Text style={[styles.text, {fontWeight: 'bold', fontSize: 19}]}>
              Consulte y realice el pago de predial {'\n'}
              {'\n'}
            </Text>

            <Text style={styles.text}>
              Seleccione el municipio de la cuenta predial {'\n'}
            </Text>
            <DropDownPicker
              style={{backgroundColor: colores.COLOR_2}}
              zIndex={2000}
              zIndexInverse={1000}
              listMode="SCROLLVIEW"
              open={municipioOpen}
              setOpen={setMunicipioOpen}
              value={municipioValue}
              setValue={setMunicipioValue}
              items={municipioData}
              setItems={setMunicipioData}
              maxHeight={200}
              placeholder="Seleccione..."
              containerStyle={{height:55, width: '100%'}}
              itemStyle={{justifyContent: 'flex-start'}}
              dropDownContainerStyle={{
                backgroundColor: colores.COLOR_3,
              }}
              textStyle={{
                color: colores.TEXTO
              }}
              labelStyle={{
                color: colores.TEXTO
              }}
              selectedItemLabelStyle={{
                fontWeight: 'bold',
              }}
              onChangeValue={value => {
                setMunicipio(value);
              }}
              onOpen={() => {
                Keyboard.dismiss();
              }}
            />
            <View>
              <TextInput
                placeholder="Cuenta Predial (Sin guiones)"
                placeholderTextColor= {colores.GRIS}
                style={[styles.input,{marginBottom: 45}]}
                value={cuenta_predial}
                onChangeText={text => setCuentaPredial(text)}
                maxLength={30}
              />
            </View>
          
            <Text style={styles.text}>
              Tipo de propietario{'\n'}
            </Text>
            <View style={styles.rowBetween}>
              <CheckBox
                title="Persona Física"
                checked={persona_f}
                onPress={() => {checkBoxF(),scrollFinal(),setMunicipioOpen(false)}}
                size={40}
                activeOpacity={0.7}
                checkedIcon="checkbox"
                uncheckedIcon="square-outline"
                iconType="ionicon" 
                checkedColor= {colores.BASE_3}
                uncheckedColor= {colores.COLOR_4}
                containerStyle={styles.checkbox}
                textStyle={{ fontSize: 17, color: colores.TEXTO}}
              />
              <CheckBox
                title="Persona Moral"
                checked={persona_m}
                onPress={() => {checkBoxM(),scrollFinal(),setMunicipioOpen(false)}}
                size={45}
                activeOpacity={0.7}
                checkedIcon="checkbox"
                uncheckedIcon="square-outline"
                iconType="ionicon" 
                checkedColor= {colores.BASE_3}
                uncheckedColor= {colores.COLOR_4}
                containerStyle={styles.checkbox}
                textStyle={{ fontSize: 17, color: colores.TEXTO}}
              />
            </View>

            {menuPersona === 1 ? (
              <View>
                <TextInput
                  placeholder="CURP"
                  placeholderTextColor= {colores.GRIS}
                  style={styles.input}
                  value={CURP}
                  onChangeText={text => setCURP(text)}
                  onFocus={() => setMunicipioOpen(false)}
                  maxLength={18}
                  returnKeyType="next"
                  onSubmitEditing={() => {
                    return InputRef2.current?.focus();
                  }}
                />
                <TextInput
                  placeholder="RFC (Opcional)"
                  placeholderTextColor= {colores.GRIS}
                  style={styles.input}
                  value={RFC}
                  ref={InputRef2}
                  onChangeText={text => setRFC(text)}
                  onFocus={() => {setMunicipioOpen(false)}}
                  maxLength={13}
                  onSubmitEditing={() => {
                    return submit();
                  }}
                />
              </View>
            ) : menuPersona === 2 ? (
              <View>
                <TextInput
                  placeholder="RFC"
                  placeholderTextColor= {colores.GRIS}
                  style={styles.input}
                  value={RFC}
                  onChangeText={text => setRFC(text)}
                  onFocus={() => setMunicipioOpen(false)}
                  maxLength={12}
                  returnKeyType="next"
                  onBlur={() => setMensajeRFC(true)}
                  onSubmitEditing={() => {
                    return InputRef4.current?.focus();
                  }}
                />
                {mensajeRFC && (
                  <Text style={{color: colores.TEXTO}}>
                    Por favor, asegúrese de que su RFC esté escrito
                    correctamente.
                  </Text>
                  )}
                  <TextInput
                    placeholder="Razón Social"
                    placeholderTextColor= {colores.GRIS}
                    style={styles.input}
                    value={razon_Social}
                    ref={InputRef4}
                    onChangeText={text => setRazon_Social(text)}
                    onFocus={() => {setMunicipioOpen(false)}}
                    maxLength={300}
                    onSubmitEditing={() => {
                      return submit();
                    }}  
                  />
              </View>
            ) : null}

            <View style={{alignItems:'center'}} >
              <Boton
                containerStyle={{marginTop: '8%'}}
                onPress={() => {submit(),Keyboard.dismiss()}}
              >
                <Text style={{fontWeight: 'bold', color: '#FFFFFF', fontSize: 16, paddingRight: 22}}>ENVIAR</Text>
                <Icon name="paper-plane-outline" size={35} color='white'/>
              </Boton>
            </View>
          </View>
        </Pressable>   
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
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '90%',
  },
  checkbox: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    width: '50%',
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
  },
  text: {
    color: colores.TEXTO,
    fontSize: 17,
  },
});

export default ConsultaPredial;