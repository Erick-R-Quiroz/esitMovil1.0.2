/*
 *------------------* DatosReferencia.jsx *-------------------------*
 * Desc: Ver los datos de la referencia consultada.                 *
 * Fecha: 25/08/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useEffect,useState,useRef} from 'react';
import {
  View,
  Text,
  Alert,
  Image,
  Share,
  Platform,
  StyleSheet,
  ScrollView,
  ImageBackground,
} from 'react-native';
import RNFS from 'react-native-fs';
import ViewShot from 'react-native-view-shot';
import { useNavigation } from '@react-navigation/native';
import TemaColor from '../../hooks/TemaColor';
import Boton from '../../src/components/Boton';
import Header from '../../src/components/Header';
import Loading from '../../src/components/Loading';
import DatosTabla from '../../src/components/DatosTabla';
import FormasDePago from '../../src/components/FormasDePago';
import { price, numAleatorio } from '../../src/utils/Funciones';
import { permisosGuardarImagen } from '../../src/utils/Funciones';
import { AbrirVentanaParams } from '../../navigation/NavigationUtils';


const DatosReferencia = ({route}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);
  const navigation = useNavigation();

  const [data, setData] = useState([]);
  const [ticket, setTicket] = useState({});
  const [takingPhoto, setTakingPhoto] = useState(false);
  const viewShotRef = useRef(null);
  const scrollViewRef = useRef(null);
  const fechaHoy = new Date();

  const estatus_tramite = route.params.estatus_tramite;
  const referencia = route.params.referencia;
  const codigo_vehicular = route.params.codigo_vehicular;
  const fecha_vigencia = route.params.fecha_vigencia;
  let fechaComprobante = false;

//----
  const anioVigencia = fecha_vigencia.split("/")[2]; 
  //console.log("ANIO PAGO: ",anioVigencia.slice(2));

  if (fechaHoy.getFullYear().toString().slice(2,4) === anioVigencia.slice(2)) {
    fechaComprobante = true;
  }

  useEffect(() => {
    //obtiene los datos de la pantalla anterior y lo asigna a las variables que necesita la vista
    const {
      referencia,
      estatus_tramite,
      num_tramite,
      fecha_vigencia,
      descripcion,
      ingreso,
      bancos,
      fecha_consulta,
      institucion_pago,
      folio_pago,
      fecha_hora_pago,
      tipo_pago,
    } = route.params;

    const dataTabla = [
      {
        label: 'Referencia',
        value: referencia,
      },
      {
        label: 'Estatus Referencia',
        value: statusValor(estatus_tramite),
        valueStyle: {color: '#3A932C'},
      },
      {
        label: 'Trámite',
        value: num_tramite,
      },
      {
        label: 'Vigencia',
        value: fecha_vigencia,
      },
      {
        label: 'Descripción Trámite',
        value: descripcion,
      },
      {
        label: 'Importe',
        value: price(ingreso),
      },
      {
        label: 'Institución pago',
        value: institucion_pago,
      },
      {
        label: 'Folio pago',
        value: folio_pago,
      },
      {
        label: 'Medio pago',
        value: tipo_pago,
      },
      {
        label: 'Fecha pago',
        value: fecha_hora_pago,
      },
    ];

    const ticketData = [
      {
        label: 'Importe',
        labelStyle: {fontWeight: 'bold'},
        value: price(ingreso),
        valueStyle: {fontWeight: 'bold'},
      },
      {
        label: 'Descripción',
        value: descripcion,
      },
      {
        label: 'Trámite',
        value: num_tramite,
      },
      {
        label: 'Referencia',
        value: referencia,
      },
      {
        label: 'Vigencia',
        value: fecha_vigencia,
      },
      {
        label: 'Fecha consulta',
        value: fecha_consulta,
      },
    ];

    const ticketPago = {
      ticketData: ticketData,
      bancos: bancos,
      referencia: referencia,
    };

    setData(dataTabla);
    setTicket(ticketPago);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  const statusValor = (status) => {
    switch (status) {
      case 'N':
        return 'No Vigente';
      case 'V':
        return 'Vigente';
      case 'P':
        return 'Pagado';
    }
  };

  const headerIconos =  () => {
    //Retorna header con iconos para la captura
    return (
      <Image
        resizeMode="contain"
        style={styles.imageHeader}
        source={require('../../assets/images/logo_hidalgo.png')}
      />
    );
  };

  const obtenerFormato = async () => {
      // Verificar permisos si la plataforma es Android
      if (Platform.OS === 'android' && !(await permisosGuardarImagen())) {
        return;
      }
      AbrirVentanaParams(
        navigation,
        'ObtenerComprobante',
        {codigo_vehicular: codigo_vehicular, cookie: '', sesion: false},
      );
  }

  const guardarImagen = async (datos) => {
    //guarda la imagen dependiendo el dispositivo
    var ruta = '';
    var desc_ruta = '';

    if (Platform.OS === 'android' && !(await permisosGuardarImagen())) {
      return;
    }
    //continua si se tienen los permisos
    if (Platform.OS == 'android') {
      ruta =
        RNFS.DownloadDirectoryPath +
        '/ficha_pago_hgo' +
        numAleatorio(1, 999) +
        '.jpg';
      desc_ruta = 'Descargas';

      RNFS.copyFile(datos, ruta)
      .then(success => {
        Alert.alert(
          'Éxito',
          'La imagen se guardó en la carpeta ' + desc_ruta,
        );
      })
      .catch(err => {
        Alert.alert(
          'Error',
          `No fue posible guardar la imagen: ${err.message}`,
        );
      });
    }
    if (Platform.OS == 'ios') {
      ruta =
        RNFS.DocumentDirectoryPath +
        '/ficha_pago_hgo' +
        numAleatorio(1, 999) +
        '.jpg';

      try {
        await RNFS.copyFile(datos, ruta);

        const respuesta = await Share.share({
          title: 'Compartir archivo',
          url: `file://${ruta}`,
        });
        if (respuesta.action === Share.sharedAction) {
          if (respuesta.activityType) {
            Alert.alert('Éxito', 'La imagen se guardó con exito');
          } else {
            //console.log('Archivo compartido');
          }
        } else if (respuesta.action === Share.dismissedAction) {
          //console.log('El usuario no acepto Compartir');
        }
      } catch (error) {
        //console.error('Error al guardar o compartir la imagen:', error.message);
        Alert.alert(
          'Error',
          `No fue posible guardar o compartir la imagen: ${error.message}`,
        );
      }
    }
  }

  const guardarComoImagen = () => {
    setTakingPhoto(true);
    setTimeout(() => {
      viewShotRef.current
      .capture()
      .then(datos => {
        //toma la captura
        //console.log("Datos imagen referencia: ",datos);
        //Se agrega este código al cambiar la libreria CameraRoll
        guardarImagen(datos);
        setTakingPhoto(false);
      })
      .catch(e => {
        setTakingPhoto(false);
        setTimeout(() => {
          Alert.alert(
            'Error',
            'Ocurrió un error al guardar la imagen.',
          );
        }, 100);
      });
    }, 100);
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
      <Header titulo={'Consulta de Referencias (Datos)'} backTo={true} icono={'receipt-outline'} sesion={false} home={true}/>
      <Loading visible={takingPhoto} texto="Tomando captura..." />
      <ScrollView ref={scrollViewRef} style={styles.scrollView} contentContainerStyle={{ paddingBottom:40}}>         
          <ViewShot
            ref={viewShotRef}
            options={{format: 'jpg', quality: 0.9}}
            snapshotContentContainer={true}
            style  ={takingPhoto ? { backgroundColor: colores.COLOR_1} : {}}
          >
            {takingPhoto ? (headerIconos()) : <View style={styles.imageHeader}></View>}
            <DatosTabla data={data}/> 
          </ViewShot>

          {estatus_tramite === 'V' ? (
            <FormasDePago
              ticket={ticket}
              scroll={scrollFinal}
            />
          ) : (
            <Boton
              containerStyle={[styles.boton,{alignItems: 'center'}]}
              onPress={() => guardarComoImagen()}
            >
              <Text style={styles.textButton}>
                GUARDAR COMO IMAGEN
              </Text>
            </Boton>
          )}
          
          {estatus_tramite === 'P' &&
          referencia.substr(2, 2) === '70' &&
          codigo_vehicular > 0 &&
          fechaComprobante ? (
            <Boton
              containerStyle={{
                marginTop: '5%',
                marginBottom: '5%',
                alignItems: 'center'
              }}
              onPress={() => obtenerFormato()}
            >
              <Text style={styles.textButton}>
                OBTENER COMPROBANTES
              </Text>
            </Boton>
          ) : (
            <Text></Text>
          )}
      </ScrollView>
    </ImageBackground>  
  </View>
  );
}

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
  imageHeader: {
    height: 80,
    width: 80,
    alignSelf: 'flex-start',
  },
  scrollView: {
    paddingLeft: '6%',
    paddingRight: '6%',
  },
  boton: {
    width: '100%',
    marginTop: '5%',
    marginBottom: '4%'
  },
  textButton:{
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});

export default DatosReferencia;
