/*
 *--------------* SituacionFiscalCon.jsx *--------------------------*
 * Desc: Pantalla para consultar la situación fiscal del            *
 *       contribuyente                                              *
 * Fecha: 29/01/2026                                                *
 * Autor: Marcelino                                                 *
 * -----------------------------------------------------------------*
 */

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    Alert,
    ScrollView,
    StyleSheet,
    Dimensions,
    ImageBackground,
} from 'react-native';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import TemaColor from '../../../hooks/TemaColor';
import Boton from '../../../src/components/Boton';
import Header from '../../../src/components/Header';
import Loading from '../../../src/components/Loading';
import { url_esit } from '../../../constants/conexion';
import { ordenarParametros } from '../../../src/utils/Funciones';
import DatosTablaVertical from '../../../src/components/DatosTablaVertical';
import { ResetearVentana, AbrirVentanaParams } from '../../../navigation/NavigationUtils';


const SituacionFiscalCon = () => {
    const colores = TemaColor();
    const styles = createStyles(colores);
    const navigation = useNavigation();

    const [loading, setLoading] = useState(false);
    const [datosInformacion, setDatosInformacion] = useState([]);
    const [hayDatos, setHayDatos] = useState(false);

    const id_usuario = useSelector((state) => state.sesion.id_usuario);
    const nombre = useSelector((state) => state.sesion.nombre);
    const id_area = useSelector((state) => state.sesion.id_area);
    const tipo_persona = useSelector((state) => state.sesion.tipo_persona);
    
    //----
    useEffect(() => {
        consultarSituacionFiscal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Consulta la situación fiscal del contribuyente
    const consultarSituacionFiscal = () => {
        setLoading(true);
        let params = {
        codigo_estatal: id_usuario,
        };

        fetch(
        url_esit +
        '/eSIT/P1_mov_padron/Persona/c_situacion_fiscal.jsp?accion=ver_resultado_movil',
        {
            method: 'POST',
            headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
            },
            body: ordenarParametros(params),
        },
        )
        .then(response => {
            return response.json()
            //PENDIENTE10 (SESION INVALIDADA, OBTENER SITUACION FISCAL CON)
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
            setLoading(false);
            //console.log("Respuesta situacion Con: ",res);
            // Caso de error explícito (Alerta)
            if (res.error === 'S' || res.mensaje_error) {
                Alert.alert('Mensaje', res.mensaje_error || 'Error en la consulta.');
                return;
            } else {
                let info = res.informacion;
                //Si no es array
                if (info && !Array.isArray(info)) {
                    info = [info];
                }
                setDatosInformacion(info || []);
                setHayDatos(info && info.length > 0);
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
    };

    // Navega a la pantalla de visualización del PDF
    const postDescargarPDF = (params) => {
        fetch(
            url_esit +
            '/eSIT/P1_mov_padron/Persona/c_situacion_fiscal.jsp?accion=generar_pdf_movil',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
                },
                body: params,
            },
        )
        .then(response => {
            return response.json()
            //PENDIENTE10 (SESION INVALIDADA, DESCARGAR SITUACION FISCAL CON)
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
            setLoading(false);
            //console.log("Respuesta generar situacion PDF: ",res);
            let urlPDF = url_esit + '/eSIT/' + res.url_pdf;
            //console.log("urlPDF: ",urlPDF);
            if (res.alerta) {
                Alert.alert('Mensaje',res.desc_alerta);
            }else {
                if (urlPDF) {
                    let params = {
                        urlPDF: urlPDF,
                        titulo : 'Situación Fiscal',
                        nombre: 'Situacion_fiscal_',
                    };
                    AbrirVentanaParams(navigation, 'ObtenerPDF', params);
                } else {
                    Alert.alert('Error','PDF no disponible, no se encontró el documento para descargar.');
                }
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
    };

    const submitDescargarPDF = () => {
        //le pasa los datos que necesita postDescargarPDF
        setLoading(true);
        let params = {
            codigo_estatal: id_usuario,
            contribuyente : nombre,
            tipo_persona: tipo_persona,
            id_area: id_area
        };
        postDescargarPDF(ordenarParametros(params));
      };
    //----

    return (
        <View style={styles.container}>
            <ImageBackground
                source={colores.IMAGEN_FONDO}
                style={styles.backgroundImage}
                resizeMode="cover"
            >
                <Header
                    titulo={'Situación Fiscal'}
                    backTo={true}
                    icono={'document-text'}
                    sesion={true}
                    home={true}
                />
                <Loading visible={loading} texto="Consultando..." />

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.contentArea}>
                        {hayDatos && datosInformacion.length > 0 ? (
                            <>
                                {datosInformacion.map((seccion, index) => (
                                    <DatosTablaVertical
                                        key={`seccion-${index}`}
                                        titulo={seccion.TITULO || 'Sin título'}
                                        datos={seccion.DATOS || []}
                                    />
                                ))}

                                <Boton
                                    containerStyle={{ marginTop: 20, marginBottom: 80 }}
                                    onPress={() => submitDescargarPDF()}
                                >
                                    <Text style={styles.buttonText}>DESCARGAR</Text>
                                    <Icon name="download-outline" size={30} color="white" />
                                </Boton>
                            </>
                        ) : (
                            !loading && (
                                <View style={styles.mensajeContainer}>
                                    <Text style={styles.mensajeTexto}>
                                        No hay información disponible
                                    </Text>
                                </View>
                            )
                        )}
                    </View>
                </ScrollView>
            </ImageBackground>
        </View>
    );
};

const createStyles = (colores) =>
    StyleSheet.create({
        container: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'flex-start',
        },
        backgroundImage: {
            position: 'absolute',
            left: 0,
            top: 0,
            width: Dimensions.get('window').width,
            height: Dimensions.get('window').height,
        },
        scrollContent: {
            alignItems: 'center',
            paddingBottom: 60,
        },
        contentArea: {
            width: '100%',
            alignItems: 'center',
            paddingTop: 35,
        },
        buttonText: {
            fontWeight: 'bold',
            color: '#FFFFFF',
            fontSize: 15,
            paddingRight: 18,
        },
        mensajeContainer: {
            padding: 30,
            alignItems: 'center',
        },
        mensajeTexto: {
            fontSize: 16,
            color: colores.TEXTO,
            textAlign: 'center',
        },
    });

export default SituacionFiscalCon;
