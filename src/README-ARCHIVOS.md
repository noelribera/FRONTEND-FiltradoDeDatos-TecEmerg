# Guía de Carga de Archivos

## Formatos Soportados

El dashboard acepta archivos en los siguientes formatos:

### 1. CSV (Comma-Separated Values)
- Extensión: `.csv`
- Primera línea debe contener los encabezados de columna
- Valores separados por comas
- Ejemplo: `ejemplo-temperatura.csv`

**Estructura recomendada:**
```csv
timestamp,temperatura,humedad
2024-10-31 10:00:00,22.5,45
2024-10-31 10:01:00,22.7,46
```

### 2. JSON (JavaScript Object Notation)
- Extensión: `.json`
- Debe ser un array de objetos o un objeto con propiedad "data"
- Ejemplo: `ejemplo-sonido.json`

**Estructura recomendada:**
```json
[
  {
    "timestamp": "2024-10-31 10:00:00",
    "sound_level": 45.2,
    "frequency": "1000Hz"
  }
]
```

## Campos Recomendados por Categoría

### Sonido
- `timestamp` o `time`: Marca de tiempo
- `sound_level`, `nivel`, `value`: Nivel de sonido en dB
- `frequency`: Frecuencia (opcional)
- `location`: Ubicación del sensor (opcional)

### Temperatura
- `timestamp` o `time`: Marca de tiempo
- `temperatura`, `temp`, `temperature`, `value`: Temperatura en °C
- `humedad`, `humidity`: Humedad relativa en % (opcional)
- `zona`, `zone`: Zona de medición (opcional)

### Sensores Soterrados
- `timestamp` o `time`: Marca de tiempo
- `presion`, `pressure`: Presión del suelo en kPa
- `humedad`, `humidity`: Humedad del suelo en %
- `estabilidad`, `stability`: Índice de estabilidad en %
- `profundidad`, `depth`: Profundidad en metros (opcional)

## Cómo Cargar Archivos

1. Ve a la sección **"Fuentes de Datos"** en el menú lateral
2. Haz clic en el botón **"Agregar Fuente"**
3. Selecciona la pestaña **"Subir Archivo"**
4. Elige la categoría correspondiente (Sonido, Temperatura, Soterrados)
5. Arrastra y suelta tu archivo o haz clic para seleccionarlo
6. El archivo se procesará automáticamente

## Exportar Datos

Para exportar datos de un archivo cargado:

1. Ve a **"Fuentes de Datos"**
2. Encuentra el archivo en la tabla
3. Haz clic en el icono de descarga (⬇️)
4. El archivo se descargará en el formato original

## Notas Importantes

- El sistema detecta automáticamente los campos relevantes
- Los nombres de campos no son case-sensitive
- Si un campo no se encuentra, se usarán valores simulados
- Los archivos se mantienen en memoria durante la sesión
- Los gráficos se actualizan automáticamente con los datos cargados
- Se muestra una vista previa de los primeros 5 registros en la Vista General
