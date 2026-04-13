import { NavLink, useNavigate } from 'react-router-dom';
import { Trophy, Users, User, Swords, Radio, LogOut, Shield, UserCog } from 'lucide-react';
import { useAuth } from './AuthContext';

export default function Layout({ children }) {
  const { user, logout, isAdmin, isManager, isPlayer } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/'); };

  const links = [
    { to: '/dashboard', icon: Radio, label: 'Главная', show: true },
    { to: '/tournaments', icon: Trophy, label: 'Турниры', show: true },
    { to: '/teams', icon: Users, label: 'Команды', show: true },
    { to: '/players', icon: User, label: 'Игроки', show: true },
    { to: '/matches', icon: Swords, label: 'Матчи', show: true },
    { to: '/managers', icon: UserCog, label: 'Менеджеры', show: isAdmin },
  ].filter(l => l.show);

  const roleLabel = { ADMIN: 'Администратор', MANAGER: 'Менеджер', PLAYER: 'Игрок' };
  const roleColor = { ADMIN: 'var(--accent)', MANAGER: 'var(--purple)', PLAYER: 'var(--green)' };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{
        width: 220, background: 'var(--bg2)', borderRight: '1.5px solid var(--border)',
        display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50
      }}>
        <div style={{ padding: '24px 20px 20px', borderBottom: '1.5px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36, background: 'var(--accent)', borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Trophy size={18} color="#000" strokeWidth={2.5} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, letterSpacing: '-0.02em', color: 'var(--text)' }}>FTMS</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 500 }}>Кубковый турнир</div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
              borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600,
              color: isActive ? 'var(--accent)' : 'var(--text2)',
              background: isActive ? 'rgba(0,229,255,0.1)' : 'transparent',
              boxShadow: isActive ? 'inset 3px 0 0 var(--accent)' : 'none',
              transition: 'all 0.15s', textDecoration: 'none',
            })}>
              <Icon size={16} />{label}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '16px 10px', borderTop: '1.5px solid var(--border)' }}>
          <div style={{ padding: '10px 12px', marginBottom: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', background: `${roleColor[user?.role]}20`,
                border: `1.5px solid ${roleColor[user?.role]}40`,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {isAdmin ? <Shield size={14} color="var(--accent)" /> :
                 isManager ? <UserCog size={14} color="var(--purple)" /> :
                 <User size={14} color="var(--green)" />}
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)' }}>{user?.username}</div>
                <div style={{ fontSize: 10, color: roleColor[user?.role], fontWeight: 600 }}>
                  {roleLabel[user?.role] || user?.role}
                </div>
              </div>
            </div>
            {isManager && user?.teamName && (
              <div style={{ fontSize: 11, color: 'var(--text3)', paddingLeft: 4 }}>
                Команда: <span style={{ color: 'var(--text2)', fontWeight: 600 }}>{user.teamName}</span>
              </div>
            )}
          </div>
          <button onClick={handleLogout} className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
            <LogOut size={13} /> Выйти
          </button>
        </div>
      </aside>

      <main style={{ marginLeft: 220, flex: 1, padding: '28px 32px', minWidth: 0 }}>
        {children}
      </main>
    </div>
  );
}
