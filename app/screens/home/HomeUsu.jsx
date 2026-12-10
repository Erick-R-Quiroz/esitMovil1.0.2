/*
 *--------------------------* HomeUsu.jsx *-------------------------*
 * Desc: Menu principal de la aplicacion eSITmovil+                 *
 * Fecha: 09/09/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, { useState, useRef, useEffect} from 'react';
import {
  Text,
  View,
  Alert,
  Image,
  Keyboard,
  Pressable,
  StyleSheet,
  ScrollView,
  Dimensions,
  ImageBackground,
  TouchableWithoutFeedback,
} from 'react-native';
import { useSelector } from 'react-redux';
import { runOnJS } from 'react-native-reanimated';
import { height, width } from 'react-native-dimension';
import { AbrirVentana } from '../../navigation/NavigationUtils';
import { GestureHandlerRootView, GestureDetector, Gesture } from 'react-native-gesture-handler';

import HomeNews from './HomeNews';
import HomeModal from './HomeModal';
import HomeFooter from './HomeFooter';
import HomeSubMenu from './HomeSubMenu'
import HomeHeader from './HomeHeader';
import HomeConsejo from './HomeConsejo';
import { Zoom } from '../../hooks/Zoom';
import TemaColor from '../../hooks/TemaColor';
import { Favoritos } from '../../hooks/Favoritos';
import { url_esit } from '../../constants/conexion';
import { ordenarParametros } from '../../src/utils/Funciones';
import {PruebaBotones, MenuPrincipal} from '../../src/api/ValoresHome';


const HomeUsu = ({ navigation }) => {
  const [modal, setModal] = useState(false); //Visibilidad del modal
  const [opciones, setOpciones] = useState([]); //Las opciones que tiene un elemento
  const botonActual = useRef({}); //Guarda la informacion del boton actual
  const [menuF, setMenuF] = useState(''); //Menu Footer
  const [submenuY, setSubmenuY]= useState (0); //Posicion del boton del menu footer para el submenu
  const [textoNews, setTextoNews] = useState(''); //El texto de News
  //const [urlNews, setUrlNews] = useState(''); //URl para la parte de noticias
  const [elementosPorColumna, setElementosPorColumna] = useState(0); //Los elementos que habra por columna
  const [tamanoMenu, setTamanoMenu] = useState(0); //Tamaño del menu en la pantalla
  const [botones, setBotones] = useState([]); //los elementos y botones que se consiguen
  const [funcionesSub, setFuncionesSub] = useState([]); //los elementos para el submenu
  const [consejos, setConsejos] = useState([]); //los consejos que se obtienen

  const colores = TemaColor();
  const styles = createStyles(colores);
  const { botonTamano, letraTamano, acercarZoom, alejarZoom } = Zoom();
  const {favoritos,actualizarFavoritos} = Favoritos();
  const controlMenuHeader = useRef(null); //Menu de sugerencias de Header
  const windowWidth = Dimensions.get('window').width;
  const id_usuario = useSelector((state) => state.sesion.id_usuario);

//------  
//Se ejecuta al inicio, se consiguen todos los datos
useEffect(() => {
   let params = {
    codigo_estatal : id_usuario,
    //version: "1.0.1"
  };
  //MenuPrincipal(ordenarParametros(params)).then(
  PruebaBotones().then(
    (dataBotones) => {
        if(dataBotones.alerta){
          Alert.alert(
            'Mensaje',
            dataBotones.alerta,
          );
        }else{
          setBotones(dataBotones.botones);
            if (dataBotones.submenu){
              setFuncionesSub(dataBotones.submenu);
            }
          setTextoNews(dataBotones.noticias);
          //setUrlNews(dataBotones.noticias_url);
          setConsejos(JSON.parse(dataBotones.consejos));
        }
    },
    (error) => {
      //console.error("Error:", error);
    }
  );
  // eslint-disable-next-line react-hooks/exhaustive-deps
},[]);

  //Botones Principales (Elementos)
  const elementos = botones.filter(btn => btn.elemento === btn.id);
  //Botones Secundarios (Tareas)
  const tareas = botones.filter(btn => btn.elemento != btn.id);

  //Cerrar submenus abiertos
  const menuAbierto = (nombreMenu) => {
    setMenuF(prev => (prev === nombreMenu ? '' : nombreMenu));
    controlMenuHeader.current?.close();
    if (modal !== false){
      setModal(false);
    }
  };

  //Cuando se tiene el teclado y se preciona fuera de el
useEffect(() => {
  const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
    //console.log('Teclado abierto');
    //aqui quitar la visibilidad de algunos elementos, ojala no tenga que pasar esos elementos
  });

  const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
    controlMenuHeader.current?.close();
    setTimeout(() => {
      controlMenuHeader.current?.blur?.();
    }, 50);
  });

  return () => {
    showSubscription.remove();
    hideSubscription.remove();
  };
}, []);

  //Medir el ancho del menu para ver que tamaño tiene disponible
  const medirTamanoMenu = (event) => {
    const { height } = event.nativeEvent.layout;
    if (tamanoMenu === 0) {
      setTamanoMenu(height);
    }
  };

  //Para saber cuantos botones tiene que poner por columna
  useEffect(() => {
    if(tamanoMenu !== 0){
      const elementosCol = Math.floor((tamanoMenu - 50) / (botonTamano + letraTamano + 40));
      setElementosPorColumna(elementosCol);
    }
  }, [tamanoMenu,botonTamano,letraTamano]);

  //Busca los elementos y los ordena por columnas
  const ordenarColumnas = (elementosBoton, tamanoColumna) => {
    if (tamanoColumna === 0) {
      return [];
    }
    const columnasE = [];
    for (let i = 0; i < elementosBoton.length; i += tamanoColumna) {
      columnasE.push(elementosBoton.slice(i, i + tamanoColumna));
    }
    return columnasE;
  };
  const columnasElementos = ordenarColumnas(elementos, elementosPorColumna);

  //GESTO DE ACERCAR Y ALEJAR ZOOM
  const gestoPinch = Gesture.Pinch().onEnd((e) => {
    if (e.scale > 1.3) {
      runOnJS(acercarZoom)();
    } else if (e.scale < 0.6) {
      runOnJS(alejarZoom)();
    }
  });

  //Buscar Opciones para mostrar Modal --------
  const buscarFunTarea = (button) => {
    //Para cargar los Botones al estar la pantalla completa
        const funTarea = botones.filter(btn => (btn.elemento === button.id) && (btn.accion != null));
        if (funTarea.length > 0) { //Tiene Funciones Tarea
        setOpciones(funTarea);
        setModal(true);
      } else if (button.accion) { //No tiene Funciones Tarea
        AbrirVentana(navigation,button.accion);
      }
  };

  //Se construye el boton
  const construitBoton = (btn) => (
    <View key={btn.id} style={[styles.buttonMargin]}>
      <Pressable
        ref={(ref) => {botonActual.current[btn.id] = ref;}}
        style={({ pressed }) => [
          styles.button,
          {width: botonTamano + 10, height: botonTamano + 10},
          {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }],},
        ]}
        onPress={() =>{buscarFunTarea(btn); menuAbierto();}}
      >
        <View style = {{alignItems: 'center'}}>
          <Image source={{ uri: url_esit +"/eSIT/"+ btn.imagen }}  style={[styles.buttonImage, { width: botonTamano , height: botonTamano}]}/>
          <Text style={[styles.buttonText, {fontSize: btn.title.length > 35 ? letraTamano - 1 : letraTamano ,  width: botonTamano + 25}]} numberOfLines={3}>{btn.title}</Text>
        </View>
      </Pressable>
    </View>
  );
//------

  return (
  <View style={{flex: 1}}>
      <ImageBackground
        source={colores.IMAGEN_FONDO}
        style={styles.backgroundImage1}
        resizeMode="cover"
      />

      <HomeHeader
        menuAbierto = {menuAbierto}
        tareas = {tareas}
        controlMenuHeader = {controlMenuHeader}
        sesion={true}
      />

      <GestureHandlerRootView>
      <GestureDetector gesture={gestoPinch}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={true}
          style={styles.container}
          onLayout={medirTamanoMenu}
        >
          <TouchableWithoutFeedback onPress={menuAbierto}>
            <View style={{ flexDirection: 'row',minWidth: windowWidth}}>
              {columnasElementos.map((columna, index) => (
                <View key={index} style={styles.column}>
                  {columna.map(construitBoton)}
                </View>
              ))}
            </View>
          </TouchableWithoutFeedback>
        </ScrollView>
      </GestureDetector>
      </GestureHandlerRootView>

      <HomeModal
        visible={modal}
        onClose={() => setModal(false)}
        opciones={opciones}
        menuAbierto = {menuAbierto}
        favoritos = {favoritos}
        actualizarFavoritos = {actualizarFavoritos}
        sesion={true}
      />

      <HomeConsejo
        menuF={menuF}
        setMenuF={setMenuF}
        consejos = {consejos}
      />
      
      <HomeSubMenu
        menuF={menuF}
        menuAbierto = {menuAbierto}
        submenuY = {submenuY}
        acercarZoom = {acercarZoom}
        alejarZoom = {alejarZoom}
        favoritos = {favoritos}
        actualizarFavoritos = {actualizarFavoritos}
        tareas = {tareas}
      />

      <HomeFooter
        menuAbierto = {menuAbierto}
        setSubmenuY = {setSubmenuY}
        sesion={true}
        sub1={funcionesSub[0]}
        sub2={funcionesSub[1]}
      />
      <HomeNews 
        texto = {textoNews} 
        //url={urlNews}  
        menuAbierto={menuAbierto}
      />

  </View>
  );
}

const createStyles = (colores) => StyleSheet.create({
  backgroundImage: {
    flex: 1,
    position: 'relative',
  },
  backgroundImage1: {
    position: 'absolute',
    left: 0,
    top: 0,
    //bottom: 0,
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  container: {
    width: width(100),
    paddingTop: height(2),
    paddingLeft: width(2),
    paddingRight: width(2),
    paddingBottom: height(1),
  },
  column: {
    marginHorizontal: 15,
  },
  buttonMargin: {
    backgroundColor: 'transparent',
    marginBottom: 40,
  },
  button: {
    backgroundColor:'transparent',
    justifyContent: 'start-end',
    alignItems: 'center',
  },
  buttonImage: {
    marginBottom: 2,
    tintColor: colores.ICONOS
  },
  buttonText: {
    backgroundColor: 'transparent',
    color: colores.TEXTO,
    textAlign: 'center',
  },
});

export default HomeUsu;
