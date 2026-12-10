/*
 *---------------------* DatosPredial.jsx *-------------------------*
 * Desc: Muestra y descarga el documento mediante url.              *
 * Fecha: 04/09/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState,useEffect} from 'react';
import {
  Text,
  View,
  Alert,
  Share,
  Platform,
  Dimensions,
  StyleSheet,
} from 'react-native';
import RNFS from 'react-native-fs';
//import Pdf from 'react-native-pdf';
import Pdf from 'react-native-pdf-jsi';
import ReactNativeBlobUtil from 'react-native-blob-util';
import TemaColor from '../../hooks/TemaColor';
import Loading from '../../src/components/Loading';


const MostrarDocto = ({urlDocumento,nombreArchivo}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [loading, setLoading] = useState(true);
  const [pathArchivo, setPathArchivo] = useState('');

  
  useEffect(() => {
    descargarDoc();
    setLoading(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlDocumento]);

  //Se descarga el archivo y se guarda en el dispositivo
  const descargarDoc = async () => {
    try {
      let ruta = '';
      let rutaArchivo =
        Platform.OS === 'ios'
        ? ReactNativeBlobUtil.fs.dirs.DocumentDir
        : ReactNativeBlobUtil.fs.dirs.DownloadDir;

      if (Platform.OS === 'android') {
        ruta = RNFS.DownloadDirectoryPath + '/' + nombreArchivo;
      } else {
        ruta = RNFS.DocumentDirectoryPath + '/' + nombreArchivo;
      }

      const configuracion = {
        fileCache: true,
        title: nombreArchivo,
        path: rutaArchivo + '/' + nombreArchivo,
      };

      const res = await ReactNativeBlobUtil.config(configuracion).fetch(
        'GET',
        urlDocumento,
        {},
      );

      const filePath = res.path();
      setPathArchivo(filePath);

      if (Platform.OS === 'android') {
        await RNFS.copyFile(filePath, ruta);
        Alert.alert(
          'Éxito',
          'El archivo se guardó en su dispositivo en la carpeta Descargas',
        );
      }

      if (Platform.OS === 'ios') {
        setTimeout(() => {
          ReactNativeBlobUtil.ios
            .openDocument(filePath)
            .then(() => {
              //console.log('Documento abierto correctamente');
            })
            .catch(() => {
              //console.log('Error al abrir el documento', err);
              try {
                Share.share({
                  title: 'Compartir archivo',
                  url: `file://${filePath}`,
                });
              } catch (er) {
                //console.log('No se pudo compartir directo, copiando...', er);
              }  
            });
        }, 500);
      }
    } catch (e) {
        //console.log('Error al descargar:', e);
        Alert.alert('Error', 'No se pudo descargar el archivo.');
    } finally {
      setLoading(false);
    }
  };

  const source = pathArchivo ? { uri: `file://${pathArchivo}`, cache: true } : null;

  return (
    <View style={styles.container}>
      <Loading texto="Descargando..." visible={loading} />

      {!loading && source ? (
        <View >
          <Pdf
            source={source}
            onError={() => {
              //console.log(`No es posible ver el archivo descargado: ${error}`);
              Alert.alert('Error', 'No es posible ver el archivo descargado');
            }}
            style={styles.pdf}
            pagingEnabled={true}
          />
        </View>
      ) : !loading && !source ? (
        <Text>No es posible descargar el documento</Text>
      ) : null}
    </View>
  );
}

const createStyles = (colores) => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  pdf: {
    flex: 1,
    backgroundColor: colores.GRIS_OSCURO,
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
});

export default MostrarDocto;
