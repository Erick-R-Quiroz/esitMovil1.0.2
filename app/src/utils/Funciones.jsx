import {PermissionsAndroid,Platform} from 'react-native';

//Agregar 2 decimales, coma cada 3  y signo de $
export const price = (numero) => {
  return '$ ' + Number(numero).toLocaleString('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};


//Convertir parametros en una cadena de consulta
export const ordenarParametros = function (params) {
  //obtiene las key (name, age)
  return Object.keys(params)
    .map(key => {
      return encodeURIComponent(key) + '=' + encodeURIComponent(params[key]);
    })
    .join('&');
};

//Generar un numero aleatorio
export const numAleatorio = (min, max) => {
  return min + Math.floor((max - min) * Math.random());
};

export const permisosGuardarImagen = async () => {
  //revisar si tiene permisos para guardar imagenes, pregunta
  //console.log(Number(Platform.Version));
  if (Number(Platform.Version) >= 33) {
    return true;
  }
  //se define que permiso se necesita (almacenar en el dispositivo)
  const permission = PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE;

  //verifica que tenga el permiso
  const hasPermission = await PermissionsAndroid.check(permission);
  if (hasPermission) {
    return true;
  }

  //si no hay permiso, se hace la peticion (si se acepta, status se vuelve granted)
  const status = await PermissionsAndroid.request(permission);
  return status === 'granted';
}

//Permiso para conectarte a impresora
export const permisoImpresora = async function (version) {
  try {
    if (version > 30) { //31 para arriba
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      ]);
      //-
      //console.log('Permisos solicitados (Android 12+):', granted);
      const allGranted = Object.values(granted).every(
        (result) => result === PermissionsAndroid.RESULTS.GRANTED
      );
      //console.log('¿Todos los permisos concedidos?', allGranted);
      //-
      return Object.values(granted).every(result => result === PermissionsAndroid.RESULTS.GRANTED);
    } else {
      return true;
    }
  } catch (err) {
    //console.warn('Permission error:', err);
    return false;
  }
}

