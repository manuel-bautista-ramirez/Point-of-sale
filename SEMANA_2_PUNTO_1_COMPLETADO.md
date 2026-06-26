# Informes Automáticos por Email - Documentación

## 📋 Descripción
Sistema de envío automático de reportes por email utilizando SMTP y nodemailer. Permite configurar el servicio de email, enviar emails de prueba y generar reportes automáticos diarios, semanales y mensuales.

## 🚀 Características

### Configuración SMTP
- Host y puerto del servidor SMTP
- Autenticación con usuario y contraseña
- Configuración de TLS/SSL
- Email remitente personalizable

### Tipos de Reportes
- **Diario:** Reporte de ventas del día
- **Semanal:** Reporte de ventas de la semana
- **Mensual:** Reporte de ventas del mes

### Funcionalidades
- Envío de emails de prueba
- Configuración de destinatarios
- Generación de reportes en tiempo real
- Interfaz de administración

## 📁 Archivos Creados/Modificados

### Backend
- `server/services/emailService.ts` - Servicio de email con nodemailer
- `server/routes/emailReports.ts` - Endpoints para configuración y envío
- `server/index.ts` - Registro de rutas

### Frontend
- `client/src/pages/EmailReports.tsx` - Interfaz de configuración
- `client/src/pages/EmailReports.css` - Estilos
- `client/src/App.tsx` - Ruta de email reports
- `client/src/components/Sidebar.tsx` - Menú admin

## 🔧 Configuración

### Variables de Entorno
No se requieren variables de entorno adicionales. La configuración se realiza desde la interfaz de administración.

### Configuración SMTP
1. Accede a la sección "Email Reports" en el menú de administración
2. Configura los siguientes parámetros:
   - Host: servidor SMTP (ej: smtp.gmail.com)
   - Puerto: puerto SMTP (ej: 587 para TLS, 465 para SSL)
   - Secure: true para SSL, false para TLS
   - User: email de autenticación
   - Password: contraseña del email
   - From: email remitente

## 📡 API Endpoints

### POST /api/email-reports/config
Configura el servicio SMTP.

**Request Body:**
```json
{
  "host": "smtp.gmail.com",
  "port": 587,
  "secure": false,
  "user": "tu-email@gmail.com",
  "pass": "tu-contraseña",
  "from": "tu-email@gmail.com"
}
```

### POST /api/email-reports/test
Envía un email de prueba.

**Request Body:**
```json
{
  "to": "destino@email.com"
}
```

### POST /api/email-reports/send
Envía un reporte por email.

**Request Body:**
```json
{
  "to": "destino@email.com",
  "type": "daily",
  "date": "2026-06-26"
}
```

## 💻 Uso de la Interfaz

### Configuración de SMTP
1. Ve a la sección "Configuración SMTP"
2. Completa los campos del formulario
3. Haz clic en "Guardar Configuración"

### Envío de Email de Prueba
1. Ve a la sección "Enviar Email de Prueba"
2. Ingresa el email destinatario
3. Haz clic en "Enviar Prueba"

### Envío de Reportes
1. Ve a la sección "Enviar Reporte"
2. Ingresa el email destinatario
3. Selecciona el tipo de reporte (diario, semanal, mensual)
4. Selecciona la fecha
5. Haz clic en "Enviar Reporte"

## 🔐 Seguridad
- Las credenciales SMTP se almacenan en memoria del servidor
- No se persisten en la base de datos
- Se requiere autenticación para acceder a los endpoints

## 📝 Notas
- Para Gmail, necesitas habilitar "Acceso a apps menos seguras" o usar contraseñas de aplicación
- El servicio de email debe estar configurado antes de enviar reportes
- Los reportes se generan en tiempo real basándose en los datos de ventas

## ✅ Estado
🟢 COMPLETADO - 26 de Junio de 2026
