/*
 *--------------------------* Camara.jsx *--------------------------*
 * Desc: Abre la camara y se toma una foto                          *
 * Fecha: 20/10/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState} from 'react';
import {
  View,
  Modal,
  StyleSheet,
  ImageBackground
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useIsFocused} from '@react-navigation/native';
import {Camera, useCameraDevices} from 'react-native-vision-camera';
import TemaColor from './TemaColor';
import Loading from '../src/components/Loading';


const Camara = ({visible, cerrar, seleccionar, scroll}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [camera, setCamera] = useState(null);
  const [flash, setFlash] = useState('off');
  const [colorFlash, setColorFlash] = useState(colores.GRIS);
  const [imagen, setImagen] = useState(null); //La ultima foto capturada
  const [loading, setLoading] = useState(false);

  const isFocused = useIsFocused(); //Para avisar que la camara esta activa
  const devices = useCameraDevices(); //Consigue dispositivos
  const device = devices[0]; //Ir al primer dispositivo (Camara Trasera)

//----
  const tomarFoto = async () => {
    //funcion que toma la foto
    if (camera) {
      setLoading(true);
      const options = {flash: flash};
      const data = await camera.takePhoto(options);
      return setImagen(data), setLoading(false);
    }
  };
//----

  return (
  <Modal visible={visible} style={{flex: 1, backgroundColor: '#FFFFFF'}}>
    <Loading visible={loading} texto="Tomando foto..." />
    <View style={styles.arrowBack}>
      <Icon
        name="arrow-back-sharp"
        size={36}
        color='#FFFFFF'
        onPress={() => {
          setImagen(null);
          cerrar();
        }}
      />
    </View>

    {imagen ? (
    <View style={{flex: 1}}>
      <ImageBackground
        style={{flex: 1}}
        source={{uri: 'file://' + imagen.path}}
      />
      <View style={styles.submenu}>
        <Icon
          name="reload"
          color= '#FFFFFF'
          size={33}
          onPress={() => setImagen(null)}
        />
        <Icon
          name="checkmark-circle-outline"
          color= '#08EB0B'
          size={37}
          onPress={() => {
            setImagen(null);
            seleccionar(imagen);
            setTimeout(() => {
              scroll
            }, 100);
          }}
        />
      </View>
    </View>
    ) : (
      <View style={{flex: 1}}>
          <Camera
            style={{flex: 1}}
            ref={ref => setCamera(ref)}
            device={device}
            isActive={isFocused}
            flash={flash}
            photo={true}
            enableZoomGesture={true}
          />
        <View style={styles.submenu}>
          <Icon
            name="camera"
            color = '#FFFFFF'
            size={33}
            onPress={() => tomarFoto()}
          />
          <Icon
            name="flash"
            color={colorFlash}
            size={33}
            onPress={() => {
              if (flash === 'on') {
                setFlash('off');
                setColorFlash(colores.GRIS);
              } else {
                setFlash('on');
                setColorFlash('#F2C80C');
              }
            }}
          />
        </View>
      </View>
    )}
  </Modal>
  );
};

const createStyles = (colores) => StyleSheet.create({
  arrowBack:{
    position: 'absolute',
    top: '3%',
    left: '3%',
    zIndex: 20,
    padding: 2,
    backgroundColor: colores.BASE_4
  },
  submenu: {
    width: '100%',
    height: '14%',
    bottom: 0,
    left: 0,
    right: 0,
    position:'absolute',
    flexDirection:'row',
    alignItems:'center',
    justifyContent:'space-around',
    backgroundColor: colores.BASE_4
  },
});

export default Camara;