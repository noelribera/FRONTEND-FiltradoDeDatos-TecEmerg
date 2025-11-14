# 📊 Dashboard de Monitoreo de Sensores IoT

Sistema completo de monitoreo en tiempo real para sensores de sonido, temperatura y sensores soterrados, con autenticación y almacenamiento en la nube.

## 🌟 Características Principales

### 🔐 Autenticación y Seguridad
- ✅ Login y registro de usuarios con Supabase Auth
- ✅ Sesiones persistentes
- ✅ Protección de rutas con middleware
- ✅ Datos privados por usuario
- ✅ Logout seguro

### 📈 Dashboards Especializados
- **Vista General**: Overview con estadísticas de todos los sensores
- **Monitor de Sonido**: Análisis de niveles de ruido y frecuencias
- **Monitor de Temperatura**: Seguimiento térmico con alertas
- **Sensores Soterrados**: Monitoreo subterráneo con análisis de profundidad

### 📁 Gestión de Datos
- ✅ Carga de archivos CSV y JSON con drag & drop
- ✅ Conexión a URLs remotas
- ✅ Parser automático de datos
- ✅ Exportación de datos procesados
- ✅ Persistencia en Supabase
- ✅ Vista previa de archivos cargados

### 📊 Visualización
- ✅ Gráficos en tiempo real con Recharts
- ✅ Line charts, bar charts, area charts
- ✅ Radar charts para distribución espacial
- ✅ Scatter plots para vibraciones
- ✅ Actualización automática cada 3-5 segundos

## 🚀 Inicio Rápido

### 1. Crear una Cuenta
```
1. Abre la aplicación
2. Haz clic en "Registrarse"
3. Completa el formulario
4. ¡Listo! Accede a tu dashboard
```

### 2. Agregar Fuentes de Datos

#### Opción A: Subir Archivo Local
```
1. Ve a "Fuentes de Datos"
2. Clic en "Agregar Fuente"
3. Pestaña "Subir Archivo"
4. Selecciona la categoría (Sonido, Temperatura, Soterrados)
5. Arrastra tu archivo CSV/JSON o selecciónalo
```

#### Opción B: Conectar URL Remota
```
1. Ve a "Fuentes de Datos"
2. Clic en "Agregar Fuente"
3. Pestaña "URL Remota"
4. Completa nombre, URL, tipo y categoría
5. Clic en "Agregar"
```

### 3. Visualizar Datos
```
- Los datos se integran automáticamente en los gráficos
- Navega entre dashboards con el menú lateral
- Los datos se actualizan en tiempo real
```

## 📂 Estructura de Archivos

### Archivos CSV
```csv
timestamp,temperatura,humedad
2024-10-31 10:00:00,22.5,45
2024-10-31 10:01:00,22.7,46
```

### Archivos JSON
```json
[
  {
    "timestamp": "2024-10-31 10:00:00",
    "sound_level": 45.2,
    "frequency": "1000Hz"
  }
]
```

Ver `README-ARCHIVOS.md` para más detalles sobre formatos soportados.

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────┐
│           Frontend (React)              │
│  - Login/Registro                       │
│  - Dashboards                           │
│  - Gestión de fuentes                   │
└──────────────┬──────────────────────────┘
               │
               │ HTTPS + JWT
               ↓
┌──────────────────────────────────────────┐
│      Supabase Edge Functions             │
│  - Autenticación                         │
│  - API REST (Hono)                       │
│  - Middleware de auth                    │
└──────────────┬───────────────────────────┘
               │
               │
               ↓
┌──────────────────────────────────────────┐
│       Supabase Database                  │
│  - KV Store (clave-valor)                │
│  - Datos de usuario                      │
│  - Configuraciones                       │
└──────────────────────────────────────────┘
```

## 📦 Tecnologías Utilizadas

### Frontend
- **React** - Framework principal
- **TypeScript** - Type safety
- **Tailwind CSS** - Estilos
- **shadcn/ui** - Componentes UI
- **Recharts** - Gráficos
- **Lucide React** - Iconos
- **Sonner** - Notificaciones

### Backend
- **Supabase** - Backend as a Service
- **Supabase Auth** - Autenticación
- **Hono** - Web framework
- **Deno** - Runtime del servidor
- **KV Store** - Base de datos clave-valor

## 🔧 Configuración del Servidor

El servidor Supabase ya está configurado con los siguientes endpoints:

```typescript
POST   /make-server-aa6bd2ec/signup          // Registro de usuarios
GET    /make-server-aa6bd2ec/datasources     // Obtener fuentes de datos
POST   /make-server-aa6bd2ec/datasources     // Guardar fuentes de datos
GET    /make-server-aa6bd2ec/profile         // Perfil de usuario
GET    /make-server-aa6bd2ec/settings        // Configuraciones
POST   /make-server-aa6bd2ec/settings        // Actualizar configuraciones
GET    /make-server-aa6bd2ec/health          // Health check
```

Todos los endpoints (excepto `/signup` y `/health`) requieren autenticación mediante token JWT en el header `Authorization: Bearer {token}`.

## 📊 Dashboards Disponibles

### 1. Vista General
- Resumen de todos los sensores
- Gráficos combinados
- Estado de fuentes de datos
- Vista previa de archivos cargados

### 2. Monitor de Sonido
- Nivel actual de sonido (dB)
- Historial de niveles
- Análisis de frecuencias
- Distribución espacial (radar)
- Clasificación: Bajo / Moderado / Alto

### 3. Monitor de Temperatura
- Temperatura actual y tendencia
- Múltiples sensores
- Relación temperatura-humedad
- Distribución por zonas
- Alertas automáticas (>28°C)

### 4. Sensores Soterrados
- Presión del suelo
- Humedad subterránea
- Estabilidad
- Perfil de profundidad
- Mapa de vibraciones
- Estado de sensores individuales

## 🎯 Características Avanzadas

### Mapeo Inteligente de Campos
El sistema detecta automáticamente los campos relevantes en tus archivos:
- `timestamp`, `time` → Marca de tiempo
- `temperature`, `temp`, `temperatura` → Temperatura
- `sound`, `sound_level`, `nivel` → Nivel de sonido
- `humidity`, `humedad` → Humedad
- `pressure`, `presion` → Presión

### Persistencia de Datos
- Las configuraciones se guardan automáticamente
- Sincronización entre dispositivos
- Datos privados por usuario
- Caché inteligente

### Actualizaciones en Tiempo Real
- Polling cada 3-5 segundos
- Animaciones suaves
- Sin pérdida de rendimiento

## 🔒 Seguridad

- ✅ Autenticación con JWT
- ✅ Passwords hasheados
- ✅ Tokens de sesión seguros
- ✅ CORS configurado
- ✅ Service Role Key protegida
- ✅ Validación en backend

## 📱 Responsive Design

El dashboard es completamente responsive y funciona en:
- 💻 Desktop
- 📱 Tablets
- 📱 Móviles

## 🐛 Solución de Problemas

### No puedo iniciar sesión
- Verifica email y contraseña
- Asegúrate de estar registrado
- Revisa la consola del navegador

### Los datos no se guardan
- Verifica tu conexión a internet
- Asegúrate de estar autenticado
- Los archivos locales no se persisten (solo URLs)

### Los gráficos no se actualizan
- Verifica que la fuente de datos esté activa
- Para URLs remotas, verifica que sean accesibles
- Revisa la consola para errores de CORS

## 📝 Ejemplos de Uso

### Caso 1: Monitoreo de Temperatura en Almacén
```
1. Sube archivo CSV con datos históricos de temperatura
2. Configura alertas (automáticas >28°C)
3. Visualiza tendencias en tiempo real
4. Exporta reportes cuando sea necesario
```

### Caso 2: Control de Ruido en Zona Urbana
```
1. Conecta API de sensores de sonido (URL remota)
2. Monitorea niveles en tiempo real
3. Analiza frecuencias dominantes
4. Identifica patrones por zona
```

### Caso 3: Estabilidad de Terreno
```
1. Carga datos JSON de sensores soterrados
2. Analiza presión y humedad del suelo
3. Detecta vibraciones anómalas
4. Evalúa estabilidad por profundidad
```

## 🤝 Contribuir

Para agregar nuevas funcionalidades:

1. **Nuevos tipos de sensores**: 
   - Agrega categoría en `DataSource`
   - Crea nuevo dashboard
   - Agrega opción al menú

2. **Nuevos gráficos**:
   - Usa Recharts en los componentes de dashboard
   - Importa desde 'recharts'

3. **Nuevos endpoints**:
   - Edita `/supabase/functions/server/index.tsx`
   - Agrega middleware `requireAuth` si es necesario

## 📄 Licencia

Este proyecto es un prototipo de dashboard IoT.

## 🎉 ¡Listo para Usar!

El sistema está completamente funcional. Solo necesitas:
1. Crear una cuenta
2. Subir tus datos o conectar URLs
3. ¡Empezar a monitorear!

---

**Desarrollado con React, Supabase y ❤️**

Para más información:
- Ver `INSTRUCCIONES-LOGIN.md` para detalles de autenticación
- Ver `README-ARCHIVOS.md` para formatos de archivo soportados
