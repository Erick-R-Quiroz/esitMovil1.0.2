/*
 *------------------* ObtenerComprobante.jsx *----------------------*
 * Desc: Ver los datos de la referencia consultada.                 *
 * Fecha: 03/09/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState,useEffect} from 'react';
import {
  View,
  Text,
  Alert,
  StyleSheet,
} from 'react-native';
import {width} from 'react-native-dimension';
import MostrarDocto from './MostrarDocto';
import TemaColor from '../../hooks/TemaColor';
import Boton from '../../src/components/Boton';
import Header from '../../src/components/Header';
import { url_esit } from '../../constants/conexion';
import { numAleatorio } from '../../src/utils/Funciones';


const ObtenerComprobante = ({route}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [urlComprobante, setUrlComprobante] = useState(''); //Comprobante de pagos
  const [urlBeneficios, setUrlBeneficios] = useState(''); //Hoja de beneficios
  const [urlTarjetaCir, setUrlTarjetaCir] = useState(''); //Tarjeta de circulacion
  const [urlMensajeE, setUrlMensajeE] = useState('Cargando documentos. Por favor, espere un momento...'); //Mensaje de espera o error (si es que existe)
  const fechaHoy = new Date();
  
  const [mostrarComprobante, setMostrarComprobante] = useState(false); //Mostrar comprobante de pagos
  const [mostrarBeneficios, setMostrarBeneficios] = useState(false); //Mostrar hoja de beneficios
  const [mostrarTarjetaCir, setMostrarTarjetaCir] = useState(false); //Mostrar tarjeta de circulacion (no se ocupa)
  const [keyDocumento, setKeyDocumento] = useState(0);
  const [urlsOk, setUrlsOk] = useState(false);
  


//----
  useEffect(() => {
    if (urlsOk === false) {
      _obtenerUrlsDocumentos(route.params.codigo_vehicular);
      //aqui mostrar el mensaje y ocultar los botones
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  const _obtenerUrlsDocumentos = (codigo_v) => {
    fetch(
      url_esit +
        '/eSIT/P9_generales/formatos/impuesto/c_url_formatos.jsp?codigo_vehicular=' +
        codigo_v,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        },
      },
    )
    .then(response => response.json())
    .then(res => {
      //console.log("Respuesta: ",res);

      //Comprobante
      if (
        res.error === 'NO' &&
        res.urlFormatoCV != '' &&
        res.urlFormatoCV != null
      ) {
          setUrlComprobante(res.urlFormatoCV);
        }
      //Hoja de Beneficios  
      if (
        res.error === 'NO' &&
        res.urlBeneficios != '' &&
        res.urlBeneficios != null
      ) {
        setUrlBeneficios(res.urlBeneficios);
      }
      //Tarjeta de circulacion
      if (
        res.error === 'NO' &&
        res.urlTarjetaCir != '' &&
        res.urlTarjetaCir != null
      ) {
        setUrlTarjetaCir(res.urlTarjetaCir);
      }
      //Error / Sin Documento
      if (res.error == 'SI') {
      setUrlMensajeE('No es posible obtener su comprobante de pago, por favor llame al centro de atención a contribuyentes (800-737 7383).');
      } else {
        setUrlMensajeE('Al hacer clic en el botón Comprobante o Beneficios, el documento correspondiente se descargará y aparecerá en esta sección.');
      }
      
      setUrlsOk(true);
      })
      .catch(e => {
        setUrlMensajeE('No es posible obtener su comprobante de pago, por favor llame al centro de atención a contribuyentes (800-737 7383).');
        setUrlsOk(true);
      });
  };


  const verDescargarComprobante = () => {
    return (
        <MostrarDocto
          key={keyDocumento}
          urlDocumento={urlComprobante}
          nombreArchivo={
            'DecISTUVhgo' +
            fechaHoy.getFullYear() +
            '_' +
            numAleatorio(1, 9999) +
            '.pdf'
          }
        />
    );
  };

  const verDescargarBeneficios = () => {
    return (
        <MostrarDocto
          key={keyDocumento}
          urlDocumento={urlBeneficios}
          nombreArchivo={
            'BeneficiosHGO' +
            fechaHoy.getFullYear() +
            '_' +
            numAleatorio(1, 9999) +
            '.pdf'
          }
        />
    );
  };

  const verDescargarTarjetaCir = () => {
    return (
        <MostrarDocto
          key={keyDocumento}
          urlDocumento={urlTarjetaCir}
          nombreArchivo={
            'TarjetaCircHGO' +
            fechaHoy.getFullYear() +
            '_' +
            numAleatorio(1, 9999) +
            '.pdf'
          }
        />
    );
  };

  const mensajeError = () => {
    return (
      <Text style={styles.textAlert}>{urlMensajeE}</Text>
    );
  }
//----

  return (
  <View style={styles.container}>
    <Header titulo={'Comprobante de pago'} backTo={true} icono={'documents'} sesion={route.params.sesion} home={true}/>
    
    
      {urlMensajeE !== "Cargando documentos. Por favor, espere un momento..." && (
      <View style={styles.buttons}>  
      <View style={styles.button}>
        <Boton
          botonStyle={{width: '95%'}}
          onPress={() => {
            urlComprobante !== ''
            ? ( setKeyDocumento(prev => prev + 1),
                setMostrarComprobante(true),
                setMostrarBeneficios (false),
                setMostrarTarjetaCir(false)
            )
            : Alert.alert(
              'Comprobante',
              'No existe Comprobante de pago.',
            );
        }}>
          <Text style={styles.text}>
            Comprobante
          </Text>
        </Boton>
      </View>
     

      <View style={styles.button}>
        <Boton
          botonStyle={{width: '95%'}}
          onPress={() => {
            urlBeneficios !== ''
            ? (
              setKeyDocumento(prev => prev + 1),
              setMostrarComprobante(false),
              setMostrarBeneficios(true),
              setMostrarTarjetaCir (false)
            ) :
              Alert.alert(
                'Hoja de Beneficios',
                'No existe hoja de beneficios.',
              );
        }}>
            <Text style={styles.text}>
              Beneficios
            </Text>
        </Boton>
      </View>
      </View> 
    )}  

    
    <View style={styles.format}>
        { mostrarComprobante ? verDescargarComprobante()
        : mostrarBeneficios ? verDescargarBeneficios()
        : mostrarTarjetaCir ? verDescargarTarjetaCir()
        : mensajeError()}
    </View>
  </View>
  )
}

const createStyles = (colores) => StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 20,
    paddingLeft: 5,
    paddingBottom: 20,
    backgroundColor:colores.COLOR_1
  },
  button: {
    flex: 1,
  },
  format: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderTopWidth: 15,
    borderBottomWidth: 12,
    borderColor: colores.GRIS_CLARO,
  },
  text: {
    fontWeight: 'bold',
    color: '#FFF'
  },
  textAlert: {
    fontSize: 20,
    color: colores.GRIS_OSCURO,
    textAlign: 'justify',
    paddingLeft: 35,
    paddingRight: 35,
  },
});

export default ObtenerComprobante;
