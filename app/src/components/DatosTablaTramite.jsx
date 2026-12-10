import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import TemaColor from '../../hooks/TemaColor';
import Icon from 'react-native-vector-icons/Ionicons';

// Función estática para interpretar y limpiar el Payload crudo de la BD a matriz
const procesarDatosCrudos = (rawData) => {
    // 1. Manejo Automático de Error o Alerta
    if (rawData.alerta) {
        return { alerta: rawData.desc_alerta };
    }

    const { titulos: crudosTitulos, cuerpo: crudosCuerpo, pie: crudosPie } = rawData;

    // 2. Parseo de Títulos (Agrupación de años vs Importe/Excedente)
    // Extraemos solo lo que es posicionado adelante de la columna 1 (ignorar columna CONCEPTO)
    const topRow = crudosTitulos.filter(t => t.FILAT === 1 && t.POSICION > 1).sort((a, b) => a.POSICION - b.POSICION);
    const bottomRow = crudosTitulos.filter(t => t.FILAT === 2 && t.POSICION > 1);

    let titulosMap = [];
    let currentLabel = null;
    let currentObj = null;

    topRow.forEach(t => {
        const subTitleObj = bottomRow.find(b => b.POSICION === t.POSICION);
        const subTitleStr = subTitleObj ? subTitleObj.VALOR : " ";

        // Si el título es igual al anterior (Ej. "2019" duplicado), lo fusionamos agregando su subtítulo
        if (t.VALOR !== currentLabel) {
            currentLabel = t.VALOR;
            currentObj = { label: t.VALOR, subHeaders: [subTitleStr] };
            titulosMap.push(currentObj);
        } else {
            currentObj.subHeaders.push(subTitleStr);
        }
    });

    // Función anonima interna para limpiar símbolos "$ ", " " o "," a número
    const limpiarMontoReales = (val) => {
        if (typeof val === 'string') {
            let cleanVal = val.replace(/\$|,|\s/g, '');
            if (!isNaN(cleanVal) && cleanVal !== '') return parseFloat(cleanVal);
        }
        return val;
    };

    // 3. Parseo de Cuerpo y Cálculos (Separar flat array por rows)
    let cuerpoRows = [];
    let currentRow = null;

    // En el JSON plano, sabremos que un renglón nuevo empieza cuando detectemos POSICION 1
    if (crudosCuerpo) {
        crudosCuerpo.forEach(celda => {
            if (celda.POSICION === 1) {
                const concepto = celda.VALOR;
                const isSub = concepto.startsWith("--");
                currentRow = {
                    concepto: isSub ? concepto.replace("--", "").trim() : concepto.trim(),
                    valores: [],
                    esSubConcepto: isSub
                };
                cuerpoRows.push(currentRow);
            } else {
                if (currentRow) {
                    currentRow.valores.push(limpiarMontoReales(celda.VALOR));
                }
            }
        });
    }

    // 4. Parseo del Pie (TOTAL)
    let pieObj = { concepto: "TOTAL", valores: [] };
    if (crudosPie) {
        const pieTop = crudosPie.find(p => p.POSICION === 1);
        if (pieTop) pieObj.concepto = pieTop.VALOR;

        const pieVals = crudosPie.filter(p => p.POSICION > 1).sort((a, b) => a.POSICION - b.POSICION);
        pieObj.valores = pieVals.map(p => limpiarMontoReales(p.VALOR));
    }

    return {
        titulos: titulosMap,
        cuerpo: cuerpoRows,
        pie: pieObj
    };
};

const DatosTablaTramite = ({ data }) => {
    const colores = TemaColor();
    const styles = createStyles(colores);

    // Memorizamos el cálculo del adapter para que no se re-ejecute en cada render
    const parsedData = useMemo(() => procesarDatosCrudos(data), [data]);

    if (!parsedData || (!parsedData.titulos && !parsedData.alerta)) {
        return <Text style={{ color: colores.TEXTO, marginVertical: 10 }}>Datos en proceso de carga...</Text>;
    }

    // Dibujado Early-Return de la caja gráfica de ERROR de carga del trámite
    if (parsedData.alerta) {
        return (
            <View style={[styles.container, styles.alertContainer]}>
                <Icon name="alert-circle-outline" size={40} color="#D83A56" />
                <Text style={styles.alertText}>{parsedData.alerta}</Text>
            </View>
        );
    }

    const { titulos, cuerpo, pie } = parsedData;

    // Función para manejar el formato a usar en el despliegue de montos ($).
    // Permite que un dígito 0 y un guión "-" se muestre limpio ($ -)
    const formatCurrency = (val) => {
        if (typeof val === 'number') {
            return '$ ' + val.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
        }
        if (typeof val === 'string' && val.trim() === '-') return '$ -';
        if (val === 0) return '$ 0';
        return val !== undefined && val !== null ? val : '';
    };

    return (
        // Contenedor blanco con ScrollView Horizontal
        <View style={styles.container}>
            <View style={styles.tableWrapper}>
                <ScrollView horizontal={true} showsHorizontalScrollIndicator={true}>
                    <View style={styles.table}>

                        {/* =======================================================
                            FILA(S) DE CABECERA (Header Superior e Inferior)
                        ========================================================= */}
                        {/* 1. Header Fila Arriba (Contiene: CONCEPTO y LOS AÑOS) */}
                        <View style={styles.headerRow}>
                            {/* Primer columna: CONCEPTO */}
                            <View style={styles.conceptoCol}>
                                <View style={[styles.grayBox, styles.grayBoxHeader]}>
                                    <Text style={styles.headerText}>CONCEPTO</Text>
                                </View>
                            </View>

                            {/* Columnas Variables: Años o Rótulos */}
                            {titulos.map((titulo, index) => (
                                <View key={`th-${index}`} style={{ width: titulo.subHeaders.length * 100 }}>
                                    <View style={[styles.grayBox, styles.grayBoxHeader]}>
                                        <Text style={styles.headerText}>{titulo.label}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>

                        {/* 2. Header Fila Abajo (Contiene: Espacio vacío para Concepto y los Subtítulos (IMPORTE)) */}
                        <View style={[styles.headerRow, styles.rowLine]}>
                            {/* Primer columna: Espacio en blanco simulando la caja gris vacía */}
                            <View style={styles.conceptoCol}>
                                <View style={[styles.grayBox, { minHeight: 28 }]} />
                            </View>

                            {/* Subtítulos para cada Año dictado por subHeaders */}
                            {titulos.map((titulo, index) => (
                                <View key={`subrow-${index}`} style={{ flexDirection: 'row', width: titulo.subHeaders.length * 100 }}>
                                    {titulo.subHeaders.map((sub, sIdx) => (
                                        <View key={`sh-${sIdx}`} style={{ width: 100 }}>
                                            <View style={[styles.grayBox, styles.grayBoxHeader]}>
                                                <Text style={styles.headerText}>{sub}</Text>
                                            </View>
                                        </View>
                                    ))}
                                </View>
                            ))}
                        </View>

                        {/* =======================================================
                            CUERPO DE LA TABLA (Múltiples Conceptos Iterados)
                        ========================================================= */}
                        {cuerpo.map((fila, fIndex) => (
                            <View key={`row-${fIndex}`} style={[styles.bodyRow, styles.rowLine]}>
                                {/* Columna izquierda con cuadro gris para el concepto */}
                                <View style={styles.conceptoCol}>
                                    <View style={[styles.grayBox, styles.grayBoxConcept]}>
                                        <Text style={[styles.conceptoText, fila.esSubConcepto && { paddingLeft: 10 }]}>
                                            {fila.concepto}
                                        </Text>
                                    </View>
                                </View>
                                {/* Celdas numéricas a la derecha sin fondo gris */}
                                <View style={{ flexDirection: 'row' }}>
                                    {fila.valores.map((val, vIdx) => (
                                        <View key={`val-${fIndex}-${vIdx}`} style={styles.valueCell}>
                                            <Text style={styles.valueText}>{formatCurrency(val)}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        ))}

                        {/* =======================================================
                            PIE DE TABLA (Totales en Negritas)
                        ========================================================= */}
                        <View style={[styles.bodyRow, styles.rowLine]}>
                            <View style={styles.conceptoCol}>
                                <View style={[styles.grayBox, styles.grayBoxConcept]}>
                                    <Text style={[styles.conceptoText, { fontWeight: 'bold' }]}>
                                        {pie.concepto}
                                    </Text>
                                </View>
                            </View>
                            <View style={{ flexDirection: 'row' }}>
                                {pie.valores.map((val, vIdx) => (
                                    <View key={`foot-${vIdx}`} style={styles.valueCell}>
                                        <Text style={styles.valueTextBold}>{formatCurrency(val)}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>

                    </View>
                </ScrollView>
            </View>
        </View>
    );
};

// ===========================================
// ESTILOS DINÁMICOS
// ===========================================
const createStyles = (colores) => StyleSheet.create({
    container: {
        width: '100%',
        marginVertical: 10,
        backgroundColor: colores.TABLA_UNO || '#FFF',
    },
    tableWrapper: {
        backgroundColor: colores.TABLA_UNO || '#FFF',
    },
    table: {
        flexDirection: 'column',
    },
    headerRow: {
        flexDirection: 'row',
    },
    bodyRow: {
        flexDirection: 'row',
        backgroundColor: colores.TABLA_UNO || '#FFF',
        alignItems: 'center', // Alinea el texto de los valores justo al centro verticalmente respectó al cuadro gris
    },
    // Línea divisoria muy representativa de la imagen entre cada renglón
    rowLine: {
        borderBottomWidth: 1.5,
        borderBottomColor: colores.COLOR_3 || '#666',
        paddingBottom: 2, // Espacio sutil por debajo de los bloques grises antes de la línea negra
        marginBottom: 2,
    },
    // Columna estática de 250px para descripciones de conceptos
    conceptoCol: {
        width: 260,
        justifyContent: 'center',
    },
    // Celda de valores limpia (en blanco, sin caja gris) de 100px para cada subcolumna
    valueCell: {
        width: 100,
        justifyContent: 'center',
        paddingHorizontal: 2,
    },
    // Caja Gris característica para Títulos y Conceptos
    grayBox: {
        backgroundColor: colores.TABLA_DOS || '#F0F0F0',
        marginHorizontal: 4,
        marginVertical: 4,
        paddingVertical: 8,
        paddingHorizontal: 5,
        justifyContent: 'center',
    },
    grayBoxHeader: {
        alignItems: 'center',
    },
    grayBoxConcept: {
        alignItems: 'flex-start',
        paddingLeft: 10,
    },
    headerText: {
        fontWeight: 'bold',
        fontSize: 13,
        color: colores.TEXTO || '#000',
        textAlign: 'center',
    },
    conceptoText: {
        fontSize: 12,
        color: colores.TEXTO || '#000',
    },
    valueText: {
        fontSize: 12,
        color: colores.TEXTO || '#000',
        textAlign: 'center',
    },
    valueTextBold: {
        fontSize: 12,
        fontWeight: 'bold',
        color: colores.TEXTO || '#000',
        textAlign: 'center',
    },
    // Estilos del recuadro de Alerta / Error de Trámite
    alertContainer: {
        backgroundColor: '#FDEAEB',
        borderColor: '#D83A56',
        borderWidth: 1,
        borderRadius: 8,
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
    },
    alertText: {
        color: '#D83A56',
        fontSize: 14,
        fontWeight: 'bold',
        marginLeft: 10,
        flex: 1,
        flexWrap: 'wrap',
    }
});

export default DatosTablaTramite;
