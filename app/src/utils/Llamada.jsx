/*
 *----------------------------* Llamada.jsx *-----------------------*
 * Desc: Direcciona a llamar al numero de contacto                  *
 * Fecha: 17/07/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React from 'react';
import {Alert , Linking } from 'react-native';

export const Llamada = async () => {
  const numero = '8007377383';
  const url = `tel:${numero}`;

  const puedeAbrir = await Linking.canOpenURL(url);
  if (puedeAbrir) {
    Linking.openURL(url);
  } else {
    Alert.alert('No compatible','No se pudo abrir la aplicación de llamadas. Contacto: 800 737 7383.');
  }
};
