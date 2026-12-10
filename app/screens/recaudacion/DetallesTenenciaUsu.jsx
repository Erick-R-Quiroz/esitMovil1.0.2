/*
 *--------------* DetallesTenenciaUsu.jsx *-------------------------*
 * Desc: Ver los datos, imprimir y pagar para usuarios.             *
 * Fecha: 17/09/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useRef,useState, useEffect} from 'react';
import {
  View,
  Text,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Dimensions,
  ScrollView,
  ImageBackground,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import TemaColor from '../../hooks/TemaColor';
import Boton from '../../src/components/Boton';
import Header from '../../src/components/Header';
import { url_esit } from '../../constants/conexion';
import Loading from '../../src/components/Loading';
import DatosTabla from '../../src/components/DatosTabla';
import { AbrirVentana,ResetearVentana } from '../../navigation/NavigationUtils';
import { price, ordenarParametros,permisoImpresora} from '../../src/utils/Funciones';
import FormasDePagoUsu from '../../src/components/FormasDePagoUsu';



const DetallesTenenciaUsu = ({route}) => {
  const navigation = useNavigation();
  const colores = TemaColor();
  const styles = createStyles(colores);

  const [data, setData] = useState([]); //Datos para mandar a la tabla
  const [referencia, setReferencia] = useState(false);
  const [loading, setLoading] = useState(false); // Loading de enviando
  const [permisos, setPermisos] = useState(false);
  const dataRef = useRef([]);
  const scrollViewRef = useRef(null);

//----
  useEffect(() => {
    //asigna en las variables correspondientes vistas o datos que seran utilizados
    permisosImprimir();
    const {
      propietario,
      vehiculo,
      ejercicios_fiscales,
      rfc,
      IMPORTE_TOTAL,
      NUM_REFERENCIA,
      domicilio,
      FECHA_VIGENCIA,
      tipo_persona,
      num_placa,
      validacion_persona,
      curp,
    } = route.params;

    let dataTabla = [
      {
        label: 'Propietario',
        value: propietario,
      },
      {
        label: 'Vehículo',
        value: vehiculo,
      },
      {
        label: 'Adeudos',
        value: ejercicios_fiscales,
      },
      {
        label: 'Placa',
        value: num_placa,
      },
      {
        label: 'Importe',
        value: price(IMPORTE_TOTAL),
      },
      {
        label: 'Domicilio',
        value: domicilio,
      },
    ];

    let valueCURP = (
      //Fila de CURP que cambie dependiendo a la validacion
      <View style={styles.value}>
        <Text style={{color: !validacion_persona ? 'red' : colores.TEXTO}}>
          {curp ?
            curp + (validacion_persona ? '' : ' (SIN VALIDAR)')
            : 'NO CUENTA CON CURP'
          }
        </Text>
        {(!validacion_persona && curp) && (
          <Pressable
            onPress={() => submitValidacion()}
            style={({ pressed }) => [
              styles.icon,
              {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
            ]}
          >
            <Icon name="clipboard-outline" size={32} color={colores.TEXTO}/>
          </Pressable>
        )}
      </View>  
    );

    const valueRFC = (
      //Fila de RFC que cambie dependiendo a la validacion
      <View style={styles.value}>
        <Text style={{color: !validacion_persona ? 'red' : colores.TEXTO}}>
          {rfc ?
            rfc + (validacion_persona ? '' : ' (SIN VALIDAR)')
            : 'NO CUENTA CON RFC'
          }
        </Text>
        {!validacion_persona && (
          <Pressable
            onPress={() => submitValidacion()}
            style={({ pressed }) => [
              styles.icon,
              {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
            ]}
          >
            <Icon name="clipboard-outline" size={32} color={colores.TEXTO}/>
          </Pressable>
        )}
      </View>  
    );

    dataTabla.unshift({
      //asigna el valor al principio del arreglo
      label: tipo_persona === 'M' ? 'RFC' : 'CURP',
      value: tipo_persona === 'M' ? valueRFC : valueCURP,
    });

    if (NUM_REFERENCIA) {
      dataTabla.splice(dataTabla.length - 2, 0, //agrega Referencia y Vigencia si es que existe
        {
          label: 'Referencia',
          value: NUM_REFERENCIA,
        },
        {
          label: 'Vigencia',
          value: FECHA_VIGENCIA,
        },
      );
      setReferencia(true)
    }
    setData(dataTabla);
    dataRef.current = dataTabla; 
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitValidacion = () => {
    //pasa los datos necesarios a postValidacion
    const {rfc,tipo_persona, curp} = route.params;
    const cookie = '';
    let params = {
      tipo_persona: tipo_persona,
    };
    if (tipo_persona === 'M') {
      params['rfc'] = rfc;
    } else {
      params['clave_curp'] = curp;
    }
    postValidacion(ordenarParametros(params),cookie);
  };

  const postValidacion = async (params, sesion_id) => {
    //Post que se realiza cuando el ususario no ha validado ya sea su curp o su rfc
    setLoading(true);
    fetch(
      url_esit +
        '/eSIT/P1_mov_padron/Persona/c_valida_persona_movil.jsp?accion=valida_persona_android',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          //Cookie: sesion_id,
        },
        body: params,
      },
    )
    .then(response => response.text())
    .then(res => {
      //console.log("Respuesta validar persona Usu:", res);
      setLoading(false);
      setTimeout(() => {
        const response = JSON.parse( //para separar los datos importantes (trae codigo script, no se necesita)
          res.slice(res.lastIndexOf('{'), res.lastIndexOf('}') + 1),
        );
        if (response.alerta) {
          Alert.alert('Mensaje', response.alerta);
        } else {
          const {tipo_persona} = route.params;
          //console.log("data actual tenencia Usu:", dataRef.current);
          let newData = [...dataRef.current];

          const index = newData.findIndex(item => { //da un valor dependiendo de el tipo de persona
            return item.label === (tipo_persona === 'M' ? 'RFC' : 'CURP');
          });
          newData[index].value = tipo_persona === 'M' ? response.rfc : response.curp; //se modifica el valor de CUPR/RFC ya validado
          setData(newData);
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
  };

  const postReferencia = (params, sesion_id) => {
    //hace la peticion de una referencia en caso de que no tenga una
    setLoading(true);
    fetch(
      url_esit +
        '/eSIT/P2_recaudacion/pago_tenencia/c_pago_tenencia.jsp?accion=registrar_tramite_cs',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          //Cookie: sesion_id,
        },
        body: params,
      },
    )
      .then(response => {
        return response.json()
        //PENDIENTE4 (SESION INVALIDADA PARA GENERAR REFERENCIA EN TENENCIA USU)
        .catch(err => {
          //console.warn('Sesion Invalidada:', err);
          Alert.alert('Error', 'La sesión ha terminado.');
          ResetearVentana(navigation,'DrawerNavigator')
          return null;
        });
      })
      .then(res => {
        if (!res) {
          setLoading(false);
          return;
        }
        //console.log('Respuesta generar referencia tenencia Usu: ', res);
        if (JSON.stringify(res) == '{}' || res.NUM_REFERENCIA === '') {
          setLoading(false);
          Alert.alert(
            'Mensaje',
            'No es posible generar la referencia, vuelva a consultar su adeudo, si el problema persiste, reportelo al Centro de Atención Telefónica.',
          );
        } else {
          const newData = data;
          const {NUM_REFERENCIA, FECHA_VIGENCIA, BANCOS, fecha_consulta} = res;
          newData.push({label: 'Referencia', value: NUM_REFERENCIA});
          newData.push({label: 'Vigencia', value: FECHA_VIGENCIA});
          navigation.setParams({ //Se actualiza route.params para cuando se pase a FormasdePagoUsu
            NUM_REFERENCIA: NUM_REFERENCIA,
            FECHA_VIGENCIA: FECHA_VIGENCIA,
            BANCOS: BANCOS,
            fecha_consulta: fecha_consulta,
          });
          setData(newData);
          setLoading(false);
          setReferencia(true);
        }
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
      ;
  };

  const submitReferencia = () => {
    //le pasa los datos que necesita postReferencia
    const {aleatorio, codigo_estatal, codigo_vehicular} = route.params;
    const cookie = '';
    let params = {
      codigo_estatal: codigo_estatal,
      codigo_vehicular: codigo_vehicular,
      aleatorio: aleatorio,
    };
    postReferencia(ordenarParametros(params),cookie);
  };

  const scrollFinal = () => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };

  const permisosImprimir = async () => {
    if (Platform.OS === 'android') {
    //console.log("android Version: ",Number(Platform.Version));
    const granted = await permisoImpresora(Number(Platform.Version));
    //console.log("granted: ",granted);
    setPermisos(granted);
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
        <Header titulo={'Adeudo de Tenencia (Datos)'} backTo={true} icono={'car-outline'} sesion={true} home={true}/>
        <Loading visible={loading} texto={'Enviando...'} />
        
        <ScrollView ref={scrollViewRef} style={styles.scrollView} contentContainerStyle={{paddingBottom:100}}>   
          <View style={{paddingTop: 30}}/>
          <DatosTabla data={data}/>

          {referencia ? 
          (
            <View>
              <FormasDePagoUsu
                ticket={route.params}
                permisos = {permisos}
                scroll={scrollFinal}
              />
            </View>
          ) : 
          (
            <Boton
              botonStyle={{width: '100%'}}
              onPress={() => submitReferencia()}
            >
              <Text style={styles.text}>
                GENERAR REFERENCIA
              </Text>
            </Boton>
          )}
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
  scrollView: {
    paddingLeft: '5%',
    paddingRight: '5%',
  },
  value: {
    width: '68%',
    flexDirection: 'column',
    alignItems: 'flex-start'
  },
  icon: {
    paddingTop: 7,
  },
  text: {
    textAlign: 'center',
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  pagosOn: {
    borderColor: '#d6d6d7',
    backgroundColor: '#b5b5b6',
    shadowColor: '#99999b',
  },
  botonPagos: {
    marginTop: 10,
    marginLeft: '10%',
  },
  botonTextPagos: {
    fontWeight: 'bold',
    color: '#000',
  },
});


export default DetallesTenenciaUsu;
