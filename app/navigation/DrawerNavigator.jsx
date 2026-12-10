/*
 *-----------------------------* DrawerNavigator.jsx *--------------*
 * Desc: Implementacion del menu lateral en el menu principal.      *
 * Fecha: 03/07/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React from 'react';
import { 
  View,
  Text,
  Image,
  StyleSheet
} from 'react-native';
import { width, height } from 'react-native-dimension';
import Icon from 'react-native-vector-icons/Ionicons';
import { createDrawerNavigator, DrawerContentScrollView,DrawerItem } from '@react-navigation/drawer';

import Home from '../screens/home/Home'
import TemaColor from '../hooks/TemaColor';
import { AbrirVentana } from './NavigationUtils';
import Ubicacion from '../screens/Ubicacion';
import ClaveAcceso from '../screens/ClaveAcceso';
import { Llamada } from '../src/utils/Llamada';
import {Review} from '../src/utils/Review';
import AvisoPrivacidad from '../screens/AvisoPrivacidad';


const Drawer = createDrawerNavigator();

//Se arman los botones del menu lateral, las imagenes, etc.
const CustomDrawerContent = (props) => {
  const colores = TemaColor();
  const styles = createStyles(colores);
    return (
    <DrawerContentScrollView {...props} contentContainerStyle={{flex: 1,paddingTop: 8, paddingBottom: 5}}>
      <View style={{flex: 1, justifyContent: 'space-between'}}>
        <View>
          <View style={styles.header}>
            <Image
              source={require('../assets/images/logo_hacienda.png')}
              style={[styles.imagen,{ width: width(45)}]}
            />
            <View style={styles.line} />
            <Image
              source={require('../assets/images/logo_hidalgo.png')}
              style={[styles.imagen,{width: width(13)}]}
            />
          </View>

          <DrawerItem
            label="Ubica oficinas de atención"
            labelStyle={{ color: colores.TEXTO}} 
            icon= {() => <Icon color={colores.BASE_3} size={20} name={'location'}/>}
            onPress={() => props.navigation.navigate('Ubicacion')}
          />
          <DrawerItem
            label="Obtener clave de acceso"
            labelStyle={{ color: colores.TEXTO}}         
            icon= {() => <Icon color={colores.BASE_3} size={20} name={'key'}/>}
            onPress={() => props.navigation.navigate('Acceso')}
          />
          <DrawerItem
            label="Llámanos"
            labelStyle={{ color: colores.TEXTO}} 
            icon= {() => <Icon color={colores.BASE_3} size={20} name={'call'}/>}
            onPress={() => Llamada()}
          />
          <DrawerItem
            label="Califícanos"
            labelStyle={{ color: colores.TEXTO}} 
            icon= {() => <Icon color={colores.BASE_3} size={20} name={'star'}/>}
            onPress={() => Review()}
          />
        </View>
        
        <View>
          <DrawerItem
            label="Consulta el aviso de privacidad"
            labelStyle={{ color: colores.TEXTO}} 
            icon= {() => <Icon color={colores.BASE_3} size={20} name={'document-text'}/>}
            onPress={() => props.navigation.navigate('Privacidad')}
          />
          <Text style={styles.version}>eSIT Móvil+ (Versión 1.0.1)</Text>
        </View>
      </View>
    </DrawerContentScrollView>
  );
};

//Se llaman los elementos para colocarlos en el Navigator
const renderCustomDrawerContent = (props) => {
  return <CustomDrawerContent {...props} />;
};

//Se crean todos las las Screen, se envuele el menu principal tambien
const DrawerNavigator = () => {
  const colores = TemaColor();
  return (
    <Drawer.Navigator
      screenOptions={{
        drawerInactiveTintColor: colores.TEXTO,
        headerShown: false,
        drawerStyle: {
          backgroundColor: colores.COLOR_1,
        },
      }}
      drawerContent={renderCustomDrawerContent}
    >
      <Drawer.Screen
        name="Home"
        component={Home}
        options={{
          drawerItemStyle: { display: 'none' },
        }}
      />
      <Drawer.Screen name="Ubicacion" component={Ubicacion}/>
      <Drawer.Screen name="Acceso" component={ClaveAcceso}/>
      <Drawer.Screen name="Privacidad" component={AvisoPrivacidad}/>
    </Drawer.Navigator>
  );
}

const createStyles = (colores) => StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    marginBottom: 13,
    borderBottomWidth: 2,
    borderColor: colores.COLOR_2,
    justifyContent: 'space-around'
  },
  imagen: {
    height: height(6),
    resizeMode: 'contain',
  },
  version: {
    fontSize: 14,
    marginTop: 10,
    color: colores.COLOR_4,
  },
  line: {
    width: 2,
    height: '90%',
    marginLeft: 5,
    marginRight: 5,
    backgroundColor: colores.BASE_2,
  },
});

export default DrawerNavigator;
