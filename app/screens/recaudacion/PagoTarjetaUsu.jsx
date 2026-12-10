/*
 *-------------------* PagoTarjetaUsu.jsx *-------------------------*
 * Desc: Ventana para ingresar datos de tarjeta                     *
 * Fecha: 30/09/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState,useRef} from 'react';
import {
  View,
  Text,
  Alert,
  Image,
  Keyboard,
  Pressable,
  TextInput,
  StyleSheet,
  Dimensions,
  ImageBackground,
  Platform,
} from 'react-native';
import {useSelector} from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import DropDownPicker from 'react-native-dropdown-picker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import TemaColor from '../../hooks/TemaColor';
import Boton from '../../src/components/Boton';
import Header from '../../src/components/Header';
import { url_esit } from '../../constants/conexion';
import Loading from '../../src/components/Loading';
import { useNavigation } from '@react-navigation/native';
import { price, ordenarParametros } from '../../src/utils/Funciones';
import { AbrirVentana, AbrirVentanaParams } from '../../navigation/NavigationUtils';


const PagoTarjetaUsu = ({route}) => {
  const navigation = useNavigation();
  const colores = TemaColor();
  const styles = createStyles(colores);

  const cookie = useSelector((state) => state.sesion.cookie);
  const id_usuario = useSelector((state) => state.sesion.id_usuario);
  const id_control = useSelector((state) => state.sesion.id_control);
  const {NUM_TRAMITE,NUM_REFERENCIA,NUM_SOLICITUD,IMPORTE_TOTAL,plazo} = route.params;

  const InputRef2 = useRef(null);
  const InputRef3 = useRef(null);
  const scrollViewRef = useRef(null);

  const [nombre_titular, setNombre_titular] = useState('');
  const [num_tarjeta, setNum_tarjeta] = useState('');
  const [clave_tarjeta, setClave_tarjeta] = useState('');
  const [loading, setLoading] = useState(false);

  const [mesOpen, setMesOpen] = useState(false); //saber si Mes esta abierto
  const [mesValue, setMesValue] = useState(null); //El valor que se selecciona a Mes
  const [mesData, setMesData] = useState([ //Los valores que tiene Mes
    {label: 'Enero',      value: '01'},
    {label: 'Febrero',    value: '02'},
    {label: 'Marzo',      value: '03'},
    {label: 'Abril',      value: '04'},
    {label: 'Mayo',       value: '05'},
    {label: 'Junio',      value: '06'},
    {label: 'Julio',      value: '07'},
    {label: 'Agosto',     value: '08'},
    {label: 'Septiembre', value: '09'},
    {label: 'Octubre',    value: '10'},
    {label: 'Noviembre',  value: '11'},
    {label: 'Diciembre',  value: '12'},
  ]);

  const [anioOpen, setAnioOpen] = useState(false); //Saber si Año esta abierto
  const [anioValue, setAnioValue] = useState(null); //El valor que se selecciona a Año
  const [anioData, setAnioData] = useState([ //Los valores que tiene Año
    {label: '2026', value: '26'},
    {label: '2027', value: '27'},
    {label: '2028', value: '28'},
    {label: '2029', value: '29'},
    {label: '2030', value: '30'},
    {label: '2031', value: '31'},
    {label: '2032', value: '32'},
    {label: '2033', value: '33'},
    {label: '2034', value: '34'},
    {label: '2035', value: '35'},
    {label: '2036', value: '36'},
  ]);

//----
  const post = (params, sesion_id) => {
    //metodo que realiza el pago
    setLoading(true);
    //Activar solo para realizar pruebas de control de calidad y desactivar el resto de la función
    /*
    //INICIA PRUEBAS
    Alert.alert(
      'Mensaje',
      'EL COBRO FUE APROBADO \nBENY PRUEBAS \nEl trámite fue concluido correctamente.' +
      '\nFavor de verificarlo en sus declaraciones o tramites.',
      [
        {
          text: 'Ok',
          onPress: () =>
            AbrirVentanaParams(navigation, 'DetallesPagoTarjetaUsu', {
              banco: {
                respuesta_banco: 'approved',
                num_tarjet_cc: '1234',
                mes_exp: 11,
                anio_exp: 2027,
                nombre_titular: 'BENY PRUEBAS',
                num_autorizacion: '4732984792',
                num_operacion: '46832764',
                importe: 1000,
                fecha_hora_pago: '09/10/2025 12:45:00',
              },
              adeudo: route.params,
            }),
        },
      ],
    );
    setLoading(false);
    //TERMINA PRUEBAS
    */
    fetch(
      url_esit +
        '/eSIT/P2_recaudacion/pago_pinpad/c_servicio_santander.jsp?accion=captura_pago_st',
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
        //console.log("Respuesta pago tarjeta tenencia Usu: ",res);
        setLoading(false);
        setTimeout(() => {
          if (res.respuesta_banco === 'error') {
            Alert.alert(
              'Mensaje','No se logró realizar el pago en Santander. No se ha realizado ningún cargo a su tarjeta. Favor de volverlo a intentarlo.\n' +
              (res.desc_error_banco
                ? 'Descripción: ' + res.desc_error_banco: '')
            );
          } else {
            const {
              num_tarjet_cc,
              nombre_titular,
              num_autorizacion,
              num_operacion,
              importe,
            } = res;
            Alert.alert(
              'Mensaje',
              `EL COBRO FUE APROBADO\nNombre cliente: ${nombre_titular}\nNúmero de la tarjeta: ************${num_tarjet_cc}\nCargo: ${price(importe)}MXN
              \nNúmero operacion: ${num_operacion}\nNúmero autorización: ${num_autorizacion}\nEl trámite fue concluido correctamente.` +
              '\nFavor de verificarlo en sus declaraciones o tramites.',
                [
                  {
                    text: 'Ok',
                    onPress: () =>
                      AbrirVentanaParams(
                        navigation,
                        'DetallesPagoTarjetaUsu',
                        {banco: res, adeudo: route.params},
                      ),
                  },
                ],
            );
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
    setTimeout(() => {
      setNombre_titular(nombre_titular.toUpperCase());
      const tipo = Number(id_usuario) !== 0 ? 'usuario' : 'contribuyente'; //ver si hay un id_usuario
      if (nombre_titular.trim().length > 0) {
        if (num_tarjeta.trim().length > 0) {
          if (clave_tarjeta.trim().length > 0) {
            if(mesValue){
              if(anioValue){
                const json_envio = {
                  accion: 's_tarjeta',
                  nombre_titular: nombre_titular.toUpperCase(),
                  num_tarjeta: num_tarjeta,
                  mes_exp: mesValue,
                  anio_exp: anioValue,
                  clave_tarjeta: clave_tarjeta,
                  num_tramite: NUM_TRAMITE,
                  referencia: NUM_REFERENCIA,
                  num_solicitud: NUM_SOLICITUD,
                  importe: IMPORTE_TOTAL,
                  plazo_pago: plazo,
                  tipo_pago: 7,
                  usuario_autorizo:
                  tipo === 'contribuyente' ? 0 : Number(id_usuario),
                  id_control: tipo === 'contribuyente' ? 0 : Number(id_control),
                  cobro_contribuyente: tipo === 'contribuyente' ? 'si' : '',
                };
                //console.log("json_envio pago tarjeta: ",JSON.stringify(json_envio));
                let params = {
                  json_envio: JSON.stringify(json_envio), //metemos la informacion en json_envio para los parametros
                };
                post(ordenarParametros(params), cookie);
              } else {
                Alert.alert('Datos Incompletos', 'Año Expiración es un campo obligatorio', [
                {text: 'OK'},
                ]);
              }  
            } else {
            Alert.alert('Datos Incompletos', 'Mes Expiración es un campo obligatorio', [
              {text: 'OK'},
            ]);
          }
          } else {
            Alert.alert('Datos Incompletos', 'Código de seguridad  es un campo obligatorio', [
              {text: 'OK', onPress: () => InputRef3.current.focus()},
            ]);
          }
        } else {
          Alert.alert('Datos Incompletos', 'No. tarjeta es un campo obligatorio', [
            {text: 'OK', onPress: () => InputRef2.current.focus()},
          ]);
        }
      } else {
        Alert.alert('Datos Incompletos', 'Nombre titular es un campo obligatorio', [
          { text: 'OK'},
        ]);
      }
    }, 100);
  };

  const valorTarjeta = (value) => {
    // Mostrar con espacios cada 4 dígitos
    return value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
  };
  
  const TarjetaSinEspacios = (text) => {
    // Elimina espacios del texto ingresado para obtener el valor real
    const tarjetaLimpio = text.replace(/\D/g, '');
    setNum_tarjeta(tarjetaLimpio);
  };

  const alertaConfirmar = () => {
    Alert.alert(
      '¡Atención!',
      'Se va a realizar el cobro ¿Desea continuar?',
      [
        {
          text: 'Cancelar',
        },
        {
          text: 'Aceptar',
          onPress: () => submit()
        },
      ],
      {cancelable: true}
    );
  };

  const menusAbiertos = () => {
    Keyboard.dismiss();
    if (mesOpen) {
      setMesOpen(false);
    }
    if (anioOpen) {
      setAnioOpen(false);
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
      <Header titulo={'Pago con Tarjeta'} backTo={true} icono={'card-outline'} sesion={true} home={true}/>
      <Loading visible={loading} texto={'Enviando...'} />
      
      <KeyboardAwareScrollView
        enableOnAndroid={true}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ alignItems: 'center'}}
        extraScrollHeight={Platform.OS === 'ios' ? 60 : 60}
        ref={scrollViewRef}
      >
        <Pressable style={{flex: 1}} onPress={menusAbiertos}>
          <View style={[styles.form,{ ...(Platform.OS !== 'android' && {zIndex: 20})}]}>
            <Text style={styles.title}>Datos de cobro:</Text>
            <View style={styles.row}>
              <Text style={styles.textLabel}>Referencia: </Text>
              <Text style={styles.textValue}>{NUM_REFERENCIA}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.textLabel}>Importe: </Text>
              <Text style={styles.textValue}>{price(IMPORTE_TOTAL)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.textLabel}>Plazo pago: </Text>
              <Text style={styles.textValue}>{plazo}</Text>
            </View>

            <Text style={styles.title}>Datos de la tarjeta</Text>
            <View style={styles.row}>
              <Text style={styles.textLabel}>Nombre titular:</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Como aparece en la tarjeta"
                placeholderTextColor= {colores.COLOR_4}
                value={nombre_titular}
                onChangeText={text => setNombre_titular(text)}
                returnKeyType={'next'}
                onSubmitEditing={() => {
                  return InputRef2.current?.focus();
                }}
                maxLength={150}
              />
            </View>
            <View style={styles.row}>
              <Text style={styles.textLabel}>No. tarjeta:</Text>
              <TextInput
                style={styles.textInput}
                placeholder="XXXX-XXXX-XXXX-XXXX"
                placeholderTextColor= {colores.COLOR_4} 
                value={valorTarjeta(num_tarjeta)}
                onChangeText={TarjetaSinEspacios}
                ref={InputRef2}
                keyboardType="numeric"
                returnKeyType={'next'}
                onSubmitEditing={() => {
                  return InputRef3.current?.focus();
                }}
                maxLength={19}
              />
            </View>
            <View style={styles.row}>
              <Text style={styles.textLabel}>Código de seguridad:</Text>
              <TextInput
                style={styles.textInput}
                placeholder="XXX"
                placeholderTextColor= {colores.COLOR_4} 
                value={clave_tarjeta}
                onChangeText={text => setClave_tarjeta(text)}  
                ref={InputRef3}
                secureTextEntry={true}
                keyboardType="numeric"
                maxLength={3}
              />
            </View>

            <View style={[styles.row,{...(Platform.OS !== 'android' && {zIndex: 30})}]}>
              <Text style={styles.textLabel}> Mes expiración: </Text>
              <DropDownPicker
                style={{backgroundColor: colores.COLOR_2}}
                listMode="SCROLLVIEW"
                zIndex={3000}
                zIndexInverse={1000}
                open={mesOpen}
                setOpen={setMesOpen}
                value={mesValue}
                setValue={setMesValue}
                items={mesData}
                setItems={setMesData}
                maxHeight={130}
                placeholder="Seleccione..."
                containerStyle={{height: 45, width: '60%'}}
                itemStyle={{justifyContent: 'flex-start'}}
                dropDownContainerStyle={{ backgroundColor: colores.COLOR_3}}
                textStyle={{ color: colores.TEXTO }}
                labelStyle={{ color: colores.TEXTO }}
                selectedItemLabelStyle={{ fontWeight: 'bold' }}
                onOpen={() => {
                  setAnioOpen(false);
                  Keyboard.dismiss();
                }}
              />
            </View>
            
            <View style={[styles.row,{...(Platform.OS !== 'android' && {zIndex: 20}), marginTop: 25}]}>
              <Text style={styles.textLabel}> Año expiración: </Text>
              <DropDownPicker
                style={{backgroundColor: colores.COLOR_2}}
                listMode="SCROLLVIEW"
                zIndex={2000}
                zIndexInverse={2000}
                open={anioOpen}
                value={anioValue}
                items={anioData}
                setOpen={setAnioOpen}
                setValue={setAnioValue}
                setItems={setAnioData}
                maxHeight={120}
                placeholder="Seleccione..."
                containerStyle={{height: 40, width: '60%'}}
                itemStyle={{justifyContent: 'flex-start'}}
                dropDownDirection="DOWN" 
                dropDownContainerStyle={{ backgroundColor: colores.COLOR_3 }}
                textStyle={{ color: colores.TEXTO }}
                labelStyle={{ color: colores.TEXTO }}
                selectedItemLabelStyle={{ fontWeight: 'bold' }}
                onOpen={() => {
                  setMesOpen(false);
                  Keyboard.dismiss();
                }}
              />
            </View>

            <View style={styles.elements}>
              <Boton
                onPress={alertaConfirmar}
              >
                <Text style={styles.textButton}>PAGAR</Text>
                <Image
                  source={require('../../assets/images/img_pay.png')}
                  resizeMode="stretch"
                  style={styles.image}
                />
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
  form: {
    width: '95%',
    paddingTop: '2%',
    paddingBottom: 90,
  },
  title: {
    color: colores.TEXTO,
    fontWeight: 'bold',
    padding: 6,    
    backgroundColor: colores.COLOR_3,
    opacity: 0.6,
  },
  row:{
    margin: 3,
    paddingLeft: '5%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  textLabel: {
    color: colores.TEXTO,
    width: '30%',
    fontSize: 16,
    margin: 5,
  },
  textValue: {
    color: colores.TEXTO,
    width: '60%',
    fontSize: 16,
    margin: 5,
  },
  textInput: {
    borderBottomColor: colores.BASE_1,
    borderBottomWidth: 2,
    width: '60%',
    color: colores.TEXTO,
    marginRight: '5%',
    fontSize: 15,
    margin: 7,
  },
  elements: {
    paddingTop: '15%',
    alignItems: 'center'
  },
  textButton: {
    paddingRight: 20,
    fontWeight: 'bold',
    color: '#FFF'
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  image: {
    width: '60',
    height:'45',
    tintColor: '#FFFFFF'
  },
});

export default PagoTarjetaUsu;
