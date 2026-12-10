/*
 *---------------------* DatosPredial.jsx *-------------------------*
 * Desc: Pantalla para ver los datos y pagar el predial             *
 * Fecha: 09/09/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState, useEffect,useRef} from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  SectionList,
  ImageBackground
} from 'react-native';
import TemaColor from '../../hooks/TemaColor';
import { price } from '../../src/utils/Funciones';
import Header from '../../src/components/Header';
import DatosTabla from '../../src/components/DatosTabla';
import FormasDePago from '../../src/components/FormasDePago';

const DatosPredial = ({route}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);
  const [data1, setData1] = useState([]);
  const [data2, setData2] = useState([]);
  const [ticket, setTicket] = useState(false);
  const [ejercicios_F, setEjercicios_F] = useState([]);
  const [filas, setFilas] = useState([]);
  const [alertaPersona, setAlertaPersona] = useState(0);
  const scrollViewRef = useRef(null);

  useEffect(() => {
    //asigna en las variables correspondientes vistas o datos que seran utilizados
    const {
      nombre_propietario,
      annoactual,
      nombre,
      info_tramite: {referencia, descripcion, vigencia_det, importe_total},
    } = route.params.res;
    const menuPersona = route.params.menuPersona;
    let nombre_sis = menuPersona === 1 ? 'Nombre en CURP' : 'Razón Social';
    setAlertaPersona(menuPersona === 1 ? 'el NOMBRE EN CURP' : 'la RAZÓN SOCIAL');
    const municipio = descripcion.match(/municipio:\s*([^,]+)/i)[1].trim();
    const cuentaPredial = descripcion.match(/Cuenta Predial:([A-Z0-9]+)/)[1];
    const valorCatastral = parseFloat(
      descripcion
        .match(/Valor Catastral:\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/)[1]
        .replace(/,/g, '')
        .replace(/\$/g, ''),
    );

    let datas1 = [
      {
        label: 'Cuenta Predial',
        value: cuentaPredial,
      },
      {
        label: 'Municipio',
        value: municipio,
      },
      {
        label: nombre_sis,
        value: nombre,
      },
      {
        label: 'Nombre del Propietario',
        value: nombre_propietario,
      },
    ];
    setData1(datas1);
    let datas2 = [
      {
        label: 'Ejercicio Actual',
        value: annoactual,
      },
      {
        label: 'Valor Catastral',
        value: price(valorCatastral),
      },
      {
        label: 'Referencia',
        value: referencia,
      },
      {
        label: 'Importe',
        value: price(importe_total),
        valueStyle: {fontWeight: 'bold'},
        labelStyle: {fontWeight: 'bold'},
      },
      {
        label: 'Vigencia',
        value: vigencia_det,
      },
    ];
    setData2(datas2);

    //Extrae cada ejercicio fiscal
    const adeudos = route.params.res.adeudo;
    const ejercicios_fiscales = adeudos.map(item => item.ejercicio_fiscal);
    setEjercicios_F(ejercicios_fiscales);

    //Verifica si hay gastos en al menos un objeto del array
    const hayGastos = adeudos.some(item => item.hasOwnProperty('gastos'));

    //Toma todos los valores del mismo tipo para hacerlos fila
    const construirFila = (fila, key) => ({
      fila,
      valor: adeudos.reduce((acumulador, item) => {
        const valor = item[key];
        acumulador[item.ejercicio_fiscal] =
          valor !== undefined && valor !== null && valor !== '' ? valor : '0';
        return acumulador;
      }, {}),
    });

    //Mandas a contruir las Filas con los datos de los años
    const filasTransformadas = [
      construirFila('Impuesto', 'impuesto'),
      construirFila('Actualización', 'actualizacion'),
      construirFila('Recargo', 'recargo'),
    ];
    if (hayGastos) {
        filasTransformadas.push(construirFila('Gastos de Operación', 'gastos'));
    }
    filasTransformadas.push(construirFila('Total', 'total'));
    setFilas(filasTransformadas);

    _setTicketData(route.params.res);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const _setTicketData = dataT => {
    const {
      info_tramite: {
        descripcion,
        vigencia_det,
        num_tramite,
        referencia,
        importe_total,
        bancos,
      },
    } = dataT;

    const cuentaPredial = descripcion.match(/Cuenta Predial:([A-Z0-9]+)/)[1];
    const municipio = descripcion.match(/municipio:\s*([^,]+)/i)[1].trim();
    //Extraer ejercicios fiscales
    const adeudos = route.params.res.adeudo;
    const ejercicios_fiscales = adeudos.map(item => item.ejercicio_fiscal);
    const anios = ejercicios_fiscales.join(', ');
    const ticketData = [
      {
        label: 'Importe',
        value: price(importe_total),
        valueStyle: {fontWeight: 'bold'},
        labelStyle: {fontWeight: 'bold'},
      },
      {
        label: 'Municipio',
        value: municipio,
      },
      {
        label: 'Cuenta Predial',
        value: cuentaPredial,
      },
      {
        label: 'Adeudo',
        value: anios,
      },
      {
        label: 'Trámite',
        value: num_tramite,
      },
      {
        label: 'Referencia',
        value: referencia,
        valueStyle: {fontWeight: 'bold'},
        labelStyle: {fontWeight: 'bold'},
      },
      {
        label: 'Fecha Vigencia',
        value: vigencia_det,
      },
    ];
    const tickets = {
      bancos: '\n' + bancos,
      ticketData: ticketData,
      referencia: referencia,
    };
    setTicket(tickets);
  };

  const scrollFinal = () => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };

  return (
  <View style={styles.container}>
    <ImageBackground
      source={colores.IMAGEN_FONDO}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <Header titulo={'Consulta de Predial (Datos)'} backTo={true} icono={'business-outline'} sesion={false} home={true}/>
      
      <ScrollView style={styles.content} ref={scrollViewRef}>
        <DatosTabla data={data1} />
        {/*TABLA*/}
        <ScrollView horizontal
        style={styles.scrollViewHorizontal}>
        <View>
          <SectionList
            sections={[{title: 'Concepto', data: filas}]}
            renderSectionHeader={() => (
              <View style={styles.row}>
                <Text style={[styles.headerCell]}>Concepto</Text>
                {ejercicios_F.map(ejer => (
                  <Text key={ejer} style={styles.headerCell}>
                    {ejer}
                  </Text>
                ))}
              </View>
            )}
            keyExtractor={(item, index) => `${item.fila}_${index}`}
            renderItem={({item}) => (
              <View style={styles.row}>
                <Text style={[styles.cell, styles.labelCell]}>{item.fila}</Text>
                {ejercicios_F.map(ejer => (
                  <Text key={`${item.fila}_${ejer}`} style={styles.cell}>
                    {price(item.valor[ejer]) ?? '-'}
                  </Text>
                ))}
              </View>
            )}
            scrollEnabled={false}
          />
          <View style={styles.warning}>
            <Text style={styles.textWarning}>Desliza para ver más datos </Text>
            <Image
              source={require('../../assets/images/img_pull_arrow.png')}
              resizeMode="stretch"
              style={styles.imageWarning}
            />
          </View>
        </View>
        </ScrollView>

        <DatosTabla data={data2} />
        <View style={{marginBottom: 15}}>
          <FormasDePago
            ticket={ticket}
            scroll={scrollFinal}
            predial={alertaPersona}/>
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
  content: {
    flex: 1,
    paddingLeft: '5%',
    paddingRight: '4%',
    paddingTop: 15,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 2,
    borderColor: colores.GRIS,
    paddingLeft: 5,
    paddingVertical: 6,
    backgroundColor: colores.TABLA_UNO,
  },
  headerCell: {
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 14,
    minWidth: 130,
    color: colores.TEXTO,
    backgroundColor: colores.TABLA_DOS,
  },
  cell: {
    minWidth: 130,
    textAlign: 'center',
    padding: 4,
    fontSize: 13,
    color: colores.TEXTO,
  },
  labelCell: {
    fontWeight: 'bold',
    backgroundColor: colores.TABLA_DOS,
  },
  scrollViewHorizontal: {
    marginHorizontal: 5,
  },
    warning:{
    margin: 5,
    marginTop: 10,
    flexDirection:'row',
    alignItems:'center',
  },
  textWarning:{
    margin: 5,
    fontSize: 14,
    fontWeight: 'bold',
    color: colores.BASE_3,
  },
  imageWarning: {
    width: '50',
    height:'40',
  },
});

export default DatosPredial;