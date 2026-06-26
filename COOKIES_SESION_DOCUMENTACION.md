# Cookies de Sesión - Documentación

## 📋 Descripción
Implementación de cookies de sesión httpOnly para mejorar la seguridad de la autenticación. Los tokens JWT ahora se almacenan en cookies seguras en lugar de localStorage, protegiéndolos contra ataques XSS.

## 🚀 Características

### Seguridad Mejorada
- **Cookies httpOnly:** No accesibles desde JavaScript, previene ataques XSS
- **Secure:** Solo se envían sobre HTTPS en producción
- **SameSite:** Protege contra ataques CSRF
- **Expiración:** Las cookies expiran después de 24 horas

### Funcionalidades
- Login con cookies httpOnly
- Logout con destrucción de cookies
- Verificación de sesión automática
- Compatibilidad con autenticación existente

## 📁 Archivos Modificados

### Backend
- `server/package.json` - Agregadas dependencias cookie-parser y @types/cookie-parser
- `server/index.ts` - Configuración de CORS con credentials y middleware cookie-parser
- `server/routes/auth.ts` - Login con cookies, endpoint logout, /me lee de cookies
- `server/middleware/auth.ts` - Middleware actualizado para leer token de cookies

### Frontend
- `client/src/api/axios.ts` - Configuración withCredentials, eliminado interceptor de token
- `client/src/context/AuthContext.tsx` - Verificación de sesión con /me, logout llama endpoint

## 🔧 Configuración

### Dependencias Instaladas
```bash
npm install cookie-parser @types/cookie-parser
```

### Configuración CORS
```typescript
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
```

### Configuración de Cookies
```typescript
res.cookie('token', token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 24 * 60 * 60 * 1000, // 24 horas
});
```

## 📡 API Endpoints

### POST /api/auth/login
Inicia sesión y establece cookie httpOnly.

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "name": "Admin",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

**Nota:** El token se envía como cookie httpOnly, no en el cuerpo de la respuesta.

### GET /api/auth/me
Verifica la sesión leyendo la cookie.

**Response:**
```json
{
  "id": 1,
  "name": "Admin",
  "email": "admin@example.com",
  "role": "admin"
}
```

### POST /api/auth/logout
Cierra sesión destruyendo la cookie.

**Response:**
```json
{
  "message": "Sesión cerrada"
}
```

## 💻 Cambios en el Frontend

### Axios Configuration
```typescript
const api = axios.create({ 
  baseURL: 'http://localhost:5000/api',
  withCredentials: true, // Habilitar cookies
});
```

### AuthContext
- **Verificación de sesión:** Ahora llama a `/api/auth/me` al cargar
- **Login:** Ya no guarda token en localStorage, solo guarda usuario
- **Logout:** Llama a `/api/auth/logout` para destruir cookie

## 🔐 Seguridad

### Protecciones Implementadas
1. **httpOnly:** Las cookies no son accesibles desde JavaScript
2. **Secure:** En producción, las cookies solo se envían por HTTPS
3. **SameSite:** Protege contra ataques CSRF
4. **Expiración:** Las cookies expiran automáticamente después de 24 horas

### Ventajas sobre localStorage
- Protección contra XSS (ataques de cross-site scripting)
- Las cookies no pueden ser leídas por scripts maliciosos
- Control automático de expiración
- Protección CSRF con SameSite

## 📝 Notas

### Compatibilidad
- El middleware de autenticación sigue soportando tokens en el header Authorization
- Esto permite una transición gradual si es necesario
- Las cookies tienen prioridad sobre los tokens en headers

### Desarrollo vs Producción
- En desarrollo: `secure: false` (permite HTTP)
- En producción: `secure: true` (requiere HTTPS)
- Configurado automáticamente con `process.env.NODE_ENV`

### Logout
- Cuando el usuario hace logout, la cookie se destruye en el servidor
- El usuario también se elimina del localStorage
- La redirección a /login se maneja automáticamente

## ✅ Estado
🟢 COMPLETADO - 26 de Junio de 2026

## 🧪 Pruebas
1. Inicia sesión en la aplicación
2. Verifica que no haya token en localStorage
3. Verifica que la cookie esté en las DevTools (Application > Cookies)
4. Haz logout
5. Verifica que la cookie haya sido eliminada
6. Intenta acceder a una ruta protegida (debería redirigir a login)
