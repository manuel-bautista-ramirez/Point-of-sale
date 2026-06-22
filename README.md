# 🚀 Sistema de Punto de Venta (POS)

Un sistema completo de punto de venta (POS) premium con frontend moderno y reactivo en **Vite + React + TypeScript** y backend robusto en **Node.js + Express + TypeScript** con **MySQL (Sequelize)**.

---

## 🛠️ Stack Tecnológico

- **Frontend**: Vite, React 18, TypeScript, CSS Vanilla (Variables y diseño responsivo), Lucide React (Iconografía), Recharts (Estadísticas y Gráficas).
- **Backend**: Node.js, Express, TypeScript, Sequelize (ORM), MySQL / MariaDB, JWT (Autenticación), BcryptJS (Seguridad).

---

## ⚙️ Requisitos Previos

1. **Node.js** (v18 o superior recomendado)
2. **MySQL** / **MariaDB** (Se conecta localmente en el puerto `3306` con usuario `root` y sin contraseña. La base de datos `pos_db` se crea automáticamente al iniciar el servidor).

---

## 🚀 Cómo Iniciar el Proyecto

### 1. Iniciar el Backend (Servidor)
El backend se encuentra en la carpeta `server/`. Para iniciarlo:
```bash
cd server
npm run dev
```
O si deseas iniciarlo en modo producción:
```bash
npm run build
npm run start:prod
```
*El servidor correrá en [http://localhost:5000](http://localhost:5000).*

### 2. Iniciar el Frontend (Cliente)
El frontend se encuentra en la carpeta `client/`. Para iniciarlo:
```bash
cd client
npm run dev
```
*El cliente correrá en [http://localhost:5174](http://localhost:5174).*

---

## 🔐 Credenciales de Acceso (Demo)

El sistema inicializa automáticamente la base de datos con un usuario administrador por defecto:
- **Email**: `admin@pos.com`
- **Contraseña**: `admin123`

---

## 📂 Estructura del Proyecto

```
point-of-sale/
├── client/                 # Frontend (Vite + React + TS)
│   ├── src/
│   │   ├── api/            # Configuración de Axios
│   │   ├── components/     # Componentes (Sidebar, etc.)
│   │   ├── context/        # Estado global (Auth, Carrito)
│   │   ├── pages/          # Páginas (Login, POS, Productos, Reportes, Admin)
│   │   ├── App.tsx         # Routing
│   │   └── main.tsx        # Entrada de React
│   └── index.html
│
└── server/                 # Backend (Node.js + Express + TS)
    ├── config/             # Conexión Sequelize
    ├── middleware/         # Autenticación JWT y Roles
    ├── models/             # Modelos Sequelize (User, Category, Product, Sale, SaleItem)
    ├── routes/             # Endpoints REST (auth, products, categories, sales, reports, users)
    ├── seeders/            # Datos demo (Admin, Categorías, Productos)
    └── index.ts            # Servidor Express
```

---

## ✨ Características Premium
- **Diseño Ultra-Moderno**: Interfaz oscura elegante (dark-mode), fuentes limpias, animaciones fluidas y micro-interacciones.
- **Auto-Creación de BD**: Crea la base de datos `pos_db` automáticamente si no existe en tu servidor local.
- **Punto de Venta Dinámico**: Buscador de productos en tiempo real, control de inventario (stock) dinámico y ticket de venta digital.
- **Reportes Visuales**: Gráficas de ingresos diarios y productos más vendidos integradas directamente.
- **Control de Acceso**: Roles de administrador (`admin`) y cajero (`cajero`) con protección de rutas.
