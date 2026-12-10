/*
 *----------------* TicketVentanilla.jsx *--------------------------*
 * Desc: Muestra los datos en formato de ticket y permite crear una *
 * imagen de ese ticket                                             *
 * Fecha: 28/08/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState,useRef} from 'react';
import {
  View,
  Text,
  Share,
  Alert,
  Platform,
  StyleSheet,
  ScrollView,
} from 'react-native';
import RNFS from 'react-native-fs';
import ViewShot from 'react-native-view-shot';
import Barcode from '@kichiyaki/react-native-barcode-generator';
import Boton from './Boton';
import Header from './Header';
import Loading from './Loading';
import DatosTabla from './DatosTabla';
import { numAleatorio, permisosGuardarImagen } from '../utils/Funciones';


const TicketVentanilla = ({route}) => {
  const ticketData = route.params.ticketData;
  const bancos = route.params.bancos;
  const referencia = route.params.referencia;

  const [takingPhoto, setTakingPhoto] = useState(false);
  const viewShotRef = useRef(null);

//----
   const guardarImagen = async (data) => {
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

      RNFS.copyFile(data, ruta)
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
        await RNFS.copyFile(data, ruta);

        const respuesta = await Share.share({
          title: 'Compartir archivo',
          url: `file://${ruta}`,
        });
        if (respuesta.action === Share.sharedAction) {
          if (respuesta.activityType) {
            //console.log(`Compartido con actividad: ${respuesta.activityType}`);
            Alert.alert('Éxito', 'La imagen se guardó con exito');
          } else {
            //console.log('Archivo compartido');
          }
        } else if (respuesta.action === Share.dismissedAction) {
          //console.log('El usuario no acepto Compartir');
        }
      } catch (error) {
        Alert.alert(
          'Error',
          `No fue posible guardar o compartir la imagen: ${error.message}`,
        );
      }
    }
  }

  const submitImagen = async () => {
    setTakingPhoto(true);
    setTimeout(() => {
      viewShotRef.current
      .capture()
      .then(data => {
        //console.log(data);
        guardarImagen(data, ticketData.num_placa);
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
      })
      .finally(() => {
        setTakingPhoto(false);
      });
    }, 100);
  }
//----

  return (
  <View style={styles.cointainer}>
    <Header titulo={'Ticket'} backTo={true} icono={'document-outline'} sesion={false}/>
    <Loading visible={takingPhoto} texto="Tomando captura..." />
        
    <ScrollView>
      <ViewShot
        style={{backgroundColor: 'white'}}
        //Cambio
        ref={viewShotRef}
        options={{format: 'jpg', quality: 0.9}}
        snapshotContentContainer={true}
      >
        <View style={{paddingLeft: '5%', paddingRight: '5%'}}>
            <DatosTabla data={ticketData} ticket/>
          <Text style={styles.text}>
            Pague en sucursales de:
          </Text>
          <Text style={{paddingBottom: 20}}>{bancos}</Text>
            <Barcode
              value={referencia}
              text={referencia}
              format="CODE128"
              height={75}
              width={2}
            />
            
          <Text style={styles.text}>
            Presente esta imagen en cualquiera de las anteriores instituciones para realizar el pago.
            {'\n'}
          </Text>

          {!takingPhoto && (
            <Boton
              containerStyle={styles.boton}
              botonStyle={{
                width: '100%'
              }}
              onPress={() => {submitImagen()}}
            >
              <Text style={styles.textBoton}>
                GUARDAR COMO IMAGEN
              </Text>
            </Boton>
          )}
        </View>
      </ViewShot>
    </ScrollView>
  </View>
  );
}

const styles = StyleSheet.create({
  cointainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  containerIcon: {
    height: 35,
    marginTop: 18,
    marginLeft: 10,
    paddingLeft: 15
  },
  text: {
    color: '#000000',
    fontSize: 15,
    paddingTop: 10,
    fontWeight: 'bold', 
  },
  boton: {
    marginTop: '5%',
    marginBottom: '8%',
  },
  textBoton: {
    color: '#FFFFFF',
    fontWeight: 'bold', 
  }
});

export default TicketVentanilla;