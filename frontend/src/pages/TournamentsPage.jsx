import { useState, useEffect, useCallback } from 'react';
import { Trophy, Plus, Trash2, RefreshCw, ChevronDown, ChevronUp, Users, BarChart3 } from 'lucide-react';
import {
  getTournaments, createTournament, updateTournamentStatus, deleteTournament,
  getGroups, createGroup, deleteGroup, getTeams, addTeamToGroup, removeTeamFromGroup,
  getMatchesByTournament
} from '../api';
import { useAuth } from '../AuthContext';
import { useToast } from '../Toast';

const statusMap = {
  OPEN: { label: 'Открыт', cls: 'badge-green' },
  IN_PROGRESS: { label: 'Идёт', cls: 'badge-orange' },
  FINISHED: { label: 'Завершён', cls: 'badge-gray' },
};

const stageLabelMap = {
  GROUP: 'Группа', ROUND_OF_16: '1/8', QUARTER_FINAL: 'Четверть',
  SEMI_FINAL: 'Полуфинал', FINAL: 'Финал'
};

function StandingsTable({ standings }) {
  if (!standings || standings.length === 0)
    return <p style={{ color: 'var(--text3)', fontSize: 13 }}>Нет команд в группе</p>;
  return (
    <div className="table-wrap" style={{ marginTop: 8 }}>
      <table>
        <thead>
          <tr>
            <th style={{ width: 28 }}>#</th>
            <th>Команда</th>
            <th style={{ textAlign: 'center' }}>И</th>
            <th style={{ textAlign: 'center' }}>В</th>
            <th style={{ textAlign: 'center' }}>Н</th>
            <th style={{ textAlign: 'center' }}>П</th>
            <th style={{ textAlign: 'center' }}>ГЗ</th>
            <th style={{ textAlign: 'center' }}>ГП</th>
            <th style={{ textAlign: 'center' }}>РГ</th>
            <th style={{ textAlign: 'center', color: 'var(--accent)', fontWeight: 800 }}>О</th>
          </tr>
        </thead>
        <tbody>
          {standings.map((s, i) => (
            <tr key={s.teamId} style={{ background: i === 0 ? 'rgba(0,212,255,0.04)' : undefined }}>
              <td style={{ color: i < 2 ? 'var(--accent)' : 'var(--text3)', fontWeight: 700 }}>{i + 1}</td>
              <td style={{ fontWeight: 600, color: 'var(--text)' }}>{s.teamName}</td>
              <td style={{ textAlign: 'center', color: 'var(--text2)' }}>{s.played}</td>
              <td style={{ textAlign: 'center', color: 'var(--green)', fontWeight: 600 }}>{s.won}</td>
              <td style={{ textAlign: 'center', color: 'var(--text2)' }}>{s.drawn}</td>
              <td style={{ textAlign: 'center', color: 'var(--red)' }}>{s.lost}</td>
              <td style={{ textAlign: 'center', color: 'var(--text2)' }}>{s.goalsFor}</td>
              <td style={{ textAlign: 'center', color: 'var(--text2)' }}>{s.goalsAgainst}</td>
              <td style={{ textAlign: 'center', color: s.goalDifference > 0 ? 'var(--green)' : s.goalDifference < 0 ? 'var(--red)' : 'var(--text2)' }}>
                {s.goalDifference > 0 ? '+' : ''}{s.goalDifference}
              </td>
              <td style={{ textAlign: 'center', fontWeight: 800, fontSize: 15, color: 'var(--accent)' }}>{s.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MatchList({ matches }) {
  if (!matches || matches.length === 0) return null;
  const grouped = {};
  matches.forEach(m => {
    const key = m.groupName ? `Группа ${m.groupName}` : (stageLabelMap[m.stage] || m.stage);
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(m);
  });
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', color: 'var(--purple)', marginBottom: 10 }}>
        Матчи турнира
      </div>
      {Object.entries(grouped).map(([label, ms]) => (
        <div key={label} style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', marginBottom: 6 }}>{label}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {ms.map(m => {
              const isLive = m.status === 'RUNNING';
              const isDone = m.status === 'FINISHED';
              return (
                <div key={m.id} style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px',
                  background: isLive ? 'rgba(0,230,118,0.04)' : 'var(--bg3)',
                  border: `1px solid ${isLive ? 'rgba(0,230,118,0.2)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-sm)'
                }}>
                  {isLive
                    ? <span className="badge badge-red" style={{ fontSize: 10, gap: 4 }}><span className="live-dot" style={{ width: 5, height: 5 }} />LIVE</span>
                    : isDone ? <span className="badge badge-gray" style={{ fontSize: 10 }}>FIN</span>
                    : <span className="badge badge-blue" style={{ fontSize: 10 }}>SCH</span>}
                  <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: 'var(--text)', textAlign: 'right' }}>{m.homeTeam}</span>
                  <span style={{
                    background: 'var(--bg2)', border: `1.5px solid ${isLive ? 'var(--green)' : isDone ? 'var(--accent)' : 'var(--border2)'}`,
                    borderRadius: 4, padding: '2px 8px', fontWeight: 900, fontSize: 13,
                    color: isLive ? 'var(--green)' : 'var(--accent)', flexShrink: 0
                  }}>
                    {m.homeScore} — {m.awayScore}
                  </span>
                  <span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{m.awayTeam}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function TournamentCard({ t, onDelete, onStatusChange, isAdmin, teams }) {
  const [expanded, setExpanded] = useState(false);
  const [groups, setGroups] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loadingGroups, setLoadingGroups] = useState(false);
  const [groupModal, setGroupModal] = useState(false);
  const [addTeamModal, setAddTeamModal] = useState(null);
  const [groupForm, setGroupForm] = useState({ name: '', teamIds: [] });
  const [selectedTeam, setSelectedTeam] = useState('');
  const [saving, setSaving] = useState(false);
  const [showMatches, setShowMatches] = useState(false);
  const toast = useToast();

  const loadGroups = useCallback(async () => {
    setLoadingGroups(true);
    try {
      const [g, m] = await Promise.all([getGroups(t.id), getMatchesByTournament(t.id)]);
      setGroups(g); setMatches(m);
    } catch { setGroups([]); setMatches([]); }
    finally { setLoadingGroups(false); }
  }, [t.id]);

  const toggleExpand = () => {
    if (!expanded) loadGroups();
    setExpanded(e => !e);
  };

  // Compute which teams are already in ANY group of this tournament
  const teamsInTournament = groups.flatMap(g => g.standings?.map(s => s.teamId) || []);
  const availableTeamsForGroup = (groupId) => {
    const group = groups.find(g => g.id === groupId);
    const inThisGroup = group?.standings?.map(s => s.teamId) || [];
    return teams.filter(tm => !inThisGroup.includes(tm.id));
  };

  const handleCreateGroup = async () => {
    if (!groupForm.name) return toast('Введите название группы', 'error');
    setSaving(true);
    try {
      await createGroup({ tournamentId: t.id, name: groupForm.name, teamIds: groupForm.teamIds });
      toast('Группа создана');
      setGroupModal(false);
      setGroupForm({ name: '', teamIds: [] });
      loadGroups();
    } catch (e) { toast(e.response?.data?.message || 'Ошибка', 'error'); }
    finally { setSaving(false); }
  };

  const handleDeleteGroup = async (gid) => {
    if (!confirm('Удалить группу?')) return;
    try { await deleteGroup(gid); toast('Группа удалена'); loadGroups(); }
    catch { toast('Ошибка', 'error'); }
  };

  const handleAddTeamToGroup = async (gid) => {
    if (!selectedTeam) return toast('Выберите команду', 'error');
    try {
      await addTeamToGroup(gid, selectedTeam);
      toast('Команда добавлена');
      setAddTeamModal(null);
      setSelectedTeam('');
      loadGroups();
    } catch (e) { toast(e.response?.data?.message || 'Ошибка', 'error'); }
  };

  const handleRemoveTeamFromGroup = async (gid, tid) => {
    try { await removeTeamFromGroup(gid, tid); toast('Команда удалена из группы'); loadGroups(); }
    catch { toast('Ошибка', 'error'); }
  };

  const s = statusMap[t.status] || {};

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10, background: 'rgba(0,212,255,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
        }}>
          <Trophy size={18} color="var(--accent)" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>{t.name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <span className="badge badge-blue" style={{ fontSize: 10 }}>Кубок</span>
            <span className={`badge ${s.cls}`} style={{ fontSize: 10 }}>{s.label}</span>
          </div>
        </div>
        {isAdmin && (
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <select className="form-input" style={{ padding: '5px 8px', fontSize: 12, width: 'auto' }}
              value={t.status} onChange={e => onStatusChange(t.id, e.target.value)}>
              {Object.entries(statusMap).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <button className="btn-icon btn-danger" onClick={() => onDelete(t.id)}
              style={{ background: 'transparent', border: 'none', color: 'var(--red)', cursor: 'pointer', padding: 6 }}>
              <Trash2 size={14} />
            </button>
          </div>
        )}
        <button onClick={toggleExpand} className="btn-icon" style={{ marginLeft: 4 }}>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {/* Expanded */}
      {expanded && (
        <div style={{ borderTop: '1px solid var(--border)', padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BarChart3 size={15} color="var(--accent)" />
                <span style={{ fontWeight: 700, fontSize: 14 }}>Групповой этап</span>
              </div>
              <button
                onClick={() => setShowMatches(m => !m)}
                className="btn btn-secondary btn-sm">
                {showMatches ? 'Скрыть матчи' : 'Показать матчи'}
              </button>
            </div>
            {isAdmin && (
              <button className="btn btn-primary btn-sm" onClick={() => setGroupModal(true)}>
                <Plus size={12} /> Создать группу
              </button>
            )}
          </div>

          {loadingGroups ? (
            <div style={{ textAlign: 'center', padding: 20 }}><div className="spinner" /></div>
          ) : groups.length === 0 ? (
            <div className="empty-state" style={{ padding: 20 }}>
              <BarChart3 size={28} />
              <p style={{ fontSize: 13 }}>{isAdmin ? 'Создайте группы для турнира' : 'Группы ещё не созданы'}</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
                {groups.map(g => (
                  <div key={g.id} style={{
                    background: 'var(--bg3)', borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)', overflow: 'hidden'
                  }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '10px 14px', background: 'rgba(0,212,255,0.04)',
                      borderBottom: '1px solid var(--border)'
                    }}>
                      <span style={{ fontWeight: 800, fontSize: 13, color: 'var(--accent)' }}>
                        Группа {g.name}
                      </span>
                      {isAdmin && (
                        <div style={{ display: 'flex', gap: 5 }}>
                          <button className="btn btn-secondary btn-sm" style={{ fontSize: 11, padding: '4px 8px' }}
                            onClick={() => { setAddTeamModal(g.id); setSelectedTeam(''); }}>
                            <Users size={10} /> + Команда
                          </button>
                          <button onClick={() => handleDeleteGroup(g.id)}
                            style={{ background: 'transparent', border: 'none', color: 'var(--red)', cursor: 'pointer', padding: 4 }}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                    <div style={{ padding: '8px 12px' }}>
                      <StandingsTable standings={g.standings} />
                      {isAdmin && g.standings && g.standings.length > 0 && (
                        <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                          {g.standings.map(s => (
                            <button key={s.teamId} className="btn btn-danger btn-sm"
                              style={{ fontSize: 10, padding: '3px 8px' }}
                              onClick={() => handleRemoveTeamFromGroup(g.id, s.teamId)}>
                              ✕ {s.teamName}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Add team inline panel */}
                    {addTeamModal === g.id && (
                      <div style={{
                        padding: '10px 14px', borderTop: '1px solid var(--border)',
                        background: 'var(--bg2)', display: 'flex', gap: 8
                      }}>
                        <select className="form-input" value={selectedTeam}
                          onChange={e => setSelectedTeam(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleAddTeamToGroup(g.id)}
                          style={{ flex: 1, fontSize: 12 }}>
                          <option value="">— выберите команду —</option>
                          {availableTeamsForGroup(g.id).map(tm => (
                            <option key={tm.id} value={tm.id}>{tm.name}</option>
                          ))}
                        </select>
                        <button className="btn btn-primary btn-sm" onClick={() => handleAddTeamToGroup(g.id)}>OK</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => setAddTeamModal(null)}>✕</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Matches list */}
              {showMatches && <MatchList matches={matches} />}
            </div>
          )}
        </div>
      )}

      {/* Create Group Modal */}
      {groupModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setGroupModal(false)}>
          <div className="modal" style={{ maxWidth: 400 }}>
            <h2 className="modal-title">Новая группа — {t.name}</h2>
            <div className="form-group">
              <label className="form-label">Название (A, B, C...)</label>
              <input className="form-input" placeholder="A" maxLength={5}
                value={groupForm.name}
                onChange={e => setGroupForm(f => ({ ...f, name: e.target.value.toUpperCase() }))}
                onKeyDown={e => e.key === 'Enter' && handleCreateGroup()}
                autoFocus />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button className="btn btn-secondary" onClick={() => setGroupModal(false)}>Отмена</button>
              <button className="btn btn-primary" onClick={handleCreateGroup} disabled={saving}>
                {saving ? <div className="spinner" /> : 'Создать'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TournamentsPage() {
  const [tournaments, setTournaments] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '' });
  const [saving, setSaving] = useState(false);
  const { isAdmin } = useAuth();
  const toast = useToast();

  const load = () => {
    setLoading(true);
    Promise.all([getTournaments(), getTeams()])
      .then(([t, te]) => { setTournaments(t); setTeams(te); })
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleCreate = async () => {
    if (!form.name) return toast('Введите название', 'error');
    setSaving(true);
    try {
      await createTournament({ name: form.name });
      toast('Турнир создан');
      setModal(false);
      setForm({ name: '' });
      load();
    } catch (e) { toast(e.response?.data?.message || 'Ошибка', 'error'); }
    finally { setSaving(false); }
  };

  const handleStatus = async (id, status) => {
    try {
      const updated = await updateTournamentStatus(id, status);
      setTournaments(t => t.map(x => x.id === id ? updated : x));
      toast('Статус обновлён');
    } catch { toast('Ошибка', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Удалить турнир?')) return;
    try {
      await deleteTournament(id);
      setTournaments(t => t.filter(x => x.id !== id));
      toast('Турнир удалён');
    } catch { toast('Ошибка', 'error'); }
  };

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.03em' }}>Турниры</h1>
          <p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 4 }}>{tournaments.length} кубковых турниров</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-icon" onClick={load}><RefreshCw size={15} /></button>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => setModal(true)}>
              <Plus size={15} /> Создать турнир
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="loading-overlay"><div className="spinner" /></div>
      ) : tournaments.length === 0 ? (
        <div className="empty-state"><Trophy size={40} /><p>Нет турниров</p></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {tournaments.map(t => (
            <TournamentCard key={t.id} t={t} teams={teams}
              onDelete={handleDelete} onStatusChange={handleStatus} isAdmin={isAdmin} />
          ))}
        </div>
      )}

      {modal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <h2 className="modal-title">Новый кубковый турнир</h2>
            <div className="form-group">
              <label className="form-label">Название</label>
              <input className="form-input" placeholder="Кубок города 2025" value={form.name}
                onChange={e => setForm({ name: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && handleCreate()}
                autoFocus />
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
