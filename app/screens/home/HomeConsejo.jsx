/*
*------------------------* HomeConsejo.jsx *-----------------------*
* Desc: Boton y ventana de consejos del menu principal             *
* Fecha: 09/07/2025                                                *
* Autor: ERQB                                                      *
* -----------------------------------------------------------------*
*/

import React, { useState, useEffect, useRef } from 'react';
import { View, Text,Image,Pressable, StyleSheet} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

import TemaColor from '../../hooks/TemaColor';
import { url_esit } from '../../constants/conexion';


const HomeConsejo = ({menuF,setMenuF,consejos}) => {
  const colores = TemaColor();
  const [indiceConsejo, setIndiceConsejo] = useState(-1);
  const [consejo, setConsejo] = useState('');
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(visible);
  const ocultarMenuTiempo = useRef(null);
  const consejosRef = useRef(consejos);

//----  
  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  useEffect(() => {
    consejosRef.current = consejos;
  }, [consejos]);

  //Se cambia el indice y se muestra el consejo
  const mostrarConsejo = () => {
  const lista = consejosRef.current;
  if (!lista || lista.length === 0) {
    return;
  }
    const indice = (indiceConsejo + 1) % consejosRef.current.length;
    setIndiceConsejo(indice);
    setConsejo(consejosRef.current[indice]);
    setVisible(true);
  };

  //Cuando el consejo automatico esta abierto, espera 5 segundos para cerrarlo
  const mostrarConsejoAutomatico = () => {
      mostrarConsejo();
      ocultarMenuTiempo.current = setTimeout(() => {
        setVisible(false);
      }, 5000);
  };

  //Ocultar y mostrar el consejo
  const onPressBoton = () => {
    if (visible) {
      setVisible(false);
    } else {
        if(menuF !== ''){
            setMenuF('');
        }  
      mostrarConsejo();
      if (ocultarMenuTiempo.current) {
        clearTimeout(ocultarMenuTiempo.current);
      }
    }
  };

  //Cuando el consejo no esta visible, iniciar contador para consejo automatico
  useEffect(() => {
    let timeout;
    if (!visible && menuF === '') {
      timeout = setTimeout(() => {
        mostrarConsejoAutomatico();
      }, 40000);
    }
    return () => {
      if (timeout) clearTimeout(timeout);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible,menuF]);

  //Si el submenu se abre, los consejos se cierran
  useEffect(() => {
    if(menuF !== ''){
      if (visible) {
        setVisible(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuF]);
//----

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onPressBoton}  
          style={({ pressed }) => [
            {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
          ]}
      >
         <Icon name="help-circle" size={50} color={colores.BASE_1}/> 
      </Pressable>
      {visible && (
        <Pressable
          onPress={() => setVisible(false)}
        >
          <View style={styles.containerConsejo}>
            <Text style={styles.textConsejo}>{consejo.texto}</Text>
            <Image
              source={{ uri: url_esit +"/eSIT/P9_configuracion/Imagenes/movil/"+ consejo.icono}}
              style={styles.iconConsejo}
            />
          </View>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row-reverse',
    position: 'absolute',
    bottom: 93,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 40,
  },
  containerConsejo: {
    height: '80%',
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#C4C4C4',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
    alignItems: 'center',
  },
  textConsejo: {
    marginLeft: 5,
    maxWidth: 165,
    flexShrink: 1,
    color: 'black',
    fontSize: 11,
  },
  iconConsejo: {
    color: 'black',
    fontWeight: 'bold',
    width: 25,
    height: 25,
    marginLeft: 5,
    marginRight: 7,
  },
});

export default HomeConsejo;