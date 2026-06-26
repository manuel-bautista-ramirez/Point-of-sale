# Multi-ubicación - Documentación

## 📋 Descripción
Implementación de funcionalidad de multi-ubicación para gestionar múltiples sucursales o puntos de venta en un solo sistema POS. Permite asignar productos, ventas y turnos de caja a ubicaciones específicas, con filtrado por ubicación en POS y reportes.

## 🚀 Características

### Gestión de Ubicaciones
- Crear, editar y eliminar ubicaciones
- Información completa: nombre, dirección, ciudad, estado, código postal
- Contacto: teléfono, email, encargado
- Activar/desactivar ubicaciones
- Interfaz de administración intuitiva

### Integración con POS
- Selector de ubicación en el POS
- Filtrado automático de productos por ubicación
- Solo muestra productos disponibles en la ubicación seleccionada
- Opción de ver productos de todas las ubicaciones

### Integración con Reportes
- Filtro de ubicación en todos los reportes
- Reportes por ubicación específica
- Reportes consolidados de todas las ubicaciones
- Análisis de ventas por sucursal

### Asignación de Ubicación
- Productos: cada producto puede estar en una ubicación específica
- Ventas: cada venta se registra con la ubicación seleccionada
- Turnos de caja: cada turno está asociado a una ubicación

## 📁 Archivos Creados/Modificados

### Backend
- `server/models/Location.ts` - Modelo de ubicaciones
- `server/models/Product.ts` - Agregado campo location_id y asociación
- `server/models/Sale.ts` - Agregado campo location_id y asociación
- `server/models/CashShift.ts` - Agregado campo location_id y asociación
- `server/routes/locations.ts` - Endpoints CRUD para ubicaciones
- `server/index.ts` - Registro de rutas y modelo

### Frontend
- `client/src/pages/Locations.tsx` - Interfaz de gestión de ubicaciones
- `client/src/pages/Locations.css` - Estilos de ubicaciones
- `client/src/pages/POS.tsx` - Selector de ubicación y filtrado de productos
- `client/src/pages/Reports.tsx` - Filtro de ubicación en reportes
- `client/src/App.tsx` - Ruta de locations
- `client/src/components/Sidebar.tsx` - Menú admin con Ubicaciones

## 🔧 Configuración

### Crear Ubicación
1. Ve a **Ubicaciones** en el menú de administración
2. Haz clic en "Nueva Ubicación"
3. Completa la información:
   - Nombre (requerido)
   - Dirección
   - Ciudad y Estado
   - Código Postal
   - Teléfono y Email
   - Encargado
4. Marca "Activa" para habilitar la ubicación
5. Haz clic en "Guardar"

### Asignar Productos a Ubicación
1. Ve a **Productos** en el menú de administración
2. Edita un producto
3. Asigna la ubicación correspondiente
4. Guarda los cambios

### Usar en POS
1. En el POS, selecciona la ubicación en el selector
2. Los productos se filtrarán automáticamente
3. Realiza la venta normalmente
4. La venta se registrará con la ubicación seleccionada

### Generar Reportes por Ubicación
1. Ve a **Reportes**
2. Selecciona la ubicación en el filtro
3. Los reportes mostrarán datos de esa ubicación
4. Para ver datos consolidados, selecciona "Todas las ubicaciones"

## 📡 API Endpoints

### GET /api/locations
Obtiene todas las ubicaciones.

**Response:**
```json
[
  {
    "id": 1,
    "name": "Sucursal Centro",
    "address": "Av. Principal 123",
    "city": "Ciudad de México",
    "state": "CDMX",
    "zip_code": "06600",
    "phone": "555-1234",
    "email": "centro@empresa.com",
    "manager": "Juan Pérez",
    "is_active": true,
    "createdAt": "2026-06-26T00:00:00.000Z",
    "updatedAt": "2026-06-26T00:00:00.000Z"
  }
]
```

### GET /api/locations/:id
Obtiene una ubicación por ID.

### POST /api/locations
Crea una nueva ubicación.

**Request Body:**
```json
{
  "name": "Sucursal Norte",
  "address": "Calle Norte 456",
  "city": "Monterrey",
  "state": "Nuevo León",
  "zip_code": "64000",
  "phone": "555-5678",
  "email": "norte@empresa.com",
  "manager": "María López",
  "is_active": true
}
```

### PUT /api/locations/:id
Actualiza una ubicación.

### DELETE /api/locations/:id
Elimina una ubicación.

## 💻 Uso de la Interfaz

### Gestión de Ubicaciones
1. Ve a **Ubicaciones** en el menú de administración
2. Verás todas las ubicaciones en tarjetas
3. Cada tarjeta muestra:
   - Nombre de la ubicación
   - Dirección completa
   - Teléfono y email
   - Encargado
   - Botones para editar y eliminar
4. Haz clic en "Nueva Ubicación" para crear una
5. Haz clic en el icono de editar para modificar
6. Haz clic en el icono de eliminar para borrar

### Selector en POS
- Solo se muestra si hay más de una ubicación activa
- Permite seleccionar una ubicación específica
- Opción "Todas las ubicaciones" para ver todos los productos
- Los productos se filtran automáticamente al cambiar la selección

### Filtro en Reportes
- Se muestra en la sección de filtros de fecha
- Permite seleccionar una ubicación específica
- Opción "Todas las ubicaciones" para reportes consolidados
- Los reportes se actualizan automáticamente al cambiar la selección

## 🔐 Seguridad
- Se requiere autenticación para acceder a los endpoints
- Se requiere rol de admin para crear, editar y eliminar ubicaciones
- Los usuarios normales solo pueden ver ubicaciones activas

## 📝 Notas
- Los productos sin ubicación asignada aparecen en todas las ubicaciones
- Las ventas siempre se registran con la ubicación seleccionada en el POS
- Los turnos de caja deben estar asociados a una ubicación
- Las ubicaciones inactivas no aparecen en los selectores
- Para eliminar una ubicación, asegúrate de que no tenga ventas asociadas

## 🔄 Implementación Futura
- Transferencia de inventario entre ubicaciones
- Reportes comparativos entre ubicaciones
- Gestión de usuarios por ubicación
- Configuración de precios por ubicación
- Stock independiente por ubicación

## ✅ Estado
🟢 COMPLETADO - 26 de Junio de 2026
