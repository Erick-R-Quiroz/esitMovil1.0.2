import {configureStore} from '@reduxjs/toolkit';
import sesion from './reducers';

// Configuramos el store, maneja los estados de sesion
export const store = configureStore({
  reducer: {
    sesion: sesion,
  },
});
