/*
 *--------------------------* ClaveAcceso.jsx *-----------------------*
 * Desc: Abre una ventana web para ver la ubicación de las oficinas.  *
 * Fecha: 12/11/2025                                                  *
 * Autor: ERQB                                                        *
 * -------------------------------------------------------------------*
*/

import React, {useEffect,useState} from 'react';
import {View,StyleSheet,Image} from 'react-native';
import {WebView} from 'react-native-webview';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { goBackVentana } from '../navigation/NavigationUtils';


const ClaveAcceso = () => {
    const navigation = useNavigation();
    const [key, setKey] = useState(0);

  useEffect(() => {
    const recargar = navigation.addListener('focus', () => {
      setKey(prev => prev + 1);
    });
    return recargar;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
        key={key}
        source={{
          uri: 'https://esit.hidalgo.gob.mx/eSIT/oficinaVirtual/P1_mov_padron/oficina_virtual/c_oficina_virtual_ss.jsp?cve_ruts=SFP/SFP/A9000#contacto_ov',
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

export default ClaveAcceso;
