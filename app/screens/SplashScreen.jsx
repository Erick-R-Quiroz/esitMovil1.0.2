/*
 *-----------------------------* SplashScreen.jsx *-----------------*
 * Desc: Pantalla de presentación del la aplicación eSITmovil+      *
 * Fecha: 13/06/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

 import React,{ useEffect} from 'react';
import {View, Image,StyleSheet} from 'react-native';
import {height, width} from 'react-native-dimension';
import { useNavigation } from '@react-navigation/native';

import TemaColor from '../hooks/TemaColor';
import { ReemplazarVentana } from '../navigation/NavigationUtils';

const SplashScreen = () => {
  const navigation = useNavigation();
  const colores = TemaColor();
  const styles = createStyles(colores);

//----
  useEffect(() => {
    //Esperar 2 segundos para la siguiente pantalla
    setTimeout(() => {
      ReemplazarVentana(navigation,'DrawerNavigator',{});
    }, 2000);
  }, [navigation]);
//----

  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/images/splash.png')}
        resizeMode="contain"
        style={styles.image}
      />
    </View>
  );
}

const createStyles = (colores) => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colores.BASE_2,
  },
  image: {
    width: width(100),
    height: height(95),
  },
});

export default SplashScreen;
