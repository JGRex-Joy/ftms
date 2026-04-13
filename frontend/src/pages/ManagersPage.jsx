import { useState, useEffect } from 'react';
import { UserCog, Plus, Trash2, RefreshCw, Shield } from 'lucide-react';
import { getManagers, createManager, deleteUser, getTeams } from '../api';
import { useToast } from '../Toast';

export default function ManagersPage() {
  const [managers, setManagers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ username: '', password: '', teamId: '' });
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const load = () => {
    setLoading(true);
    Promise.all([getManagers(), getTeams()])
      .then(([m, t]) => { setManagers(m); setTeams(t); })
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleCreate = async () => {
    if (!form.username || !form.password || !form.teamId) return toast('Заполните все поля', 'error');
    setSaving(true);
    try {
      await createManager({ username: form.username, password: form.password, teamId: parseInt(form.teamId) });
      toast('Менеджер создан');
      setModal(false);
      setForm({ username: '', password: '', teamId: '' });
      load();
    } catch (e) { toast(e.response?.data?.message || 'Ошибка', 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Удалить менеджера?')) return;
    try {
      await deleteUser(id);
      setManagers(m => m.filter(x => x.id !== id));
      toast('Менеджер удалён');
    } catch (e) { toast('Ошибка', 'error'); }
  };

  // Teams that don't already have a manager
  const availableTeams = teams.filter(t => !managers.find(m => m.teamId === t.id));

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.03em' }}>Менеджеры</h1>
          <p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 4 }}>{managers.length} менеджеров</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-icon" onClick={load}><RefreshCw size={15} /></button>
          <button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={15} /> Создать менеджера</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16, background: 'rgba(0,212,255,0.04)', borderColor: 'rgba(0,212,255,0.2)' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <Shield size={16} color="var(--accent)" style={{ marginTop: 2, flexShrink: 0 }} />
          <p style={{ fontSize: 13, color: 'var(--text2)', margin: 0, lineHeight: 1.6 }}>
            Менеджеры назначаются на конкретную команду и могут добавлять/удалять игроков только из своей команды.
            Регистрация публично недоступна — аккаунты создаются только здесь.
          </p>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-overlay"><div className="spinner" /></div>
        ) : managers.length === 0 ? (
          <div className="empty-state"><UserCog size={32} /><p>Нет менеджеров</p></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Логин</th><th>Команда</th><th></th>
                </tr>
              </thead>
              <tbody>
                {managers.map(m => (
                  <tr key={m.id}>
                    <td style={{ color: 'var(--text3)', fontWeight: 600 }}>{m.id}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{
                          width: 28, height: 28, borderRadius: '50%', background: 'rgba(162,155,254,0.15)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                          <UserCog size={13} color="var(--purple)" />
                        </div>
                        <span style={{ fontWeight: 600, color: 'var(--text)' }}>{m.username}</span>
                      </div>
                    </td>
                    <td>
                      {m.teamName
                        ? <span className="badge badge-purple">{m.teamName}</span>
                        : <span className="badge badge-gray">Без команды</span>}
                    </td>
                    <td>
                      <button onClick={() => handleDelete(m.id)}
                        style={{ background: 'transparent', border: 'none', color: 'var(--red)', cursor: 'pointer', padding: 6 }}>
                        <Trash2 size={14} />
                      </button>
                    </td>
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
            <h2 className="modal-title">Новый менеджер</h2>
            <div className="form-group">
              <label className="form-label">Логин *</label>
              <input className="form-input" placeholder="manager_username" value={form.username}
                onChange={e => set('username', e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCreate()} autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Пароль *</label>
              <input className="form-input" type="password" placeholder="••••••••" value={form.password}
                onChange={e => set('password', e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCreate()} />
            </div>
            <div className="form-group">
              <label className="form-label">Команда *</label>
              <select className="form-input" value={form.teamId} onChange={e => set('teamId', e.target.value)}>
                <option value="">— выберите команду —</option>
                {availableTeams.map(t => <option key={t.id} value={t.id}>{t.name}{t.city ? ` (${t.city})` : ''}</option>)}
              </select>
              {availableTeams.length === 0 && (
                <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 6 }}>
                  Все команды уже имеют менеджеров. Создайте новую команду.
                </p>
              )}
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
