/*
 *------------------------* AppNavigator.jsx *----------------------*
 * Desc: Archivo de navegación del sistema eSITmóvil+               *
 * Fecha: 13/06/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

//Pantallas de navegación de la aplicación móvil eSIT
import SplashScreen from '../screens/SplashScreen';
import DrawerNavigator from './DrawerNavigator';
import Noticias from '../src/utils/Noticias';
import ConsultaTenencia from '../screens/tenencia/ConsultaTenencia';
import DatosTenencia from '../screens/tenencia/DatosTenencia';
import ConsultaPredial from '../screens/predial/ConsultaPredial';
import DatosPredial from '../screens/predial/DatosPredial';
import ConsultaReferencia from '../screens/referencia/ConsultaReferencia';
import DatosReferencia from '../screens/referencia/DatosReferencia';
import ObtenerComprobante from '../screens/referencia/ObtenerComprobante';
import TicketVentanilla from '../src/components/TicketVentanilla';
import VentanaPago from '../src/components/VentanaPago';
import DrawerNavigatorUsu from './DrawerNavigatorUsu';
import ComprobarTenenciaUsu from '../screens/recaudacion/ComprobarTenenciaUsu';
import PlacasDuplicadasUsu from '../screens/recaudacion/PlacasDuplicadasUsu';
import DetallesTenenciaUsu from '../screens/recaudacion/DetallesTenenciaUsu';
import PagoTarjetaUsu from '../screens/recaudacion/PagoTarjetaUsu';
import DetallesPagoTarjetaUsu from '../screens/recaudacion/DetallesPagoTarjetaUsu';
import ConsultaPinPadUsu from '../screens/pinpad/ConsultaPinPadUsu';
import TablaPinPadUsu from '../screens/pinpad/TablaPinPadUsu';
import DetallesPinPadUsu from '../screens/pinpad/DetallesPinPadUsu';
import CapturaFotosUsu from '../screens/fotos/CapturaFotosUsu';
import TomarFotosUsu from '../screens/fotos/TomarFotosUsu';
import AsignaTurnosUsu from '../screens/turnos/AsignaTurnosUsu';
import DetallesTurnoUsu from '../screens/turnos/DetallesTurnoUsu';
import MisVehiculosCon from '../screens/contribuyente/vehiculos/MisVehiculosCon';
import DatosVehiculoCon from '../screens/contribuyente/vehiculos/DatosVehiculoCon';
import DetallesTenenciaCon from '../screens/contribuyente/vehiculos/DetallesTenenciaCon';
import MensajesPendientesCon from '../screens/contribuyente/mensajes/MensajesPendientesCon';
import SituacionFiscalCon from '../screens/contribuyente/situacionFiscal/SituacionFiscalCon';;
import ObtenerPDF from '../src/components/ObtenerPDF';
import PagosPendientesCon from '../screens/contribuyente/pagosPendientes/PagosPendientesCon';
import DetallesTramiteCon from '../screens/contribuyente/pagosPendientes/DetallesTramiteCon';
import PagarTramiteCon from '../screens/contribuyente/pagosPendientes/PagarTramiteCon';
import ConsultarPagosRealizadosCon from '../screens/contribuyente/pagosRealizados/ConsultarPagosRealizadosCon';
import TablaPagosRealizadosCon from '../screens/contribuyente/pagosRealizados/TablaPagosRealizadosCon';

import Ubicacion from '../screens/Ubicacion';
import ClaveAcceso from '../screens/ClaveAcceso';
import AvisoPrivacidad from '../screens/AvisoPrivacidad';
import Prueba1 from '../screens/Prueba1';


const AppNavigator = createNativeStackNavigator();

function ListAppContainer() {
  return (
    <AppNavigator.Navigator
      initialRouteName="Splash"
      screenOptions={{headerShown: false}}
    >
      <AppNavigator.Screen name="Splash" component={SplashScreen} />
      <AppNavigator.Screen name='DrawerNavigator' component={DrawerNavigator} />
      <AppNavigator.Screen name='Noticias' component={Noticias}/>
      <AppNavigator.Screen name='Prueba1' component={Prueba1}/>
      <AppNavigator.Screen name='ConsultaTenencia' component={ConsultaTenencia}/>
      <AppNavigator.Screen name='DatosTenencia' component={DatosTenencia}/>
      <AppNavigator.Screen name='ConsultaPredial' component={ConsultaPredial}/>
      <AppNavigator.Screen name='DatosPredial' component={DatosPredial}/>
      <AppNavigator.Screen name='ConsultaReferencia' component={ConsultaReferencia}/>
      <AppNavigator.Screen name='DatosReferencia' component={DatosReferencia}/>
      <AppNavigator.Screen name='ObtenerComprobante' component={ObtenerComprobante}/>
      <AppNavigator.Screen name='TicketVentanilla' component={TicketVentanilla}/>
      <AppNavigator.Screen name='VentanaPago' component={VentanaPago}/>
      {/*Usuarios*/}
      <AppNavigator.Screen name='DrawerNavigatorUsu' component={DrawerNavigatorUsu}/>
      <AppNavigator.Screen name='ComprobarTenenciaUsu' component={ComprobarTenenciaUsu}/>
      <AppNavigator.Screen name='PlacasDuplicadasUsu' component={PlacasDuplicadasUsu}/>
      <AppNavigator.Screen name='DetallesTenenciaUsu' component={DetallesTenenciaUsu}/>
      <AppNavigator.Screen name='PagoTarjetaUsu' component={PagoTarjetaUsu}/>
      <AppNavigator.Screen name='DetallesPagoTarjetaUsu' component={DetallesPagoTarjetaUsu}/>
      <AppNavigator.Screen name='ConsultaPinPadUsu' component={ConsultaPinPadUsu}/>
      <AppNavigator.Screen name='TablaPinPadUsu' component={TablaPinPadUsu}/>
      <AppNavigator.Screen name='DetallesPinPadUsu' component={DetallesPinPadUsu}/>
      <AppNavigator.Screen name='CapturaFotosUsu' component={CapturaFotosUsu}/>
      <AppNavigator.Screen name='TomarFotosUsu' component={TomarFotosUsu}/>
      <AppNavigator.Screen name='AsignaTurnosUsu' component={AsignaTurnosUsu}/>
      <AppNavigator.Screen name='DetallesTurnoUsu' component={DetallesTurnoUsu}/>
      {/*Contribuyentes*/}
      <AppNavigator.Screen name='MisVehiculosCon' component={MisVehiculosCon}/>
      <AppNavigator.Screen name='DetallesTenenciaCon' component={DetallesTenenciaCon}/>
      <AppNavigator.Screen name='DatosVehiculoCon' component={DatosVehiculoCon}/>
      <AppNavigator.Screen name='MensajesPendientesCon' component={MensajesPendientesCon} />
      <AppNavigator.Screen name='SituacionFiscalCon' component={SituacionFiscalCon} />
      <AppNavigator.Screen name='ObtenerPDF' component={ObtenerPDF} />
      <AppNavigator.Screen name='PagosPendientesCon' component={PagosPendientesCon} />
      <AppNavigator.Screen name='DetallesTramiteCon' component={DetallesTramiteCon} />
      <AppNavigator.Screen name='PagarTramiteCon' component={PagarTramiteCon} />
      <AppNavigator.Screen name='ConsultarPagosRealizadosCon' component={ConsultarPagosRealizadosCon} />
      <AppNavigator.Screen name='TablaPagosRealizadosCon' component={TablaPagosRealizadosCon} />

      <AppNavigator.Screen name='Ubicacion' component={Ubicacion}/>
      <AppNavigator.Screen name='ClaveAcceso' component={ClaveAcceso}/>
      <AppNavigator.Screen name='AvisoPrivacidad' component={AvisoPrivacidad}/>
    </AppNavigator.Navigator>
  );
}

function AppContainer() {
  return (
    <NavigationContainer>
      <ListAppContainer />
    </NavigationContainer>
  );
}

export default AppContainer;
