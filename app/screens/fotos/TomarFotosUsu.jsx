
import React, {useState,useRef,useEffect} from 'react';
import {
  View,
  Text,
  Image,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  ScrollView,
  ImageBackground,
} from 'react-native';
import RNFS from 'react-native-fs';
import {useSelector} from 'react-redux';
import {Camera} from 'react-native-vision-camera';
import ImageResizer from 'react-native-image-resizer';
import DropDownPicker from 'react-native-dropdown-picker';
import {Image as imageCompress} from 'react-native-compressor';
import Camara from '../../hooks/Camara';
import TemaColor from '../../hooks/TemaColor';
import Boton from '../../src/components/Boton';
import Header from '../../src/components/Header';
import { url_esit } from '../../constants/conexion';
import Loading from '../../src/components/Loading';
import {height, width} from 'react-native-dimension';
import { ordenarParametros } from '../../src/utils/Funciones';


const TomarFotosUsu = ({route}) => {
  const colores = TemaColor();
  const styles = createStyles(colores);
  const cookie = useSelector((state) => state.sesion.cookie);
  const id_usuario = useSelector((state) => state.sesion.id_usuario);
  const id_control = useSelector((state) => state.sesion.id_control);

  const scrollViewRef = useRef(null);
  const {num_serie} = route.params;
  
  const [loading, setLoading] = useState(false);
  const [capturar, setCapturar] = useState(false);
  const [imagen, setImagen] = useState(null);
  const [permisoCamara, setPermisoCamara] = useState(false);

  const [tipoOpen, setTipoOpen] = useState(false); //Saber si tipo foto esta abierto
  const [tipoValue, setTipoValue] = useState(null); //El valor que se selecciona a tipo de foto
  const [tipoData, setTipoData] = useState([ //Los valores que tiene tipo de foto
    {label: 'Calca o foto de VIN vehicular', value: '0'},
    {label: 'Foto del vehículo parte frontal', value: '1'},
    {label: 'Foto del vehículo parte lateral', value: '2'},
    {label: 'Foto del vehículo parte trasera', value: '3'},
    {label: 'Ticket de pago móvil', value: '4'},
  ]);

//----
  const permisosCamara = async () => {
    Camera.requestCameraPermission().then(status => {
      if (status !== 'denied'){ 
        setPermisoCamara(true);
      } else {
        setPermisoCamara(false);
      }
    });
  }

  useEffect(() => {
    permisosCamara();
  }, []);

  const post = (params, id_sesion) => {
    //metodo que envia la foto al servidor
    setLoading(true);
    fetch(
      url_esit + '/eSIT/P9_generales/digitalizacion/c_guarda_documento.jsp',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          //Cookie: id_sesion,
        },
        body: params,
      },
    )
      .then(response => response.json())
      .then(res => {
        //console.log("Respuesta guardar foto Usu: ",res);
        let data = res;
        setLoading(false);
        setTimeout(() => {
          Alert.alert('Mensaje', data.desc_error);
        }, 100);
      })
      .catch(e => {
        setLoading(false);
        setTimeout(() => {
          Alert.alert(
            'Error de conexión',
            'Error de comunicación con servidor, revise su conexión de internet o tiempo de espera agotado.',
          );
        }, 100);
      });
  };

  const submit = async () => {
    //pasa los parametros a post
    const tipos = [75, 108, 109, 110, 116];
    if (imagen && tipoValue) {
      if (id_usuario) {
        let img64 = null;
        if (Platform.OS == 'ios') {
          try {
              const resizedImage = await ImageResizer.createResizedImage(imagen.path, 800, 800, 'JPEG', 80);
              img64 = await RNFS.readFile(resizedImage.uri, 'base64');
          } catch (err) {
            //console.log('Error al redimensionar o leer la imagen:', err);
          }
        }
        else if (Platform.OS == 'android') {
          img64 = await imageCompress
          .compress(`file://${imagen.path}`, {
            compressionMethod: 'auto',
            returnableOutputType: 'base64',
          })
          .then(img64Compress => {
            return img64Compress;
          })
          .catch(err => 
            console.log(".")
          );
        }
        let params = {
          imagen_movil: img64,
          numero_serie: num_serie.toUpperCase(),
          id_tipo_docto: tipos[tipoValue],
          codigo_usuario: id_usuario,
          id_control: id_control,
          medio: 'MV',
          id_objeto: 11,
        };
        post(ordenarParametros(params), cookie);
      } else {
        Alert.alert(
          'Error',
          'Debe iniciar sesión nuevamente',
        );
      }
    } else {
      Alert.alert(
        'Datos Incompletos',
        'Debe seleccionar todos los datos para enviar la fotografía',
      );
    }
  };

  const confirmacion = () => {
      Alert.alert('Atención',
      `¿Desea enviar ${
        tipoValue == null
          ? 'una imagen sin especificar el tipo de fotografia'
          : tipoValue == 4
          ? 'el'
          : 'la'
      } ${tipoValue == null ? '' : tipoData[tipoValue].label}?`,

      [{text: 'CANCELAR',},
        {
          text: 'Aceptar',
          onPress: () => submit(),
        },
      ],
      { cancelable: false }
    );
  }

  const capturarFoto = () => {
    if (permisoCamara){
      setCapturar(true)
    }else{
      Alert.alert('Atención', 'No se otorgaron permisos de la camara');
    }
  }

  const menusAbiertos = () => {
    if (tipoOpen) {
      setTipoOpen(false);
    }
  };

  const scrollFinal = () => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };
//----

  return (
  <View style={styles.container}>
    <ImageBackground
      source={colores.IMAGEN_FONDO}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <Header titulo={'Tomar Fotos'} backTo={true} icono={'image'} sesion={true} home={true}/>
      <Loading visible={loading} texto="Enviando..." />

      <ScrollView ref={scrollViewRef} contentContainerStyle={{flexGrow: 1}}>
        <Pressable style={{flex: 1}} onPress={menusAbiertos}>
          <View style= {styles.scrollView}>
            <Camara
              visible={capturar}
              cerrar={() => setCapturar(false)}
              seleccionar={foto => {
                setImagen(foto);
                setCapturar(false);
              }}
              //scroll={scrollFinal()} --no funciona bien con DropDownPicker
            />

            <View style={styles.form} >
              <View style={styles.row}>
                <Text style={styles.text}>Num. serie:  </Text>
                <Text style={[styles.text,{fontWeight:''}]}>{num_serie}</Text>
              </View>
              <Text style={[styles.text,{paddingBottom: 20}]}>
                Seleccione el tipo de fotografía
              </Text>

              <DropDownPicker
                style={{backgroundColor: colores.COLOR_2}}
                listMode="SCROLLVIEW"
                zIndex={2000}
                zIndexInverse={1000}
                open={tipoOpen}
                value={tipoValue}
                items={tipoData}
                setOpen={setTipoOpen}
                setValue={setTipoValue}
                setItems={setTipoData}
                maxHeight={210}
                placeholder="Seleccione..."
                containerStyle={styles.dropdown}
                itemStyle={{justifyContent: 'flex-start'}}
                dropDownDirection="DOWN"
                dropDownContainerStyle={{ backgroundColor: colores.COLOR_3 }}
                textStyle={{ color: colores.TEXTO }}
                labelStyle={{ color: colores.TEXTO }}
                selectedItemLabelStyle={{ fontWeight: 'bold' }}
              />

              <View style={styles.submenu}>
                <Boton
                  containerStyle={{width: '45%'}}
                  botonStyle={{width: '100%'}}
                  onPress={() => capturarFoto()}
                >
                  <Text style={styles.textButton}>CAPTURAR</Text>
                </Boton>

                <Boton
                  containerStyle={{width: '45%', marginLeft: '3%'}}
                  botonStyle={{width: '100%'}}
                  onPress={() => confirmacion()}
                >
                  <Text style={styles.textButton}>ENVIAR</Text>
                </Boton>
              </View>
            </View>

            {imagen && (
              <Image
                source={{uri: 'file://' + imagen.path}}
                resizeMode="contain"
                style={styles.image}
              />
            )}
          </View>
        </Pressable>
      </ScrollView>
    </ImageBackground>
  </View>
  );
};

const createStyles = (colores) => StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',  
  },
  scrollView:{
    alignItems: 'center',
    paddingBottom: 20
  },
  form: {
    width: '90%',
    paddingTop: '8%',
  },
  row: {
    flexDirection: 'row',
    marginBottom: '5%'
  },
  text: {
    color: colores.TEXTO,
    fontWeight: 'bold',
    fontSize: 15,
  },
  dropdown: {
    height: 70,
    width: '100%'
  },
  submenu: {
    flexDirection: 'row',
    paddingTop: '6%',
    paddingBottom: '5%',
    justifyContent:'center',
  },
  textButton: {
    color: '#FFFFFF',
    fontWeight: 'bold', 
  },
  image: {
    width: '90%',
    height: height(60),
    paddingTop: 20,
  },
});

export default TomarFotosUsu;
