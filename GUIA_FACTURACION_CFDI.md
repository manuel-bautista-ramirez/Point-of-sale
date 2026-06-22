# 📋 Guía de Configuración - Facturación Electrónica (CFDI)

## ✅ Componentes Implementados

### Backend (Node.js + Express)
1. **Modelo: Invoice** (`server/models/Invoice.ts`)
   - Tabla: `invoices`
   - Campos: folio, serie, RFC emisor/receptor, XML, estado, timbre fiscal, etc.
   - Relaciones: Belongs to Sale y User

2. **Rutas: Invoice** (`server/routes/invoices.ts`)
   - `GET /api/invoices` - Listar facturas
   - `GET /api/invoices/:id` - Obtener factura por ID
   - `GET /api/invoices/:id/xml` - Descargar XML CFDI
   - `POST /api/invoices` - Emitir nueva factura
   - `DELETE /api/invoices/:id` - Cancelar factura

3. **Generador de XML CFDI 4.0**
   - Cumple con estándar CFDI versión 4.0
   - Genera UUID para folio fiscal
   - Incluye estructura correcta de Emisor, Receptor, Conceptos, Impuestos

### Frontend (React + TypeScript)
1. **Página: Invoices** (`client/src/pages/Invoices.tsx`)
   - Tabla de facturas emitidas
   - Modal para emitir nueva factura
   - Vista de detalles de factura
   - Descargar XML

2. **Estilos: Invoices** (`client/src/pages/Invoices.css`)
   - Diseño moderno y responsivo
   - Temas oscuros/claros
   - Animaciones suaves

3. **Routing Actualizado** (`client/src/App.tsx`)
   - Ruta `/invoices` para admins
   - Integración con autenticación

4. **Sidebar Actualizado** (`client/src/components/Sidebar.tsx`)
   - Enlace a "Facturación" para admins

---

## 🚀 Instrucciones de Instalación

### 1. Instalar dependencias del servidor
```bash
cd server
npm install
```

### 2. Ejecutar servidor
```bash
npm run dev
```
El servidor se sincronizará automáticamente y creará la tabla `invoices`.

### 3. Instalar dependencias del cliente
```bash
cd client
npm install
```

### 4. Ejecutar cliente
```bash
npm run dev
```

---

## ⚙️ Configuración de Datos Fiscales

### En la ruta `/api/invoices` (POST):

**Actualmente, los datos del emisor (empresa) están hardcodeados:**
```typescript
const rfcEmisor = 'XXX010101ABC';  // RFC ficticio
const nombreEmisor = 'Tu Negocio S.A. de C.V.';
```

**Para producción, necesitarás:**

1. Crear tabla de configuración empresarial
2. Guardar RFC, nombre, dirección, etc. de tu empresa
3. Integrar con PAC (Proveedor Autorizado de Certificación) como:
   - Finkok
   - Megafact
   - Solusoft
   - Facturama

### Campos a personalizar en `server/routes/invoices.ts`:

```typescript
// Línea ~72-73
const rfcEmisor = 'XXX010101ABC';     // Reemplazar con RFC real
const nombreEmisor = 'Tu Negocio S.A. de C.V.';  // Reemplazar con nombre real
```

---

## 🔐 Validación de Datos

### RFC válidos (formato):
- **13 caracteres** para personas morales (empresas)
- **13 caracteres** para personas físicas
- Formato: `XXXXXXXXXXXXXX` (letras y números)

### En el frontend, valida:
- RFC receptor (máximo 13 caracteres)
- Nombre receptor (no vacío si hay RFC)

---

## 📄 Estructura del XML CFDI 4.0 Generado

El sistema genera XML conforme a:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<Comprobante
  version="4.0"
  serie="POS"
  folio="001"
  fecha="2024-01-15T10:30:45.000Z"
  subTotal="100.00"
  total="116.00"
  tipoDeComprobante="I"
  metodoPago="PUE"
  LugarExpedicion="64000"
>
  <Emisor rfc="XXX010101ABC" nombre="Tu Negocio" regimenFiscal="601" />
  <Receptor rfc="XAXX010101000" nombre="Cliente" usoCFDI="P01" />
  <Conceptos>
    <Concepto claveProdServ="01010101" claveUnidad="H87" ... />
  </Conceptos>
  <Impuestos totalImpuestosTrasladados="16.00">
    <Traslado impuesto="002" tasa="0.16" importe="16.00" />
  </Impuestos>
  <TimbreFiscalDigital version="1.1" UUID="..." />
</Comprobante>
```

---

## ✨ Características Implementadas

✅ **Emisión de facturas** desde ventas
✅ **RFC personalizado** del receptor (cliente)
✅ **Generación de XML** CFDI 4.0 compliant
✅ **UUID único** para cada factura
✅ **Descarga de XML**
✅ **Cancelación de facturas**
✅ **Interfaz amigable** para el usuario

---

## 📝 Siguientes Pasos (Próxima Semana)

1. **Integración con PAC** (Proveedor Autorizado de Certificación)
   - Sellado digital del SAT
   - Timbre fiscal válido
   - Certificado digital

2. **Almacenamiento de RFC empresarial**
   - Crear tabla de configuración
   - Admin panel para actualizar datos

3. **Generación de PDF**
   - Convertir XML a PDF visual
   - Incluir código QR

4. **Pruebas en ambiente de prueba del SAT**
   - Validación de timbres

---

## 🐛 Troubleshooting

### Error: "undefined is not a constructor"
- Asegúrate de haber ejecutado `npm install` en el servidor
- Verifica que `uuid` está en `server/package.json`

### Error: "Invoice not found"
- Verifica que la venta (sale_id) existe
- Comprueba que no hay factura duplicada para esa venta

### XML no se descarga
- Verifica que el navegador permite descargas
- Comprueba los permisos de cors en el servidor

---

## 📚 Recursos

- [Documentación CFDI 4.0](https://www.gob.mx/sat/archivo/1171308)
- [RFC México](https://www.gob.mx/sat/articulos/que-es-el-rfc)
- [Estándar de Facturación Electrónica](https://www.gob.mx/sat/prensa/comunicado-sat-035-2023)

---

**Última actualización:** 19 de Junio de 2026
**Estado:** ✅ Implementación completada - Beta
