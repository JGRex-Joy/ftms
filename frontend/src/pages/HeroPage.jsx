import { useNavigate } from 'react-router-dom';
import { Trophy, Users, User, Swords, BarChart3, Shield, ChevronRight, Star, Zap } from 'lucide-react';

export default function HeroPage() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)',
      fontFamily: 'var(--font)',
      backgroundImage: 'radial-gradient(ellipse at 20% 10%, rgba(0,212,255,0.07) 0%, transparent 55%), radial-gradient(ellipse at 80% 90%, rgba(162,155,254,0.05) 0%, transparent 50%)'
    }}>

      {/* Navbar */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 48px', borderBottom: '1px solid var(--border)',
        background: 'rgba(10,10,15,0.85)', backdropFilter: 'blur(12px)',
        position: 'sticky', top: 0, zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, background: 'var(--accent)', borderRadius: 9,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Trophy size={18} color="#000" strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, letterSpacing: '-0.02em' }}>FTMS</div>
            <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 500, marginTop: -2 }}>Football Tournament Manager</div>
          </div>
        </div>
        <button
          onClick={() => navigate('/login')}
          className="btn btn-primary"
          style={{ padding: '9px 22px', fontSize: 13 }}>
          Войти <ChevronRight size={14} />
        </button>
      </nav>

      {/* Hero Section */}
      <section style={{ textAlign: 'center', padding: '100px 48px 80px' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)',
          borderRadius: 100, padding: '6px 16px', marginBottom: 32, fontSize: 12, fontWeight: 600,
          color: 'var(--accent)'
        }}>
          <Zap size={12} /> Система управления кубковым турниром
        </div>

        <h1 style={{
          fontSize: 'clamp(42px, 7vw, 80px)', fontWeight: 900,
          letterSpacing: '-0.04em', lineHeight: 1.05, marginBottom: 24, maxWidth: 800, margin: '0 auto 24px'
        }}>
          Управляй турниром{' '}
          <span style={{
            background: 'linear-gradient(135deg, var(--accent), var(--purple))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>
            как профессионал
          </span>
        </h1>

        <p style={{
          fontSize: 18, color: 'var(--text2)', maxWidth: 560, margin: '0 auto 48px',
          lineHeight: 1.65, fontWeight: 400
        }}>
          Полная система управления футбольным кубковым турниром: группы, матчи, таблицы, команды и игроки — всё в одном месте.
        </p>

        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ padding: '14px 32px', fontSize: 15 }}>
            Начать работу <ChevronRight size={16} />
          </button>
          <button onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
            className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: 15 }}>
            Узнать больше
          </button>
        </div>
      </section>

      {/* Stats bar */}
      <section style={{
        background: 'var(--bg2)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)',
        padding: '32px 48px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 64, flexWrap: 'wrap' }}>
          {[
            { value: '4', label: 'Стадии кубка' },
            { value: '∞', label: 'Команд' },
            { value: 'Live', label: 'Матчи онлайн' },
            { value: 'A–D', label: 'Групповой этап' },
          ].map(({ value, label }) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 36, fontWeight: 900, letterSpacing: '-0.03em', color: 'var(--accent)' }}>{value}</div>
              <div style={{ fontSize: 12, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: '80px 48px' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h2 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 12 }}>Всё что нужно для турнира</h2>
          <p style={{ color: 'var(--text2)', fontSize: 15 }}>Три уровня доступа, полный контроль над турниром</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20, maxWidth: 1100, margin: '0 auto' }}>
          {[
            {
              icon: Trophy, color: 'var(--accent)',
              title: 'Кубковый турнир',
              desc: 'Групповой этап, 1/8, четвертьфинал, полуфинал и финал. Полная структура кубка под контролем.'
            },
            {
              icon: BarChart3, color: 'var(--purple)',
              title: 'Таблица групп',
              desc: 'Автоматический расчёт таблицы: очки, победы, ничьи, поражения, разница голов для каждой группы.'
            },
            {
              icon: Swords, color: 'var(--red)',
              title: 'Live матчи',
              desc: 'Обновление счёта в реальном времени. Статус матча: запланирован → идёт → завершён.'
            },
            {
              icon: Users, color: 'var(--green)',
              title: 'Команды и составы',
              desc: 'Управление командами, менеджерами и составами до 25 игроков. Менеджер управляет своей командой.'
            },
            {
              icon: Shield, color: 'var(--yellow)',
              title: 'Роли доступа',
              desc: 'Администратор, Менеджер, Игрок. Каждый видит только то, что ему положено.'
            },
            {
              icon: Star, color: 'var(--accent)',
              title: 'Профили игроков',
              desc: 'Каждый игрок получает свой логин при добавлении. Может просматривать матчи, команды и турнир.'
            },
          ].map(({ icon: Icon, color, title, desc }) => (
            <div key={title} className="card" style={{ padding: '24px', transition: 'transform 0.2s, border-color 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = `${color}40`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'var(--border)'; }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12, background: `${color}18`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16
              }}>
                <Icon size={22} color={color} />
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
              <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Roles section */}
      <section style={{ padding: '0 48px 80px' }}>
        <div style={{
          background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
          padding: '48px', maxWidth: 1100, margin: '0 auto'
        }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 8, textAlign: 'center' }}>
            Три роли — один турнир
          </h2>
          <p style={{ color: 'var(--text2)', textAlign: 'center', marginBottom: 40, fontSize: 14 }}>Чёткое разграничение прав доступа</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
            {[
              {
                role: 'Администратор', color: 'var(--accent)', icon: Shield,
                perms: [
                  'Создаёт турниры и группы',
                  'Создаёт команды',
                  'Назначает менеджеров',
                  'Генерирует матчи и стадии',
                  'Управляет всей системой',
                ]
              },
              {
                role: 'Менеджер', color: 'var(--purple)', icon: Users,
                perms: [
                  'Добавляет игроков в свою команду',
                  'Создаёт аккаунты игрокам',
                  'Удаляет игроков из команды',
                  'Управляет составом (до 25)',
                  'Обновляет счёт и статус матчей',
                ]
              },
              {
                role: 'Игрок', color: 'var(--green)', icon: User,
                perms: [
                  'Просматривает турниры',
                  'Видит таблицу групп',
                  'Следит за матчами',
                  'Просматривает составы команд',
                  'Просматривает список игроков',
                ]
              },
            ].map(({ role, color, icon: Icon, perms }) => (
              <div key={role} style={{
                background: 'var(--bg3)', borderRadius: 'var(--radius-sm)',
                border: `1px solid ${color}25`, padding: '24px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 10, background: `${color}18`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Icon size={20} color={color} />
                  </div>
                  <span style={{ fontWeight: 700, fontSize: 15, color }}>{role}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {perms.map(p => (
                    <div key={p} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 13, color: 'var(--text2)' }}>
                      <span style={{ color, marginTop: 2, flexShrink: 0 }}>✓</span> {p}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{
        textAlign: 'center', padding: '60px 48px 80px',
        borderTop: '1px solid var(--border)'
      }}>
        <h2 style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 16 }}>
          Готов начать?
        </h2>
        <p style={{ color: 'var(--text2)', marginBottom: 32, fontSize: 15 }}>
          Войдите как администратор и создайте свой первый турнир
        </p>
        <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ padding: '14px 36px', fontSize: 15 }}>
          Войти в систему <ChevronRight size={16} />
        </button>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border)', padding: '20px 48px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        color: 'var(--text3)', fontSize: 12
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Trophy size={14} color="var(--accent)" />
          <span style={{ fontWeight: 700 }}>FTMS</span>
        </div>
        <span>Football Tournament Management System</span>
      </footer>
    </div>
  );
}
