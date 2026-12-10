/*
 *------------------------* Zoom.jsx *------------------------------*
 * Desc: Poder manejar el tamaño de inocos y letras en el           *
 * menu principal                                                   *
 * Fecha: 07/07/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Valores mínimos y máximos
const tamano_minimo = 45;
const tamano_maximo = 85;
const letra_minimo = 15;
const letra_maximo = 18;

export function Zoom() {
  const [botonTamano, setBotonTamano] = useState();
  const [letraTamano, setLetraTamano] = useState();

  //Va al AsyncStorage y toma los valores, si no hay utiliza los predeterminados.
  useEffect(() => {
    const loadZoom = async () => {
      try {
        const storedButtonSize = await AsyncStorage.getItem('buttonSize');
        const storedFontSize = await AsyncStorage.getItem('fontSize');

        if (storedButtonSize) {
          const parsedButton = JSON.parse(storedButtonSize);
          setBotonTamano(parsedButton);
        }else {
          setBotonTamano(60);
        }

        if (storedFontSize) {
          const parsedFont = JSON.parse(storedFontSize);
          setLetraTamano(parsedFont);
        }else {
          setLetraTamano(16);
        }
      } catch (error) {
        //console.error('Error cargando valores desde AsyncStorage:', error);
      }
    };

    loadZoom();
  }, []);

  //Si los valores son diferentes a null, guarda los valores en AsyncStorage.
  useEffect(() => {
    if(botonTamano,letraTamano != null){
      AsyncStorage.setItem('buttonSize', JSON.stringify(botonTamano));
      AsyncStorage.setItem('fontSize', JSON.stringify(letraTamano));
    }
  }, [botonTamano, letraTamano]);

  // Funciones para aumentar el tamaño, manda ButtonSize y FontSize a los botones.
  function acercarZoom() {
    setBotonTamano(prev => Math.min(prev + 15, tamano_maximo));
    setLetraTamano(prev => Math.min(prev + 1, letra_maximo));
  };

  // Funciones para disminuir el tamaño, manda ButtonSize y FontSize a los botones.
  function alejarZoom() {
    setBotonTamano(prev => Math.max(prev - 15, tamano_minimo));
    setLetraTamano(prev => Math.max(prev - 1, letra_minimo));
  };

  return {
    botonTamano,
    letraTamano,
    acercarZoom,
    alejarZoom,
  };
}

