/*
 *------------------------* Boton.jsx *----------------------------*
 * Desc: Boton generico para las pantallas                          *
 * Fecha: 08/07/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { height, width } from 'react-native-dimension';
import TemaColor from '../../hooks/TemaColor';


const Boton = ({
    containerStyle, //que estilo tiene en la pantalla padre
    botonStyle, //estilo extra del boton
    onPress, //accion que hay cuando se preciona
    children, //imagenes, texto que tiene dentro
}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);


  return (
    <Pressable 
      style={({ pressed }) => [
        containerStyle,
        { opacity: pressed ? 0.8 : 1 }
      ]}
      onPress={onPress}
    >
      <View style={[styles.button, botonStyle]}>
        <View style={styles.innerContent}>
          {children}
        </View>
      </View>
    </Pressable>
  );
};

const createStyles = (colores) => StyleSheet.create({
  button: {
    justifyContent: 'center',
    width: width(70),
    height: height(7),
    alignItems: 'center',
    flexDirection: 'column',
    backgroundColor: colores.BASE_2,
    borderColor: colores.BASE_3,
    borderWidth: 1,
    borderRadius: 30,
    shadowOffset: {width: 1, height: 1},
    shadowRadius: 0,
    shadowOpacity: 0.5,
  },
  innerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
});

export default Boton;

