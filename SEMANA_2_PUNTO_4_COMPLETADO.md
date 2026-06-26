# Control de Proveedores Mejorado - Documentación

## 📋 Descripción
Sistema mejorado de gestión de proveedores con información completa, control de balances, límites de crédito y calificación. Permite administrar proveedores de manera eficiente con seguimiento de pagos y evaluación de desempeño.

## 🚀 Características

### Información de Proveedores
- **Datos de Contacto:** Nombre, persona de contacto, teléfono, email
- **Dirección:** Calle, ciudad, estado, código postal
- **Fiscal:** RFC/Tax ID
- **Financiero:** Términos de pago, límite de crédito, balance actual
- **Evaluación:** Calificación de 1 a 5 estrellas
- **Estado:** Active, Inactive, Blocked

### Funcionalidades
- CRUD completo de proveedores
- Gestión de balances (agregar/quitar montos)
- Control de límites de crédito
- Calificación de proveedores
- Seguimiento de historial
- Filtros por estado

## 📁 Archivos Creados/Modificados

### Backend
- `server/models/Supplier.ts` - Modelo mejorado de proveedores
- `server/routes/suppliers.ts` - Endpoints CRUD y gestión de balance
- `server/index.ts` - Registro de rutas

### Frontend
- `client/src/pages/Suppliers.tsx` - Interfaz de gestión
- `client/src/pages/Suppliers.css` - Estilos
- `client/src/App.tsx` - Ruta de suppliers
- `client/src/components/Sidebar.tsx` - Menú admin

## 🔧 Configuración

### Variables de Entorno
No se requieren variables de entorno adicionales.

### Campos del Modelo
- **id:** Identificador único
- **name:** Nombre del proveedor (requerido)
- **contactPerson:** Persona de contacto
- **phone:** Teléfono
- **email:** Email
- **address:** Dirección
- **city:** Ciudad
- **state:** Estado
- **zipCode:** Código postal
- **taxId:** RFC/Tax ID
- **paymentTerms:** Términos de pago en días
- **creditLimit:** Límite de crédito
- **currentBalance:** Balance actual
- **notes:** Notas adicionales
- **status:** Estado (active, inactive, blocked)
- **rating:** Calificación (1-5)

## 📡 API Endpoints

### GET /api/suppliers
Lista todos los proveedores.

**Response:**
```json
[
  {
    "id": 1,
    "name": "Proveedor ABC",
    "contactPerson": "Juan Pérez",
    "phone": "555-1234",
    "email": "contacto@abc.com",
    "address": "Calle 123",
    "city": "Ciudad",
    "state": "Estado",
    "zipCode": "12345",
    "taxId": "RFC123456",
    "paymentTerms": 30,
    "creditLimit": 10000.00,
    "currentBalance": 2500.00,
    "notes": "Proveedor confiable",
    "status": "active",
    "rating": 5,
    "createdAt": "2026-06-26T15:30:00.000Z",
    "updatedAt": "2026-06-26T15:30:00.000Z"
  }
]
```

### GET /api/suppliers/active
Lista solo proveedores activos.

### GET /api/suppliers/:id
Obtiene un proveedor por ID.

### POST /api/suppliers
Crea un nuevo proveedor (solo administradores).

**Request Body:**
```json
{
  "name": "Proveedor XYZ",
  "contactPerson": "María López",
  "phone": "555-5678",
  "email": "contacto@xyz.com",
  "address": "Avenida 456",
  "city": "Ciudad",
  "state": "Estado",
  "zipCode": "67890",
  "taxId": "RFC789012",
  "paymentTerms": 45,
  "creditLimit": 15000.00,
  "notes": "Nuevo proveedor",
  "status": "active",
  "rating": 4
}
```

### PUT /api/suppliers/:id
Actualiza un proveedor (solo administradores).

**Request Body:**
```json
{
  "name": "Proveedor XYZ Actualizado",
  "contactPerson": "María López",
  "phone": "555-5678",
  "email": "contacto@xyz.com",
  "address": "Avenida 456",
  "city": "Ciudad",
  "state": "Estado",
  "zipCode": "67890",
  "taxId": "RFC789012",
  "paymentTerms": 45,
  "creditLimit": 15000.00,
  "notes": "Proveedor actualizado",
  "status": "active",
  "rating": 5
}
```

### DELETE /api/suppliers/:id
Elimina un proveedor (solo administradores).

### PUT /api/suppliers/:id/balance
Actualiza el balance de un proveedor (solo administradores).

**Request Body:**
```json
{
  "amount": 500.00
}
```

**Nota:** Use valores positivos para agregar al balance, negativos para restar.

## 💻 Uso de la Interfaz

### Crear un Proveedor
1. Ve a la sección "Proveedores" en el menú de administración
2. Haz clic en "Nuevo Proveedor"
3. Completa el formulario con la información del proveedor
4. Haz clic en "Guardar"

### Editar un Proveedor
1. Ve a la sección "Proveedores"
2. Encuentra el proveedor que deseas editar
3. Haz clic en el botón de editar (✎)
4. Modifica la información necesaria
5. Haz clic en "Guardar"

### Eliminar un Proveedor
1. Ve a la sección "Proveedores"
2. Encuentra el proveedor que deseas eliminar
3. Haz clic en el botón de eliminar (🗑)
4. Confirma la eliminación

### Actualizar Balance
1. Ve a la sección "Proveedores"
2. Encuentra el proveedor
3. Haz clic en el botón de balance ($)
4. Ingresa el monto a agregar (positivo) o restar (negativo)
5. Confirma la actualización

### Estados de Proveedor
- **Active:** Proveedor activo, puede recibir pedidos
- **Inactive:** Proveedor inactivo temporalmente
- **Blocked:** Proveedor bloqueado, no puede recibir pedidos

## 🔐 Seguridad
- Solo administradores pueden crear, editar, eliminar proveedores y actualizar balances
- Todos los usuarios pueden ver la lista de proveedores
- Se requiere autenticación para acceder a los endpoints

## 📝 Notas
- El límite de crédito se usa para controlar el monto máximo de deuda permitido
- El balance actual representa la deuda actual con el proveedor
- La calificación (1-5) ayuda a evaluar el desempeño del proveedor
- Los términos de pago se expresan en días (ej: 30 = pago a 30 días)

## ✅ Estado
🟢 COMPLETADO - 26 de Junio de 2026
