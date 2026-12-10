/*
 *-----------------------------* Review.jsx *-----------------------*
 * Desc: Abre los enlaces pertinentes para calificar la aplicacion  *
 * Fecha: 17/07/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/
import { Platform, Linking, Alert } from 'react-native';

export const Review = () => {
  const androidReview = 'com.esitmovil';
  const iOSReview = '1443970983'

  const url = Platform.select({
    android: `market://details?id=${androidReview}`,
    ios: `itms-apps://apps.apple.com/app/id${iOSReview}?action=write-review`
  });

  Linking.canOpenURL(url).then((response) => {
    if (response) {
        return Linking.openURL(url);
    } else {
        Alert.alert('No compatible', 'Este dispositivo no puede abrir la tienda.');
    }
  }).catch((err) => console.error('Error'));
};
