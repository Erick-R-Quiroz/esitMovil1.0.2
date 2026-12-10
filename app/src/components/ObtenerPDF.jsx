/*
 *--------------------* ObtenerPDF.jsx *----------------------------*
 * Desc: Pantalla para visualizar y descargar el PDF de situación   *
 *       fiscal del contribuyente                                   *
 * Fecha: 29/01/2026                                                *
 * Autor: Marcelino                                                 *
 * -----------------------------------------------------------------*
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Header from './Header';
import TemaColor from '../../hooks/TemaColor';
import { numAleatorio } from '../utils/Funciones';
import MostrarDocto from '../../screens/referencia/MostrarDocto';


const ObtenerPDF = ({ route }) => {
    const colores = TemaColor();
    const styles = createStyles(colores);
    const fechaHoy = new Date();

    // Obtener la URL del PDF desde los parámetros de navegación
    const urlPDF = route.params?.urlPDF || ''; //URL
    const Titulo = route.params?.titulo || 'PDF'; //Titulo en Header
    const NombreArchivo = route.params?.nombre || 'Doc_esit_' //Nombre de archivo

    return (
        <View style={styles.container}>
            <Header
                titulo={'Documento: ' + Titulo}
                backTo={true}
                icono={'document-attach'}
                sesion={true}
                home={true}
            />

            <View style={styles.format}>
                {urlPDF ? (
                    <MostrarDocto
                        urlDocumento={urlPDF}
                        nombreArchivo={
                            NombreArchivo +
                            fechaHoy.getFullYear() +
                            '_' +
                            numAleatorio(1, 9999) +
                            '.pdf'
                        }
                    />
                ) : (
                    <View style={styles.errorContainer}>
                        <Text style={styles.errorTexto}>
                            No se pudo cargar el documento PDF
                        </Text>
                    </View>
                )}
            </View>
        </View>
    );
};

const createStyles = (colores) =>
    StyleSheet.create({
        container: {
            flex: 1,
            justifyContent: 'flex-start',
        },
        format: {
            flex: 1,
            width: '100%',
            height: '100%',
            justifyContent: 'center',
            backgroundColor: '#FFFFFF',
            borderLeftWidth: 12,
            borderRightWidth: 12,
            borderTopWidth: 15,
            borderBottomWidth: 12,
            borderColor: colores.GRIS_CLARO,
        },
        errorContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 30,
        },
        errorTexto: {
            fontSize: 18,
            color: colores.GRIS_OSCURO,
            textAlign: 'center',
        },
    });

export default ObtenerPDF;
