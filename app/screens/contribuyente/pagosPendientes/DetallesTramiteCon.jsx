/*
 *-----------------* DetallesTramiteCon.jsx *---------------------*
 * Desc: Interfaz de detalles de trámite de pagos pendientes      *
 * Fecha: 24/02/2026                                              *
 * ---------------------------------------------------------------*
*/

import React, { useEffect,useState } from 'react';
import {
    View,
    Text,
    Alert,
    StyleSheet,
    ScrollView,
    ImageBackground,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import TemaColor from '../../../hooks/TemaColor';
import Header from '../../../src/components/Header';
import { price } from '../../../src/utils/Funciones';
import { url_esit } from '../../../constants/conexion';
import { ordenarParametros } from '../../../src/utils/Funciones';
import { ResetearVentana } from '../../../navigation/NavigationUtils';
import DatosTablaTramite from '../../../src/components/DatosTablaTramite';


// Componente principal para mostrar los detalles de un trámite específico
const DetallesTramiteCon = ({ route }) => {
    const navigation = useNavigation();
    // Obtiene los colores del tema actual (claro/oscuro)
    const colores = TemaColor();
    // Genera los estilos aplicando los colores del tema
    const styles = createStyles(colores);
    
    const [loading, setLoading] = useState(false);
    const [conceptosTramite, setconceptosTramite] = useState({});
    // Extrae los parámetros de navegación, en este caso el objeto 'pago' seleccionado
    const { pago } = route.params;

    const detalles = {
        Número_de_trámite: pago.NUM_TRAMITE,
        ...(pago.TIPO_PAGO && { Referencia: pago.NUM_REFERENCIA }),
        Descripción: pago.DESC_TRAMITE,
        Importe: price(pago.IMPORTE),
    };
    
//----
    useEffect(() => {
        setLoading(true);
        let params = {
            num_tramite: pago.NUM_TRAMITE,
        };
        fetch(
            url_esit +
            '/eSIT/P2_recaudacion/carrito_pagos/c_carrito_pagos.jsp?accion=mostrar_conceptos_movil',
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
                //PENDIENTE12 (SESION INVALIDADA, OBTENER DETALLES PAGOS PENDIENTES CON)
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
                //console.log("Respuesta mostrar conceptos tramite Con: ",res);
                setTimeout(() => {
                    if (res.alerta) {
                        Alert.alert('Mensaje', res.desc_alerta);
                    } else {
                        setconceptosTramite(res);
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
                <Header
                    titulo="Detalles del Trámite"
                    backTo={true}
                    home={true}
                    sesion={true}
                    icono={'newspaper'}
                />

                <ScrollView style={styles.content}>
                    <View style={styles.card}>
                        <Text style={styles.sectionTitle}>Conceptos del Trámite</Text>
                        {Object.entries(detalles).map(([key, value], index) => (
                            <View key={index} style={styles.detailRow}>
                                <Text style={styles.label}>{key.replace(/_/g, ' ').toUpperCase()}:</Text>
                                <Text style={styles.value}>{String(value)}</Text>
                            </View>
                        ))}

                        <View style={styles.divider} />

                        <Text style={styles.sectionTitle}>Desglose de Cálculos</Text>
                        {/* Se restaura el componente de tabla para el desglose de cálculos */}
                        {!loading && conceptosTramite.titulos?.length > 0 ? (
                                <DatosTablaTramite data={conceptosTramite} />
                            ) : (
                                <Text style={styles.labelNoData}>Cargando datos...</Text>
                            )
                        }

                    </View>
                </ScrollView>
            </ImageBackground>
        </View>
    );
};

// ===========================================
// HOJA DE ESTILOS (CSS para React Native)
// ===========================================
const createStyles = (colores) => StyleSheet.create({
    // Estilo del contenedor principal
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-start'
    },
    // Estilo para que la imagen de fondo ocupe toda la pantalla
    backgroundImage: {
        flex: 1,
        width: '100%',
        height: '100%'
    },
    // Estilo del contenedor del contenido interno con padding
    content: { flex: 1, padding: 15 },
    card: {
        backgroundColor: colores.TABLA_UNO,
        borderRadius: 10,
        padding: 15,
        borderWidth: 1.5,
        borderColor: colores.COLOR_3,
        elevation: 3,
        marginBottom: 20
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        color: colores.BASE_3,
        marginBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: colores.BASE_3,
        paddingBottom: 5
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 0.5,
        borderBottomColor: colores.COLOR_3
    },
    label: {
        fontSize: 13,
        fontWeight: 'bold',
        color: colores.TEXTO,
        flex: 1
    },
    labelNoData: {
        padding: 15,
        fontSize: 16,
        fontWeight: 'bold',
        color: colores.TEXTO,
        backgroundColor: colores.TABLA_DOS,
    },
    value: {
        fontSize: 13,
        color: colores.TEXTO,
        flex: 1.5,
        textAlign: 'right'
    },
    divider: {
        height: 20,
        marginVertical: 15
    },
});

export default DetallesTramiteCon;
