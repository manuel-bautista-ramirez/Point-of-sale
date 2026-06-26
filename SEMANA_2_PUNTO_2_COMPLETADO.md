# Integración Mercado Pago - Documentación

## 📋 Descripción
Integración completa con Mercado Pago para procesar pagos electrónicos. Los métodos de pago se configuran en el panel de administración y se integran directamente en el POS, permitiendo cobros con QR de Mercado Pago y links de pago.

## 🚀 Características

### Integración con Mercado Pago
- Configuración de access token desde el admin
- Generación de QR de pago in-store
- Generación de links de pago
- Métodos de pago configurables (habilitar/deshabilitar)
- Integración directa en el POS

### Métodos de Pago
- **Mercado Pago QR:** Genera código QR que el cliente escanea con su celular
- **Mercado Pago Link:** Abre checkout de Mercado Pago en nueva pestaña
- **Efectivo:** Pagos en efectivo manual
- **Tarjeta:** Para implementación futura con terminal física

### Funcionalidades
- Configuración de Mercado Pago desde admin
- Habilitar/deshabilitar métodos de pago
- Cobros directos desde el POS
- Selección dinámica de método de pago

## 📁 Archivos Creados/Modificados

### Backend
- `server/services/mercadoPagoService.ts` - Servicio de integración con Mercado Pago (API REST)
- `server/routes/payments.ts` - Endpoints para crear pagos, QR y webhooks
- `server/routes/paymentMethods.ts` - Endpoints para configuración de métodos de pago
- `server/models/PaymentMethod.ts` - Modelo de métodos de pago
- `server/seeders/paymentMethodSeed.ts` - Inicialización de métodos de pago
- `server/index.ts` - Registro de rutas y seeders

### Frontend
- `client/src/pages/PaymentMethods.tsx` - Interfaz de configuración de métodos de pago
- `client/src/pages/PaymentMethods.css` - Estilos de configuración
- `client/src/pages/POS.tsx` - Integración de métodos de pago en POS
- `client/src/App.tsx` - Ruta de payment-methods
- `client/src/components/Sidebar.tsx` - Menú admin con Métodos de Pago

## 🔧 Configuración

### Configuración desde Admin
1. Ve a **Métodos de Pago** en el menú de administración
2. Haz clic en "Configurar Mercado Pago"
3. Ingresa tu Access Token de Mercado Pago
4. Haz clic en "Guardar"
5. Habilita los métodos de pago que deseas usar (QR, Link, Efectivo, Tarjeta)

### Obtener Access Token
1. Ve a [Mercado Pago Developers](https://www.mercadopago.com.mx/developers)
2. Crea una aplicación o usa una existente
3. Copia el Access Token de producción o prueba
4. Configúralo en el panel de administración

### Variables de Entorno (Opcionales)
Agrega las siguientes variables a `server/.env` para configurar URLs de callback:

```env
CLIENT_URL=http://localhost:5173
API_URL=http://localhost:5000
```

## 📡 API Endpoints

### POST /api/payments/create
Crea una preferencia de pago (Link de pago).

**Request Body:**
```json
{
  "items": [
    {
      "title": "Producto 1",
      "unit_price": 100.00,
      "quantity": 2
    }
  ],
  "saleId": 123
}
```

**Response:**
```json
{
  "id": "preference_id",
  "init_point": "https://www.mercadopago.com.mx/checkout/v1/redirect?preference_id=..."
}
```

### POST /api/payments/create-qr
Crea un QR de pago in-store.

**Request Body:**
```json
{
  "amount": 200.00,
  "description": "Venta POS",
  "saleId": 123
}
```

**Response:**
```json
{
  "qr_data": "qr_code_data_string",
  "in_store_order_id": "order_id"
}
```

### GET /api/payment-methods
Obtiene todos los métodos de pago configurados.

**Response:**
```json
[
  {
    "id": 1,
    "name": "Efectivo",
    "type": "cash",
    "enabled": true
  },
  {
    "id": 2,
    "name": "Mercado Pago QR",
    "type": "mercado_pago_qr",
    "enabled": true
  }
]
```

### PUT /api/payment-methods/:id
Actualiza el estado de un método de pago (habilitar/deshabilitar).

**Request Body:**
```json
{
  "enabled": true
}
```

### POST /api/payment-methods/mercado-pago/config
Configura el Access Token de Mercado Pago.

**Request Body:**
```json
{
  "accessToken": "your_access_token"
}
```

## 💻 Uso de la Interfaz

### Configurar Métodos de Pago
1. Ve a **Métodos de Pago** en el menú de administración
2. Haz clic en "Configurar Mercado Pago"
3. Ingresa tu Access Token de Mercado Pago
4. Haz clic en "Guardar"
5. Usa los interruptores para habilitar/deshabilitar métodos de pago

### Cobrar con Mercado Pago en el POS
1. Agrega productos al carrito en el POS
2. Haz clic en "Cobrar"
3. Selecciona el método de pago:
   - **Mercado Pago QR:** Genera un código QR que el cliente escanea
   - **Mercado Pago Link:** Abre el checkout en una nueva pestaña
   - **Efectivo:** Proceso normal con cálculo de cambio
4. Confirma el cobro
5. Para QR: El cliente escanea el código con su celular
6. Para Link: El cliente completa el pago en la nueva pestaña
7. Confirma el estado del pago (exitoso/fallido)

### Flujo de Pago con QR
1. Selecciona "Mercado Pago QR" como método de pago
2. El sistema genera un código QR
3. El cliente escanea el QR con la app de Mercado Pago
4. El cliente completa el pago en su celular
5. Confirma que el pago fue exitoso
6. El sistema registra la venta

## 🔐 Seguridad
- El Access Token de Mercado Pago se almacena en la base de datos (tabla payment_methods)
- Se requiere autenticación y rol de admin para configurar métodos de pago
- Los endpoints de pagos requieren autenticación
- El token se cifra en la base de datos en producción (recomendado)

## 📝 Notas
- Para pruebas, usa el Access Token de sandbox de Mercado Pago
- Los métodos de pago QR y Link requieren configuración previa del access token
- El método "Tarjeta" está preparado para implementación futura con terminal física
- Los pagos con Mercado Pago se procesan directamente con la API REST
- No se requiere SDK de Mercado Pago, se usa fetch nativo
- Para producción, considera implementar webhooks para confirmación automática de pagos

## 🔄 Implementación Futura
- Terminal física de Mercado Pago (método "Tarjeta")
- Webhooks para confirmación automática de pagos
- Reembolso de pagos desde el admin
- Reportes de pagos por método

## ✅ Estado
🟢 COMPLETADO - 26 de Junio de 2026
