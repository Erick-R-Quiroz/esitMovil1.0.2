/*
 *---------------------* VentanaPago.jsx *--------------------------*
 * Desc: Ventana que abre las url para pagar con tarjeta            *
 * Fecha: 27/08/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {} from 'react';
import {View} from 'react-native';
import {WebView} from 'react-native-webview';

const VentanaPago = ({route}) => {
  const url = route.params.url;
    return (
      <View style={{flex: 1}}>
        <WebView style={{flex: 1}} source={{uri: url}} />
      </View>
    );
}

export default VentanaPago;
