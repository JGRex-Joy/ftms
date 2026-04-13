import { useState, useEffect } from 'react';
import { User, Plus, Trash2, RefreshCw, Search, Key } from 'lucide-react';
import { getPlayers, createPlayer, createPlayerAdmin, deletePlayer, getTeams } from '../api';
import { useAuth } from '../AuthContext';
import { useToast } from '../Toast';

const posColor = { GK: 'var(--yellow)', DEF: 'var(--green)', MID: 'var(--accent)', FWD: 'var(--red)' };
const posLabel = { GK: 'Вратарь', DEF: 'Защитник', MID: 'Полузащитник', FWD: 'Нападающий' };

export default function PlayersPage() {
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [filter, setFilter] = useState('');
  const [posFilter, setPosFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', position: 'GK', number: '', username: '', password: '', teamId: '' });
  const [saving, setSaving] = useState(false);
  const { isAdmin, isManager } = useAuth();
  const toast = useToast();
  const canCreate = isAdmin || isManager;
  const canDelete = isAdmin || isManager;

  const load = () => {
    setLoading(true);
    getPlayers().then(setPlayers).finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
    if (isAdmin) getTeams().then(setTeams);
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleCreate = async () => {
    if (!form.firstName || !form.lastName || !form.number) return toast('Заполните обязательные поля', 'error');
    if (!form.username || !form.password) return toast('Укажите логин и пароль для игрока', 'error');
    setSaving(true);
    try {
      const payload = { ...form, number: parseInt(form.number) };
      if (isManager) {
        await createPlayer(payload);
      } else {
        const adminPayload = { ...payload, teamId: form.teamId ? parseInt(form.teamId) : null };
        await createPlayerAdmin(adminPayload);
      }
      toast('Игрок создан');
      setModal(false);
      setForm({ firstName: '', lastName: '', position: 'GK', number: '', username: '', password: '', teamId: '' });
      load();
    } catch (e) { toast(e.response?.data?.message || 'Ошибка', 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Удалить игрока?')) return;
    try {
      await deletePlayer(id);
      setPlayers(p => p.filter(x => x.id !== id));
      toast('Игрок удалён');
    } catch (e) { toast('Ошибка', 'error'); }
  };

  const filtered = players.filter(p => {
    const name = `${p.firstName} ${p.lastName}`.toLowerCase();
    return name.includes(filter.toLowerCase()) && (!posFilter || p.position === posFilter);
  });

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.03em' }}>Игроки</h1>
          <p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 4 }}>{players.length} игроков</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-icon" onClick={load}><RefreshCw size={15} /></button>
          {canCreate && (
            <button className="btn btn-primary" onClick={() => setModal(true)}>
              <Plus size={15} /> Добавить игрока
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
          <input className="form-input" style={{ paddingLeft: 36 }} placeholder="Поиск по имени..."
            value={filter} onChange={e => setFilter(e.target.value)} />
        </div>
        <select className="form-input" style={{ width: 'auto', minWidth: 160 }} value={posFilter}
          onChange={e => setPosFilter(e.target.value)}>
          <option value="">Все позиции</option>
          {Object.entries(posLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-overlay"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><User size={32} /><p>Нет игроков</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Имя</th><th>Позиция</th><th>Номер</th><th>Команда</th><th>Логин</th>
                  {canDelete && <th></th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id}>
                    <td style={{ color: 'var(--text3)', fontWeight: 600 }}>{p.id}</td>
                    <td style={{ color: 'var(--text)', fontWeight: 600 }}>{p.firstName} {p.lastName}</td>
                    <td>
                      <span className="badge" style={{ background: `${posColor[p.position]}18`, color: posColor[p.position] }}>
                        {posLabel[p.position] || p.position}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--text)' }}>#{p.number}</td>
                    <td>{p.teamName
                      ? <span style={{ color: 'var(--text)' }}>{p.teamName}</span>
                      : <span className="badge badge-gray">Без команды</span>}
                    </td>
                    <td>
                      {p.username
                        ? <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text2)' }}>
                            <Key size={11} color="var(--purple)" /> {p.username}
                          </span>
                        : <span style={{ color: 'var(--text3)', fontSize: 12 }}>—</span>}
                    </td>
                    {canDelete && (
                      <td>
                        <button onClick={() => handleDelete(p.id)}
                          style={{ background: 'transparent', border: 'none', color: 'var(--red)', cursor: 'pointer', padding: 6 }}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <h2 className="modal-title">Новый игрок</h2>
            {isManager && (
              <div className="card" style={{ background: 'rgba(162,155,254,0.06)', borderColor: 'rgba(162,155,254,0.2)', marginBottom: 16, padding: '10px 14px' }}>
                <p style={{ fontSize: 12, color: 'var(--purple)', margin: 0 }}>
                  Игрок будет автоматически добавлен в вашу команду
                </p>
              </div>
            )}
            {isAdmin && (
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label">Команда</label>
                <select className="form-input" value={form.teamId} onChange={e => set('teamId', e.target.value)}>
                  <option value="">— Без команды —</option>
                  {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Имя *</label>
                <input className="form-input" placeholder="Иван" value={form.firstName} onChange={e => set('firstName', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Фамилия *</label>
                <input className="form-input" placeholder="Иванов" value={form.lastName} onChange={e => set('lastName', e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Позиция</label>
                <select className="form-input" value={form.position} onChange={e => set('position', e.target.value)}>
                  {Object.entries(posLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Номер *</label>
                <input className="form-input" type="number" min="1" max="99" placeholder="10"
                  value={form.number} onChange={e => set('number', e.target.value)} />
              </div>
            </div>
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 4 }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text3)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Key size={11} /> Аккаунт игрока
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Логин *</label>
                  <input className="form-input" placeholder="player_ivan" value={form.username} onChange={e => set('username', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Пароль *</label>
                  <input className="form-input" type="password" placeholder="••••••" value={form.password} onChange={e => set('password', e.target.value)} />
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Отмена</button>
              <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
                {saving ? <div className="spinner" /> : 'Создать'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
