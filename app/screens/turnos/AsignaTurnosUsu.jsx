/*
 *------------------------* AsignaTurnosUsu.jsx *-------------------*
 * Desc: Muestra los servicios disponibles en área del usuario para *
 *  asignar un turno de atención                                    *
 * Fecha: 06/10/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  Alert,
  Pressable,
  StyleSheet,
  ScrollView,
  ImageBackground,
} from 'react-native';
import {useSelector} from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { AbrirVentanaParams } from '../../navigation/NavigationUtils';
import TemaColor from '../../hooks/TemaColor';
import Header from '../../src/components/Header';
import { url_esit } from '../../constants/conexion';
import Loading from '../../src/components/Loading';


const AsignaTurnosUsu = ()  => {
  const navigation = useNavigation();
  const colores = TemaColor();
  const styles = createStyles(colores);
  const id_area = useSelector((state) => state.sesion.id_area);
  const cookie = useSelector((state) => state.sesion.cookie);

  const [descArea, setDescArea] = useState('');
  const [servicios, setServicios] = useState([]);
  const [loading, setLoading] = useState(false);

//----
  useEffect(() => {
    setLoading(true);
    fetch(
      url_esit +
      '/eSIT/P9_turno/proceso_turno/c_recolector.jsp?accion=servicios&id_area=' +
      id_area,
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
            setDescArea(res.area.desc_area);
            setServicios(res.servicios);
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
  }, []);
//----

  return (
  <View style={styles.container}>
    <ImageBackground
      source={colores.IMAGEN_FONDO}
      style={styles.backgroundImage}
      resizeMode="cover"
    > 
      <Header titulo={'Asignar Turnos'} backTo={true} icono={'ticket-outline'} sesion={true} home={true}/>
      <Loading texto="Enviando..." visible={loading} />

      <ScrollView>
      <View style= {styles.scrollView}>
        <View style={styles.rowTitle}>
          <Text style={styles.text}>
            {descArea}
          </Text>
        </View>
        <Text style={[styles.text,{paddingVertical:25}]}>
          Servicios disponibles
        </Text>
        {servicios.map(servicio => (
          <Pressable
            key={servicio.id_servicio_atencion}
            onPress={() => {
              AbrirVentanaParams(navigation, 'DetallesTurnoUsu', {
                accion: 'genera',
                id_area: id_area,
                id_servicio: servicio.id_servicio_atencion,
                descArea: descArea,
              });
            }}
            style={({ pressed }) => [
              styles.button,
              { opacity: pressed ? 0.8 : 1 }
            ]}
          >
            <Text style={styles.buttonText}>
              {servicio.desc_serv_atencion}
            </Text>
          </Pressable>
        ))}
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
    paddingBottom: 20
  },
  rowTitle: {
    width: '90%', 
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 15,
  },
  text: {
    color: colores.TEXTO,
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  button: {
    width: '90%',
    textAlign: 'center',
    padding: 8,
    borderRadius: 10,
    marginBottom: 12,
    backgroundColor: colores.BASE_3,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colores.BASE_2,
  },
});

export default AsignaTurnosUsu;
