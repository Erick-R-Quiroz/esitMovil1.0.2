/*
 *--------------------* DetallesPinPadUsu.jsx *---------------------*
 * Desc: Ver los detalles del pago Pin Pad e imprimir los detalles  *
 * Fecha: 15/10/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  Alert,
  Platform,
  StyleSheet,
  ScrollView,
  ImageBackground,
} from 'react-native';
import {width} from 'react-native-dimension';
import {StarPRNT} from 'react-native-print-star';
import Icon from 'react-native-vector-icons/Ionicons';
import TemaColor from '../../hooks/TemaColor';
import Boton from '../../src/components/Boton';
import Header from '../../src/components/Header';
import { price } from '../../src/utils/Funciones';
import Loading from '../../src/components/Loading';
import DatosTabla from '../../src/components/DatosTabla';
import { permisoImpresora } from '../../src/utils/Funciones';


const DetallesPinPadUsu = ({route}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [data, setData] = useState([]);
  const [imprimiendo, setImprimiendo] = useState(false);
  const [buscarImpresora, setBuscarImpresora] = useState(false);
  const [permisos, setPermisos] = useState (false);

//----
  const permisosImprimir = async () => {
    if (Platform.OS === 'android') {
      //console.log("android Version: ",Number(Platform.Version));
      const granted = await permisoImpresora(Number(Platform.Version));
      //console.log("permisos Imprimir: ",granted);
      setPermisos(granted);
    }
  };

  useEffect(() => {
    permisosImprimir();
    const {
      num_tarjeta,
      nombre_titular,
      estatus_banco,
      importe,
      referencia,
      num_autorizacion,
      num_operacion,
      fecha_hora_pago,
    } = route.params;
    const dataTabla = [
      {
        label: 'No. de Tarjeta',
        value: '**** **** **** ' + num_tarjeta,
      },
      {
        label: 'Nombre cliente',
        value: nombre_titular,
      },
      {
        label: 'Respuesta Banco',
        value: estatus_banco,
      },
      {
        label: 'Importe',
        value: price(importe),
      },
      {
        label: 'Referencia',
        value: referencia,
      },
      {
        label: 'Autorización',
        value: num_autorizacion,
      },
      {
        label: 'Operación',
        value: num_operacion,
      },
      {
        label: 'Fecha',
        value: fecha_hora_pago,
      },
    ];
    setData(dataTabla);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const datosTicket = () => {
    const {
      num_tarjeta,
      nombre_titular,
      estatus_banco,
      importe,
      referencia,
      afiliacion,
      num_autorizacion,
      num_operacion,
      fecha_hora_pago,
      tipo_tarjeta,
      usuario,
    } = route.params;
    let commands = [];
    commands.push({appendInternational: 'LatinAmerica'});
    commands.push({appendEncoding: 'UTF-8'});
    commands.push({
      appendAlignment: StarPRNT.AlignmentPosition.Center,
      data: 'Gobierno del Estado de Hidalgo',
    });
    commands.push({append: '       Secretaría de Hacienda'});
    commands.push({enableMultiple: true, width: 2.8, height: 2.8});
    commands.push({enableEmphasis: true});
    commands.push({
      appendAlignment: StarPRNT.AlignmentPosition.Center,
      data: '\n\nIMPORTE: ' + price(importe),
    });
    commands.push({enableEmphasis: false});
    commands.push({enableMultiple: false});
    commands.push({
      append:
        '\nEstatus de la transacción: ' + estatus_banco + '-' + tipo_tarjeta,
    });
    commands.push({append: 'No. Tarjeta:   ' + '**** **** **** ' + num_tarjeta});
    commands.push({append: 'Cliente:       ' + nombre_titular});
    commands.push({append: 'Referencia:    ' + referencia});
    commands.push({append: 'Afiliación:    ' + afiliacion});
    commands.push({append: 'Usuario:       ' + usuario});
    commands.push({append: 'Autorización:  ' + num_autorizacion});
    commands.push({append: 'Operación:     ' + num_operacion});
    commands.push({append: 'Fecha:         ' + fecha_hora_pago});
    commands.push({
      appendAlignment: StarPRNT.AlignmentPosition.Center,
      data:'\n\n\n\n__________________________________\n' + nombre_titular + '\n',
    });
    commands.push({
      append:
        '\nPor este documento me obligo a pagar a la orden de la sociedad emisora de la tarjeta el total indicado en el mismo, bajo las condiciones establecidas en el contrato de apertura de crédito establecido con la sociedad mencionada.\n\n',
    });
    commands.push({
      appendBarcode: `{B${referencia}`,
      absolutePosition: 50,
      BarcodeSymbology: StarPRNT.BarcodeSymbology.Code128,
      height: 40,
      hri: true,
    });
    commands.push({appendCutPaper: StarPRNT.CutPaperAction.PartialCutWithFeed});
    return commands;
  };

  const imprimirTicket = async () => {
    if (!permisos) {
      Alert.alert('Permisos requeridos', 'Se necesita acceso a Bluetooth para conectarse a la impresora. Por favor, concede los permisos Bluetooth para continuar con la impresión.');
      return;
    }

    setBuscarImpresora(true);
    await StarPRNT.portDiscovery('All')
    .then(res => {
      //console.log("respuesta Impresora: ",res);
      setBuscarImpresora(false);
      setImprimiendo(true);
      StarPRNT.print('EscPosMobile', datosTicket(), res[0].portName)
      .then(success => {
        setImprimiendo(false);
        setTimeout(() => {
          Alert.alert('Exito','La impresión se realizó correctamente.',);
        }, 100);
      })
      .catch(error => { //Dispositivo emparejado pero no conectado
        //console.error('error impresora:', error);
        setImprimiendo(false);
        setTimeout(() => {
          Alert.alert('Error', 'Error al imprimir. Verifique que la impresora SM-T300i esté encendida y conectada.');
        }, 100);
      });
    })
    .catch(e => { //Bluetooth apagado/no vinculado
      setBuscarImpresora(false);
      setImprimiendo(false);
      //console.error("error imprimir ticket pin pad: ",e);
      setTimeout(() => {
        Alert.alert(
          'Error',
          'Error al imprimir, verifique que la impresora SM-T300i esté encendida y conectada.',
        );
      }, 100);
    });
  };
//----

  return (
  <View style={styles.container}>
    <ImageBackground
      source={colores.IMAGEN_FONDO}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <Header titulo={'Detalles del Pago'} backTo={true} icono={'file-tray-full'} sesion={true} home={true}/>

      <Loading visible={imprimiendo} texto="Imprimiendo..." />
      <Loading visible={buscarImpresora} texto={'Conectando impresora...'} />

      <ScrollView>
        <View style={{padding: '5%'}}>
          <DatosTabla data={data}/>
          
          <View style={{alignItems: 'center'}}>
            <Boton
              botonStyle={styles.button}
              onPress={() => imprimirTicket()}>
              <Text style={styles.buttonText}>IMPRIMIR</Text>
              <Icon name="print-outline" size={35} color={'#FFFFFF'}/>
            </Boton>
          </View>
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
  button: {
    marginTop: 25,
    height: 65,
  },
  buttonText: {
    fontSize: 18,
    paddingRight:15,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
});

export default DetallesPinPadUsu;