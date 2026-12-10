/*
 *-----------------------* HomeModal.jsx *-------------------------*
 * Desc: Modal que se muestra al abrir un elemento con tareas.      *
 * Fecha: 19/06/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {} from 'react';
import {
  View,
  Text,
  Image,
  Alert,
  Pressable,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import TemaColor from '../../hooks/TemaColor';
import { url_esit } from '../../constants/conexion';
import { AbrirVentana } from '../../navigation/NavigationUtils';


const HomeModal = ({ visible,onClose,opciones,menuAbierto,favoritos,actualizarFavoritos,sesion}) => {
  const navigation = useNavigation();
  const colores = TemaColor();
  const styles = createStyles(colores);

//----
  //Si no está visible, no renderiza nada
  if (!visible){
    return null;
  } 

  const listaFavoritos = (title,accion) => {
    Alert.alert(
      "Confirmación",
      "¿Estás seguro de que quieres "+ (favoritos[title] ? "quitar" : "agregar") + " '"+ title + "' de tu lista de favoritos?",
      [
        {
          text: "Cancelar",
        },
        {
          text: "Aceptar",
          onPress: () => actualizarFavoritos(title,accion)
        }
      ],
      { cancelable: true }
    );
  };
//----  

  return (
    <TouchableWithoutFeedback onPress={menuAbierto}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.textSelect}>Seleccione...</Text>
          {opciones.map((opcion) => (
            <View key={opcion.id} >
              <View style={styles.optionModal}>
                <Pressable
                  style={({ pressed }) => [
                    styles.optionModal,
                    {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
                  ]}
                  onPress={() => {
                    onClose();
                    if (opcion.accion) {
                      AbrirVentana(navigation, opcion.accion);
                    }
                  }}
                >
                  <Image source={{ uri: url_esit +"/eSIT/"+ opcion.imagen }} style={styles.buttonImage} />
                  <Text style={styles.text}>{opcion.title}</Text>
                </Pressable>

                {sesion ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.optionModal,
                    {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
                  ]}
                  onPress={() => {
                    listaFavoritos (opcion.title,opcion.accion);
                  }}
                >
                  <Icon name={favoritos[opcion.title] ? "heart" : "heart-outline"} size={32} color={'#32691B'}/>
                </Pressable>
                ): null}
              </View>
              <View style={styles.borderModal} />
            </View>
          ))}
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}

const createStyles = (colores) => StyleSheet.create({
  overlay: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    opacity: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: 55,
    bottom: 50,
    width: '100%',
    zIndex: 60,
  },
  modal: {
    backgroundColor: colores.COLOR_2,
    borderRadius: 10,
    padding: 20,
    paddingTop: 15,
    elevation: 30,
    shadowColor: colores.COLOR_2,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    width: '75%',
    zIndex: 80,
  },
  optionModal: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 8,
  },
  borderModal: {
    borderBottomWidth: 2,
    borderBottomColor: colores.COLOR_3,
    paddingVertical: 3,
  },
  buttonImage: {
    width: 33,
    height: 33,
    marginTop: 15,
    marginBottom: 2,
    marginRight: 17,
    tintColor: colores.ICONOS
  },
  text: {
    width: '61%',
    color: colores.TEXTO,
  },
  textSelect: {
    fontSize: 16,
    fontStyle: 'italic',
    color: colores.TEXTO,
  },  
});

export default HomeModal;
