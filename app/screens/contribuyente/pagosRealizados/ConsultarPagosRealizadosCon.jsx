/*
 *---------------* ConsultarPagosRealizadosCon.jsx *------------------*
 * Desc: Pantalla para consultar los pagos realizados del usuario.  *
 * Fecha: 20/02/2026                                                *
 * Autor: Marcelino                                                 *
 * -----------------------------------------------------------------*
*/

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    Alert,
    Keyboard,
    Platform,
    Pressable,
    TextInput,
    StyleSheet,
    Dimensions,
    ImageBackground,
} from 'react-native';
import { useSelector } from 'react-redux';
import DatePicker from 'react-native-date-picker';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import DropDownPicker from 'react-native-dropdown-picker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import TemaColor from '../../../hooks/TemaColor';
import Boton from '../../../src/components/Boton';
import Header from '../../../src/components/Header';
import Loading from '../../../src/components/Loading';
import { url_esit } from '../../../constants/conexion';
import { ordenarParametros } from '../../../src/utils/Funciones';
import { AbrirVentanaParams, ResetearVentana } from '../../../navigation/NavigationUtils';

const ConsultarPagosRealizadosCon = () => {
    const colores = TemaColor();
    const styles = createStyles(colores);
    const navigation = useNavigation();

    // Estados del formulario
    const [tramiteValue, setTramiteValue] = useState(null);
    const [numTramite, setNumTramite] = useState('');
    const [referencia, setReferencia] = useState('');

    // Estados de fechas
    const [fechaDesde, setFechaDesde] = useState(new Date());
    const [fechaHasta, setFechaHasta] = useState(new Date());
    const [modalDesde, setModalDesde] = useState(false);
    const [modalHasta, setModalHasta] = useState(false);
    const [fechaDesdeInput, setFechaDesdeInput] = useState('');
    const [fechaHastaInput, setFechaHastaInput] = useState('');
    const [loading, setLoading] = useState(false);

    // Estados del Dropdown
    const [tramiteOpen, setTramiteOpen] = useState(false);
    const [tramiteItems, setTramiteItems] = useState([]);
    
    const id_usuario = useSelector((state) => state.sesion.id_usuario); //codigo_estatal

//----
    useEffect(() => {
        setLoading(true);
        let params = {
            codigo_estatal: id_usuario,
        };
        fetch(
            url_esit +
            '/eSIT/P2_recaudacion/carrito_pagos/c_pagos_realizados.jsp?accion=getTramites_movil',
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
                //PENDIENTE13 (SESION INVALIDADA, OBTENER TIPO TRAMITES CON)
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
                //console.log("Respuesta obtener tipo tramite Con: ",res);
                setTimeout(() => {
                    if (res.tramites) {
                        const mapped = res.tramites.map(t => ({
                            label: t.DESC_34,
                            value: t.ID_REFERENCIA_34
                        }));
                        setTramiteItems([
                            { label: 'Todos los trámites', value: '0' },
                            ...mapped
                        ]);
                    } else if (res.alerta) {
                        Alert.alert('Mensaje', res.desc_alerta);
                    }

                    setFechaDesdeInput(formatoFecha(fechaDesde));
                    setFechaHastaInput(formatoFecha(fechaHasta));
                    setLoading(false);
                    
                    const unsubscribe = navigation.addListener('blur', () => {
                        setTramiteValue(null);
                        setNumTramite('');
                        setReferencia('');
                        const today = new Date();
                        setFechaDesde(today);
                        setFechaHasta(today);
                        setFechaDesdeInput(formatoFecha(today));
                        setFechaHastaInput(formatoFecha(today));
                        setTramiteOpen(false);
                    });
                    return unsubscribe;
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

    const post = (params) => {
        setLoading(true);
            fetch(
                url_esit +
                '/eSIT/P2_recaudacion/carrito_pagos/c_pagos_realizados.jsp?accion=realizar_busqueda_movil',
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
                    //PENDIENTE13 (SESION INVALIDADA, OBTENER PAGOS REALIZADOS CON)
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
                    //console.log("Respuesta pagos realizados Con: ",res);
                    setTimeout(() => {
                        if (res.alerta) {
                            Alert.alert('Mensaje', res.desc_alerta);
                        } else if(res.PagosRealizados){
                            AbrirVentanaParams(navigation,'TablaPagosRealizadosCon', {res: res.PagosRealizados});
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

    const submit = () => {
        // Validación
        //tramiteValue = null es "Seleccione"
        //tramiteValue = '0' es Todos los tramites   
        const sinFechas = !fechaDesdeInput || !fechaHastaInput;
        const sinDatos = numTramite.trim() === '' && referencia.trim() === '';

        if (tramiteValue === null & sinDatos){
            Alert.alert('Datos Incompletos', 'Debe agregar un criterio de búsqueda.');
            return;
        }

        if (tramiteValue === '0' & sinDatos & sinFechas){
            Alert.alert('Datos Incompletos', 'Debe elegir al menos un criterio de búsqueda.');
            return;
        }

        if (!fechaDesdeInput !== !fechaHastaInput) {
            Alert.alert('Datos Incompletos', 'Las fechas de pago deben ingresarse juntas.');
            return;
        }

        if (
            (fechaDesdeInput.length !== 0 && fechaDesdeInput.length !== 10) ||
            (fechaHastaInput.length !== 0 && fechaHastaInput.length !== 10)
        ) {
            Alert.alert('Datos Incompletos', 'Las fechas de pago están incompletas.');
            return;
        }

        // Pasar datos a la pantalla de resultados
        setTimeout(() => {
            let params = {
                codigo_estatal: id_usuario,
                parametros_busqueda:
                JSON.stringify({
                    ...(tramiteValue && tramiteValue !== '0' && { id_nombre_tramite: tramiteValue }),
                    ...(numTramite && { num_tramite: numTramite }),
                    ...(referencia && { num_referencia: referencia }),
                    ...(fechaDesdeInput && { fecha1: fechaDesdeInput }),
                    ...(fechaHastaInput && { fecha2: fechaHastaInput }),
                })
            };
            //console.log("JSON: ",params);
            //VALIDAR QUE LAS FECHAS TENGAN 10 DIGITOS
            post (ordenarParametros(params));
        }, 500);
    };

    const formatoFecha = (fecha) => {
        const dia = fecha.getDate();
        const mes = fecha.getMonth() + 1;
        const year = fecha.getFullYear();
        return (dia < 10 ? '0' : '') + dia + '/' + (mes < 10 ? '0' : '') + mes + '/' + year;
    };

    const handleFechaManual = (text, setInput, setDate) => {
        // Eliminar caracteres no numéricos
        let clean = text.replace(/[^0-9]/g, '');
        let formatted = clean;

        // Aplicar máscara DD/MM/AAAA
        if (clean.length > 2 && clean.length <= 4) {
            formatted = `${clean.slice(0, 2)}/${clean.slice(2)}`;
        } else if (clean.length > 4) {
            formatted = `${clean.slice(0, 2)}/${clean.slice(2, 4)}/${clean.slice(4, 8)}`;
        }

        setInput(formatted);

        // Si la fecha está completa, intentar actualizar el objeto Date
        if (formatted.length === 10) {
            const [d, m, y] = formatted.split('/');
            const newDate = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
            if (!isNaN(newDate.getTime())) {
                setDate(newDate);
            }
        }
    };

    const areaSinActividad = () => {
        Keyboard.dismiss();
        setTramiteOpen(false);
    };
//----

    return (
        <View style={styles.container}>
            <ImageBackground source={colores.IMAGEN_FONDO} style={styles.backgroundImage} resizeMode="cover">
                <Header
                    titulo={'Consulta de Pagos Realizados'}
                    backTo={true}
                    icono={'receipt'}
                    sesion={true}
                    home={true}
                />
                <Loading visible={loading} texto="Consultando..." />

                <KeyboardAwareScrollView
                    enableOnAndroid={true}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{ alignItems: 'center' }}
                    extraScrollHeight={Platform.OS === 'ios' ? 80 : 80}
                    enableAutomaticScroll={true}
                    keyboardOpeningTime={0}
                >
                    <Pressable style={{ flex: 1, width: '100%', alignItems: 'center' }} onPress={areaSinActividad}>
                        <View style={styles.content}>

                            <Text style={styles.label}>Seleccione un tipo de trámite</Text>
                            <DropDownPicker
                                open={tramiteOpen}
                                value={tramiteValue}
                                items={tramiteItems}
                                setOpen={setTramiteOpen}
                                setValue={setTramiteValue}
                                setItems={setTramiteItems}
                                maxHeight={200}
                                placeholder="Seleccione..."
                                style={styles.dropdown}
                                containerStyle={{height:50, width: '100%'}}
                                itemStyle={{justifyContent: 'flex-start'}}
                                dropDownContainerStyle={styles.dropdownContainer}
                                listItemContainerStyle={styles.dropdownList}
                                textStyle={styles.dropdownText}
                                labelStyle={{color: colores.TEXTO}}
                                selectedItemLabelStyle={{fontWeight: 'bold'}}
                                onOpen={() => {
                                    Keyboard.dismiss();
                                }}
                                zIndex={2000}
                                zIndexInverse={1000}
                                listMode="SCROLLVIEW"
                            />

                            <TextInput
                                placeholder="Número de trámite"
                                placeholderTextColor={colores.GRIS}
                                style={styles.input}
                                value={numTramite}
                                onChangeText={setNumTramite}
                                maxLength={10}
                                keyboardType="numeric"
                            />

                            <TextInput
                                placeholder="Referencia bancaria"
                                placeholderTextColor={colores.GRIS}
                                style={styles.input}
                                value={referencia}
                                onChangeText={setReferencia}
                                maxLength={21}
                                keyboardType="numeric"
                            />

                            <Text style={[styles.label, { marginTop: 60 }]}>Fecha de pago:</Text>

                            <View style={styles.dateRow}>
                                <Text style={styles.dateLabel}>Desde</Text>
                                <TextInput
                                    value={fechaDesdeInput}
                                    editable={true}
                                    style={styles.dateInput}
                                    onChangeText={(text) => handleFechaManual(text, setFechaDesdeInput, setFechaDesde)}
                                    placeholder="DD/MM/AAAA"
                                    placeholderTextColor={colores.GRIS}
                                    keyboardType="numeric"
                                    maxLength={10}
                                />
                                <Icon
                                    name="calendar"
                                    size={30}
                                    color={colores.TEXTO}
                                    onPress={() => { Keyboard.dismiss(); setModalDesde(true); }}
                                />
                            </View>

                            <View style={styles.dateRow}>
                                <Text style={styles.dateLabel}>Hasta</Text>
                                <TextInput
                                    value={fechaHastaInput}
                                    editable={true}
                                    style={styles.dateInput}
                                    onChangeText={(text) => handleFechaManual(text, setFechaHastaInput, setFechaHasta)}
                                    placeholder="DD/MM/AAAA"
                                    placeholderTextColor={colores.GRIS}
                                    keyboardType="numeric"
                                    maxLength={10}
                                />
                                <Icon
                                    name="calendar"
                                    size={30}
                                    color={colores.TEXTO}
                                    onPress={() => { Keyboard.dismiss(); setModalHasta(true); }}
                                />
                            </View>

                            <Boton containerStyle={{ marginTop: 40 }} onPress={submit}>
                                <Text style={styles.buttonText}>ENVIAR</Text>
                                <Icon name="paper-plane-outline" size={25} color='white' />
                            </Boton>
                        </View>
                    </Pressable>
                </KeyboardAwareScrollView>

                <DatePicker
                    modal
                    open={modalDesde}
                    date={fechaDesde}
                    mode="date"
                    locale="es"
                    onConfirm={(date) => {
                        setModalDesde(false);
                        setFechaDesde(date);
                        setFechaDesdeInput(formatoFecha(date));
                    }}
                    onCancel={() => setModalDesde(false)}
                />

                <DatePicker
                    modal
                    open={modalHasta}
                    date={fechaHasta}
                    mode="date"
                    locale="es"
                    onConfirm={(date) => {
                        setModalHasta(false);
                        setFechaHasta(date);
                        setFechaHastaInput(formatoFecha(date));
                    }}
                    onCancel={() => setModalHasta(false)}
                />
            </ImageBackground>
        </View>
    );
};

const createStyles = (colores) => StyleSheet.create({
    container: {
        flex: 1,
    },
    backgroundImage: {
        position: 'absolute',
        left: 0,
        top: 0,
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
    },
    content: {
        width: '90%',
        paddingTop: 50,
        alignItems: 'center',
        paddingBottom: 50,
    },
    label: {
        fontSize: 17,
        color: colores.TEXTO,
        alignSelf: 'flex-start',
        marginBottom: 15,
    },
    dropdown: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderColor: colores.BASE_2,
        borderWidth: 1,
        borderRadius: 0,
    },
    dropdownContainer: {
        backgroundColor: colores.COLOR_2,
        borderColor: colores.BASE_2,
        borderRadius: 0,
    },
    dropdownList: {
        height: 55,
        borderBottomWidth: 1,
        borderBottomColor: colores.COLOR_1,
    },
    dropdownText: {
        color: colores.TEXTO,
        fontSize: 15,
    },

    input: {
        borderBottomColor: colores.BASE_2,
        borderBottomWidth: 3,
        width: '100%',
        marginTop: 35,
        fontSize: 20,
        color: colores.TEXTO,
        paddingBottom: 8,
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: 35,
    },
    dateLabel: {
        fontSize: 18,
        color: colores.TEXTO,
        textDecorationLine: 'underline',
        width: '20%',
    },
    dateInput: {
        borderBottomColor: colores.BASE_2,
        borderBottomWidth: 2,
        width: '60%',
        fontSize: 18,
        color: colores.TEXTO,
        textAlign: 'center',
    },
    buttonText: {
        fontWeight: 'bold',
        color: '#FFFFFF',
        fontSize: 18,
        marginRight: 10,
    },
});

export default ConsultarPagosRealizadosCon;
