# Guía de Configuración del Sistema POS

## 📋 Requisitos Previos

### Software Requerido
- **Node.js** (v18 o superior)
- **MySQL** (v8.0 o superior)
- **Git** (opcional)
- **Navegador** moderno (Chrome, Edge, Firefox)

### Hardware Recomendado
- **Procesador:** Intel i3 o superior / AMD equivalente
- **RAM:** 8GB mínimo (16GB recomendado)
- **Almacenamiento:** 20GB disponible
- **Impresora:** Epson TM-T20II o similar (80mm)

---

## 🔧 Paso 1: Configuración de Base de Datos MySQL

### 1.1 Instalar MySQL
```bash
# Descargar MySQL desde: https://dev.mysql.com/downloads/mysql/
# Instalar con configuración por defecto
# Recordar la contraseña del usuario root
```

### 1.2 Crear Base de Datos
```sql
-- Abrir MySQL Workbench o terminal
CREATE DATABASE tienda CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- O usar nombre personalizado
```

### 1.3 Crear Usuario (Opcional pero recomendado)
```sql
CREATE USER 'pos_user'@'localhost' IDENTIFIED BY 'tu_contraseña_segura';
GRANT ALL PRIVILEGES ON tienda.* TO 'pos_user'@'localhost';
FLUSH PRIVILEGES;
```

---

## 🔐 Paso 2: Configuración de Variables de Entorno

### 2.1 Crear archivo .env en el servidor
Ubicación: `server/.env`

```env
# Base de Datos
DB_NAME=tienda
DB_USER=root
DB_PASS=tu_contraseña_mysql
DB_HOST=localhost
DB_PORT=3306

# Servidor
PORT=5000
NODE_ENV=development

# JWT Secret (cambiar por valor seguro)
JWT_SECRET=tu_clave_secreta_super_segura_aqui

# Mercado Pago (opcional)
MERCADO_PAGO_ACCESS_TOKEN=tu_token_mercado_pago
```

### 2.2 Variables de Entorno del Cliente
Ubicación: `client/.env` (si existe)

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🖨️ Paso 3: Configuración de Impresora Térmica

### 3.1 Instalar Drivers de Impresora
1. Descargar drivers de Epson TM-T20II
2. Instalar drivers en Windows
3. Conectar impresora vía USB
4. Probar impresión desde configuración de Windows

### 3.2 Configurar Tamaño de Papel en Windows
1. **Panel de Control** → **Dispositivos e impresoras**
2. Click derecho en la impresora → **Preferencias de impresión**
3. Configurar:
   - **Ancho:** 80mm
   - **Alto:** Automático
   - **Orientación:** Vertical
4. Guardar configuración

### 3.3 Configurar Impresora por Defecto
1. **Panel de Control** → **Dispositivos e impresoras**
2. Click derecho en la impresora → **Establecer como impresora predeterminada**

---

## 🚀 Paso 4: Instalación y Ejecución del Sistema

### 4.1 Instalar Dependencias
```bash
# Desde la raíz del proyecto
npm run install:all
```

### 4.2 Iniciar el Sistema
```bash
# Opción 1: Iniciar servidor y cliente juntos
npm run dev

# Opción 2: Iniciar por separado
# Terminal 1 (Servidor)
cd server
npm run dev

# Terminal 2 (Cliente)
cd client
npm run dev
```

### 4.3 Verificar Funcionamiento
1. **Servidor:** http://localhost:5000
2. **Cliente:** http://localhost:5173
3. **Login:** admin@tienda.com / admin123

---

## ✅ Paso 5: Verificación de Funcionalidades

### 5.1 Verificar Base de Datos
```bash
# El servidor debería mostrar:
✅ Base de datos asegurada
✅ MySQL conectado
✅ Modelos sincronizados
```

### 5.2 Verificar Catálogo Precargado
- Iniciar sesión como admin
- Ir a Productos
- Verificar que hay 48 productos precargados
- Verificar 10 categorías

### 5.3 Verificar Funcionalidades Clave
- **Login/Logout:** Probar inicio y cierre de sesión
- **POS:** Realizar una venta de prueba
- **Ticket:** Imprimir ticket de la venta
- **Reportes:** Ver reportes de ventas
- **Usuarios:** Crear usuario cajero de prueba

---

## 🖨️ Paso 6: Prueba de Impresión de Tickets

### 6.1 Realizar Venta de Prueba
1. Iniciar sesión
2. Ir a Punto de Venta
3. Agregar productos al carrito
4. Completar venta
5. Ver modal con ticket detallado

### 6.2 Imprimir Ticket
1. Click en botón "Imprimir"
2. Seleccionar impresora térmica en diálogo
3. Configurar:
   - **Orientación:** Vertical
   - **Tamaño:** 80mm
   - **Calidad:** Normal
4. Imprimir y verificar resultado

### 6.3 Solución de Problemas de Impresión
**Si no imprime correctamente:**
- Verificar que la impresora esté conectada
- Revisar drivers de impresora
- Verificar tamaño de papel configurado
- Probar impresión desde otra aplicación
- Revisar configuración CSS de impresión

---

## 🔍 Paso 7: Configuración Adicional

### 7.1 Configurar Turnos de Caja
1. Ir a Turnos de Caja
2. Abrir caja con monto inicial
3. Configurar ubicación (si aplica)
4. Verificar que la caja esté activa

### 7.2 Configurar Métodos de Pago
1. Ir a Métodos de Pago
2. Activar métodos necesarios:
   - Efectivo
   - Tarjeta
   - Mercado Pago (si aplica)
3. Configurar nombres personalizados

### 7.3 Configurar Ubicaciones (Multi-ubicación)
1. Ir a Ubicaciones
2. Crear ubicaciones según necesidad
3. Asignar productos a ubicaciones
4. Configurar cajas por ubicación

---

## 🧪 Paso 8: Pruebas de Integración

### 8.1 Prueba Completa de Venta
1. Abrir turno de caja
2. Realizar venta con diferentes métodos de pago
3. Imprimir ticket
4. Verificar stock actualizado
5. Cerrar turno de caja

### 8.2 Prueba de Reportes
1. Generar reporte de ventas del día
2. Verificar reporte de productos más vendidos
3. Exportar reporte a PDF/Excel

### 8.3 Prueba de Auditoría
1. Ir a Auditoría
2. Verificar logs de ventas
3. Verificar estadísticas
4. Filtrar por usuario y fecha

---

## 🛠️ Solución de Problemas Comunes

### Problema: Servidor no inicia
```bash
# Verificar que MySQL esté corriendo
# Verificar credenciales en .env
# Verificar que el puerto 5000 esté disponible
```

### Problema: No se puede conectar a la base de datos
```bash
# Verificar que MySQL esté corriendo
# Verificar credenciales en .env
# Verificar que la base de datos exista
# Probar conexión con MySQL Workbench
```

### Problema: El ticket no imprime correctamente
```bash
# Verificar drivers de impresora
# Verificar configuración de tamaño de papel
# Verificar que la impresora esté por defecto
# Probar impresión desde otra aplicación
```

### Problema: El frontend no carga
```bash
# Verificar que el servidor esté corriendo
# Verificar puerto del cliente (5173)
# Limpiar caché del navegador
# Verificar consola del navegador para errores
```

---

## 📞 Soporte

Para problemas específicos:
1. Revisar logs del servidor en terminal
2. Revisar consola del navegador (F12)
3. Verificar configuración de variables de entorno
4. Revisar conexión a base de datos

---

## 🎯 Checklist de Configuración

- [ ] MySQL instalado y configurado
- [ ] Base de datos creada
- [ ] Archivo .env configurado
- [ ] Dependencias instaladas
- [ ] Servidor iniciado correctamente
- [ ] Cliente iniciado correctamente
- [ ] Login funcional
- [ ] Catálogo precargado visible
- [ ] Impresora instalada y configurada
- [ ] Ticket imprime correctamente
- [ ] Turnos de caja funcionales
- [ ] Métodos de pago configurados
- [ ] Reportes generan correctamente
- [ ] Auditoría funciona

---

## 📝 Notas Finales

- Mantener actualizado el sistema regularmente
- Realizar backups de la base de datos periódicamente
- Configurar antivirus para no bloquear el sistema
- Mantener actualizados los drivers de impresora
- Documentar configuraciones personalizadas

## 🔄 Mantenimiento

### Actualización del Sistema
```bash
# Actualizar dependencias
npm update

# Reiniciar servidor después de actualizaciones
```

### Backup de Base de Datos
```bash
# Usar MySQL Workbench o mysqldump
mysqldump -u root -p tienda > backup_tienda.sql
```

### Logs del Sistema
- **Servidor:** Terminal donde corre el servidor
- **Cliente:** Consola del navegador (F12)
- **Errores:** Revisar archivos de log si existen

---

**Estado del Sistema:** Configuración completa y funcional
**Última Actualización:** Julio 2026
