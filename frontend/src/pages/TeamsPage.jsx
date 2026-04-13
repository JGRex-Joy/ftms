import { useState, useEffect } from 'react';
import { Users, Plus, RefreshCw, ChevronRight, UserPlus, UserMinus, Shield } from 'lucide-react';
import { getTeams, createTeam, getTeamSquad, addPlayerToTeam, removePlayerFromTeam, getFreeAgents } from '../api';
import { useAuth } from '../AuthContext';
import { useToast } from '../Toast';

const posColor = { GK: 'var(--yellow)', DEF: 'var(--green)', MID: 'var(--accent)', FWD: 'var(--red)' };
const posLabel = { GK: 'ВР', DEF: 'ЗЩ', MID: 'ПЗ', FWD: 'НП' };

export default function TeamsPage() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [squadModal, setSquadModal] = useState(null);
  const [squad, setSquad] = useState([]);
  const [freeAgents, setFreeAgents] = useState([]);
  const [form, setForm] = useState({ name: '', city: '' });
  const [saving, setSaving] = useState(false);
  const { isAdmin, isManager, isAdminOrManager, user } = useAuth();
  const toast = useToast();

  const load = () => {
    setLoading(true);
    getTeams().then(setTeams).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleCreate = async () => {
    if (!form.name) return toast('Введите название', 'error');
    setSaving(true);
    try {
      await createTeam(form);
      toast('Команда создана');
      setModal(false);
      setForm({ name: '', city: '' });
      load();
    } catch (e) { toast(e.response?.data?.message || 'Ошибка', 'error'); }
    finally { setSaving(false); }
  };

  const openSquad = async (team) => {
    setSquadModal(team);
    const [s, fa] = await Promise.all([getTeamSquad(team.id), getFreeAgents()]);
    setSquad(s);
    setFreeAgents(fa);
  };

  const handleAddPlayer = async (playerId) => {
    try {
      await addPlayerToTeam(squadModal.id, playerId);
      const [s, fa] = await Promise.all([getTeamSquad(squadModal.id), getFreeAgents()]);
      setSquad(s); setFreeAgents(fa); load();
      toast('Игрок добавлен');
    } catch (e) { toast(e.response?.data?.message || 'Ошибка', 'error'); }
  };

  const handleRemovePlayer = async (playerId) => {
    try {
      await removePlayerFromTeam(squadModal.id, playerId);
      const [s, fa] = await Promise.all([getTeamSquad(squadModal.id), getFreeAgents()]);
      setSquad(s); setFreeAgents(fa); load();
      toast('Игрок удалён из команды');
    } catch (e) { toast(e.response?.data?.message || 'Ошибка', 'error'); }
  };

  // Manager can only manage their own team
  const canManageTeam = (team) => {
    if (isAdmin) return true;
    if (isManager) return team.id === user?.teamId;
    return false;
  };

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.03em' }}>Команды</h1>
          <p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 4 }}>{teams.length} команд</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-icon" onClick={load}><RefreshCw size={15} /></button>
          {isAdmin && <button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={15} /> Создать</button>}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {loading ? (
          <div className="loading-overlay" style={{ gridColumn: '1/-1' }}><div className="spinner" /></div>
        ) : teams.length === 0 ? (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}><Users size={32} /><p>Нет команд</p></div>
        ) : teams.map(team => (
          <div key={team.id} className="card" style={{
            display: 'flex', flexDirection: 'column', gap: 12,
            borderColor: isManager && team.id === user?.teamId ? 'rgba(162,155,254,0.4)' : undefined
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>{team.name}</div>
                  {isManager && team.id === user?.teamId && (
                    <span className="badge badge-purple" style={{ fontSize: 10 }}>Ваша</span>
                  )}
                </div>
                {team.city && <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{team.city}</div>}
              </div>
              <span className="badge badge-gray">{team.playerCount} игр.</span>
            </div>
            {team.managerUsername && (
              <div style={{ fontSize: 12, color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Shield size={11} color="var(--purple)" />
                <span style={{ color: 'var(--text3)' }}>Менеджер:</span> {team.managerUsername}
              </div>
            )}
            {canManageTeam(team) && (
              <button className="btn btn-secondary btn-sm" style={{ marginTop: 4 }} onClick={() => openSquad(team)}>
                <Users size={13} /> Управление составом <ChevronRight size={12} />
              </button>
            )}
            {!canManageTeam(team) && (
              <button className="btn btn-secondary btn-sm" style={{ marginTop: 4, opacity: 0.7 }} onClick={() => openSquad(team)}>
                <Users size={13} /> Просмотр состава <ChevronRight size={12} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {modal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <h2 className="modal-title">Новая команда</h2>
            <div className="form-group">
              <label className="form-label">Название *</label>
              <input className="form-input" placeholder="FC Example" value={form.name} onChange={e => set('name', e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCreate()} autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Город</label>
              <input className="form-input" placeholder="Бишкек" value={form.city} onChange={e => set('city', e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCreate()} />
            </div>
            <p style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 8 }}>
              После создания команды назначьте менеджера через раздел «Менеджеры»
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button className="btn btn-secondary" onClick={() => setModal(false)}>Отмена</button>
              <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
                {saving ? <div className="spinner" /> : 'Создать'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Squad Modal */}
      {squadModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setSquadModal(null)}>
          <div className="modal" style={{ maxWidth: 560 }}>
            <h2 className="modal-title">Состав — {squadModal.name}</h2>
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text3)', marginBottom: 10 }}>
                Игроки команды ({squad.length}/25)
              </div>
              {squad.length === 0 ? (
                <p style={{ color: 'var(--text3)', fontSize: 13 }}>Нет игроков</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {squad.map(p => (
                    <div key={p.id} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '8px 12px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{
                          width: 28, height: 28, borderRadius: '50%', background: `${posColor[p.position]}20`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 10, fontWeight: 700, color: posColor[p.position]
                        }}>{posLabel[p.position]}</span>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>#{p.number} {p.firstName} {p.lastName}</span>
                      </div>
                      {canManageTeam(squadModal) && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleRemovePlayer(p.id)}>
                          <UserMinus size={12} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {canManageTeam(squadModal) && freeAgents.length > 0 && (
              <div>
                <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text3)', marginBottom: 10 }}>
                  Свободные агенты ({freeAgents.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 200, overflowY: 'auto' }}>
                  {freeAgents.map(p => (
                    <div key={p.id} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: '8px 12px',
                      border: '1px solid var(--border)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{
                          width: 28, height: 28, borderRadius: '50%', background: `${posColor[p.position]}20`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 10, fontWeight: 700, color: posColor[p.position]
                        }}>{posLabel[p.position]}</span>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>#{p.number} {p.firstName} {p.lastName}</span>
                      </div>
                      <button className="btn btn-primary btn-sm" onClick={() => handleAddPlayer(p.id)}>
                        <UserPlus size={12} /> Добавить
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setSquadModal(null)}>Закрыть</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
