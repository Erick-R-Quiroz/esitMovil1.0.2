/*
 *-----------------------* Noticias.jsx *---------------------------*
 * Desc: Abre una ventana web para ver los ultimos avisos           *
 * Fecha: 19/12/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {} from 'react';
import {
  View,
  Image,
  Alert,
  StyleSheet,
  } from 'react-native';
import {WebView} from 'react-native-webview';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { goBackVentana } from '../../navigation/NavigationUtils';


const Noticias = ({route}) => {
  const navigation = useNavigation();

    return (
      <View style={{flex: 1}}>
        <Image
          source={require('../../assets/images/header.png')}
          style={styles.header}
          resizeMode="stretch"
        />
        <Icon
          style={styles.icon}
          name="arrow-back-sharp"
          size={40}
          onPress={() => goBackVentana(navigation)}
        />
        <WebView
          source={{
            uri: route.params.url,
          }}
        />
      </View>
    );
}

const styles = StyleSheet.create({
  header:{
    height:'60',
  },
  icon: {
    position: 'absolute',
    color: '#FFFFFF',
    top: 8,
    left: 5,
    zIndex: 99,
  },
});

export default Noticias;
