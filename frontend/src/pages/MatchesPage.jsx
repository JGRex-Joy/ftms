import { useState, useEffect } from 'react';
import { Swords, Plus, RefreshCw, Play, Square, CheckCircle } from 'lucide-react';
import {
  getTournaments, getMatchesByTournament, generateMatches,
  updateMatchStatus, updateMatchScore, getTeams, getGroups
} from '../api';
import { useAuth } from '../AuthContext';
import { useToast } from '../Toast';

const statusMap = {
  SCHEDULED: { label: 'Запланирован', cls: 'badge-gray' },
  RUNNING: { label: 'Live', cls: 'badge-red' },
  FINISHED: { label: 'Завершён', cls: 'badge-green' },
};
const stageLabel = {
  GROUP: 'Группа', ROUND_OF_16: '1/8 Финала', QUARTER_FINAL: 'Четвертьфинал',
  SEMI_FINAL: 'Полуфинал', FINAL: 'Финал'
};

export default function MatchesPage() {
  const [tournaments, setTournaments] = useState([]);
  const [selectedTournament, setSelectedTournament] = useState('');
  const [matches, setMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [genModal, setGenModal] = useState(false);
  const [scoreModal, setScoreModal] = useState(null);
  const [genForm, setGenForm] = useState({ stage: 'GROUP', groupId: '', pairs: [{ home: '', away: '' }] });
  const [scoreForm, setScoreForm] = useState({ homeScore: 0, awayScore: 0 });
  const [saving, setSaving] = useState(false);
  const { isAdmin, isAdminOrManager } = useAuth();
  const toast = useToast();

  useEffect(() => {
    getTournaments().then(setTournaments);
    getTeams().then(setTeams);
  }, []);

  useEffect(() => {
    if (selectedTournament) {
      loadMatches();
      getGroups(selectedTournament).then(setGroups).catch(() => setGroups([]));
    }
  }, [selectedTournament]);

  const loadMatches = () => {
    if (!selectedTournament) return;
    setLoading(true);
    getMatchesByTournament(selectedTournament).then(setMatches).finally(() => setLoading(false));
  };

  const handleStatusChange = async (matchId, status) => {
    try {
      const updated = await updateMatchStatus(matchId, status);
      setMatches(m => m.map(x => x.id === matchId ? updated : x));
      toast('Статус обновлён');
    } catch (e) { toast(e.response?.data?.message || 'Ошибка', 'error'); }
  };

  const openScoreModal = (match) => {
    setScoreModal(match);
    setScoreForm({ homeScore: match.homeScore, awayScore: match.awayScore });
  };

  const handleScoreSave = async () => {
    setSaving(true);
    try {
      const updated = await updateMatchScore(scoreModal.id, scoreForm);
      setMatches(m => m.map(x => x.id === scoreModal.id ? updated : x));
      setScoreModal(null);
      toast('Счёт обновлён');
    } catch (e) { toast(e.response?.data?.message || 'Ошибка', 'error'); }
    finally { setSaving(false); }
  };

  const addPair = () => setGenForm(f => ({ ...f, pairs: [...f.pairs, { home: '', away: '' }] }));
  const removePair = (i) => setGenForm(f => ({ ...f, pairs: f.pairs.filter((_, idx) => idx !== i) }));
  const setPair = (i, k, v) => setGenForm(f => ({
    ...f, pairs: f.pairs.map((p, idx) => idx === i ? { ...p, [k]: v } : p)
  }));

  const handleGenerate = async () => {
    if (!selectedTournament) return toast('Выберите турнир', 'error');
    const teamPairs = genForm.pairs.filter(p => p.home && p.away).map(p => [parseInt(p.home), parseInt(p.away)]);
    if (teamPairs.length === 0) return toast('Добавьте хотя бы одну пару', 'error');
    setSaving(true);
    try {
      const payload = {
        tournamentId: parseInt(selectedTournament),
        stage: genForm.stage,
        teamPairs,
        groupId: genForm.stage === 'GROUP' && genForm.groupId ? parseInt(genForm.groupId) : null
      };
      await generateMatches(payload);
      toast('Матчи сгенерированы');
      setGenModal(false);
      setGenForm({ stage: 'GROUP', groupId: '', pairs: [{ home: '', away: '' }] });
      loadMatches();
    } catch (e) { toast(e.response?.data?.message || 'Ошибка', 'error'); }
    finally { setSaving(false); }
  };

  const grouped = matches.reduce((acc, m) => {
    const key = m.stage;
    if (!acc[key]) acc[key] = {};
    const subKey = m.groupName ? `Группа ${m.groupName}` : 'Матчи';
    if (!acc[key][subKey]) acc[key][subKey] = [];
    acc[key][subKey].push(m);
    return acc;
  }, {});

  const stageOrder = ['GROUP', 'ROUND_OF_16', 'QUARTER_FINAL', 'SEMI_FINAL', 'FINAL'];

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.03em' }}>Матчи</h1>
          <p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 4 }}>Управление матчами и результатами</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-icon" onClick={loadMatches}><RefreshCw size={15} /></button>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => setGenModal(true)}><Plus size={15} /> Создать матчи</button>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', whiteSpace: 'nowrap' }}>Турнир:</label>
          <select className="form-input" style={{ maxWidth: 320 }}
            value={selectedTournament} onChange={e => setSelectedTournament(e.target.value)}>
            <option value="">— выберите турнир —</option>
            {tournaments.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
      </div>

      {!selectedTournament ? (
        <div className="empty-state"><Swords size={32} /><p>Выберите турнир для просмотра матчей</p></div>
      ) : loading ? (
        <div className="loading-overlay"><div className="spinner" /></div>
      ) : matches.length === 0 ? (
        <div className="empty-state"><Swords size={32} /><p>Нет матчей в этом турнире</p></div>
      ) : (
        stageOrder.filter(s => grouped[s]).map(stage => (
          <div key={stage} style={{ marginBottom: 28 }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
              {stageLabel[stage]}
            </h3>
            {Object.entries(grouped[stage]).map(([subGroup, subMatches]) => (
              <div key={subGroup} style={{ marginBottom: 16 }}>
                {Object.keys(grouped[stage]).length > 1 && (
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text3)', marginBottom: 8, paddingLeft: 4 }}>
                    {subGroup}
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {subMatches.map(m => {
                    const s = statusMap[m.status] || {};
                    return (
                      <div key={m.id} className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
                        <span className={`badge ${s.cls}`} style={{ minWidth: 90, justifyContent: 'center' }}>
                          {m.status === 'RUNNING' && <span className="live-dot" style={{ width: 6, height: 6 }} />}
                          {s.label}
                        </span>
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                          <span style={{ fontWeight: 700, fontSize: 14, textAlign: 'right', flex: 1 }}>{m.homeTeam}</span>
                          <div style={{
                            background: 'var(--bg3)', border: `1.5px solid ${m.status === 'RUNNING' ? 'var(--accent)' : 'var(--border)'}`,
                            borderRadius: 8, padding: '6px 18px', fontWeight: 800, fontSize: 18,
                            letterSpacing: '0.05em', color: m.status === 'RUNNING' ? 'var(--accent)' : 'var(--text)',
                            minWidth: 80, textAlign: 'center'
                          }}>
                            {m.homeScore} — {m.awayScore}
                          </div>
                          <span style={{ fontWeight: 700, fontSize: 14, textAlign: 'left', flex: 1 }}>{m.awayTeam}</span>
                        </div>
                        {isAdmin && (
                          <div style={{ display: 'flex', gap: 6 }}>
                            {m.status === 'SCHEDULED' && (
                              <button className="btn btn-secondary btn-sm" onClick={() => handleStatusChange(m.id, 'RUNNING')}>
                                <Play size={12} /> Начать
                              </button>
                            )}
                            {m.status === 'RUNNING' && (
                              <>
                                <button className="btn btn-primary btn-sm" onClick={() => openScoreModal(m)}>Счёт</button>
                                <button className="btn btn-secondary btn-sm" onClick={() => handleStatusChange(m.id, 'FINISHED')}>
                                  <Square size={12} /> Завершить
                                </button>
                              </>
                            )}
                            {m.status === 'FINISHED' && (
                              <span style={{ color: 'var(--green)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                                <CheckCircle size={13} /> Завершён
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ))
      )}

      {/* Score Modal - Admin only */}
      {scoreModal && isAdmin && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setScoreModal(null)}>
          <div className="modal" style={{ maxWidth: 340 }}>
            <h2 className="modal-title">Обновить счёт</h2>
            <div style={{ textAlign: 'center', marginBottom: 20, fontSize: 13, color: 'var(--text2)' }}>
              {scoreModal.homeTeam} vs {scoreModal.awayTeam}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginBottom: 24 }}>
              <input className="form-input score-input" type="number" min="0"
                value={scoreForm.homeScore}
                onChange={e => setScoreForm(f => ({ ...f, homeScore: parseInt(e.target.value) || 0 }))}
                onKeyDown={e => e.key === 'Enter' && handleScoreSave()} />
              <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--text3)' }}>—</span>
              <input className="form-input score-input" type="number" min="0"
                value={scoreForm.awayScore}
                onChange={e => setScoreForm(f => ({ ...f, awayScore: parseInt(e.target.value) || 0 }))}
                onKeyDown={e => e.key === 'Enter' && handleScoreSave()} />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setScoreModal(null)}>Отмена</button>
              <button className="btn btn-primary" onClick={handleScoreSave} disabled={saving}>
                {saving ? <div className="spinner" /> : 'Сохранить'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Generate Modal */}
      {genModal && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setGenModal(false)}>
          <div className="modal" style={{ maxWidth: 520 }}>
            <h2 className="modal-title">Создать матчи</h2>
            <div className="form-group">
              <label className="form-label">Турнир *</label>
              <select className="form-input" value={selectedTournament}
                onChange={e => setSelectedTournament(e.target.value)}>
                <option value="">— выберите турнир —</option>
                {tournaments.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Стадия</label>
              <select className="form-input" value={genForm.stage}
                onChange={e => setGenForm(f => ({ ...f, stage: e.target.value, groupId: '' }))}>
                {Object.entries(stageLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            {genForm.stage === 'GROUP' && groups.length > 0 && (
              <div className="form-group">
                <label className="form-label">Группа (необязательно)</label>
                <select className="form-input" value={genForm.groupId}
                  onChange={e => setGenForm(f => ({ ...f, groupId: e.target.value }))}>
                  <option value="">— без группы —</option>
                  {groups.map(g => <option key={g.id} value={g.id}>Группа {g.name}</option>)}
                </select>
              </div>
            )}
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text3)', marginBottom: 10 }}>
              Пары команд
            </div>
            {genForm.pairs.map((pair, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                <select className="form-input" value={pair.home} onChange={e => setPair(i, 'home', e.target.value)}>
                  <option value="">Хозяева</option>
                  {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <span style={{ color: 'var(--text3)', fontWeight: 800, fontSize: 16, flexShrink: 0 }}>vs</span>
                <select className="form-input" value={pair.away} onChange={e => setPair(i, 'away', e.target.value)}>
                  <option value="">Гости</option>
                  {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                {genForm.pairs.length > 1 && (
                  <button className="btn-icon" onClick={() => removePair(i)} style={{ flexShrink: 0 }}>✕</button>
                )}
              </div>
            ))}
            <button className="btn btn-secondary btn-sm" onClick={addPair} style={{ marginBottom: 20 }}>
              <Plus size={12} /> Добавить пару
            </button>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setGenModal(false)}>Отмена</button>
              <button className="btn btn-primary" onClick={handleGenerate} disabled={saving}>
                {saving ? <div className="spinner" /> : 'Создать'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
