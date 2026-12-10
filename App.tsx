/*
*-------------------------------* App.js *-------------------------*
* Desc: Archivo principal del proyecto                             *
* Fecha: 12/06/2025                                                *
* Autor: ERQB                                                      *
* -----------------------------------------------------------------*
*/
import React from 'react';
import { useColorScheme, StatusBar } from 'react-native';
import { Provider } from 'react-redux';
import { enableScreens } from 'react-native-screens';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { store } from './app/store/store';
import AppNavigator from './app/navigation/AppNavigator'; // Componente principal para la navegación de la aplicación


enableScreens();

const App = () => {
  const colorScheme = useColorScheme();
  const colorBorde = colorScheme === 'dark' ? '#1A1A1A' : '#E5E5E5'; //color de la barra
  
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <SafeAreaView style={{flex: 1}}>
          <StatusBar
            barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} //iconos color
            backgroundColor={colorBorde}
          />
          <AppNavigator />
        </SafeAreaView>
      </Provider>
    </SafeAreaProvider>
  );
};

export default App;
