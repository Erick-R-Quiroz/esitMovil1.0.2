/*
 *--------------* MensajesPendientesCon.jsx *-----------------------*
 * Desc: Formulario para consultar Tenencia                         *
 * Fecha: 05/02/2026                                                *
 * Autor: Angel                                                     *
 * -----------------------------------------------------------------*
*/

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    Modal,
    Alert,
    Image,
    StyleSheet,
    ScrollView,
    ImageBackground,
    TouchableOpacity,
    TouchableHighlight,
} from 'react-native';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import { width, height } from 'react-native-dimension';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import TemaColor from '../../../hooks/TemaColor';
import Boton from '../../../src/components/Boton';
import Header from '../../../src/components/Header';
import Loading from '../../../src/components/Loading';
import { url_esit } from '../../../constants/conexion';
import { ordenarParametros } from '../../../src/utils/Funciones';
import { ResetearVentana } from '../../../navigation/NavigationUtils';


const MensajesPendientesCon = () => {
    const colores = TemaColor();
    const styles = createStyles(colores);
      const navigation = useNavigation();
    const [modalVisible, setModalVisible] = useState(false);
    const [mensajeSeleccionado, setMensajeSeleccionado] = useState(null);
    const [mensajes, setMensajes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sinMensajes, setSinMensajes] = useState(false);

    const id_usuario = useSelector((state) => state.sesion.id_usuario);

//----    
    useEffect(() => {
        let params = {
            codigo_estatal: id_usuario,
        };
        cargarMensajes(ordenarParametros(params));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);


    useEffect(() => {
        if (sinMensajes) {
            const guardarYSalir = async () => {
                await AsyncStorage.setItem('BOTON_MENSAJES', 'falso');
            }; 
            guardarYSalir();
        }
    }, [sinMensajes]);

    const cargarMensajes = (params) => {
        setLoading(true);
        fetch(
          url_esit +
          '/eSIT/P9_generales/servicio_mensajes/c_servicio.jsp?accion=mensajes_movil',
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
                //PENDIENTE9 (SESION INVALIDADA, MOSTRAR MENSAJES PENDIENTES CON)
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
                //console.log("Respuesta mensajes pendientes: ",res);
                setTimeout(() => {
                    if (res.error === 'S') {
                        Alert.alert('Error', res.mensaje_error);
                        setMensajes([]);
                    } else if (res.total === 0) {
                        setSinMensajes(true);
                        setMensajes([]);
                        setLoading(false);
                    } else {
                        setMensajes(res.mensajes || []);
                    }
                    setLoading(false);
                }, 500);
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
    
    const postEnterado = (params) => {
        setLoading(true);
        fetch(
          url_esit +
          '/eSIT/P9_generales/servicio_mensajes/c_servicio.jsp?accion=mensajeatendido',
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
                //PENDIENTE9 (SESION INVALIDADA, VISTO MENSAJE PENDIENTE CON)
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
                //console.log("Respuesta mensaje atendido: ",res);
                setTimeout(() => {
                    if (res.alerta === 'true') {
                        setLoading(false);
                        Alert.alert('Error', 'No se logro confirmar el visto del mensaje');
                    } else {
                        let param = {
                            codigo_estatal: id_usuario,
                        };
                        cargarMensajes(ordenarParametros(param));
                    }
                }, 500);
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

    const submitEnterado = (id_mensaje) => {
        setModalVisible(false);
        let params = {
            mensaje: id_mensaje,
        };
        Alert.alert("Confirmación",
            "¿Está seguro de dar por visto el mensaje?",
            [
                {text: "Cancelar"},
                {
                    text: "Aceptar",
                    onPress: () => postEnterado(ordenarParametros(params))
                }
            ]
        );
    };

    const abrirModal = (mensaje) => {
        setMensajeSeleccionado(mensaje);
        setModalVisible(true);
    };

    const cerrarModal = () => {
        setModalVisible(false);
        setMensajeSeleccionado(null);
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
                titulo="Mensajes"
                backTo={true}
                home={true}
                sesion={true}
                icono={'mail'}
            />
            <Loading visible={loading} texto="Cargando mensajes..." />

            <ScrollView style={styles.content}>
                {/* Info Text only if we have messages */}
                {!loading && !sinMensajes && mensajes.length > 0 && (
                    <View style={styles.infoContainer}>
                        <Icon name="hand-right-outline" size={25} color={colores.BASE_3} style={{marginRight: 5}} />
                        <Text style={styles.infoText}>Presiona para ver todos los detalles</Text>
                    </View>
                )}

                {/* Messages List */}
                {!loading && !sinMensajes && mensajes.length > 0 && (
                    <View style={styles.table}>
                        <View style={styles.tableHeader}>
                            <View style={styles.columnIcon}/>
                            <View style={styles.columnTitle}>
                                <Text style={styles.headerText}>TITULO</Text>
                            </View>
                            <View style={styles.columnDate}>
                                <Text style={styles.headerText}>FECHA</Text>
                            </View>
                        </View>

                        {mensajes.map((mensaje, index) => (
                        <TouchableHighlight
                            activeOpacity = {0.7}
                            underlayColor={colores.COLOR_1}
                            key={mensaje.ID_MENSAJE}
                            style={[styles.tableRow, { borderBottomWidth: index === mensajes.length - 1 ? 0 : 2 }]}
                            onPress={() => abrirModal(mensaje)}
                        >
                            <View style={{ flexDirection: 'row'}}>
                                <View style={styles.columnIcon}>
                                    <View style={styles.iconCircle}>
                                        <Image
                                            source={require('../../../assets/images/img_select.png')}
                                            resizeMode="cover"
                                            style={styles.imageSelect}
                                        />
                                    </View>
                                </View>
                                <View style={[styles.columnTitle, {paddingHorizontal: 5}]}>
                                    <Text style={styles.rowText}>{mensaje.TITULO_MENSAJE}</Text>
                                    <Text style={[styles.rowText, { fontSize: 12, color: colores.BASE_3 }]}>ID: {mensaje.ID_MENSAJE}</Text>
                                </View>
                                <View style={styles.columnDate}>
                                    <Text style={styles.rowText}>{mensaje.FECHA}</Text>
                                </View>
                            </View>
                        </TouchableHighlight>
                        ))}
                    </View>
                )}

                {/* Empty State */}
                {!loading && sinMensajes && (
                    <View style={styles.emptyContainer}>
                        <Icon name="mail-open-outline" size={80} color={colores.GRIS_CLARO} />
                        <Text style={styles.emptyText}>No tienes mensajes nuevos</Text>
                    </View>
                )}
            </ScrollView>

            {/* Modal Detalles */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={cerrarModal}
            >
                    <View style={styles.modalBackground}>
                        <View style={styles.modalContainer}>
                            <TouchableOpacity style={styles.closeIcon} onPress={cerrarModal}>
                                <Icon name="close-circle" size={35} color= {colores.COLOR_3}/>
                            </TouchableOpacity>

                            {mensajeSeleccionado && (
                                <View style={styles.modalContent}>
                                    <Text style={styles.modalText}>
                                        <Text style={styles.modalLabel}>Id de mensaje: </Text>
                                        {mensajeSeleccionado.ID_MENSAJE}
                                    </Text>
                                    <Text style={styles.modalText}>
                                        <Text style={styles.modalLabel}>Titulo: </Text>
                                        {mensajeSeleccionado.TITULO_MENSAJE}
                                    </Text>
                                    <Text style={styles.modalText}>
                                        <Text style={styles.modalLabel}>Fecha: </Text>
                                        {mensajeSeleccionado.FECHA}
                                    </Text>
                                    <Text style={styles.modalText}>
                                        <Text style={styles.modalLabel}>Area: </Text>
                                        {mensajeSeleccionado.AREA}
                                    </Text>

                                    <ScrollView style={styles.bodyMessage}>
                                        <Text style={styles.modalText}>
                                            <Text style={styles.modalLabel}>MENSAJE: </Text>
                                            {mensajeSeleccionado.MENSAJE}
                                        </Text>
                                    </ScrollView>

                                    <View style={styles.modalButtonContainer}>
                                        <Boton
                                             onPress={() => submitEnterado(mensajeSeleccionado.ID_MENSAJE)}
                                            containerStyle={{ width: '60%'}}
                                            botonStyle={styles.modalButton}
                                        >
                                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                <Icon name="checkmark-circle" size={25} color={colores.BASE_3}/>
                                                <Text style={styles.modalButtonText}>Enterado</Text>
                                            </View>
                                        </Boton>
                                    </View>
                                </View>
                            )}
                        </View>
                    </View>
            </Modal>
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
    content: {
        padding: 15,
    },
    infoContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingVertical: 10,
        marginBottom: 15,
    },
    infoText: {
        color: colores.BASE_3,
        fontWeight: 'bold',
        fontSize: 14,
    },
    table: {
        borderWidth: 2,
        borderColor: colores.COLOR_3,
        //backgroundColor: colores.TABLA_UNO,
        marginBottom: 60,
    },
    tableHeader: {
        flexDirection: 'row',
        borderBottomWidth: 2,
        borderColor: colores.COLOR_3,
        backgroundColor: colores.TABLA_DOS,
        height: 45,
    },
    tableRow: {
        flexDirection: 'row',
        borderColor: colores.COLOR_2,
        backgroundColor: colores.TABLA_UNO,
        minHeight: 80,
    },
    imageSelect: {
        width: 40,
        height: 40, 
        tintColor: colores.BASE_3
    },
    columnIcon: {
        width: '15%',
        justifyContent: 'center',
        alignItems: 'center',
        borderRightWidth: 2,
        borderColor: colores.COLOR_2,
    },
    columnTitle: {
        width: '55%',
        justifyContent: 'center',
        alignItems: 'center',
        borderRightWidth: 2,
        borderColor: colores.COLOR_2,
    },
    columnDate: {
        width: '30%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerText: {
        fontWeight: 'bold',
        fontSize: 16,
        color: colores.TEXTO,
        textAlign: 'center',
    },
    rowText: {
        fontSize: 14,
        color: colores.TEXTO,
        textAlign: 'center',
    },
    iconCircle: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
    },
    emptyText: {
        fontSize: 18,
        color: colores.TEXTO,
        marginTop: 20,
        fontWeight: 'bold',
    },

    // Modal Styles
    modalBackground: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        backgroundColor: colores.COLOR_2,
        borderRadius: 15,
        padding: 20,
        width: '85%',
        height: '70%',
        elevation: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    closeIcon: {
        position: 'absolute',
        top: 10,
        right: 10,
        zIndex: 10,
    },
    modalContent: {
        flex: 1,
        marginTop: 25,
    },
    modalText: {
        fontSize: 14,
        color: colores.TEXTO,
        marginBottom: 15,
    },
    modalLabel: {
        fontWeight: 'bold',
        color: colores.TEXTO,
        textAlign: 'justify',
    },
    bodyMessage: {
        marginBottom: 15,
    },
    
    modalButtonContainer: {
        alignItems: 'center',
        marginBottom: 5,
    },
    modalButton: {
        backgroundColor: colores.COLOR_2,
        borderColor: colores.BASE_3,
        borderWidth: 2,
        width: '100%',
        height: 50,
        borderRadius: 10,
    },
    modalButtonText: {
        color: colores.BASE_3,
        fontWeight: 'bold',
        fontSize: 18,
        marginLeft: 10,
    },

    webViewWrapper: {
        flex: 1,
        marginBottom: 15,
    },
    webViewContainer: {
        marginTop: 5,
        flex: 1,
        borderWidth: 0,
    },
    webView: {
        backgroundColor: 'transparent',
        flex: 1,
    },
});

export default MensajesPendientesCon;
