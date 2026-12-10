/*
 *------------------* DatosTablaVertical.jsx *----------------------*
 * Desc: Tabla vertical que organiza los datos como TITULO y DATOS  *
 * Fecha: 29/01/2026                                                *
 * Autor: Marcelino                                                 *
 * -----------------------------------------------------------------*
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import TemaColor from '../../hooks/TemaColor';

/**
 * Componente de tabla vertical para mostrar información
 * @param {string} titulo - Título de la sección
 * @param {array} datos - Array de datos a mostrar (puede contener strings)
 */
const DatosTablaVertical = ({ titulo, datos }) => {
    const colores = TemaColor();
    const styles = createStyles(colores);

    // Si datos no es un array, convertirlo en array
    const datosArray = Array.isArray(datos) ? datos : [datos];

    return (
        <View style={styles.container}>
            {/* Título de la sección */}
            <View style={styles.tituloContainer}>
                <Text style={styles.tituloTexto}>{titulo}</Text>
            </View>

            {/* Datos de la sección */}
            <View style={styles.datosContainer}>
                {datosArray.map((item, index) => (
                    <View
                        key={`${titulo}-${index}`}
                        style={[
                            styles.datoFila,
                            index % 2 === 0 ? styles.par : styles.impar
                        ]}
                    >
                        <Text style={styles.datoTexto} numberOfLines={10}>
                            {item}
                        </Text>
                    </View>
                ))}
            </View>
        </View>
    );
};

const createStyles = (colores) => StyleSheet.create({
    container: {
        width: '91%',
        marginBottom: 20,
        borderRadius: 5,
        overflow: 'hidden',
    },
    tituloContainer: {
        backgroundColor: colores.BASE_2,
        padding: 15,
        borderTopLeftRadius: 5,
        borderTopRightRadius: 5,
    },
    tituloTexto: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
        textAlign: 'center',
    },
    datosContainer: {
        borderWidth: 1,
        borderColor: colores.GRIS,
        borderTopWidth: 0,
    },
    datoFila: {
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: colores.GRIS,
    },
    datoTexto: {
        fontSize: 14,
        color: colores.TEXTO,
        textAlign: 'left',
    },
    par: {
        backgroundColor: colores.TABLA_UNO,
    },
    impar: {
        backgroundColor: colores.TABLA_DOS,
    },
});

export default DatosTablaVertical;
