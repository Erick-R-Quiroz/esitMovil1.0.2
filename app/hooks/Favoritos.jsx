/*
 *----------------------* Favoritos.jsx *---------------------------*
 * Desc: Maneja los favoritos y las funciones para el modal y       *
 * submenu de favoritos                                             *
 * Fecha: 28/07/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';


export function Favoritos() {
  const [favoritos, setFavoritos] = useState({});

  // Cargar favoritos desde AsyncStorage al inicio (si hay valores)
  useEffect(() => {
    const cargarFavoritos = async () => {
      try {
        const favoritosStorage = await AsyncStorage.getItem('favoritos');
        if (favoritosStorage !== null) {
          const parseFavoritos = JSON.parse(favoritosStorage);
          //console.log('CARGARFAVORITOS:', parseFavoritos);
          setFavoritos(parseFavoritos);
        }
      } catch (error) {
        //console.error('Error al cargar el favoritos', error);
      }
    };
    cargarFavoritos();
  }, []);

  //cargar el valor de favoritos en storage cada que favoritos cambia
  useEffect(() => {
    if(favoritos!= null){
      AsyncStorage.setItem('favoritos', JSON.stringify(favoritos));
    }
    //console.log('FAVORITOSCAMBIO!:', favoritos);
  }, [favoritos]);

  //Se agrega a la lista la ventana en favoritos
  function actualizarFavoritos(palabra,accion) {
    const NuevosFavoritos = { ...favoritos };
    if (NuevosFavoritos[palabra]) {
      delete NuevosFavoritos[palabra];
    } else {
      NuevosFavoritos[palabra] = {
        nombre: palabra,
        accion: accion
      };
    }
    setFavoritos(NuevosFavoritos);
  };

  return {
    actualizarFavoritos,
    favoritos,
  };
}