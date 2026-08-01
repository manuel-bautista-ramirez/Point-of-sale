import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingCart, Package,
  BarChart2, Settings, LogOut, Store, FileText, Tag, Wallet, Mail, RefreshCw, Truck, CreditCard, Shield, Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const navItems = [
  { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard'  },
  { to: '/pos',        icon: ShoppingCart,    label: 'Punto de Venta' },
  { to: '/shifts',     icon: Wallet,          label: 'Turnos de Caja' },
  { to: '/products',   icon: Package,         label: 'Productos'  },
  { to: '/reports',    icon: BarChart2,       label: 'Reportes'   },
];

const adminItems = [
  { to: '/customers',  icon: Users,     label: 'Clientes' },
  { to: '/invoices',   icon: FileText, label: 'Facturación' },
  { to: '/promotions', icon: Tag,      label: 'Promociones' },
  { to: '/email-reports', icon: Mail, label: 'Email Reports' },
  { to: '/refunds',    icon: RefreshCw, label: 'Devoluciones' },
  { to: '/suppliers',  icon: Truck,    label: 'Proveedores' },
  { to: '/payment-methods', icon: CreditCard, label: 'Métodos de Pago' },
  { to: '/locations',  icon: Store,     label: 'Ubicaciones' },
  { to: '/service-payments', icon: Wallet, label: 'Pagos de Servicios' },
  { to: '/audit',      icon: Shield,    label: 'Auditoría' },
  { to: '/business-config', icon: Settings, label: 'Config. Negocio' },
  { to: '/admin',      icon: Settings, label: 'Administración' },
];

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon"><Store size={20} /></div>
        <span className="sidebar-logo-text">POS System</span>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}

        {isAdmin && (
          <>
            <div className="sidebar-divider" />
            {adminItems.map(({ to, icon: Icon, label }) => (
              <NavLink key={to} to={to} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* User */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{user?.name?.[0]?.toUpperCase() ?? 'U'}</div>
          <div className="sidebar-user-info">
            <p className="sidebar-user-name">{user?.name}</p>
            <p className="sidebar-user-role">{user?.role === 'admin' ? 'Administrador' : 'Cajero'}</p>
          </div>
        </div>
        <button className="sidebar-logout" onClick={handleLogout} title="Cerrar sesión">
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
