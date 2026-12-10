/*
 *-----------------------* TemaColor.jsx *--------------------------*
 * Desc: Para saber el theme del dipositivo y cambiar los colores   *
 * Fecha: 15/07/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import { useColorScheme } from 'react-native';
import { Colores } from '../constants/colores';

//Busca el tema del telefono y selecciona la gama de colores correcto
const TemaColor = () => {
  const colorScheme = useColorScheme();
  const colores = colorScheme === 'dark' ? Colores.oscuro : Colores.claro;
  return colores;
};
export default TemaColor;
