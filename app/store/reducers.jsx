import {createSlice} from '@reduxjs/toolkit';

//se inicializa la estructura de state
const initialState = {
  nombre: '',
  area: '',
  cookie: '',
  id_usuario: '',
  id_control: '',
  id_area: '',
  tipo_persona: '',
};

export const sesionState = createSlice({
  name: 'sesion',
  initialState,
  reducers: {
    //recoge los datos de accion y los coloca en state
    modificarDatos: (state = initialState, action) => {
      state = action.payload;
      return state;
    },
    //state es vacio
    limpiarDatos: (state = initialState, action) => {
      state = initialState;
      return state;
    },
  },
});

export const {modificarDatos, limpiarDatos} = sesionState.actions;

export default sesionState.reducer;
