/*
 *-----------------* PagosPendientesCon.jsx *-----------------------*
 * Desc: Interfaz principal para visualizar los pagos pendientes    *
 *       del contribuyente en formato de tabla desplazable.         *
 * Fecha: 24/02/2026                                                *
 * -----------------------------------------------------------------*
*/

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    Modal,
    Alert,
    Image,
    Pressable,
    StyleSheet,
    ScrollView,
    ImageBackground,
    TouchableHighlight,
    TouchableWithoutFeedback,
} from 'react-native';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import TemaColor from '../../../hooks/TemaColor';
import Header from '../../../src/components/Header';
import { price } from '../../../src/utils/Funciones';
import Loading from '../../../src/components/Loading';
import { url_esit } from '../../../constants/conexion';
import { ordenarParametros } from '../../../src/utils/Funciones';
import { AbrirVentanaParams, ResetearVentana } from '../../../navigation/NavigationUtils';


// Componente principal que lista los adeudos
const PagosPendientesCon = () => {
    // Hook personalizado para inyectar los colores del tema de la app (Modo Día/Noche)
    const navigation = useNavigation();
    const colores = TemaColor();
    const styles = createStyles(colores);

    // Estados locales para controlar la visibilidad e interacción con la ventana emergente (Modal)
    const [modalVisible, setModalVisible] = useState(false);
    const [pagosPendientes, setPagosPendientes] = useState([]);
    const [pagoSeleccionado, setPagoSeleccionado] = useState(null);
    const [opcionModal, setOpcionModal] = useState(''); // Controla la vista del modal ('detalles', 'pagar', o vacío '')
    const [loading, setLoading] = useState(false);

    const id_usuario = useSelector((state) => state.sesion.id_usuario); //codigo_estatal
    const id_area = useSelector((state) => state.sesion.id_area); //area si es usuario

//----
    useEffect(() => {
        postPagosPendientes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const postPagosPendientes = () => {
        setLoading(true);
        let params = {
            codigo_estatal: id_usuario,
        };
        fetch(
            url_esit +
            '/eSIT/P2_recaudacion/carrito_pagos/c_carrito_pagos.jsp?accion=ver_carrito_movil',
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
                //PENDIENTE11 (SESION INVALIDADA, OBTENER PAGOS PENDIENTES CON)
                .catch(() => {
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
                //console.log("Respuesta pagos pendientes Con: ",res);
                setTimeout(() => {
                    if (res.alerta) {
                        Alert.alert('Mensaje', res.desc_alerta);
                    } else {
                        //console.log("Data tabla pagos pendientes: ",res.PagosPendientes);
                        setPagosPendientes(res.PagosPendientes);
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

    const postPagar = params => {
        //realiza la peticion que trae los datos de la referencia
        setLoading(true);
        fetch(
            url_esit +
            '/eSIT/P2_recaudacion/consulta_referencia/c_consulta_referencia.jsp?accion=referencia_android',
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
                //console.log("Respuesta consultar referencia Con: ",res);
                setLoading(false);
                setTimeout(() => {
                    if (res.mensaje) {
                        Alert.alert('Mensaje', res.mensaje);
                    } else {
                        if (res.estatus_tramite === 'C') {
                            Alert.alert('Atención', 'Esta referencia ha sido CANCELADA');
                        } else {
                            if (
                                res.referencia !== res.referencia_pagada &&
                                res.estatus_tramite === 'P'
                            ) {
                                Alert.alert(
                                    'Atención',
                                    `El trámite de la referencia consultada: ${res.referencia} fue pagado con la referencia: ${res.referencia_pagada} `,
                                );
                            }
                            AbrirVentanaParams(navigation, 'PagarTramiteCon', { pago: res });
                        }
                    }
                }, 100);
            })
            .catch(err => {
                setLoading(false);
                setTimeout(() => {
                    Alert.alert(
                        'Error de conexión',
                        'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
                    );
                }, 100);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const postRecalculo = (params) => {
        setLoading(true);
        //post del recalculo en caso de ser necesario
        fetch(
            url_esit +
            '/eSIT/P2_recaudacion/carrito_pagos/c_carrito_pagos.jsp?accion=recalcular_tramite_movil',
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
                //PENDIENTE11 (SESION INVALIDADA, RECAULCULO TRAMITE CON)
                .catch(err => {
                    //console.error("Err recalculo tramite: ",err);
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
                //console.log("Respuesta recalcular tramite Con: ",res);
                setTimeout(() => {
                    if (res.alerta == true) {
                        Alert.alert('Mensaje', res.desc_alerta);
                    } else {
                        Alert.alert('Mensaje', res.desc_alerta);
                    }
                    postPagosPendientes();
                }, 600);
            })
          .catch(e => {
            setLoading(false);
            setTimeout(() => {
              Alert.alert(
                'Mensaje',
                'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
              );
            }, 600);
          });
    };

    const submitRecalculo = () => {
        //envia los parametros que necesita postRecalculo
        let params = {
            codigo_estatal: id_usuario,
            num_tramite: pagoSeleccionado.NUM_TRAMITE,
            referencia34: pagoSeleccionado.ID_REFERENCIA_34,
            codigo_vehicular: pagoSeleccionado.CODIGO_VEHICULAR ?? 0,
            id_area: id_area ?? 0
        };
        Alert.alert(
            'Aviso',
            'Se recalculará el trámite con la descripción "'+pagoSeleccionado.DESC_TRAMITE+'" y con información "'+pagoSeleccionado.INFORMACION+'"',
                [
                  { text: 'Ok', onPress: () => postRecalculo(ordenarParametros(params))},
                  { text: 'Cancelar',
                    onPress: () => console.log('.'),
                  },
                ],
        );
    };

    const postReferencia = (params) => {
        //post para obtener referencia del tramite o generar una nueva para movil
        fetch(
            url_esit +
            '/eSIT/P2_recaudacion/carrito_pagos/c_carrito_pagos.jsp?accion=pagar_tramite_movil',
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
                //PENDIENTE11 (SESION INVALIDADA, REFERENCIA TRAMITE CON)
                .catch(err => {
                    //console.error("Err pagos pendientes: ",err);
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
                //console.log("Respuesta obtener referencia Con: ",res);
                setTimeout(() => {
                    if (res.alerta) {
                        Alert.alert('Mensaje', res.desc_alerta);
                    } else if(res.num_referencia){
                        let paramsP = {
                            referencia: res.num_referencia.trim(),
                        };
                        postPagar(ordenarParametros(paramsP));
                    }
                }, 600);
            })
          .catch(e => {
            setLoading(false);
            setTimeout(() => {
              Alert.alert(
                'Mensaje',
                'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
              );
            }, 600);
          });
    };

    const submitReferencia = () => {
        //envia los parametros que necesita postReferencia
        setLoading(true);
        let params = {
            codigo_estatal: id_usuario,
            num_tramite: pagoSeleccionado.NUM_TRAMITE,
            num_calculo: pagoSeleccionado.NUM_CALCULO,
            descripcion: pagoSeleccionado.DESC_TRAMITE,
            vigencia: pagoSeleccionado.FECHA_VIGENCIA,
            importe: pagoSeleccionado.IMPORTE,
            ref34: pagoSeleccionado.ID_REFERENCIA_34,
            cuota: pagoSeleccionado.TRAMITE_CUOTA ?? 0,
            id_area: id_area ?? 0
        };
        postReferencia(ordenarParametros(params));
    };

    // Función auxiliar que recibe la letra del estatus y devuelve su nombre completo para mostrar al usuario.
    const obtenerNombreEstatus = (estatus) => {
        switch (estatus) {
            case 'V': return 'VIGENTE';
            case 'N': return 'NO VIGENTE';
            default: return estatus;
        }
    };

    // Callback que se ejecuta cuando el usuario toca una fila de la tabla
    const abrirModal = (pago) => {
        setPagoSeleccionado(pago); // Guarda temporalmente el trámite tocado
        setOpcionModal('');        // Resetea a la vista inicial del Modal (menú de opciones)
        setModalVisible(true);     // Despliega el Modal en pantalla
    };

    // Función limpia-estados para cerrar de forma segura el Modal
    const cerrarModal = () => {
        setModalVisible(false);
        setPagoSeleccionado(null);
        setOpcionModal('');
    };

    // Callback activado desde los botones adentro del Modal ("Detalles" o "Pagar")
    const seleccionarOpcion = (opcion) => {
        //AQUI AGREGARLE LO DE RECALCULO 
        setOpcionModal(opcion);
        cerrarModal(); // Cerramos el menú actual antes de navegar para no encimar vistas
        // Determina hacia qué otra pantalla de la app navegar, mandándole el trámite seleccionado por parámetro
        if (opcion === 'detalles') {
            AbrirVentanaParams(navigation, 'DetallesTramiteCon', { pago: pagoSeleccionado });
        } else if (opcion === 'pagar') {
            if (pagoSeleccionado.ESTATUS_TRAMITE == 'V'){
                submitReferencia();
            } else {
              Alert.alert(
                'Mensaje',
                'Usted tiene trámites que ya no se encuentran vigentes, si ya ha realizado el pago le pedimos por favor que espere al menos dos días hábiles para que se encuentre reflejado el pago, ya que si continúa con esta acción estos trámites se recalcularán y tendrán nuevos montos a pagar, posiblemente mayores.\n\n ¿Realmente desea recalcular sus trámites que ya no se encuentran vigentes?',
                [
                  { text: 'Si', onPress: () => submitRecalculo()},
                  { text: 'No',
                    onPress: () => console.log('.'),
                  },
                ],
              );  
            }
        }
    };

    return (
        // Contenedor "Raíz"
        <View style={styles.container}>
            {/* Imagen principal de fondo (Ej. diseño del gobierno) */}
            <ImageBackground
                source={colores.IMAGEN_FONDO}
                style={styles.backgroundImage}
                resizeMode="cover"
            >
                {/* Cabecera genérica y botones rápidos de la App */}
                <Header
                    titulo="Consulta de Pagos Pendientes"
                    backTo={true}
                    home={true}
                    sesion={true}
                    icono={'cart-outline'}
                />
                <Loading visible={loading} texto="Enviando..." />

                {/* Área del cuerpo con deslizador vertical habilitado general */}
                {pagosPendientes.length > 0 ? (
                    <ScrollView style={styles.content}>
                        
                        {/* Alerta gráfica sencilla para indicar al usuario que la tabla se puede arrastrar a los costados */}
                        <View style={styles.infoContainer}>
                            <Text style={styles.infoText}>Desliza para ver más datos</Text>
                            <Image
                                source={require('../../../assets/images/img_pull_arrow.png')}
                                resizeMode="stretch"
                                style={styles.image}
                            />
                        </View>
                        
                        {/* Contenedor del ScrollView interno pero HORIZONTAL, en donde vive la tabla "ancha" */}
                        <ScrollView horizontal={true} showsHorizontalScrollIndicator={true}>
                            <View style={styles.table}>

                                {/* Renglón Fijo de Encabezados con anchos estrictamente dibujados por columna */}
                                <View style={styles.tableHeader}>
                                    <View style={[styles.column, { width: 55 }]}><Text style={styles.headerText}></Text></View>
                                    <View style={[styles.column, { width: 110 }]}><Text style={styles.headerText}>Trámite</Text></View>
                                    <View style={[styles.column, { width: 220 }]}><Text style={styles.headerText}>Descripción de Pago</Text></View>
                                    <View style={[styles.column, { width: 180 }]}><Text style={styles.headerText}>Información</Text></View>
                                    <View style={[styles.column, { width: 140 }]}><Text style={styles.headerText}>Fecha de Trámite</Text></View>
                                    <View style={[styles.column, { width: 140 }]}><Text style={styles.headerText}>Fecha de Vigencia</Text></View>
                                    <View style={[styles.column, { width: 130 }]}><Text style={styles.headerText}>Importe</Text></View>
                                    <View style={[styles.column, { width: 110 }]}><Text style={styles.headerText}>Estado</Text></View>
                                </View>

                                {/* Iteración de filas mediante el ciclo Map sobre la variable 'pagosPendientes' generada arriba */}
                                {pagosPendientes.map((pago, index) => (
                                    // TouchableHighlight hace que las filas enteras sean "botón" y se oscurezcan sutilmente al presionar
                                    <TouchableHighlight
                                        activeOpacity={0.7}
                                        underlayColor={colores.COLOR_1}
                                        key={pago.NUM_TRAMITE + index}
                                        // Borde inferior borrado dinámicamente si somos la última fila de la lista
                                        style={[styles.tableRow, { borderBottomWidth: index === pagosPendientes.length - 1 ? 0 : 2 }]}
                                        onPress={() => abrirModal(pago)}
                                    >
                                        <View style={{ flexDirection: 'row' }}>
                                            <View style={[styles.columnRow, { width: 55 }]}>
                                                <Image
                                                    source={require('../../../assets/images/img_select.png')}
                                                    resizeMode="cover"
                                                    style={styles.imageSelect}
                                                />
                                            </View>
                                            <View style={[styles.columnRow, { width: 110 }]}><Text style={styles.rowText}>{pago.NUM_TRAMITE}</Text></View>
                                            <View style={[styles.columnRow, { width: 220 }]}><Text numberOfLines={6} style={styles.rowText}>{pago.DESC_TRAMITE}</Text></View>
                                            <View style={[styles.columnRow, { width: 180 }]}><Text numberOfLines={6} ellipsizeMode={'tail'} style={styles.rowText}>{pago.INFORMACION}</Text></View>
                                            <View style={[styles.columnRow, { width: 140 }]}><Text style={styles.rowText}>{pago.FECHA_TRAMITE}</Text></View>
                                            <View style={[styles.columnRow, { width: 140 }]}><Text style={styles.rowText}>{pago.FECHA_VIGENCIA}</Text></View>
                                            <View style={[styles.columnRow, { width: 130 }]}><Text style={styles.rowText}>{price(pago.IMPORTE)}</Text></View>

                                            {/* Celda del estado: El texto cambia de color (Verde o Rojo) basado el estatus real de vencido, pagado o normal */}
                                            <View style={[styles.columnRow, { width: 110 }]}>
                                                <Text style={[styles.rowText, { color: (pago.ESTATUS_TRAMITE === 'V') ? 'green' : 'red', fontWeight: 'bold'}]}>
                                                    {obtenerNombreEstatus(pago.ESTATUS_TRAMITE)}
                                                </Text>
                                            </View>
                                        </View>
                                    </TouchableHighlight>
                                ))}
                            </View>
                        </ScrollView>
                    </ScrollView>
                ) : (
                    !loading && pagosPendientes && (
                    <View style={styles.emptyContainer}>
                        <Icon name="cart-outline" size={80} color={colores.GRIS_CLARO} />
                        <Text style={styles.emptyText}>No hay pagos pendientes.</Text>
                    </View>
                    )
                )}

                {/* =======================================================
                    VENTANA MODAL EMERGENTE
                    Aparece por encima de todo cuando el usuario toca una fila 
                    para preguntarle qué acción desea realizar.
                ========================================================= */}
                <Modal
                    animationType="fade"
                    transparent={true}  // true para que el fondo gris semi-transparente se vea correctamente
                    visible={modalVisible}
                    onRequestClose={cerrarModal}
                >
                    <TouchableWithoutFeedback
                        onPress={() => {
                            cerrarModal()
                        }}
                    >
                        <View style={styles.modalBackground}>
                            <View style={styles.modalContainer}>
                                <View style={styles.modalHeader}>
                                    <Text style={styles.textSubmenu}>
                                        Trámite:  
                                        <Text style={{fontWeight: 'bold'}}>  {pagoSeleccionado?.NUM_TRAMITE}</Text> 
                                    </Text>     
                                    <Icon
                                        name="close-circle"
                                        size={40}
                                        color={colores.COLOR_3}
                                        onPress={cerrarModal}
                                    />
                                </View>

                                {/* Mostrar opciones si ya se eligió un pago */}
                                {pagoSeleccionado && opcionModal === '' && (
                                    <View style={styles.modalContent}>
                                        <Pressable
                                            style={({ pressed }) => [
                                                styles.buttonModal,
                                                { transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }] },
                                            ]}
                                            onPress={() => seleccionarOpcion('detalles')}
                                        >
                                            <Icon name="document-text-sharp" size={35} color={colores.BASE_3} />
                                            <Text style={styles.textButton}>Ver detalles</Text>
                                        </Pressable>
                                        <View style={styles.lineModal} />

                                        {(pagoSeleccionado.ESTATUS_TRAMITE === 'V' || pagoSeleccionado.ESTATUS_TRAMITE === 'N') && (
                                            <>
                                                <Pressable
                                                    style={({ pressed }) => [
                                                        styles.buttonModal,
                                                        { transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }] },
                                                    ]}
                                                    onPress={() => seleccionarOpcion('pagar')}
                                                >
                                                    <Image
                                                        source={require('../../../assets/images/img_pay_fill.png')}
                                                        resizeMode="stretch"
                                                        style={styles.imagePay}
                                                    />

                                                    <Text style={styles.textButton}> 
                                                        {pagoSeleccionado.ESTATUS_TRAMITE === 'N'
                                                            ? 'Actualizar Tramite'
                                                            : 'Pagar Adeudo'}
                                                    </Text>
                                                </Pressable>
                                                <View style={styles.lineModal} />
                                            </>
                                        )}
                                    </View>
                                )}
                            </View>
                        </View>
                    </TouchableWithoutFeedback>
                </Modal>
            </ImageBackground>
        </View>
    );
};

// ===========================================
// HOJA DE ESTILOS (CSS para React Native)
// ===========================================
const createStyles = (colores) => StyleSheet.create({
    container: { flex: 1, alignItems: 'center', justifyContent: 'flex-start' },
    backgroundImage: { flex: 1, width: '100%', height: '100%' },
    content: { padding: 10 },
    infoContainer: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', paddingVertical: 10, marginBottom: 15 },
    infoText: { margin: 10, color: colores.BASE_3, fontWeight: 'bold', fontSize: 13 },
    image: { width: '50', height:'35' },

    // Tabla Principal
    table: { borderWidth: 2, borderColor: colores.COLOR_3, marginBottom: 50, minWidth: 600 },
    tableHeader: { flexDirection: 'row', borderBottomWidth: 2, borderColor: colores.COLOR_3, backgroundColor: colores.TABLA_DOS, height: 50},
    imageSelect: { width: 45, height: 45,  tintColor: colores.BASE_3 },
    tableRow: { flexDirection: 'row', borderColor: colores.COLOR_2, backgroundColor: colores.TABLA_UNO, minHeight: 60 },
    column: { justifyContent: 'center', alignItems: 'center', borderRightWidth: 2, borderColor: colores.COLOR_2 },
    columnRow: { justifyContent: 'center', alignItems: 'center', borderRightWidth: 2, borderColor: colores.COLOR_2, padding: 20 },
    headerText: { fontWeight: 'bold', fontSize: 14, color: colores.TEXTO, textAlign: 'center' },
    rowText: { fontSize: 13, color: colores.TEXTO, textAlign: 'center' },
    
    emptyContainer: { alignItems: 'center',marginTop: 40 },
    emptyText: { fontSize: 18, color: colores.TEXTO, marginTop: 20, fontWeight: 'bold' },

    // Modal / Pop-Up
    modalBackground: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 40 },
    modalContainer: { backgroundColor: colores.COLOR_2, borderRadius: 10, padding: 15, paddingBottom: 25, elevation: 15 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    modalContent: { marginTop: 10, flexShrink: 1 },
    modalTitle: { fontSize: 18, fontWeight: 'bold', color: colores.TEXTO, marginBottom: 15, textAlign: 'center' },
    textSubmenu: { fontSize: 16, color: colores.TEXTO },

    // Botonera Estilo Vehículos
    buttonModal: { flexDirection: 'row', alignItems: 'center', paddingTop: 15 },
    imagePay: { width: '42', height:'35' },
    textButton: { fontSize: 15, fontWeight: 'bold', color: colores.TEXTO, marginLeft: 20 },
    lineModal: { paddingVertical: 8, borderBottomWidth: 2, borderBottomColor: colores.COLOR_3 },
});

export default PagosPendientesCon;
