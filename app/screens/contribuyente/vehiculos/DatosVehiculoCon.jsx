/*
 *--------------------* DatosVehiculoCon.jsx *----------------------*
 * Desc: Ver los datos de un vehiculo seleccionado                  *
 * Fecha: 21/11/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useRef,useState,useEffect} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ImageBackground,
} from 'react-native';
import TemaColor from '../../../hooks/TemaColor';
import Header from '../../../src/components/Header';
import DatosTabla from '../../../src/components/DatosTabla';



const DatosVehiculoCon = ({route}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [data, setData] = useState([]); //Datos para mandar a la tabla
  const dataRef = useRef([]);
  const scrollViewRef = useRef(null);

  const datosRoute = route.params;

//----
  useEffect(() => {
    //asigna en las variables correspondientes vistas o datos que seran utilizados
    let dataTabla = [
      {
        label: 'Código Vehicular',
        value: datosRoute[5],
      },
      {
        label: 'Placa',
        value: datosRoute[0],
        valueStyle: {fontWeight: 'bold'},
      },
      {
        label: 'Número de serie',
        value: datosRoute[4],
      },
      {
        label: 'Tipo de transporte',
        value: datosRoute[6],
      },
      {
        label: 'Clase y tipo de vehículo',
        value: datosRoute[7],
      },
      {
        label: 'Marca - Modelo',
        value: datosRoute[1],
      },
      {
        label: 'Año modelo',
        value: datosRoute[2],
      },
      {
        label: 'Procedencia',
        value: datosRoute[8],
      },
      {
        label: 'Situación fiscal',
        value: datosRoute[3],
      },
    ];
    setData(dataTabla);
    dataRef.current = dataTabla; 
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
//----

  return (
    <View style={styles.container}>
      <ImageBackground
        source={colores.IMAGEN_FONDO}
        style={styles.backgroundImage}
        resizeMode="cover"
      > 
        <Header titulo={'Datos del Vehículo'} backTo={true} icono={'car-sport-outline'} sesion={true} home={true}/>
        
        <ScrollView ref={scrollViewRef} contentContainerStyle={{paddingBottom:50}}>   
          <View style={styles.contentArea}>
            <DatosTabla data={data}/>
          </View>
        </ScrollView>
      </ImageBackground>
    </View>
  );
};

const createStyles = (colores) => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',  
  },
  contentArea: {
    paddingTop: 35,
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: '3%',
    paddingRight: '3%',
  },
});


export default DatosVehiculoCon;
