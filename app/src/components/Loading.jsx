/*
 *-----------------------* Loading.jsx *----------------------------*
 * Desc: Componente para activar la ventana de carga                *
 * Fecha: 08/07/2025                                                *
 * Autor: ERQB                                                      *
 * -----------------------------------------------------------------*
*/

import React, {} from 'react';
import {View, Text,StyleSheet,ActivityIndicator, Modal} from 'react-native';
import TemaColor from '../../hooks/TemaColor';


//Texto, el texto que aparece en la pantalla loading
const Loading = ({visible, texto}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);
    return (
      <Modal visible={visible} transparent={true}>
        <View style={styles.overlay}>
          <View style={styles.container}>
              <ActivityIndicator color={colores.BASE_3 } size="large" />
              <Text style={styles.text}> {texto} </Text>
            </View>
        </View>
      </Modal>
    );
};

const createStyles = (colores) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: colores.COLOR_2,
    width: '70%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 10,
    borderColor: colores.BASE_3,
    borderWidth: 1,
    shadowColor: '#000',
    elevation: 10,
  },
  text: {
    marginLeft: 20,
    fontSize: 20,
    color: colores.TEXTO,
    fontWeight: 'bold',
    padding: '6%',
  },
});

export default Loading;
