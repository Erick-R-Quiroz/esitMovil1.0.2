/*
 *------------------------* DetallesTurnoUsu.jsx *------------------*
 * Desc: Muestra el número de turno solicitado al servidor de       *
 *  turnos                                                          *
 * Fecha: 07/10/2025                                                *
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
  ImageBackground,
} from 'react-native';
import {useSelector} from 'react-redux';
import {StarPRNT} from 'react-native-print-star';
import Icon from 'react-native-vector-icons/Ionicons';
import TemaColor from '../../hooks/TemaColor';
import Boton from '../../src/components/Boton';
import Header from '../../src/components/Header';
import Loading from '../../src/components/Loading';
import { url_esit } from '../../constants/conexion';
import { permisoImpresora } from '../../src/utils/Funciones';


const DetallesTurnoUsu = ({route}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [loading, setLoading] = useState(false);
  const [buscarImpresora, setbuscarImpresora] = useState(false);
  const [imprimiendo, setImprimiendo] = useState(false);
  const [permisos, setPermisos] = useState (false);
  const [turno, setTurno] = useState([]);

  const cookie = useSelector((state) => state.sesion.cookie);
  const {accion, id_area, id_servicio, descArea} = route.params;
  
//----
  const permisosImprimir = async () => {
    if (Platform.OS === 'android') {
      //console.log("android Version: ",Number(Platform.Version));
      const granted = await permisoImpresora(Number(Platform.Version));
      //console.log("granted: ",granted);
      setPermisos(granted);
    }
  };

  useEffect(() => {
    permisosImprimir();
    setLoading(true);
    fetch(
      url_esit +
        '/eSIT/P9_turno/proceso_turno/c_recolector.jsp?accion=' +
        accion +
        '&id_area=' +
        id_area +
        '&id_servicio=' +
        id_servicio,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          //Cookie: cookie,
        },
        body: '',
      },
    )
      .then(response => response.json())
      .then(res => {
        //console.log("respuesta: ",res);
        setLoading(false);
        setTimeout(() => {
          if (res.respuesta === 'OK') {
            setTurno([
              {
                descArea: descArea,
                fecha: res.fecha,
                mensaje1: 'Turno válido sólo para esta fecha',
                num_turno: res.num_turno,
                mensaje2:
                  res.en_espera === '0'
                    ? 'Bienvenido, usted es la primer persona en fila'
                    : 'Bienvenido, hay '+res.en_espera+' personas antes que usted',
              }
            ]);
          } else {
            if (res.respuesta === 'ER' && res.desc_error) {
              Alert.alert('Mensaje', res.desc_error);
            } else {
              Alert.alert(
                'Error',
                'El servidor devolvió una respuesta con un error desconocido.',
                );
              }
          }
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  const datosTurno = () => {
    let commands = [];
    turno.map(dataT => {
      commands.push({appendInternational: 'LatinAmerica'});
      commands.push({appendEncoding: 'UTF-8'});
      commands.push({append: dataT.descArea});
      commands.push({enableEmphasis: false});
      commands.push({
        appendAlignment: StarPRNT.AlignmentPosition.Center,
        data: '\n' + dataT.fecha,
      });
      commands.push({append: dataT.mensaje1});
      commands.push({enableEmphasis: true});
      commands.push({enableMultiple: true, width: 6, height: 6});
      commands.push({
        appendAlignment: StarPRNT.AlignmentPosition.Center,
        data: '\n\n' + dataT.num_turno,
      });
      commands.push({enableEmphasis: false});
      commands.push({enableMultiple: false});
      commands.push({
        appendAlignment: StarPRNT.AlignmentPosition.Center,
        data: '\n\n' + dataT.mensaje2,
      });
      commands.push({
        appendCutPaper: StarPRNT.CutPaperAction.PartialCutWithFeed,
      });
    });

    return commands;
  };

  const imprimirTurno = async () => {
    if (!permisos) {
      Alert.alert('Permisos requeridos', 'Se necesita acceso a Bluetooth para conectarse a la impresora. Por favor, concede los permisos Bluetooth para continuar con la impresión.');
      return;
    }
    setbuscarImpresora(true);
    await StarPRNT.portDiscovery('All')
    .then(res => {
      //console.log("respuestaImpresora: ",res);
      setbuscarImpresora(false);
      setImprimiendo(true);
      StarPRNT.print('EscPosMobile', datosTurno(), res[0].portName)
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
      setbuscarImpresora(false);
      setImprimiendo(false);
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
      <Header titulo={'Turno'} backTo={true} icono={'ticket'} sesion={true} home={true}/>
     
      <Loading texto="Enviando..." visible={loading} />
      <Loading visible={buscarImpresora} texto={'Conectando impresora...'} />
      <Loading visible={imprimiendo} texto={'Imprimiendo...'} />

      {turno.map(data => (
        <View style={styles.column} key={Math.random()}>
          <Text style={[styles.text,{fontSize: 21,padding: 12}]}>{data.descArea}</Text>
          <Text style={styles.smallText}>{data.mensaje1}</Text>
          <Text style={styles.smallText}>{data.fecha}</Text>
          <Text style={[styles.text,{fontSize: 115}]}>{data.num_turno}</Text>
          <Text style={styles.smallText}>{data.mensaje2}</Text>
        </View>
      ))}

      <View style={{alignItems: 'center'}}>
        <Boton
          botonStyle={styles.button}
          onPress={() => { imprimirTurno()}}
        >
          <Text style={[styles.buttonText,{fontSize: 15,paddingRight:20}]}>IMPRIMIR</Text>
          <Icon name="print-outline" size={35} color={'#FFFFFF'}/>
        </Boton> 
      </View>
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
  image: {
    width: 110,
    height: 60,
    marginRight: '5%',
  },
  column: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    paddingTop: 45,
  },
  text: {
    color: colores.BASE_1,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  smallText: {
    fontSize: 14,
    color: colores.BASE_1,
    fontWeight: 'bold',
    alignContent: 'center',
    textAlign: 'center',
    padding: 3,
  },
  button: {
    marginTop: 20,
    width: 200, 
    height: 65
  },
  buttonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
});

export default DetallesTurnoUsu;
