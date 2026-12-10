/*
 *-----------------------* TablaPagosRealizadosCon.jsx *---------------------*
 * Desc: Tabla para mostrar los pagos realizados consultados.              *
 * Fecha: 20/02/2026                                                       *
 * Autor: Marcelino                                                      *
 * ------------------------------------------------------------------------*
*/

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    Image,
    Modal,
    Alert,
    Pressable,
    StyleSheet,
    ScrollView,
    ImageBackground,
    TouchableHighlight,
} from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { Table, Row, TableWrapper, Cell } from 'react-native-table-component';
import TemaColor from '../../../hooks/TemaColor';
import Header from '../../../src/components/Header';
import { price } from '../../../src/utils/Funciones';
import Icon from 'react-native-vector-icons/Ionicons';
import Loading from '../../../src/components/Loading';
import { url_esit } from '../../../constants/conexion';
import { ordenarParametros } from '../../../src/utils/Funciones';
import { AbrirVentanaParams, ResetearVentana } from '../../../navigation/NavigationUtils';

const TablaPagosRealizadosCon = ({ route }) => {
    const navigation = useNavigation();
    const colores = TemaColor();
    const styles = createStyles(colores);

    const [data, setData] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [loading, setLoading] = useState(false);

    const id_usuario = useSelector((state) => state.sesion.id_usuario); //codigo_estatal
    const  pagos  = route.params.res;

    // Definición de columnas
    const titles = [
        '', // Columna de acción vacía en el header
        'Nombre del Trámite',
        'Importe',
        'Referencia',
        'Fecha de Pago',
        'Forma de Pago',
        'Institución de Cobro',
        'Fecha de Conciliación',
        'Observaciones',
    ];

    const widthColumnas = [
        60, 250, 100, 200, 160, 150, 150, 150, 370
    ];

    useEffect(() => {
        const iconAction = (
            <View style={{ alignItems: 'center' }}>
                <Image
                    source={require('../../../assets/images/img_select.png')}
                    style={{ width: 50, height: 50 }}
                    resizeMode="contain"
                />
            </View>
        );

        const dataTabla = pagos.map(item => ({
            original: item,
            row: [
                iconAction,
                item.DESC_TRAMITE,
                price(item.IMPORTE),
                item.NUM_REFERENCIA,
                item.FECHA_HORA_PAGO,
                item.FORMA_PAGO,
                item.INSTITUCION_COBRO,
                item.FECHA_CONCILIACION,
                item.OBSERVACIONES
            ]
        }));
        setData(dataTabla);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const openModal = (item) => {
        setSelectedItem(item);
        setModalVisible(true);
    };

    const submitDetalles = () => {
        //envia los parametros que necesita postComprobante
        setModalVisible(false);
        AbrirVentanaParams(navigation, 'DetallesTramiteCon',{
                pago: {
                    NUM_TRAMITE: selectedItem.NUM_TRAMITE,
                    NUM_REFERENCIA: selectedItem.NUM_REFERENCIA,
                    DESC_TRAMITE: selectedItem.DESC_TRAMITE,
                    IMPORTE: selectedItem.IMPORTE,
                    TIPO_PAGO: 'realizado'
                }
            }
        );
    };

    const postComprobante = (params) => {
        setLoading(true);
        fetch(
            url_esit +
            '/eSIT/P2_recaudacion/carrito_pagos/c_pagos_realizados.jsp?accion=generar_pdf_movil',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
                },
                body: params,
            },
        )
            .then(response => response.text())
            .then(res => {
            //console.log("Res obtener PDF pago realizado con: ",res);
                setLoading(false);
                //resLocation busca el texto que inicia con window.location
                const resLocation = res.match(/window\.location\s*=\s*['"](.+?)['"]/);
                //comprueba si hay coincidencia
                if (resLocation && resLocation[1]) {
                    const resUrl = resLocation[1];
                    //urlEsitPDF es una coincidencia con una parte de la URL (P9.)
                    const urlEsitPDF = resUrl.match(/P9.+/);
                    if (urlEsitPDF) {
                        let urlPDF = url_esit + '/eSIT/' + urlEsitPDF[0];
                        AbrirVentanaParams(navigation, 'ObtenerPDF', {
                            urlPDF: urlPDF,
                            titulo: 'Comprobante de Pago',
                            nombre: 'Comprobante_'
                        });
                    } else {
                        //PENDIENTE 14, OBTENER PDF PAGO REALIZADO CON
                        Alert.alert('Error', 'La sesión ha terminado.');
                        ResetearVentana(navigation,'DrawerNavigator')
                        return null;
                    }
                } else {
                    //posiblamente es una alerta, aisla el JSON y extrae alerta
                    const jsonInicio = res.indexOf("{", res.indexOf("</script>"));
                        const jsonFinal = res.lastIndexOf("}") + 1;
                        const jsonT = res.slice(jsonInicio, jsonFinal);
                        if (!jsonT) {
                            Alert.alert(
                                'Mensaje',
                                'Ocurrio un error al obtener el comprobante.',
                            );
                            return;
                        }
                        const response = JSON.parse(jsonT);
                    if(response.alerta){
                        Alert.alert(
                            'Error',
                            response.desc_alerta,
                        );
                    }
                }
            })
            .catch(e => {
                console.log("Error:",e);
                setLoading(false);
                setTimeout(() => {
                    Alert.alert(
                        'Error de conexión',
                        'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
                    );
                }, 100);
            });      
    };

    const submitComprobante = () => {
        //envia los parametros que necesita postComprobante
        setModalVisible(false);
        let params = {
            codigo_estatal: id_usuario,
            num_referencia: selectedItem.NUM_REFERENCIA,
        };
        postComprobante(ordenarParametros(params));
    };

    return (
        <View style={styles.container}>
            <ImageBackground source={colores.IMAGEN_FONDO} style={styles.backgroundImage} resizeMode="cover">
                <Header
                    titulo={'Pagos Realizados'}
                    backTo={true}
                    icono={'receipt-outline'}
                    sesion={true}
                    home={true}
                />
                <Loading visible={loading} texto="Consultando..." />

                <View style={styles.warning}>
                    <Text style={styles.textWarning}>Desliza para ver más datos </Text>
                    <Image
                        source={require('../../../assets/images/img_pull_arrow.png')}
                        resizeMode="stretch"
                        style={styles.imageWarning}
                    />
                </View>

                <ScrollView horizontal style={{ flex: 1, }}>
                    <View style={styles.tableArea}>
                        <Table borderStyle={styles.borderTable}>
                            <Row data={titles} widthArr={widthColumnas} style={styles.head} textStyle={styles.headText} />
                        </Table>
                        <ScrollView style={styles.dataWrapper}>
                            {data.map((item, index) => (
                                <TouchableHighlight
                                    key={index}
                                    activeOpacity = {0.85}
                                    onPress={() => openModal(item.original)}
                                >
                                    <TableWrapper style={[styles.row]}>
                                        {item.row.map((cellData, cellIndex) => (
                                            <Cell
                                                key={cellIndex}
                                                data={cellData}
                                                width={widthColumnas[cellIndex]}
                                                style={styles.cell}
                                                textStyle={styles.textRow}
                                            />
                                        ))}
                                    </TableWrapper>
                                </TouchableHighlight>
                            ))}
                        </ScrollView>
                    </View>
                </ScrollView>

                <Modal
                    animationType="fade"
                    transparent={true}
                    visible={modalVisible}
                    onRequestClose={() => setModalVisible(false)}
                >
                    <Pressable style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Referencia: {selectedItem?.NUM_REFERENCIA}</Text>
                                <Pressable 
                                style={({ pressed }) => [
                                    {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
                                ]}
                                onPress={() => setModalVisible(false)}>
                                    <Icon name="close-circle-outline" size={35} color={colores.GRIS} />
                                </Pressable>
                            </View>

                            <Pressable 
                                style={({ pressed }) => [
                                    styles.modalOption,
                                    {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
                                ]}
                                onPress={submitDetalles}
                            >
                                <Icon name="document-text-outline" size={35} color={colores.BASE_3} />
                                <Text style={styles.modalOptionText}>Ver Detalles</Text>
                            </Pressable>

                            <View style={styles.separator} />

                            <Pressable 
                            style={({ pressed }) => [
                                    styles.modalOption,
                                    {transform: pressed ? [{ scale: 0.90 }] : [{ scale: 1 }]},
                                ]}
                                onPress={submitComprobante}
                            >
                                <Icon name="document-attach-outline" size={35} color={colores.BASE_3} />
                                <Text style={styles.modalOptionText}>Descargar Comprobante</Text>
                            </Pressable>
                        </View>
                    </Pressable>
                </Modal>
            </ImageBackground>
        </View>
    );
};

const createStyles = (colores) => StyleSheet.create({
    container: {
        flex: 1,
    },
    tableArea: {
        marginHorizontal: 20,
        marginVertical: 15,
    },
    backgroundImage: {
        flex: 1,
    },
    warning: {
        margin: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    textWarning: {
        fontSize: 15,
        fontWeight: 'bold',
        color: colores.BASE_3,
    },
    imageWarning: {
        width: 45,
        height: 35,
    },
    borderTable: {
        borderWidth: 2,
        borderColor: colores.GRIS_OSCURO
    },
    head: {
        height: 50,
        backgroundColor: colores.TABLA_UNO,
        borderWidth: 1,
        borderColor: colores.GRIS_OSCURO,
    },
    headText: {
        margin: 5,
        fontSize: 14,
        color: colores.TEXTO,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    dataWrapper: {
        marginTop: -1,
    },
    row: {
        flexDirection: 'row',
        height: 120,
        borderWidth: 1,
        borderTopWidth: 1,
        borderColor: colores.GRIS_OSCURO,
        backgroundColor: colores.TABLA_DOS,
    },
    cell:{
        borderWidth: 2,
        borderColor: colores.GRIS_OSCURO
    },
    textRow: {
        textAlign: 'center',
        textAlignVertical: 'center',
        color: colores.TEXTO,
        fontSize: 13,
        padding: 5,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '85%',
        backgroundColor: colores.COLOR_2,
        borderRadius: 10,
        padding: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    modalTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: colores.TEXTO,
        flex: 1,
    },
    modalOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
    },
    modalOptionText: {
        fontSize: 18,
        color: colores.TEXTO,
        marginLeft: 15,
        fontWeight: 'bold',
    },
    separator: {
        height: 1,
        backgroundColor: colores.COLOR_3,
        width: '100%',
    },
});

export default TablaPagosRealizadosCon;
