import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, LogIn, ArrowLeft } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { useToast } from '../Toast';

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.username || !form.password) return toast('Заполните все поля', 'error');
    setLoading(true);
    try {
      await login(form.username, form.password);
      toast('Добро пожаловать, ' + form.username + '!');
      navigate('/dashboard');
    } catch (e) {
      toast(e.response?.data?.message || 'Неверный логин или пароль', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)',
      backgroundImage: 'radial-gradient(ellipse at 30% 20%, rgba(0,212,255,0.05) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(162,155,254,0.04) 0%, transparent 50%)'
    }}>
      <div style={{ width: '100%', maxWidth: 380, padding: 24 }}>
        <button onClick={() => navigate('/')} className="btn btn-secondary btn-sm" style={{ marginBottom: 24 }}>
          <ArrowLeft size={13} /> На главную
        </button>

        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 60, height: 60, background: 'var(--accent)', borderRadius: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
          }}>
            <Trophy size={28} color="#000" strokeWidth={2.5} />
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em' }}>FTMS</h1>
          <p style={{ fontSize: 13, color: 'var(--text3)', marginTop: 6, fontWeight: 500 }}>
            Football Tournament Management
          </p>
        </div>

        <div className="card animate-in">
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Вход в систему</h2>
          <div className="form-group">
            <label className="form-label">Логин</label>
            <input className="form-input" placeholder="username" value={form.username}
              onChange={e => set('username', e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submit()} />
          </div>
          <div className="form-group">
            <label className="form-label">Пароль</label>
            <input className="form-input" type="password" placeholder="••••••••" value={form.password}
              onChange={e => set('password', e.target.value)}
              onKeyDown={e => e.key === 'Enter' && submit()} />
          </div>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
            onClick={submit} disabled={loading}>
            {loading ? <div className="spinner" /> : <><LogIn size={15} /> Войти</>}
          </button>
          <p style={{ fontSize: 11, color: 'var(--text3)', textAlign: 'center', marginTop: 16, lineHeight: 1.5 }}>
            Регистрация недоступна. Обратитесь к администратору системы.
          </p>
        </div>
      </div>
    </div>
  );
}
