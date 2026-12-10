/*
 *-----------------------------* HomeHeader.jsx *-------------------*
 * Desc: Header del menu principal                                  *
 * Fecha: 23/06/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useRef,useState,useEffect} from 'react';
import {
  Text,
  View,
  Alert,
  Image,
  Modal,
  Keyboard,
  Platform,
  TextInput,
  Pressable,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { useDispatch,useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { AutocompleteDropdownContextProvider, AutocompleteDropdown} from 'react-native-autocomplete-dropdown';
import TemaColor from '../../hooks/TemaColor';
import Boton from '../../src/components/Boton';
import Loading from '../../src/components/Loading';
import { url_esit } from '../../constants/conexion';
import { modificarDatos } from '../../store/reducers';
import { ordenarParametros } from '../../src/utils/Funciones';
import { AbrirVentana, ResetearVentana, AbrirVentanaParams } from '../../navigation/NavigationUtils';
import { ReemplazarVentana } from '../../navigation/NavigationUtils';



const HomeHeader = ({ menuAbierto, tareas,mensajes,setMensajes,controlMenuHeader,sesion }) => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [tareaSeleccionada, setTareaSeleccionada] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalInfo, setModalInfo] = useState(false);
  const [modalSesion, setModalSesion] = useState(false);
  const [botonSesion, setBotonSesion] = useState(true);
  const [loading, setLoading] = useState(false);
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [verUsuario, setVerUsuario] = useState(true);
  const [verClave, setVerClave] = useState(true);

  const InputRef1 = useRef(null);
  const InputRef2 = useRef(null);

  const nombre = useSelector((state) => state.sesion.nombre);
  const area = useSelector((state) => state.sesion.area);
  
//----
  //Va a la ventana seleccionada en la barra de buscar
  useEffect(() => {
    if (tareaSeleccionada != null){
      controlMenuHeader.current?.clear(); 
      AbrirVentana(navigation,tareaSeleccionada.accion);
    }
  }, [controlMenuHeader, navigation, tareaSeleccionada]);

  //Borrar los datos si se cierra la ventana de Iniciar Sesion 
  useEffect(() => {
    setUsuario('');
    setClave('');
    setVerUsuario(true);
    setVerClave(true);
  },[modalVisible])


  const sesionInvalida = (cuenta) => {
    //pasa los parametros a _post
    let params = {
      peticion: 'movil',
    };
    setModalSesion(false);
    //PENDIENTE (CERRAR SESION)
    setLoading(true);
    cerrarSesion(ordenarParametros(params), '',cuenta);
  };

  const cerrarSesion = (params, sesion_id,cuenta) => {
    //metodo post para cerrar sesion
    fetch(url_esit + '/eSIT/P9_inicio/sesion/c_cerrar_sesion.jsp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        //Cookie: sesion_id,
      },
      body: params,
    })
      .then(({res}) => {
        setLoading(false);
        setModalVisible(false);
        {cuenta ? (ResetearVentana(navigation, 'DrawerNavigator')) : null}
      })
      .catch(e => {
        setTimeout(() => {
          setLoading(false);
          Alert.alert(
            'Error de conexión',
            'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
          );
        }, 100);
      });
  };

  const post = (params) => {
    //realiza la peticion post que hace el login de los usuarios
    setLoading(true);
    let url = url_esit + '/eSIT/P9_inicio/teclado/c_teclado_movil.jsp';
    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      },
      body: params,
    })
      .then(response => response.json())
      .then(res => {
        //console.log("Respuesta inicio sesion: ",res);
        setBotonSesion(false);
        setLoading(false);
        setClave('');
        setTimeout(async () => {
          const dataC = res;
          //console.log("Respuesta inicio sesion 2: ",dataC);
          if (dataC.estatus_acceso.toUpperCase() === 'SI') {    
            if (dataC.estatus_sesion.toUpperCase() === 'SI') {
              const data = {
                nombre: dataC.nombre,
                area: dataC.desc_area,
                cookie: '',
                id_control: dataC.id_control,
                id_area: dataC.id_area,
                tipo_persona: dataC.tipo_persona,
                id_usuario: dataC.codigo_estatal,
              };
              dispatch(modificarDatos(data));
              ReemplazarVentana(navigation, 'DrawerNavigatorUsu');
            } else {
              //PENDIENTE1 (CERRAR SESION AUTOMATICAMENTE AL TENER SESION ACTIVA)
              Alert.alert(
                'Atención',
                'Existe una sesión activa. Se cerrará la sesión actual y deberá iniciar sesión nuevamente.',
              );
              sesionInvalida(false);
              setBotonSesion(true);
            }
          } else {
            Alert.alert('Mensaje', dataC.mensaje);
            setBotonSesion(true);
            setVerUsuario(true);
            setVerClave(true);
          }
        }, 1000);
      })
      .catch(error => {
        setLoading(false);
        setTimeout(() => {
          Alert.alert(
            'Error de conexión',
            'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.' +
            error,
          );
          setBotonSesion(true);
        }, 100);
      });
  }

  const submit = () => {
    Keyboard.dismiss();
    //pasa los parametros necesarios a _post
    if (usuario.trim()) {
      if (clave.trim()) {
        let params = {
          i_esc1: usuario.trim(),
          i_bloq_mayus: clave.trim(),
          version: '1.0.2',
        };
        post(ordenarParametros(params));
      } else {
        Alert.alert('Datos incompletos', 'Capture su clave de acceso', [
          {text: 'OK', onPress: () => InputRef2.current.focus()},
        ]);
      }
    } else {
      Alert.alert('Datos incompletos', 'Capture el nombre de usuario', [
        {text: 'OK', onPress: () => InputRef1.current.focus()},
      ]);
    }
  }
//----

  return (
  <View>
    <TouchableWithoutFeedback onPress={() => {
      menuAbierto();
      Keyboard.dismiss();
    }}>
      <ImageBackground
        source={require('../../assets/images/header.png')}
        style={styles.header}
        resizeMode="cover"
      >
        <Loading visible={loading} texto="Enviando..." />
        <Pressable
          style={({ pressed }) => [
            {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
          ]}
          onPress={() => {navigation.openDrawer(); menuAbierto();}}
        >
          <Icon name="menu-outline" size={45} color= {colores.BASE_3} />
        </Pressable>

        <Image
          source={require('../../assets/images/logo_hidalgo.png')}
          style={styles.imagen}
        />

        <AutocompleteDropdownContextProvider>
        <AutocompleteDropdown
          controller={(controller) => (controlMenuHeader.current = controller)}
          dataSet={tareas}
          closeOnSubmit={true}
          closeOnBlur={true}
          clearOnFocus={false}
          onFocus={() => menuAbierto()}
          onSelectItem={setTareaSeleccionada}
          textInputProps={{
            placeholder: 'Buscar...',
            autoCorrect: false,
            autoCapitalize: 'none',
            maxLength: 50,     
            style: { color: colores.TEXTO, fontWeight: 'bold'},
            onSubmitEditing: (event) => {
              const texto = event.nativeEvent.text.toLowerCase().trim();
              if (texto.length < 1){ return; }
              const tareasFiltradas = tareas.filter(item =>
                item.title.toLowerCase().includes(texto)
              );
              if (tareasFiltradas.length > 0) {
                setTareaSeleccionada(tareasFiltradas[0]);
                controlMenuHeader.current?.close();
              }
            },
          }}
          inputContainerStyle={styles.inputContaier}
          suggestionsListContainerStyle={styles.suggestionsListContainer}
          emptyResultText="No hay resultados"
          renderItem={(item) => (
            <View style={{ padding: 10, height: 60 }}>
              <Text style={{ fontSize: 15, color: colores.TEXTO}}>{item.title}</Text>
            </View>
          )}
        />
        </AutocompleteDropdownContextProvider>

      {mensajes === true && (
        <Pressable
          style={({ pressed }) => [
            {marginRight: 3},
            {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }],},
          ]}
          onPress={() => {
            AbrirVentanaParams(navigation,'MensajesPendientesCon',{}
            );
          }} 
        >
          <Image
            source={require('../../assets/images/campana.gif')}
            style={{ width: 40, height: 40}}
          />
        </Pressable>
      )}
      
        <Pressable
          style={({ pressed }) => [
            {paddingLeft: 5},
            {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }],},
          ]}
          onPress={() => {sesion ? (setModalInfo(true)): (setModalVisible(true))}}
        >
          <Icon name="person-circle" size={48} color= {sesion ? ('green'):('white')} />
        </Pressable>
      </ImageBackground>
    </TouchableWithoutFeedback>
    
{/* Modal para iniciar sesion*/}    
    <Modal
      transparent={true}
      animationType="fade"
      visible={modalVisible}
      onRequestClose={() => setModalVisible(false)}
    >
      <TouchableWithoutFeedback
        onPress={() => {
          Keyboard.dismiss();
          setModalVisible(false);
        }}
      >
        <View style={styles.modalBackground}>
          <Pressable onPress={() => {}}   style={[styles.modalContainer,{marginBottom: Platform.OS === 'ios' ? 200 : 0}]}>
            <View style={styles.itemsContainer}>
              <Icon name="key-outline" size={25} color= {colores.BASE_3} />
              <Text style={[styles.title,{color: colores.BASE_3, }]}> Acceso a eSITmovil+</Text>
            </View>
            
            <View style={styles.itemsContainer}>
              <Icon name="person" size={40} color= {colores.BASE_3} />
              <View style={styles.input}>
                <TextInput
                  ref={InputRef1}
                  placeholder="Usuario"
                  style={styles.textInput}
                  value={usuario}
                  onChangeText={text => setUsuario(text)}
                  onSubmitEditing={() => {
                    InputRef2.current?.focus();
                  }}
                  returnKeyType={'next'}
                  secureTextEntry={verUsuario}
                />
                <TouchableOpacity  onPress={() => setVerUsuario(!verUsuario)} style={{paddingHorizontal: 5}}>
                  <Icon name={verUsuario ? 'eye' : 'eye-off'} size={30} color= {colores.BASE_3} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.itemsContainer}>
              <Icon name="key" size={40} color= {colores.BASE_3} />
              <View style={styles.input}>
                <TextInput
                  placeholder="Clave de acceso"
                  style={styles.textInput}
                  ref={InputRef2}
                  value={clave}
                  onChangeText={text => setClave(text)}
                  secureTextEntry={verClave}
                />
                <TouchableOpacity  onPress={() => setVerClave(!verClave)} style={{paddingHorizontal: 5}}>
                  <Icon name={verClave ? 'eye' : 'eye-off'} size={30} color= {colores.BASE_3} />
                </TouchableOpacity>
              </View>
            </View>

            {botonSesion ? (
              <View style={styles.buttonRow}> 
                <Boton
                  containerStyle={{width: '43%'}}
                  botonStyle={{width: '100%', height: 50}}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.text}>Cancelar</Text>
                </Boton>

                <Boton
                  containerStyle={{width: '43%'}}
                  botonStyle={{width: '100%', height: 50}}
                  onPress={() => submit()}
                >
                  <Text style={styles.text}>Enviar</Text>
                </Boton>
              </View>
            ) :
            (<View style={{height: 55}}/>)
            }  
          </Pressable>
        </View>
      </TouchableWithoutFeedback>
    </Modal>

{/* Modal para mostrar informacion del usuario */}
    <Modal
      transparent={true}
      animationType="fade"
      visible={modalInfo}
      onRequestClose={() => setModalInfo(false)}
    >
      <TouchableWithoutFeedback
        onPress={() => {
          Keyboard.dismiss();
          setModalInfo(false);
        }}
      >
        <View style={styles.modalBackground}>
          <Pressable onPress={() => {}} style={[styles.modalContainer,{marginBottom: Platform.OS === 'ios' ? 200 : 0 ,paddingHorizontal: 6, paddingTop: 0}]}>
            <View style={[styles.buttonRow,{ justifyContent: 'flex-end', paddingBottom: 2}]}>
              <TouchableOpacity  onPress={() => {setModalInfo(false)}} >
                <Icon name="close-circle-outline" size={45} color= {colores.BASE_3} />
              </TouchableOpacity>
            </View>
            <View style={styles.itemsContainer}>
              <Icon name="person" size={27} color= {colores.BASE_3} />
              <Text style={styles.titleInfo}>{nombre}</Text>
            </View>
            <View style={styles.itemsContainer}>
              <Icon name="people-circle" size={27} color= {colores.BASE_3} />
              <Text style={styles.titleInfo}>{area ? area : "CONTRIBUYENTE"}</Text>
            </View>
            <View style={[styles.buttonRow,{ justifyContent: 'center',}]}>
              <Boton
                containerStyle={{width: '75%'}}
                botonStyle={{width: '100%', height: 58}}
                onPress={() => {
                  setModalSesion(true);
                  setModalInfo(false);}}
              >
                <Text style={styles.text}>Cerrar Sesión</Text>
              </Boton>
            </View>
          </Pressable>
        </View>
      </TouchableWithoutFeedback>
    </Modal> 

{/*Modal para Confirmar Cerrar Sesion*/}
    <Modal
      transparent={true}
      animationType="fade"
      visible={modalSesion}
      onRequestClose={() => setModalSesion(false)}
    >
      <TouchableWithoutFeedback
        onPress={() => {
          Keyboard.dismiss();
          setModalSesion(false);
        }}
      >
        <View style={styles.modalBackground}>
          <Pressable onPress={() => {}} style={[styles.modalContainer,{marginBottom: Platform.OS === 'ios' ? 200 : 0}]}>
            <View style={styles.itemsContainer}>
              <Text style={[styles.title,{color: colores.BASE_3}]}>¿Desea cerrar sesión?</Text>
            </View>
            <View style={[styles.buttonRow,{ justifyContent: 'space-around'}]}>
              <Boton
                containerStyle={{width: '40%'}}
                botonStyle={{width: '100%', height: 55}}
                onPress={() => sesionInvalida(true)}
              >
                <Text style={styles.text}>SI</Text>
              </Boton>
              <Boton
                containerStyle={{width: '40%'}}
                botonStyle={{width: '100%', height: 55}}
                onPress={() => setModalSesion(false)}
              >
                <Text style={styles.text}>NO</Text>
              </Boton>
            </View>
          </Pressable>
        </View>
      </TouchableWithoutFeedback>
    </Modal> 
  </View>           
  );
}

const createStyles = (colores) => StyleSheet.create({
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 5,
    elevation: 4,
    borderBottomWidth:  3,
    zIndex: 200,
  },
  imagen: {
    width: 48,
    height: 48,
  },
  inputContaier: {
    backgroundColor: colores.COLOR_1,
    borderRadius: 15,
    width: '90%',
  },
  suggestionsListContainer:{
    backgroundColor: colores.COLOR_2,
    maxHeight: 175,
  },
 modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: colores.COLOR_2,
    borderRadius: 10,
    padding: 15,
    elevation: 5,
    marginBottom: 200,
    width: '85%',
    justifyContent: 'flex-end',
  },
  title: {
    color: colores.TEXTO,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  titleInfo: {
    marginLeft: 8,
    color: colores.TEXTO,
    fontSize: 16,
    marginBottom: 30,
    width: '85%',
  },
  text: {
    fontWeight: 'bold',
    color: '#FFF',
    fontSize: 16
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colores.GRIS,
    marginBottom: 10,
    marginLeft: 10,
    paddingHorizontal: 5,
    paddingVertical: 4,
    borderRadius: 5,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems:'center'
  },
  textInput: {
    flex:1,
    color: colores.TEXTO,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 2
  },
  itemsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingBottom: 4,
  },
});

export default HomeHeader;