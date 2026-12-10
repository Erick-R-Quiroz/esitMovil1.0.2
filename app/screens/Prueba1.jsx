import React from 'react';
import { View, Image, StyleSheet, TouchableOpacity, Text } from 'react-native';

// -----------------------------------------------------------
// 1. Ejemplo de tintColor simple para un PNG blanco
// -----------------------------------------------------------
export const TintColorExample = () => {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>1. Imagen PNG con tintColor</Text>
      <Image
        source={require('../assets/images/btn_lupa_mas.png')}
        style={[styles.icon, { tintColor: 'red' }]}
      />
      <Image
        source={require('../assets/images/btn_lupa_mas.png')}
        style={[styles.icon, ]}
      />
      <Image
        source={require('../assets/images/btn_lupa_mas.png')}
        style={[styles.icon, { tintColor: 'blue' }]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginVertical: 20,
    alignItems: 'center',
  },
  title: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 10,
  },
  subtitle: {
    marginTop: 5,
    fontSize: 14,
  },
  icon: {
    width: 100,
    height: 100,
    marginBottom: 10,
  },
});

export default function AllExamples() {
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <TintColorExample />
    </View>
  );
}
