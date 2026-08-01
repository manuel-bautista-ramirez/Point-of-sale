# Plan de Implementación - Igualar Eleventa

## Objetivo
Implementar las funcionalidades faltantes para que el sistema POS sea igual al sistema de punto de venta Eleventa.

## Análisis Comparativo

### Características de Eleventa que NO tiene el proyecto actual:

#### Críticas para funcionalidad completa:
1. **Administración de Clientes** - Clientes a crédito, estados de cuenta, registro de abonos
2. **Productos a Granel** - Venta por peso (gramos/kilogramos), cálculo automático
3. **Multi-caja** - Sincronización de inventario entre múltiples computadoras
4. **Catálogo Masivo** - Base de datos precargada con 190,000+ productos
5. **Formas de Pago Adicionales** - Dólares, vales de despensa, pagos mixtos, cheques
6. **Integración con Hardware** - Cajones de dinero, básculas electrónicas

#### Características Avanzadas:
7. **Sincronización en la Nube** - Acceso remoto, app móvil
8. **Personalización de Tickets** - Logotipo del negocio
9. **Control de Empleados Avanzado** - Permisos granulares

### Características que SÍ tiene (completas o parciales):
- ✅ Control de inventarios
- ✅ Promociones y descuentos
- ✅ Reportes detallados
- ✅ Facturación electrónica
- ✅ Pagos de servicios
- ✅ Gestión de proveedores
- ✅ Turnos de caja
- ✅ Auditoría
- ✅ Devoluciones
- ✅ Métodos de pago básicos (efectivo, tarjeta, Mercado Pago)
- ✅ Múltiples ubicaciones
- ✅ Reportes por email

---

## Plan de 15 Días

### ✅ Día 1: Módulo de Clientes (CRUD Básico)
**Estado**: COMPLETADO
- [x] Crear página Customers.tsx
- [x] CRUD completo de clientes
- [x] Búsqueda por nombre/teléfono
- [x] Visualización de límite de crédito, deuda y disponible
- [x] Indicadores de estado de crédito
- [x] Integración en Sidebar y rutas
- [x] Estilos CSS

**Archivos creados/modificados**:
- `client/src/pages/Customers.tsx` (nuevo)
- `client/src/pages/Customers.css` (nuevo)
- `client/src/App.tsx` (agregada ruta)
- `client/src/components/Sidebar.tsx` (agregado enlace)

---

### ✅ Día 2: Sistema de Créditos y Abonos para Clientes
**Estado**: COMPLETADO
- [x] Modal de historial (ventas + abonos)
- [x] Modal de registro de abonos
- [x] Validación de monto máximo a abonar
- [x] Actualización automática de deuda

**Nota**: Esta funcionalidad ya estaba implementada en el servidor y se integró en el Día 1.

---

### ✅ Día 3: Asignar Ventas a Clientes en POS
**Estado**: COMPLETADO
- [x] Selector de clientes en panel del carrito
- [x] Carga de clientes al iniciar POS
- [x] Envío de customer_id al crear venta
- [x] Limpieza de selección después de venta
- [x] Estilos CSS para sección de cliente

**Archivos modificados**:
- `client/src/pages/POS.tsx` (agregado selector de clientes)
- `client/src/pages/POS.css` (estilos para sección de cliente)

---

### 🔄 Día 4: Productos a Granel (Venta por Peso)
**Estado**: EN PROGRESO
- [x] Agregar campos isBulk y unit al modelo Product (servidor)
- [x] Actualizar interfaz Product para configurar productos a granel
- [x] Actualizar interfaz CartItem para soportar isBulk y unit
- [x] Mostrar indicador de productos a granel en POS
- [ ] Modificar CartContext para soportar cantidades decimales
- [ ] Agregar modal para ingresar cantidad por peso en POS
- [ ] Calcular cantidad automáticamente por monto (ej: $50 = X gramos)
- [ ] Actualizar ticket para mostrar unidades de medida

**Archivos modificados**:
- `server/models/Product.ts` (campos isBulk, unit)
- `client/src/pages/Products.tsx` (UI para productos a granel)
- `client/src/context/CartContext.tsx` (interfaz CartItem)
- `client/src/pages/POS.tsx` (UI productos a granel)

---

### ⏳ Día 5: Integración con Básculas Electrónicas
**Estado**: PENDIENTE
- [ ] Investigar protocolos de básculas comunes
- [ ] Implementar API para conectar con báscula por puerto serial
- [ ] Agregar botón "Pesar" en POS para productos a granel
- [ ] Leer peso automáticamente desde báscula
- [ ] Validar peso recibido
- [ ] Configuración de puerto y velocidad de báscula

---

### ⏳ Día 6: Formas de Pago Adicionales
**Estado**: PENDIENTE
- [ ] Agregar tipo de pago "dólares" con conversión
- [ ] Agregar tipo de pago "vale" 
- [ ] Implementar pagos mixtos (efectivo + tarjeta + transferencia)
- [ ] Agregar tipo de pago "cheque"
- [ ] Agregar tipo de pago "transferencia" con referencia
- [ ] Actualizar modelo Sale para soportar pagos mixtos
- [ ] UI para seleccionar múltiples formas de pago
- [ ] Validación de montos en pagos mixtos

---

### ⏳ Día 7: Personalización de Tickets
**Estado**: PENDIENTE
- [ ] Agregar configuración de negocio (nombre, dirección, teléfono)
- [ ] Agregar campo para logotipo del negocio
- [ ] Modificar impresión de tickets para incluir logotipo
- [ ] Modificar impresión de tickets para incluir datos del negocio
- [ ] Configuración de tamaño de papel (58mm, 80mm)
- [ ] Vista previa de ticket antes de imprimir

---

### ⏳ Día 8: Sistema Multi-caja Básico
**Estado**: PENDIENTE
- [ ] Identificar cada terminal/instancia del sistema
- [ ] Agregar campo location_id a User
- [ ] Modificar consultas para filtrar por ubicación
- [ ] Configuración de ubicación por defecto por usuario
- [ ] UI para seleccionar ubicación actual

---

### ⏳ Día 9: Sincronización de Inventario entre Cajas
**Estado**: PENDIENTE
- [ ] Implementar sistema de eventos para cambios de inventario
- [ ] WebSocket o polling para sincronización en tiempo real
- [ ] Actualizar stock local cuando cambia en otra caja
- [ ] Indicador de sincronización en UI
- [ ] Manejo de conflictos cuando dos cajas venden mismo producto

---

### ⏳ Día 10: Importación Masiva de Productos desde Excel
**Estado**: PENDIENTE
- [ ] Implementar parser de Excel/CSV
- [ ] Validar formato de archivo
- [ ] Mapeo de columnas a campos de producto
- [ ] UI para subir archivo
- [ ] Vista previa antes de importar
- [ ] Progreso de importación
- [ ] Manejo de errores y duplicados

---

### ⏳ Día 11: Integración Cajón de Dinero
**Estado**: PENDIENTE
- [ ] Investigar protocolos de cajones de dinero
- [ ] Implementar API para enviar señal de apertura
- [ ] Configuración de puerto serial del cajón
- [ ] Abrir cajón automáticamente al completar venta
- [ ] Botón manual para abrir cajón
- [ ] Configuración por método de pago

---

### ⏳ Día 12: Permisos Granulares por Empleado
**Estado**: PENDIENTE
- [ ] Diseñar sistema de permisos
- [ ] Agregar tabla permissions
- [ ] Definir permisos por módulo (ventas, productos, reportes, admin)
- [ ] UI para asignar permisos a usuarios
- [ ] Middleware para validar permisos en rutas
- [ ] Ocultar elementos de UI según permisos

---

### ⏳ Día 13: API para Sincronización en la Nube
**Estado**: PENDIENTE
- [ ] Diseñar endpoints de sincronización
- [ ] Implementar autenticación para sincronización
- [ ] Endpoint para enviar ventas/changes
- [ ] Endpoint para recibir actualizaciones
- [ ] Configuración de URL de sincronización
- [ ] Intervalo de sincronización configurable
- [ ] Logs de sincronización

---

### ⏳ Día 14: App Móvil Básica (React Native)
**Estado**: PENDIENTE
- [ ] Configurar proyecto React Native
- [ ] Pantalla de login
- [ ] Pantalla de dashboard con ventas del día
- [ ] Pantalla de reportes básicos
- [ ] Conexión con API existente
- [ ] Autenticación con tokens
- [ ] Navegación básica

---

### ⏳ Día 15: Integración con Catálogo Masivo de Productos
**Estado**: PENDIENTE
- [ ] Investigar APIs de catálogos de productos
- [ ] Implementar búsqueda de productos por código de barras
- [ ] UI para buscar y agregar productos del catálogo
- [ ] Mapeo de campos del catálogo a modelo local
- [ ] Actualización periódica del catálogo
- [ ] Configuración de fuente del catálogo

---

## Resumen de Progreso

- **Días Completados**: 3/15 (20%)
- **Días En Progreso**: 1/15 (7%)
- **Días Pendientes**: 11/15 (73%)

## Próximos Pasos

1. Completar Día 4: Terminar implementación de productos a granel
2. Día 5: Integración con básculas electrónicas
3. Día 6: Formas de pago adicionales

## Notas

- El servidor ya tenía implementado el modelo Customer y rutas para clientes, lo que aceleró los días 1-2
- La asignación de ventas a clientes (Día 3) fue straightforward gracias a que el modelo Sale ya tenía customer_id
- Los productos a granel (Día 4) requieren cambios tanto en modelo como en UI del POS
- Los días 5-6 son críticos para igualar la funcionalidad principal de Eleventa
- Los días 13-15 son de menor prioridad y pueden ser opcionales según necesidades del negocio
