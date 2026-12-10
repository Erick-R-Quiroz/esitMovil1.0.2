/*
 *--------------------* AvisoPrivacidad.jsx *-----------------------*
 * Desc: Abre una ventana web para ver el aviso de privacidad.      *
 * Fecha: 16/07/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {} from 'react';
import {View,StyleSheet,Image} from 'react-native';
import {WebView} from 'react-native-webview';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { goBackVentana } from '../navigation/NavigationUtils';


const AvisoPrivacidad = () => {
    const navigation = useNavigation();

    return (
      <View style={{flex: 1}}>
        <Image
          source={require('../assets/images/header.png')}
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
            uri: 'https://portaltributario.hidalgo.gob.mx/Aviso_de_Privacidad.html',
          }}
          //no se puede navegar en otras paginas
          //javaScriptEnabled={false}
          //onShouldStartLoadWithRequest={() => false}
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

export default AvisoPrivacidad;
