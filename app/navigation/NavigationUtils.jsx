/*
 *-------------------* NavigationUtils.js *-------------------------*
 * Desc: Funcionalidades para el manejo de pantallas del eSITmovil  *
 * Fecha: 13/06/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/
import {CommonActions} from '@react-navigation/native';

//Navegar a otra ventana
export const AbrirVentana = (navigation, routeName) => {
  navigation.navigate(routeName);
  //console.log('ABRIR Ventana: ', routeName);
};

//Navegar a otra ventana pero reemplazando la anterior
export const ReemplazarVentana = (navigation, routeName ,params) => {
  navigation.replace(routeName, params);
  //console.log('REEMPLAZAR Ventana con: ' + routeName + ' , con PARAMETROS: ' + JSON.stringify(params));
};

//Regresar a una ventana
export const goBackVentana = (navigation) => {
  //console.log('REGRESAR Ventana');
  navigation.goBack();
};

//Navegar a otra ventana pero ahora con parametros
export const AbrirVentanaParams = (navigation, routeName, params) => {
  navigation.navigate(routeName, params);

  const actionToDispatch = CommonActions.navigate({
    name: routeName,  
    params: params,
  });
  //console.log('ABRIR Ventana con PARAMS: ', actionToDispatch);
};

//Resetear todo el camino y no poder regresar
export const ResetearVentana = (navigation, routeName) => {
  navigation.reset({
    index: 0,
    routes: [{name: routeName}],
  });
  //console.log('RESETEAR Ventana con: ' + routeName);
};

//Regresar a la pantalla inicial, en este caso el Menu inicial
export const RegresarVentanaInicio = (navigation) => {
  navigation.popToTop();
  //console.log('Regresar a ventana inicial.');
};