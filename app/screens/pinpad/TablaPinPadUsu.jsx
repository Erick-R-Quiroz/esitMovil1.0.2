/*
 *-----------------------* TablaPinPadUsu.jsx *---------------------*
 * Desc: Tabla para ver todos los intentos de pago de una.          *
 *       referencia                                                 *
 * Fecha: 13/10/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  Alert,
  Image,
  StyleSheet,
  ScrollView,
  ImageBackground,
  TouchableHighlight
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {Table, Row, TableWrapper} from 'react-native-table-component';
import TemaColor from '../../hooks/TemaColor';
import Header from '../../src/components/Header';
import { AbrirVentanaParams } from '../../navigation/NavigationUtils';

const TablaPinPadUsu = ({route}) => {
  const navigation = useNavigation();
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [data, setData] = useState([]);
  const titles = [
    '',
    'Nº operación',
    'Nº atorización',
    'Usuario',
    'Afiliación',
    'Referencia',
    'Nombre',
    'Nº de tarjeta',
    'Tipo tarjeta',
    'Categoría',
    'Importe',
    'Tipo pago',
    'Fecha registro',
    'Respuesta',
    'Tipo operación',
    'Estatus',
  ];
  const widthColumnas = [
    47,110,100,100,90,180,150,100,90,120,70,120,120,90,100,80
  ];

//----
  useEffect(() => {
    const dataI = route.params;
    const icono = (
      <Image style={styles.image} source={require('../../assets/images/img_impresora.png')} />
    );
    const dataTabla = dataI.map(item => {
      return {
        data: item,
        tabla: [
          icono,
          item.num_operacion,
          item.num_autorizacion,
          item.usuario,
          item.afiliacion,
          item.referencia,
          item.nombre_titular,
          item.num_tarjeta,
          item.tipo_tarjeta,
          item.categoria,
          item.importe,
          item.plazo_pago,
          item.fecha_hora_pago,
          item.respuesta_banco,
          item.desc_operacion,
          item.estatus_banco,
        ],
      };
    });
    setData(dataTabla);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const elegirPago = (item) => {
    //lo envia a la pagina siguiente con la informacion que selecciono el usuario
    if (item.respuesta_banco === 'approved') {
      return AbrirVentanaParams(
        navigation,
        'DetallesPinPadUsu',
        item,
      );
    } else {
      Alert.alert(
        'Error',
        'No se puede imprimir el ticket, la transacción no fue aprobada',
      );
    }
  };
//----

  return (
  <View style={styles.container}>
    <ImageBackground
      source={colores.IMAGEN_FONDO}
      style={styles.backgroundImage}
      resizeMode="cover"
    > 
      <Header titulo={'Seleccionar pago'} backTo={true} icono={'file-tray-full-outline'} sesion={true} home={true}/>
        
      <View style={styles.warning}>
        <Text style={styles.textWarning}>Desliza para ver más datos </Text>
        <Image
          source={require('../../assets/images/img_pull_arrow.png')}
          resizeMode="stretch"
          style={styles.imageWarning}
        />
      </View>
      <ScrollView horizontal>
        <Table style={styles.table}>
          {data.map((item, i) => {
            return (
              <View key={'fila_' + i} style={{paddingBottom:30}}>
                <TableWrapper borderStyle={styles.tableWrapper}>
                  <Row data={titles} widthArr={widthColumnas} style={styles.head} textStyle={styles.headText} />
                </TableWrapper>
                <TouchableHighlight
                  underlayColor= {colores.COLOR_4}
                  onPress={() => elegirPago(item.data)}
                >
                  <TableWrapper borderStyle={styles.tableWrapper}>            
                    <Row
                      data={item.tabla}
                      widthArr={widthColumnas}
                      style={styles.row}
                      textStyle={styles.textRow} 
                    />
                  </TableWrapper>
                </TouchableHighlight>
              </View>  
            );
          })}
        </Table>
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
  warning:{
    margin: 5,
    marginTop: 25,
    flexDirection:'row',
    alignItems:'center',
    justifyContent: 'flex-end',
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
  table: {
    margin: 10,
    paddingBottom: 50,
  },
  head: {
    height: 55,
    backgroundColor: colores.TABLA_UNO,
    borderWidth: 1,
    borderColor: colores.GRIS_OSCURO,
  },
  headText: {
    margin: 5,
    fontSize: 14,
    color: colores.TEXTO,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  tableWrapper:{
    borderWidth: 2,
    borderColor: colores.GRIS_OSCURO
  },
  row: {
    height: 90,
    marginTop: 0,
    borderWidth: 1,
    borderTopWidth: 1,
    borderColor: colores.GRIS_OSCURO,
    backgroundColor: colores.TABLA_DOS,
  },
  image: {
    width: 41,
    height:41
  },
  textRow: {
    margin: 5,
    fontSize: 14,
    textAlign: 'center',
    color: colores.TEXTO
  },
});

export default TablaPinPadUsu;
