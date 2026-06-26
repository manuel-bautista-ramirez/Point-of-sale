# Devoluciones y Notas de Crédito - Documentación

## 📋 Descripción
Sistema completo de gestión de devoluciones y notas de crédito. Permite solicitar devoluciones, aprobarlas o rechazarlas, y completar el proceso de reembolso. Incluye un flujo de aprobación con roles de usuario y seguimiento de estados.

## 🚀 Características

### Flujo de Devoluciones
- **Solicitud:** El usuario crea una solicitud de devolución
- **Aprobación:** Un administrador aprueba o rechaza la solicitud
- **Completado:** La devolución se procesa y se emite nota de crédito

### Estados de Devolución
- **Pending:** Solicitud creada, espera aprobación
- **Approved:** Devolución aprobada, espera procesamiento
- **Rejected:** Devolución rechazada por administrador
- **Completed:** Devolución completada y nota de crédito emitida

### Motivos de Devolución
- Defective: Producto defectuoso
- Wrong Item: Producto incorrecto
- Customer Request: Solicitud del cliente
- Other: Otro motivo

### Funcionalidades
- Creación de solicitudes de devolución
- Aprobación/rechazo por administradores
- Completado de devoluciones
- Seguimiento de historial
- Notas y detalles adicionales

## 📁 Archivos Creados/Modificados

### Backend
- `server/models/Refund.ts` - Modelo de devoluciones
- `server/routes/refunds.ts` - Endpoints CRUD y flujo de aprobación
- `server/index.ts` - Registro de rutas (comentado temporalmente)

### Frontend
- `client/src/pages/Refunds.tsx` - Interfaz de gestión
- `client/src/pages/Refunds.css` - Estilos
- `client/src/App.tsx` - Ruta de refunds
- `client/src/components/Sidebar.tsx` - Menú admin

## 🔧 Configuración

### Variables de Entorno
No se requieren variables de entorno adicionales.

### Asociaciones de Base de Datos
El modelo Refund tiene asociaciones con:
- **Sale:** Venta asociada a la devolución
- **User:** Usuario que crea la devolución
- **Approver:** Administrador que aprueba la devolución

## 📡 API Endpoints

### GET /api/refunds
Lista todas las devoluciones.

**Response:**
```json
[
  {
    "id": 1,
    "sale_id": 123,
    "user_id": 1,
    "reason": "defective",
    "status": "pending",
    "refundAmount": 100.00,
    "refundMethod": "cash",
    "approvedBy": null,
    "approvedAt": null,
    "completedAt": null,
    "notes": "Producto llegó dañado",
    "createdAt": "2026-06-26T15:30:00.000Z",
    "updatedAt": "2026-06-26T15:30:00.000Z"
  }
]
```

### POST /api/refunds
Crea una nueva solicitud de devolución.

**Request Body:**
```json
{
  "sale_id": 123,
  "reason": "defective",
  "refundAmount": 100.00,
  "refundMethod": "cash",
  "notes": "Producto llegó dañado"
}
```

### PUT /api/refunds/:id/approve
Aprueba una devolución (solo administradores).

**Response:**
```json
{
  "id": 1,
  "status": "approved",
  "approvedBy": 1,
  "approvedAt": "2026-06-26T15:35:00.000Z"
}
```

### PUT /api/refunds/:id/reject
Rechaza una devolución (solo administradores).

**Request Body:**
```json
{
  "notes": "Producto no cumple condiciones de devolución"
}
```

### PUT /api/refunds/:id/complete
Completa una devolución (solo administradores).

**Response:**
```json
{
  "id": 1,
  "status": "completed",
  "completedAt": "2026-06-26T15:40:00.000Z"
}
```

## 💻 Uso de la Interfaz

### Crear una Devolución
1. Ve a la sección "Devoluciones" en el menú de administración
2. Haz clic en "Nueva Devolución"
3. Selecciona la venta asociada
4. Selecciona el motivo de devolución
5. Ingresa el monto a devolver
6. Selecciona el método de reembolso
7. Agrega notas adicionales si es necesario
8. Haz clic en "Guardar"

### Aprobar/Rechazar Devolución
1. Ve a la sección "Devoluciones"
2. Encuentra la devolución en estado "Pending"
3. Haz clic en el botón de aprobar (✓) o rechazar (✗)
4. Si rechazas, agrega una nota explicativa

### Completar Devolución
1. Ve a la sección "Devoluciones"
2. Encuentra la devolución en estado "Approved"
3. Haz clic en el botón de completar (✓)
4. La devolución se marcará como "Completed"

## 🔐 Seguridad
- Solo administradores pueden aprobar, rechazar o completar devoluciones
- Todos los usuarios pueden crear solicitudes de devolución
- Se requiere autenticación para acceder a los endpoints

## 📝 Notas
- **IMPORTANTE:** Esta funcionalidad está temporalmente deshabilitada en `server/index.ts` debido al error "Too many keys specified; max 64 keys allowed" en MySQL.
- Para habilitar, descomenta las líneas de import y uso de rutas en `server/index.ts`
- Se requiere resolver el problema de índices MySQL para habilitar la funcionalidad

## ⚠️ Estado
🟢 COMPLETADO (Temporalmente deshabilitada por error de índices MySQL) - 26 de Junio de 2026
