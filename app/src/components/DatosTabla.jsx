/*
 *-----------------------* DatosTabla.jsx *-------------------------*
 * Desc: Ordena los datos en una tabla                              *
 * Fecha: 10/07/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {} from 'react';
import {View, Text, StyleSheet} from 'react-native';
import TemaColor from '../../hooks/TemaColor';


//Data, los datos para mostrar en la tabla
//Ticket, saber si son datos para mostrar o poner en un ticket
const DatosTabla = ({ data, ticket }) => {
  const colores = TemaColor();
  const styles = createStyles(colores);

  return (
    <View style={styles.container}>
      <View style={styles.tabla}>
        {data.map((item, i ) => (
          <View
            key={item.label + i}
            style={[
              ticket ?
              styles.ficha_pago
              : [styles.visualizar, i % 2 === 0 ? styles.par : styles.impar]
            ]}
          >
            <Text style={{width: '33%',
              color: ticket ?
                '#000000'
                : colores.TEXTO,
               ...item.labelStyle}} adjustsFontSizeToFit>
              {item.label ? `${item.label}:` : ''}
            </Text>
            <View style={styles.linea} />
            {/* */}
              {React.isValidElement(item.value) ? 
              (
                item.value
              ) : (
                <Text
                  numberOfLines={5}
                  adjustsFontSizeToFit
                  style={{width: '68%',
                          color: ticket ?
                            '#000000'
                            : colores.TEXTO,
                          ...item.valueStyle}}
                >
                  {item.value}
                </Text>
              )}
            {/* */}
          </View>
        ))}
      </View>
    </View>
  );
};

const createStyles = (colores) => StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 20,
    paddingTop: 20,
  },
  tabla: {
    width: '91%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  linea: {
    width: 2,
    opacity: 0.2,
    height: '100%',
    marginHorizontal: 10,
    backgroundColor: '#000000',
  },
  visualizar: {
    flexDirection: 'row',
    borderColor: colores.GRIS,
    borderWidth: 1,
    padding: 20,
  },
  ficha_pago: {
    flexDirection: 'row',
    borderColor: '#000',
    padding: 15,
    backgroundColor: '#FDFDFD'
  },
  par: {
    backgroundColor: colores.TABLA_UNO
  },
  impar: {
    backgroundColor: colores.TABLA_DOS
  },
});

export default DatosTabla;
