/*
 *-----------------* PagarTramiteCon.jsx *-----------------------*
 * Desc: Interfaz para pagar el trámite de pagos pendientes      *
 * Fecha: 24/02/2026                                             *
 * --------------------------------------------------------------*
*/

import React, { useRef } from 'react';
import {
    View,
    StyleSheet,
    ScrollView,
    ImageBackground,
} from 'react-native';
import { useSelector } from 'react-redux';
import TemaColor from '../../../hooks/TemaColor';
import Header from '../../../src/components/Header';
import { price } from '../../../src/utils/Funciones';
import DatosTabla from '../../../src/components/DatosTabla';
import FormasDePago from '../../../src/components/FormasDePago';


// Componente principal para manejar la pantalla de pago de un trámite
const PagarTramiteCon = ({ route }) => {
    // Hook para obtener la paleta de colores actual (claro/oscuro)
    const colores = TemaColor();
    const styles = createStyles(colores);
    // Obtiene los datos del pago enviados a través de la navegación
    const { pago } = route.params;
    // Referencia al ScrollView para poder controlarlo programáticamente
    const scrollViewRef = useRef(null);

//----
    const statusValor = (status) => {
        switch (status) {
            case 'N':
                return 'No Vigente';
            case 'V':
                return 'Vigente';
            case 'P':
                return 'Pagado';
        }
    };

    // Mapea los datos principales que se mostrarán en la tabla informativa superior en pantalla
    const datosMapeados = [
        { label: "Referencia", value: pago.referencia},
        {
            label: 'Estatus Referencia',
            value: statusValor(pago.estatus_tramite),
            valueStyle: {color: '#3A932C'},
        },
        { label: "Trámite", value: pago.num_tramite },
        { label: "Vigencia", value: pago.fecha_vigencia },
        { label: "Descripción Trámite", value: pago.descripcion },
        { label: 'Importe', value: price(pago.ingreso) },
        
    ];

    // Prepara la estructura de datos tabulares específicamente diseñada para imprimirse en el formato de Ticket
    const ticketData = [
        {
            label: 'Importe',
            labelStyle: { fontWeight: 'bold' }, // Resalta la etiqueta Importe en negritas
            value: price(pago.ingreso),
            valueStyle: { fontWeight: 'bold' }, // Resalta el valor del Importe en negritas
        },
        { label: 'Descripción', value: pago.descripcion },
        { label: 'Trámite', value: pago.num_tramite },
        { label: 'Referencia', value: pago.referencia },
        { label: 'Vigencia', value: pago.fecha_vigencia },
        { label: 'Fecha consulta', value: pago.fecha_consulta},
    ];

    // Contexto completo que se le envía al componente hijo "FormasDePago" 
    // Contiene la información formateada del ticket, los bancos disponibles, referencia y nombre del trámite
    const ticketContext = {
        ticketData: ticketData,
        bancos: pago.bancos,
        referencia: pago.referencia,
    };

    // Función manejadora que desplaza el Scroll hacia el final de la pantalla automáticamente
    // Es útil cuando el usuario despliega opciones ocultas (ej. presiona pagar y aparece una ventana de ticket)
    const scrollFinal = () => {
        if (scrollViewRef.current) {
            scrollViewRef.current.scrollToEnd({ animated: true });
        }
    };
//----

    return (
        // Contenedor principal
        <View style={styles.container}>
            {/* Imagen de fondo base de la aplicación */}
            <ImageBackground
                source={colores.IMAGEN_FONDO}
                style={styles.backgroundImage}
                resizeMode="cover"
            >
                {/* Cabecera estándar de navegación */}
                <Header
                    titulo="Pagar Adeudo"
                    backTo={true}
                    home={true}
                    sesion={true}
                    icono="card" // Icono de tarjeta para indicar pagos
                />

                {/* Contenedor desplazable ligado a la referencia "scrollViewRef" */}
                <ScrollView ref={scrollViewRef} contentContainerStyle={{ paddingBottom: 40 }}>
                    
                    <View style={styles.contentArea}>
                        {/* Tabla inicial mostrando el resumen del pago según los datos mapeados */}
                        <DatosTabla data={datosMapeados} ticket={false} />

                        {/* Contenedor para inyectar el componente con las opciones finales y los botones de cobro */}
                        <FormasDePago
                            ticket={ticketContext} // Se envía toda la config del ticket generada arriba
                            scroll={scrollFinal}  // Se envía la función manejadora del scroll
                            usuario={true} // Booleano indicando si hay sesión iniciada
                        />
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
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-start'
    },
    backgroundImage: {
        flex: 1,
        width: '100%',
        height: '100%'
    },
    contentArea: {
        paddingTop: 35,
        justifyContent: 'center',
        alignItems: 'center',
        paddingLeft: '3%',
        paddingRight: '3%',
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colores.TEXTO,
        marginBottom: 15,
        textAlign: 'center'
    },
});

export default PagarTramiteCon;
