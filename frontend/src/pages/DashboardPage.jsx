import { useState, useEffect, useCallback } from 'react';
import { Trophy, Users, User, Swords, Radio, Shield, UserCog, TrendingUp, ChevronDown, ChevronUp, Zap } from 'lucide-react';
import { getTournaments, getTeams, getPlayers, getLiveMatches, getGroups, getMatchesByTournament } from '../api';
import { useAuth } from '../AuthContext';

const stageLabelMap = {
  GROUP: 'Группа', ROUND_OF_16: '1/8', QUARTER_FINAL: 'Четверть',
  SEMI_FINAL: 'Полуфинал', FINAL: 'Финал'
};

const statusMap = {
  OPEN: { label: 'Открыт', cls: 'badge-green' },
  IN_PROGRESS: { label: 'Идёт', cls: 'badge-orange' },
  FINISHED: { label: 'Завершён', cls: 'badge-gray' },
};

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{
        width: 52, height: 52, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: `${color}15`, border: `1px solid ${color}25`
      }}>
        <Icon size={24} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-0.04em', color: 'var(--text)' }}>{value}</div>
        <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{label}</div>
      </div>
    </div>
  );
}

function StandingsTable({ standings }) {
  if (!standings || standings.length === 0)
    return <p style={{ color: 'var(--text3)', fontSize: 12, padding: '8px 0' }}>Нет команд в группе</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th style={{ width: 24 }}>#</th>
            <th>Команда</th>
            <th style={{ textAlign: 'center' }}>И</th>
            <th style={{ textAlign: 'center' }}>В</th>
            <th style={{ textAlign: 'center' }}>Н</th>
            <th style={{ textAlign: 'center' }}>П</th>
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
              <td style={{ textAlign: 'center', color: s.goalDifference > 0 ? 'var(--green)' : s.goalDifference < 0 ? 'var(--red)' : 'var(--text2)' }}>
                {s.goalDifference > 0 ? '+' : ''}{s.goalDifference}
              </td>
              <td style={{ textAlign: 'center', fontWeight: 900, fontSize: 15, color: 'var(--accent)' }}>{s.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MatchRow({ m, compact }) {
  const isLive = m.status === 'RUNNING';
  const isFinished = m.status === 'FINISHED';
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: compact ? '8px 12px' : '10px 14px',
      background: isLive ? 'rgba(0,230,118,0.04)' : 'var(--bg3)',
      borderRadius: 'var(--radius-sm)',
      border: `1px solid ${isLive ? 'rgba(0,230,118,0.2)' : 'var(--border)'}`,
    }}>
      {isLive ? (
        <span className="badge badge-red" style={{ gap: 5, flexShrink: 0, fontSize: 10 }}>
          <span className="live-dot" style={{ width: 6, height: 6 }} /> LIVE
        </span>
      ) : isFinished ? (
        <span className="badge badge-gray" style={{ flexShrink: 0, fontSize: 10 }}>FIN</span>
      ) : (
        <span className="badge badge-blue" style={{ flexShrink: 0, fontSize: 10 }}>SCH</span>
      )}
      <span style={{ flex: 1, fontSize: 12, color: 'var(--text)', fontWeight: 600, textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {m.homeTeam}
      </span>
      <span style={{
        background: 'var(--bg2)', border: `1.5px solid ${isLive ? 'var(--green)' : isFinished ? 'var(--accent)' : 'var(--border2)'}`,
        borderRadius: 5, padding: '3px 10px', fontWeight: 900, fontSize: 14,
        letterSpacing: '0.06em', color: isLive ? 'var(--green)' : 'var(--accent)', flexShrink: 0
      }}>
        {m.homeScore} — {m.awayScore}
      </span>
      <span style={{ flex: 1, fontSize: 12, color: 'var(--text)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {m.awayTeam}
      </span>
    </div>
  );
}

function TournamentPanel({ t }) {
  const [expanded, setExpanded] = useState(true);
  const [groups, setGroups] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const s = statusMap[t.status] || {};

  useEffect(() => {
    Promise.all([getGroups(t.id), getMatchesByTournament(t.id)])
      .then(([g, m]) => { setGroups(g); setMatches(m); })
      .finally(() => setLoading(false));
  }, [t.id]);

  const finished = matches.filter(m => m.status === 'FINISHED').slice(-6).reverse();

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden', border: '1.5px solid var(--border)' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px',
        background: 'linear-gradient(90deg, rgba(0,212,255,0.06) 0%, transparent 60%)',
        borderBottom: expanded ? '1px solid var(--border)' : 'none',
        cursor: 'pointer'
      }} onClick={() => setExpanded(e => !e)}>
        <div style={{
          width: 38, height: 38, borderRadius: 10, background: 'rgba(0,212,255,0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
        }}>
          <Trophy size={18} color="var(--accent)" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--text)', letterSpacing: '-0.02em' }}>{t.name}</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
            <span className={`badge ${s.cls}`} style={{ fontSize: 10 }}>{s.label}</span>
            <span className="badge badge-blue" style={{ fontSize: 10 }}>{groups.length} групп · {matches.length} матчей</span>
          </div>
        </div>
        <button style={{ background: 'transparent', border: 'none', color: 'var(--text3)', cursor: 'pointer', padding: 4 }}>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {expanded && (
        <div style={{ padding: '20px' }}>
          {loading ? (
            <div className="loading-overlay" style={{ padding: 24 }}><div className="spinner" /></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Group standings grid */}
              {groups.length > 0 && (
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', color: 'var(--accent)', marginBottom: 12 }}>
                    Таблицы групп
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 12 }}>
                    {groups.map(g => (
                      <div key={g.id} style={{
                        background: 'var(--bg3)', borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)', overflow: 'hidden'
                      }}>
                        <div style={{
                          padding: '8px 14px', background: 'rgba(0,212,255,0.05)',
                          borderBottom: '1px solid var(--border)',
                          display: 'flex', alignItems: 'center', gap: 8
                        }}>
                          <span style={{ fontWeight: 800, fontSize: 12, color: 'var(--accent)', letterSpacing: '.04em' }}>
                            ГРУППА {g.name}
                          </span>
                        </div>
                        <div style={{ padding: '6px 0' }}>
                          <StandingsTable standings={g.standings} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent matches */}
              {finished.length > 0 && (
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', color: 'var(--purple)', marginBottom: 12 }}>
                    Последние результаты
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 8 }}>
                    {finished.map(m => <MatchRow key={m.id} m={m} compact />)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { user, isAdmin, isManager } = useAuth();
  const [stats, setStats] = useState({ tournaments: 0, teams: 0, players: 0 });
  const [tournaments, setTournaments] = useState([]);
  const [live, setLive] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getTournaments(), getTeams(), getPlayers(), getLiveMatches()])
      .then(([t, te, p, l]) => {
        setStats({ tournaments: t.length, teams: te.length, players: p.length });
        setTournaments(t);
        setLive(l);
      })
      .finally(() => setLoading(false));
  }, []);

  const roleInfo = {
    ADMIN: { label: 'Администратор', color: 'var(--accent)', icon: Shield, desc: 'Полный контроль: турниры, группы, команды, менеджеры, матчи.' },
    MANAGER: { label: 'Менеджер', color: 'var(--purple)', icon: UserCog, desc: `Управление командой «${user?.teamName || '—'}»: составы и матчи.` },
    PLAYER: { label: 'Игрок', color: 'var(--green)', icon: User, desc: 'Просмотр турниров, групп, матчей и составов команд.' },
  };
  const ri = roleInfo[user?.role] || roleInfo.PLAYER;

  return (
    <div className="animate-in">
      {/* Greeting */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 900, letterSpacing: '-0.04em' }}>
          Добро пожаловать, <span style={{ color: 'var(--accent)' }}>{user?.username}</span> 👋
        </h1>
        <p style={{ color: 'var(--text3)', fontSize: 13, marginTop: 4 }}>
          Система управления кубковым турниром · Football Tournament Management System
        </p>
      </div>

      {/* Role banner */}
      <div className="card" style={{
        marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16,
        borderColor: `${ri.color}30`, background: `${ri.color}08`,
        boxShadow: `0 0 30px ${ri.color}10`
      }}>
        <div style={{
          width: 50, height: 50, borderRadius: 13, background: `${ri.color}20`,
          border: `1.5px solid ${ri.color}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
        }}>
          <ri.icon size={24} color={ri.color} />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 14, color: ri.color, letterSpacing: '0.02em' }}>{ri.label}</div>
          <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 2 }}>{ri.desc}</div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14, marginBottom: 28 }}>
        <StatCard icon={Trophy} label="Турниры" value={stats.tournaments} color="var(--accent)" />
        <StatCard icon={Users} label="Команды" value={stats.teams} color="var(--purple)" />
        <StatCard icon={User} label="Игроки" value={stats.players} color="var(--green)" />
        <StatCard icon={Radio} label="Live матчи" value={live.length} color="var(--red)" />
      </div>

      {/* Live matches */}
      {live.length > 0 && (
        <div className="card" style={{
          marginBottom: 24,
          border: '1.5px solid rgba(0,230,118,0.25)',
          background: 'rgba(0,230,118,0.03)',
          boxShadow: '0 0 40px rgba(0,230,118,0.06)'
        }}>
          <div className="card-header" style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="live-dot" />
              <h2 className="card-title" style={{ color: 'var(--green)' }}>Матчи сейчас</h2>
              <span className="badge" style={{ background: 'rgba(0,230,118,0.12)', color: 'var(--green)', fontSize: 11 }}>
                {live.length} live
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {live.map(m => <MatchRow key={m.id} m={m} />)}
          </div>
        </div>
      )}

      {/* Tournaments with groups & standings */}
      {loading ? (
        <div className="loading-overlay"><div className="spinner" /></div>
      ) : (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Zap size={16} color="var(--yellow)" />
            <h2 style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.02em' }}>Активные турниры</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {tournaments.map(t => <TournamentPanel key={t.id} t={t} />)}
            {tournaments.length === 0 && (
              <div className="empty-state"><Trophy size={36} /><p>Нет турниров</p></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
