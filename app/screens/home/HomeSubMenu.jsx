/*
 *----------------------* HomeSubMenu.jsx *-------------------------*
 * Desc: Menu footer del Menu principal                             *
 * Fecha: 20/06/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {} from 'react';
import {
  Text,
  View,
  Image,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import TemaColor from '../../hooks/TemaColor';
import { AbrirVentana } from '../../navigation/NavigationUtils';


const HomeSubMenu = ({menuF, menuAbierto,submenuY, acercarZoom, alejarZoom,favoritos,actualizarFavoritos,tareas}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);
  const navigation = useNavigation();

//----  
  const listaFavoritos = (title,accion) => {
      Alert.alert(
        "Confirmación",
        "¿Estás seguro de que quieres quitar '"+ title + "' de tu lista de favoritos?",
        [
          {
            text: "Cancelar",
          },
          {
            text: "Aceptar",
            onPress: () => {actualizarFavoritos(title,accion), menuAbierto('')}
          }
        ],
        { cancelable: true }
      );
  };
//----

  return (
  <TouchableWithoutFeedback  onPress={() => menuAbierto('')}>
    <View style={[styles.container,{left: submenuY - 15,}]}>
      {menuF === 'Favoritos' && (
        <View style={[styles.submenu,{width: 220}]}>
          <ScrollView >
            {Object.keys(favoritos).length === 0 ? (
              <Text style={[styles.textFavorites,{padding: 4}]}>Sin favoritos aún...</Text>
            ) : 
            (Object.entries(favoritos).map(([key,value]) => (
            <View key={key}> 
              <View style={styles.itemsFavorites}>
                <Pressable
                  onPress={() => {
                    const FavoritoNoDisponible = tareas.every(item => item.accion !== value.accion);
                    if (FavoritoNoDisponible) {
                      Alert.alert(
                        'Alerta',
                        'Esta opción no se encuentra disponible.',
                      );
                    } else {
                      AbrirVentana(navigation, value.accion);
                      menuAbierto('');
                    }
                  }}
                  style={({ pressed }) => [
                    {maxWidth: 180},
                    {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
                  ]}
                >
                  <Text style={styles.textFavorites}>{value.nombre}</Text>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [
                    {width: 30},
                    {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
                  ]}
                  onPress={() => {
                    listaFavoritos(value.nombre,value.title);
                  }}
                >
                  <Icon name="heart" size={25} color={'#32691B'}/>
                </Pressable>
              </View>
            <View style={styles.line}/>
            </View>
            )))}
          </ScrollView>
        </View>
      )}
      {menuF === 'Tamano' && (
        <View style={[styles.submenu,{width: 65}]}>
          <Pressable
            onPress={() => acercarZoom()}
            style={({ pressed }) => [
              {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
            ]}
          >
            <View style={styles.touchArea}>
              <Image
                source={require('../../assets/images/btn_lupa_mas.png')}
                style={styles.imageSubmenu}
              />
            </View>
          </Pressable>  
          <View style={styles.line}/>
          <Pressable
            onPress={() => alejarZoom()}
            style={({ pressed }) => [
              {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
            ]}
          >
            <View style={styles.touchArea}>
              <Image
                source={require('../../assets/images/btn_lupa_menos.png')}
                style={styles.imageSubmenu}
              />
            </View>
          </Pressable>
        </View>
      )}
    </View>  
  </TouchableWithoutFeedback>
  );
}

const createStyles = (colores) => StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 300,
    bottom: 100,
  },
  submenu: {
    bottom: 0,
    maxHeight: 140,
    maxWidth: 220,
    backgroundColor: colores.COLOR_2,
    borderRadius: 10,
    shadowColor: '#000000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  textFavorites: {
    width: 185,
    padding: 10,
    fontSize: 16,
    color: colores.TEXTO,
  },
  imageSubmenu: {
    width: 35,
    height: 35,
    alignItems: 'center',
    tintColor: colores.TEXTO
  },
  touchArea: {
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: {
    height: 1,
    alignSelf: 'center',
    backgroundColor: '#ccc',
    width: '95%',
  },
  itemsFavorites: {
    justifyContent:'space-between',
    alignItems: 'center',
    flexDirection: 'row',
    width: 220,
  },
});

export default HomeSubMenu;