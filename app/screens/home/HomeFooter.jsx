/*
 *----------------------* HomeFooter.jsx *--------------------------*
 * Desc: Menu footer del Menu principal                             *
 * Fecha: 20/06/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useRef} from 'react';
import {
  Text,
  View,
  Image,
  Pressable,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import TemaColor from '../../hooks/TemaColor';
import { AbrirVentana } from '../../navigation/NavigationUtils';


const HomeFooter = ({menuAbierto,setSubmenuY,sesion,sub1,sub2}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);
  const navigation = useNavigation();

  const botonRefT = useRef(null);
  const botonRefF = useRef(null);

  return (
  <TouchableWithoutFeedback  onPress={() => menuAbierto('')}>
      <View style={styles.container}>
        <Pressable
          ref={botonRefT}
          onPress={() => {menuAbierto('Tamano'),
          botonRefT.current?.measureInWindow((y) => {
            setSubmenuY(y);
          });
          }}
          style={({ pressed }) => [
            {alignItems : 'center'},
            {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
          ]}
        >
          <Image
            source={require('../../assets/images/tamano.png')}
            style={styles.imageIcon}
          />
          <Text style={styles.text}> Tamaño</Text>
        </Pressable>

      {sesion ? (
        <Pressable
          ref={botonRefF}
          onPress={() => {
            menuAbierto('Favoritos');
            botonRefF.current?.measureInWindow((y) => {
              setSubmenuY(y-20);
            });
          }}
          style={({ pressed }) => [
            {alignItems : 'center'},
            {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
          ]}
        >
          <Icon name="heart-outline" size={24} color={colores.TEXTO}/>
          <Text style={styles.text}>Favoritos</Text>
        </Pressable>
      ): (        
        <Pressable
          onPress={() => {AbrirVentana(navigation, 'ConsultaTenencia');menuAbierto('');}}
          style={({ pressed }) => [
            {alignItems : 'center'},
            {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
          ]}
        >
          <Icon name="car-outline" size={24} color={colores.TEXTO} />
          <Text style={styles.text}>Tenencia</Text>
        </Pressable>
      )}


      {!sesion ? (
        <Pressable
          onPress={() => {AbrirVentana(navigation, 'ConsultaPredial'); menuAbierto('');}}
          style={({ pressed }) => [
            {alignItems : 'center'},
            {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
          ]}
        >
          <Icon name="business-outline" size={24} color={colores.TEXTO} />
          <Text style={styles.text}>Predial</Text>
        </Pressable>
      ): (
        sub1 ? (
        <Pressable
          onPress={() => {AbrirVentana(navigation, sub1.accion);menuAbierto('');}}
          style={({ pressed }) => [
            {alignItems : 'center'},
            {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
          ]}
        >
          <Icon name= {sub1.imagen} size={24} color={colores.TEXTO} />
          <Text style={styles.text}>{sub1.title}</Text>
        </Pressable>
        ) : (
          <Pressable
            style={({ pressed }) => [
              {alignItems : 'center'},
              {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
            ]}
          >
            <Icon name="help-circle" size={27} color={colores.TEXTO} />
          </Pressable>
        )
      )}

      {!sesion ? (
        <Pressable
          onPress={() => {AbrirVentana(navigation, 'ConsultaReferencia'); menuAbierto('');}}
          style={({ pressed }) => [
            {alignItems : 'center'},
            {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
          ]}
        >
          <Icon name="receipt-outline" size={24} color={colores.TEXTO} />
          <Text style={styles.text}>Referencias</Text>
        </Pressable>
      ): (
        sub2 ? (
          <Pressable
            onPress={() => {AbrirVentana(navigation, sub2.accion);menuAbierto('');}}
            style={({ pressed }) => [
              {alignItems : 'center'},
              {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
            ]}
          >
            <Icon name={sub2.imagen} size={24} color={colores.TEXTO} />
            <Text style={styles.text}>{sub2.title}</Text>
          </Pressable>
        ) : (
          <Pressable
            style={({ pressed }) => [
              {alignItems : 'center'},
              {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
            ]}
          >
            <Icon name="help-circle" size={27} color={colores.TEXTO} />
          </Pressable>
        )
      )}  
    
    </View>
  </TouchableWithoutFeedback>

  );
}

const createStyles = (colores) => StyleSheet.create({
  container: {
    height: 56,
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: colores.COLOR_1,
    borderColor: colores.BASE_3,
    borderTopWidth: 2,
    borderBottomWidth: 1,
    paddingVertical: 5,
    width: '100%',
    zIndex: 100,
  },
  text: {
    fontSize: 13,
    color: colores.TEXTO,
  },
  imageIcon: {
    width: 24,
    height: 24,
    tintColor: colores.TEXTO,
  }
});

export default HomeFooter;
