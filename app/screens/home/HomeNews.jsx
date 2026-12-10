/*
 *------------------------* HomeNews.jsx *--------------------------*
 * Desc: Barra inferior de noticias recientes                       *
 * Fecha: 23/06/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {} from 'react';
import {
  Text,
  View,
  Alert,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AbrirVentanaParams } from '../../navigation/NavigationUtils';
import AutoScroll from '@homielab/react-native-auto-scroll';
import TemaColor from '../../hooks/TemaColor';


const HomeNews = ({ texto, url, menuAbierto}) => {
  const navigation = useNavigation();
  const colores = TemaColor();
  const styles = createStyles(colores);
  const extra = texto.length > 55 ? (texto.length - 55) * 180 : 0; //Controla la velocidad del texto


  const abrirUrl = () => {
    /*if (url != ''){
      AbrirVentanaParams(
        navigation,
        'Noticias',
        {url: url},
      );
    }*/
  }

  return (
    <View style={styles.container}>
      <Pressable 
        onPress={() => {
          menuAbierto('');
          abrirUrl();
        }}
      >
        <AutoScroll
          key = {extra}
          style={styles.scroll}
          duration={9000 + extra}
          delay={2500}
          endPaddingWidth={50}
        >
          <Text style={styles.text}>{texto}</Text>
        </AutoScroll>
      </Pressable>
    </View>
  );
}

const createStyles = (colores) => StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderColor: colores.BASE_3,
    zIndex: 20,
  },
  scroll: {
    backgroundColor: colores.BASE_2,
    width: '100%',
    padding: 3,
  },
  text: {
    color: colores.BASE_3,
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default HomeNews;
