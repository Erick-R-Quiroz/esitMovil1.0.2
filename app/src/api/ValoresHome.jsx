import { url_esit } from '../../constants/conexion';
import {Alert} from 'react-native';

export const MenuPrincipal = async (params) => {
  //Traer los botones y elementos al menu principal
  while (true) {
    try {
      const response = await fetch(
        url_esit + '/eSIT/P9_generales/Elemento/c_elemento_movil.jsp?accion=obtener_elementos',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          },
          body: params,
        }
      );
      const res = await response.json();
      //console.log("respuesta:", res);
      return res;
    } catch (err) {
      //console.log("Error al obtener el menú:", err);
      Alert.alert(
        'Error de conexión',
        'No se pudo obtener información. Verifica tu conexión a internet e intenta nuevamente.',
        [{text: 'Aceptar'}]
      );
      await new Promise(resolve => setTimeout(resolve, 20000));
    }
  }
};


export const PruebaBotones = async () => {
  return {
    "noticias": 'Bienvenido a eSIT Movil, Consulta de adeudos y pago en linea con tarjeta de crédito de vehículos registrados en el padrón vehicular del Estado de Hidalgo México, consulta y pago de referencias bancarias expedidas por dependencias de Gobierno del Estado así como herramientas de trabajo de funcionarios de la Administración Tributaria del Estado de Hidalgo',
    "botones": [
    { "id": '1',  "title": 'Consulta y Pago de Tenencia', "accion": null,"elemento": '1', "imagen": 'P9_configuracion/Imagenes/vehiculo/vehiculos.png'},
    { "id": '2',  "title": 'Consulta de Tenencia',  "accion": 'ConsultaTenencia',"elemento": '1', "imagen": 'P9_configuracion/Imagenes/vehiculo/vehiculos.png'},
   
    { "id": '3',  "title": 'Consulta y Pago de Predial',  "accion": null,"elemento": '3', "imagen": 'P9_configuracion/Imagenes/predial/predial.png'},
    { "id": '4',  "title": 'Consulta de Predial',  "accion": 'ConsultaPredial',"elemento": '3', "imagen": 'P9_configuracion/Imagenes/predial/predial.png'},

    { "id": '5',  "title": 'Consulta y Pago de Referencias',  "accion": null,"elemento": '5',"imagen": 'P9_configuracion/Imagenes/conciliacion_ing/conciliacion_ing_a.png'},
    { "id": '6',  "title": 'Consulta de Referencias',  "accion": 'ConsultaReferencia',"elemento": '5',"imagen": 'P9_configuracion/Imagenes/conciliacion_ing/conciliacion_ing_a.png'},

    { "id": '7',  "title": '!Pago de Tenencia',             "accion": null        ,"elemento": '7', "imagen": 'P9_configuracion/Imagenes/vehiculo/vehiculos.png'},
    { "id": '8',  "title": 'Consulta de Adeudo',            "accion": 'ComprobarTenenciaUsu',"elemento": '7', "imagen": 'P9_configuracion/Imagenes/vehiculo/vehiculos.png'},
    { "id": '9',  "title": 'Consulta de Pagos de PIN Pad',  "accion": 'ConsultaPinPadUsu',"elemento": '7', "imagen": 'P9_configuracion/Imagenes/admin_tpv/admin_tpv.png'},

    { "id": '10',  "title": '!Fotos del Vehículo', "accion": null              ,"elemento": '10' , "imagen": 'P9_configuracion/Imagenes/oficina_virtual/oficina_virtual.png'},
    { "id": '11',  "title": 'Fotos del Vehículo', "accion": 'CapturaFotosUsu',"elemento": '10' , "imagen": 'P9_configuracion/Imagenes/formas_valoradas/entregar_for.png'},

    { "id": '12',  "title": '!Asignar Turnos', "accion": null, "elemento": '12',"imagen": 'P9_configuracion/Imagenes/turno/turnos.png'},
    { "id": '13',  "title": 'Asignar Turnos', "accion": 'AsignaTurnosUsu', "elemento": '12',"imagen": 'P9_configuracion/Imagenes/turno/turnos.png'},

    { "id": '14',  "title": '!Mis vehiculos', "accion": null, "elemento": '14',"imagen": 'P9_configuracion/Imagenes/vehiculo/vehiculos.png'},
    { "id": '15',  "title": 'Ver mis vehiculos', "accion": 'MisVehiculosCon', "elemento": '14',"imagen": 'P9_configuracion/Imagenes/vehiculo/vehiculos.png'},

    { "id": '16',  "title": '!Mis Datos', "accion": null, "elemento": '16',"imagen": 'P9_configuracion/Imagenes/vehiculo/vehiculos.png'},
    { "id": '17',  "title": 'Situación fiscal del contribuyente', "accion": 'SituacionFiscalCon', "elemento": '16',"imagen": 'P9_configuracion/Imagenes/vehiculo/vehiculos.png'},

    { "id": '100',  "title": '!Prueba', "accion": null, "elemento": '100',"imagen": 'P9_configuracion/Imagenes/convenio/reporte_convenio.png'},
    { "id": '101',  "title": 'Prueba1', "accion": 'Prueba1', "elemento": '100',"imagen": 'P9_configuracion/Imagenes/convenio/buscar_convenio.png'},
  ]
  };
};
