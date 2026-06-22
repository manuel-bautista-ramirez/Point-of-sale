import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Store, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Login() {
  const [email,    setEmail]    = useState('admin@pos.com');
  const [password, setPassword] = useState('admin123');
  const [showPwd,  setShowPwd]  = useState(false);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Background blobs */}
      <div className="login-blob blob-1" />
      <div className="login-blob blob-2" />

      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <div className="login-logo-icon"><Store size={28} /></div>
          <h1 className="login-logo-text">POS System</h1>
        </div>

        <p className="login-welcome">Bienvenido de vuelta</p>
        <p className="login-sub">Inicia sesión en tu cuenta para continuar</p>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label className="input-label">Correo electrónico</label>
            <div className="input-with-icon">
              <Mail size={16} className="input-icon" />
              <input
                id="login-email"
                type="email" className="input"
                value={email} onChange={e => setEmail(e.target.value)}
                placeholder="admin@pos.com" required
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Contraseña</label>
            <div className="input-with-icon">
              <Lock size={16} className="input-icon" />
              <input
                id="login-password"
                type={showPwd ? 'text' : 'password'} className="input"
                style={{ paddingRight: 40 }}
                value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required
              />
              <button
                type="button" className="login-toggle-pwd"
                onClick={() => setShowPwd(p => !p)}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button id="login-submit" type="submit" className="btn btn-primary btn-lg login-btn" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Iniciar sesión'}
          </button>
        </form>

        <p className="login-hint">
          Demo: <strong>admin@pos.com</strong> / <strong>admin123</strong>
        </p>
      </div>
    </div>
  );
}
