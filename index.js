/**
 *------------------------* index.jsx*------------------------------*
 * Desc: Archivo de inicio para aplicacion eSITmovil+.              *
 * Fecha: 12/06/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
 * @format
 */

import 'react-native-gesture-handler';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
