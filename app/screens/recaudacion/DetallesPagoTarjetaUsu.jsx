/*
 *-----------------* DetallesPagoTarjetaUsu.jsx *-------------------*
 * Desc: Ventana para ver los datos del pago e imprimir el          *
 *       comprobante                                                *
 * Fecha: 10/10/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useRef,useState, useEffect} from 'react';
import {
  View,
  Text,
  Image,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  ImageBackground,
  } from 'react-native';
import RNFS from 'react-native-fs';
import {useSelector} from 'react-redux';
import {StarPRNT} from 'react-native-print-star';
import {Camera} from 'react-native-vision-camera';
import ImgToBase64 from 'react-native-image-base64';
import {width, height} from 'react-native-dimension';
import ImageResizer from 'react-native-image-resizer';
import {Image as imageCompress} from 'react-native-compressor';
import Camara from '../../hooks/Camara';
import TemaColor from '../../hooks/TemaColor';
import Boton from '../../src/components/Boton';
import Header from '../../src/components/Header';
import { url_esit } from '../../constants/conexion';
import Loading from '../../src/components/Loading';
import DatosTabla from '../../src/components/DatosTabla';
import { price, ordenarParametros,permisoImpresora } from '../../src/utils/Funciones';



const DetallesPagoTarjetaUsu = ({route}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);

  
  const [permisos, setPermisos] = useState (false);
  const [permisoCamara, setPermisoCamara] = useState(false);
  const [data, setData] = useState([]);
  const [opciones, setOpciones] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imprimiendo, setImprimiendo] = useState(false);
  const [buscarImpresora, setBuscarImpresora] = useState(false);
  const [capturar, setCapturar] = useState(false); //El modal de la camara
  const [imagen, setImagen] = useState(null);
  const scrollViewRef = useRef(null);

  const cookie = useSelector((state) => state.sesion.cookie);
  const id_usuario = useSelector((state) => state.sesion.id_usuario);
  const id_control = useSelector((state) => state.sesion.id_control);

//----
  const permisosImprimir = async () => {
    if (Platform.OS === 'android') {
      //console.log("android Version: ",Number(Platform.Version));
      const granted = await permisoImpresora(Number(Platform.Version));
      //console.log("granted: ",granted);
      setPermisos(granted);
    }
  };

  const permisosCamara = async () => {
    Camera.requestCameraPermission().then(status => {
      if (status !== 'denied'){ 
        setPermisoCamara(true);
      } else {
        setPermisoCamara(false);
      }
    });
  }

  useEffect(() => {
    permisosImprimir();
    permisosCamara();
    const {
      adeudo: {
        num_placa,
        NUM_TRAMITE,
        NUM_REFERENCIA
      },
      banco: {
        respuesta_banco,
        num_tarjet_cc,
        mes_exp,
        anio_exp,
        nombre_titular,
        num_autorizacion,
        num_operacion,
        importe,
        fecha_hora_pago,
      }
    } = route.params;

    let dataTabla = [
      {
        label: 'No. de tarjeta',
        value: '**** **** **** ' + num_tarjet_cc,
      },
      {
        label: 'Vence',
        value: mes_exp + '/' + anio_exp,
      },
      {
        label: 'Nombre cliente',
        value: nombre_titular,
      },
      {
        label: 'Respuesta Banco',
        value: respuesta_banco === 'approved' ? 'APROBADA' : respuesta_banco,
      },
      {
        label: 'Importe',
        value: price(importe),
      },
      {
        label: 'Placa',
        value: num_placa,
      },
      {
        label: 'No. Trámite',
        value: NUM_TRAMITE,
      },
      {
        label: 'Referencia',
        value: NUM_REFERENCIA,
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

  const post = (params, id_sesion) => {
    //metodo post que sube la imagen del ticket
    setLoading(true);
    fetch(
      url_esit + '/eSIT/P9_generales/digitalizacion/c_guarda_documento.jsp',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
        body: params,
      },
    )
      .then(response => response.json())
      .then(res => {
        //console.log("Respuesta guardar ticket Usu: ",res);
        setLoading(false);
        setTimeout(() => {
          Alert.alert('Mensaje', res.desc_error);
        }, 100);
      })
      .catch(e => {
        setLoading(false);
        setTimeout(() => {
          Alert.alert(
            'Error de conexión',
            'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
          );
        }, 100);
      });
  };

  const submit = async () => {
    //Pasa los parametros a post
    if (imagen){
      const {
        adeudo: {num_serie},
      } = route.params;
      let img64 = null;
      //---
      /*const img64 = await ImgToBase64.getBase64String(`file://${imagen.path}`)
      .then(base64String => {
        return base64String;
      })
      .catch(err => {
      Alert.alert('Error','No se pudo obtener la foto, inténtelo de nuevo.');
      //console.error(err)
      });*/
      if (Platform.OS == 'ios') {
        try {
          const resizedImage = await ImageResizer.createResizedImage(imagen.path, 800, 800, 'JPEG', 80);
          img64 = await RNFS.readFile(resizedImage.uri, 'base64');
        } catch (err) {
          //console.log('Error al redimensionar o leer la imagen:', err);
        }
      }
      else if (Platform.OS == 'android') {
        img64 = await imageCompress
          .compress(`file://${imagen.path}`, {
            compressionMethod: 'auto',
            returnableOutputType: 'base64',
          })
          .then(img64Compress => {
            return img64Compress;
          })
          .catch(err => 
            console.log(".")
          );
      }
      //---
      let params = {
        imagen_movil: img64,
        numero_serie: num_serie,
        id_tipo_docto: 116,
        codigo_usuario: id_usuario,
        id_control: id_control,
        medio: 'MV',
        id_objeto: 11,
      };
      post(ordenarParametros(params), cookie);
    } else {
      Alert.alert('Datos Incompletos','Todavía no se captura ninguna fotografía.');
    }
  };

  const datosTicket = () => {
    const {
      adeudo: {
        codigo_vehicular,
        num_placa,
        num_serie,
        ejercicios_fiscales,
        NUM_REFERENCIA,
      },
      banco: {
        respuesta_banco,
        num_tarjet_cc,
        nombre_titular,
        num_autorizacion,
        num_operacion,
        importe,
        fecha_hora_pago,
      },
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
        '\nEstatus de la transacción: ' +
        (respuesta_banco === 'approved' ? 'APROBADA' : respuesta_banco),
    });
    commands.push({
      append: 'No. Tarjeta:    ' + '************' + num_tarjet_cc,
    });
    commands.push({append: 'Cliente:        ' + nombre_titular});
    commands.push({append: 'Cod. Vehicular: ' + codigo_vehicular});
    commands.push({append: 'Placa:          ' + num_placa});
    commands.push({append: 'No. serie:      ' + num_serie});
    commands.push({append: 'Adeudos:        ' + ejercicios_fiscales});
    commands.push({append: 'Referencia:     ' + NUM_REFERENCIA});
    commands.push({append: 'Autorización:   ' + num_autorizacion});
    commands.push({append: 'Operación:      ' + num_operacion});
    commands.push({append: 'Fecha:          ' + fecha_hora_pago});
    commands.push({
      appendAlignment: StarPRNT.AlignmentPosition.Center,
      data:
        '\n\n\n\n__________________________________\n' + nombre_titular + '\n',
    });
    commands.push({
      append:
        '\nPor este documento me obligo a pagar a la orden de la sociedad emisora de la tarjeta, el total  indicado en el mismo bajo las condiciones establecidas en el contrato de apretura de crédito establecido con la sociedad mencionada.\n\n',
    });
    commands.push({
      appendBarcode: `{B${NUM_REFERENCIA}`,
      absolutePosition: 50,
      BarcodeSymbology: StarPRNT.BarcodeSymbology.Code128,
      height: 40,
      hri: true,
    });
    commands.push({appendCutPaper: StarPRNT.CutPaperAction.PartialCutWithFeed});

    return commands;
  };

  const imprimirTurno = async () => {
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
        setImprimiendo(false);
        setTimeout(() => {
          Alert.alert('Error', 'Error al imprimir. Verifique que la impresora SM-T300i esté encendida y conectada.');
        }, 100);
      });
    })
    .catch(e => { //Bluetooth apagado/no vinculado
      setBuscarImpresora(false);
      setImprimiendo(false);
      setTimeout(() => {
        Alert.alert(
          'Error',
          'Error al imprimir, verifique que la impresora SM-T300i esté encendida y conectada.',
        );
      }, 100);
    });
  };

  const capturarFoto = () => {
    if (permisoCamara){
      setCapturar(true)
    }else{
      Alert.alert('Mensaje', 'No se otorgaron permisos de la camara');
    }
  }

  const submenuOpciones = () => {
    return (
      <View style={styles.submenu}>
        <Boton
          containerStyle={{width: '45%'}}
          botonStyle={{width: '100%'}}
          onPress={() => capturarFoto()}
        >
          <Text style={styles.textButton}>CAPTURAR</Text>
        </Boton>

        <Boton
          containerStyle={{width: '45%'}}
          botonStyle={{width: '100%',marginLeft: width(2)}}
          onPress={() => submit()}
        >
          <Text style={styles.textButton}>ENVIAR</Text>
        </Boton>
      </View>
    );
  };

  const scrollFinal = () => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };
//----

  return (
  <View style={styles.container}>
    <ImageBackground
      source={colores.IMAGEN_FONDO}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <Header titulo={' Detalles del Pago con Tarjeta'} backTo={true} icono={'card'} sesion={true} home={true}/>
      <Loading visible={loading} texto="Enviando..." />
      <Loading visible={buscarImpresora} texto={'Conectando impresora...'} />
      <Loading visible={imprimiendo} texto="Imprimiendo..." />
      
      <ScrollView ref={scrollViewRef}>
        <View style= {styles.scrollView}>
          <Camara
            visible={capturar}
            cerrar={() => setCapturar(false)}
            seleccionar={foto => {
              setImagen(foto);
              setCapturar(false);
            }}
            scroll={scrollFinal()}
          />

          <DatosTabla
            data={data}
          />
          <Boton
            containerStyle={styles.button}
            onPress={() => imprimirTurno()}
          >
            <Text style={styles.textButton}>
              IMPRIMIR
            </Text>
          </Boton>
          <Boton
            botonStyle={opciones ? styles.pagosOn : {}}
            onPress={() => {
              setOpciones(true);
              scrollFinal();
            }}
          >     
            <Text style={styles.textButton}>
              ENVIAR FOTO DEL TICKET
            </Text>
          </Boton>

          {opciones && submenuOpciones()}

          {imagen && (
            <Image
              source={{uri: 'file://' + imagen.path}}
              resizeMode="contain"
              style={styles.image}
            />
          )}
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
  scrollView:{
    alignItems: 'center',
    paddingBottom: 40,
    padding: '5%',
  },
  submenu: {
    flexDirection: 'row',
    paddingTop: '6%',
    paddingBottom: '5%'
  },
  button: {
    marginTop: 15,
    marginBottom: 20,
  },
  pagosOn: {
    backgroundColor: colores.COLOR_4,
    borderColor: colores.COLOR_3,
  },
  textButton: {
    fontWeight: 'bold',
    color: '#FFF',
  },
  image: {
    width: '95%',
    height: height(60),
    paddingTop: 20,
  },
});

export default DetallesPagoTarjetaUsu;
