# 🔐 Instrucciones de Configuración de Login con Supabase

## ✅ Sistema Implementado

El dashboard ahora cuenta con:

- ✨ **Autenticación completa** con email y contraseña
- 🔒 **Login y Registro** de usuarios
- 💾 **Persistencia de datos** en Supabase
- 👤 **Gestión de sesiones** automática
- 🔄 **Sincronización** de fuentes de datos entre dispositivos
- 🚪 **Logout** seguro

## 📋 Características

### Sistema de Autenticación
- Formulario de login con validación
- Registro de nuevos usuarios
- Confirmación automática de email (sin necesidad de servidor de correo)
- Persistencia de sesión (se mantiene al recargar la página)
- Cierre de sesión desde el menú de usuario

### Almacenamiento de Datos
- Las fuentes de datos se guardan automáticamente en Supabase
- Cada usuario tiene sus propias fuentes de datos
- Los datos persisten entre sesiones
- Archivos cargados se mantienen en la sesión actual

## 🚀 Cómo Usar

### Para Usuarios Finales

1. **Primera vez - Registro:**
   - Abre la aplicación
   - Ve a la pestaña "Registrarse"
   - Ingresa tu nombre, email y contraseña (mínimo 6 caracteres)
   - Confirma tu contraseña
   - Haz clic en "Crear Cuenta"
   - Serás redirigido automáticamente al dashboard

2. **Usuarios existentes - Login:**
   - Abre la aplicación
   - Ingresa tu email y contraseña
   - Haz clic en "Iniciar Sesión"
   - Accede a tu dashboard personalizado

3. **Cerrar Sesión:**
   - Haz clic en tu avatar/email en la barra lateral inferior
   - Selecciona "Cerrar Sesión"

### Para Desarrolladores

La aplicación ya está completamente configurada. No necesitas hacer cambios adicionales.

## 🔧 Arquitectura Técnica

### Frontend (`/App.tsx`)
- Maneja el estado de autenticación
- Verifica sesiones existentes al cargar
- Carga y guarda fuentes de datos automáticamente
- Muestra LoginForm o Dashboard según el estado de autenticación

### Backend (`/supabase/functions/server/index.tsx`)
- **POST /signup**: Crea nuevos usuarios
- **GET /datasources**: Obtiene las fuentes de datos del usuario
- **POST /datasources**: Guarda las fuentes de datos del usuario
- **GET /profile**: Obtiene información del perfil
- **GET /settings**: Obtiene configuraciones del usuario
- **POST /settings**: Actualiza configuraciones

### Cliente Supabase (`/utils/supabase/client.ts`)
- Singleton del cliente Supabase
- Gestiona autenticación
- Maneja sesiones

### Componentes
- **LoginForm**: Formulario de login/registro
- **DashboardLayout**: Layout principal con menú de usuario
- **Avatar y dropdown**: Muestra email del usuario y opción de logout

## 🗄️ Estructura de Datos en Supabase KV Store

```
user:{userId}:dataSources    → JSON array de fuentes de datos
user:{userId}:settings        → JSON object con configuraciones
```

## 🔒 Seguridad

- ✅ Contraseñas hasheadas por Supabase
- ✅ Tokens JWT para autenticación
- ✅ Middleware de autenticación en rutas protegidas
- ✅ Service Role Key solo en backend
- ✅ CORS configurado correctamente
- ✅ Validación de tokens en cada petición

## 📝 Notas Importantes

1. **Confirmación de Email**: 
   - Por defecto, los usuarios se confirman automáticamente (`email_confirm: true`)
   - Esto es porque no hay servidor de email configurado
   - En producción, deberías configurar un proveedor de email en Supabase

2. **Archivos Cargados**:
   - Los archivos locales NO se guardan en Supabase (son muy grandes)
   - Solo se guardan las URLs remotas
   - Los archivos persisten solo durante la sesión actual

3. **Sesiones**:
   - Las sesiones se mantienen automáticamente
   - Al recargar la página, la sesión se restaura
   - Las sesiones expiran según la configuración de Supabase (por defecto 7 días)

## 🎯 Próximos Pasos Opcionales

Si quieres mejorar el sistema, puedes:

1. **Agregar recuperación de contraseña**
2. **Configurar proveedor de email** en Supabase para confirmación real
3. **Agregar login social** (Google, GitHub, etc.)
4. **Implementar roles y permisos**
5. **Agregar perfil de usuario editable**
6. **Guardar archivos en Supabase Storage** (para persistencia de archivos locales)

## ❓ Solución de Problemas

### "Unauthorized - Invalid token"
- La sesión expiró. Vuelve a iniciar sesión.

### "Error al cargar fuentes de datos"
- Verifica que el servidor de Supabase esté corriendo
- Revisa la consola del navegador para más detalles

### "Error al crear cuenta"
- El email ya está registrado
- La contraseña es muy corta (mínimo 6 caracteres)
- Verifica la consola para el error específico

## 🎨 Personalización

Para cambiar el aspecto del formulario de login, edita:
- `/components/LoginForm.tsx` - Componente de login/registro
- `/components/DashboardLayout.tsx` - Menú de usuario

Para agregar más endpoints al API, edita:
- `/supabase/functions/server/index.tsx`

---

**¡El sistema está listo para usar!** 🎉

Solo abre la aplicación y crea tu primera cuenta.
