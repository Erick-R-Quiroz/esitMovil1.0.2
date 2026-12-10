/*
 *------------------------* Header.jsx *----------------------------*
 * Desc: Header generico para pantallas                             *
 * Fecha: 28/06/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState} from 'react';
import {
  View,
  Text,
  Modal,
  Alert,
  Platform,
  Keyboard,
  Pressable,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import Boton from './Boton';
import TemaColor from '../../hooks/TemaColor';
import { url_esit } from '../../constants/conexion';
import { ordenarParametros } from '../utils/Funciones';
import {goBackVentana, ResetearVentana, RegresarVentanaInicio} from '../../navigation/NavigationUtils';


//BackTo para regresar a la pantalla anterior
//Icon para personalizar el icono
//Titulo para personalizar el titulo
//Home para ver el icono de home
//Sesion para ver si hay sesion iniciada y habilitar boton 
const Header = ({backTo,icono,titulo,home,sesion}) => {
  const navigation = useNavigation();
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [modalInfo, setModalInfo] = useState(false);
  const [modalSesion, setModalSesion] = useState(false);

  const nombre = useSelector((state) => state.sesion.nombre);
  const area = useSelector((state) => state.sesion.area);
  

  const sesionInvalida = (cuenta) => {
    //pasa los parametros a _post
    let params = {
      peticion: 'movil',
    };
     setModalSesion(false);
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
        {cuenta ? (ResetearVentana(navigation, 'DrawerNavigator')) : null}
      })
      .catch(e => {
        setTimeout(() => {
          Alert.alert(
            'Error de conexión',
            'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
          );
        }, 100);
      });
  };

  return (
  <View>
    <ImageBackground
      source={require('../../assets/images/header.png')}
      defaultSource={require('../../assets/images/header.png')}
      style={styles.header}
      resizeMode="cover"
    >
      <View style={styles.textIzq}>
        {backTo && (
          <Icon
            name="arrow-back-sharp"
            size={33}
            color="white"
            onPress={() => {
              Keyboard.dismiss();
              setTimeout(() => { 
                goBackVentana(navigation);
              }, 100);
            }}
            style={{ marginRight: 8}}
          />
        )}
        <Icon
          name={icono || 'briefcase'}
          size={35}
          color="white"
          style={{ marginRight: 5 }}
        />
        <Text
          numberOfLines={2}
          ellipsizeMode="tail"
          style={styles.text}
        >
          {titulo || 'eSITMovil+'}
        </Text>
      </View>

      <View style={styles.iconDer}>
        {home && (
        <Icon
          name="home"
          size={38}
          color="white"
          style={{ marginRight: 10 }}
          onPress={() => {
            Keyboard.dismiss();
            setTimeout(() => { 
              RegresarVentanaInicio(navigation);
            }, 100);
          }}
        />
        )}
        {sesion && (
        <Icon
          name="person-circle"
          size={44}
          color="green"
          onPress={() => {
            Keyboard.dismiss();
            setModalInfo(true);
          }}
        />
        )}
      </View>
    </ImageBackground>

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
          <Pressable onPress={() => {}} style={[styles.modalContainer,{marginBottom: Platform.OS === 'ios' ? 200 : 0 ,paddingHorizontal: 6}]}>
            <View style={[styles.buttonRow,{ justifyContent: 'flex-end',paddingBottom: 2}]}>
              <TouchableOpacity  onPress={() => {setModalInfo(false)}} >
                <Icon name="close-circle-outline" size={45} color= {colores.BASE_3} />
              </TouchableOpacity>
            </View>
            <View style={styles.itemsContainer}>
              <Icon name="person" size={27} color= {colores.BASE_3} />
              <Text style={styles.titleInfo}>  {nombre}</Text>
            </View>
            <View style={styles.itemsContainer}>
              <Icon name="people-circle" size={27} color= {colores.BASE_3} />
              <Text style={styles.titleInfo}>  {area ? area : "CONTRIBUYENTE"}</Text>
            </View>
            <View style={[styles.buttonRow,{ justifyContent: 'center'}]}>
              <Boton
                containerStyle={{width: '75%'}}
                botonStyle={{width: '100%', height: 58}}
                onPress={() => {
                  setModalSesion(true);
                  setModalInfo(false);}}
              >
                <Text style={{fontWeight: 'bold', color: '#FFF', fontSize: 16}}>Cerrar Sesión</Text>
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
                containerStyle={{width: '42%'}}
                botonStyle={{width: '100%', height: 55}}
                onPress={() => sesionInvalida(true)}
              >
                <Text style={{fontWeight: 'bold', color: '#FFF', fontSize: 16}}>SI</Text>
              </Boton>
              <Boton
                containerStyle={{width: '42%'}}
                botonStyle={{width: '100%', height: 55}}
                onPress={() => setModalSesion(false)}
              >
                <Text style={{fontWeight: 'bold', color: '#FFF', fontSize: 16}}>NO</Text>
              </Boton>
            </View>
          </Pressable>
        </View>
      </TouchableWithoutFeedback>
    </Modal> 
  </View>  
  );
};

const createStyles = (colores) => StyleSheet.create({
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    zIndex: 200,
  },
  text: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 15,
    flexShrink: 1,
  },
  textIzq: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
  },
  iconDer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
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
  itemsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingBottom: 5,
  },
  titleInfo: {
    marginLeft: 8,
    color: colores.TEXTO,
    fontSize: 16,
    marginBottom: 30,
    width: '85%',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 5
  },
  title: {
    color: colores.TEXTO,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
});

export default Header;
