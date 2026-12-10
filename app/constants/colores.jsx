
// Colores Estaticos
const coloresBase = {
  BASE_1: '#932C43',
  BASE_2: '#691B32',
  BASE_3: '#BB945D',
  BASE_4 : '#932C43AA',
  GRIS: '#828282',
  GRIS_CLARO: '#C4C4C4',
  GRIS_OSCURO: '#3B3B3B',
};

const temaClaro = {
  ...coloresBase,
  COLOR_1: '#F0F0F0',
  COLOR_2: '#D9D9D9',
  COLOR_3: '#C2C2C2',
  COLOR_4: '#959595',
  ICONOS: '#691B32',
  TEXTO: '#000000',
  //Tabla
  TABLA_UNO: '#FFFFFF',
  TABLA_DOS: '#F4F4F4',
  IMAGEN_FONDO: require('../assets/images/fondo_light.png'),
};

const temaOscuro = {
  ...coloresBase,
  COLOR_1: '#1E1E1E',
  COLOR_2: '#3B3B3B',
  COLOR_3: '#525252',
  COLOR_4: '#808080',
  ICONOS: '#BB945D',
  TEXTO: '#F3F3F3',
  //Tabla
  TABLA_UNO: '#232323',
  TABLA_DOS: '#5B5B5B',
  IMAGEN_FONDO: require('../assets/images/fondo_dark.png'),
};

export const Colores = {
  claro: temaClaro,
  oscuro: temaOscuro,
};
