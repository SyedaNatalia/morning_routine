import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { Loading, ErrorState } from '../components/StateMessage';
import { api } from '../services/api';

function SunriseGauge({ percent, label }) {
  const circumference = 270; // arc length used in the dash pattern below
  const offset = circumference - (circumference * percent) / 100;
  // sun position travels along the arc from left (0%) to right (100%)
  const angle = Math.PI - (Math.PI * percent) / 100;
  const sunX = 100 - 86 * Math.cos(angle);
  const sunY = 100 - 86 * Math.sin(angle);

  return (
    <div className="gauge-card">
      <div className="gauge-eyebrow">Today's Completion</div>
      <div className="gauge-wrap">
        <svg viewBox="0 0 200 110" width="200" height="110">
          <path d="M 14 100 A 86 86 0 0 1 186 100" fill="none" stroke="#E4E7EE" strokeWidth="10" strokeLinecap="round" />
          <path
            d="M 14 100 A 86 86 0 0 1 186 100"
            fill="none"
            stroke="url(#sunGrad)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
          <defs>
            <linearGradient id="sunGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#DD6B32" />
              <stop offset="100%" stopColor="#E8A23C" />
            </linearGradient>
          </defs>
          <circle cx={sunX} cy={sunY} r="9" fill="#E8A23C" style={{ filter: 'drop-shadow(0 0 10px rgba(232,162,60,0.6))' }} />
        </svg>
        <div className="gauge-value">{percent}%</div>
      </div>
      <div className="gauge-label">{label}</div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [log, setLog] = useState([]);
  const [status, setStatus] = useState('loading');

  const load = async () => {
    setStatus('loading');
    try {
      const [statsRes, logRes] = await Promise.all([api.getStats(), api.getActivityLog()]);
      if (statsRes.success) {
        setStats(statsRes.stats);
      } else {
        setStatus('error');
        return;
      }
      if (logRes.success) setLog(logRes.log.slice(0, 6));
      setStatus('ready');
    } catch (e) {
      setStatus('error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (status === 'loading') {
    return (
      <Layout title="Dashboard" subtitle="Here's how things are looking today">
        <Loading />
      </Layout>
    );
  }

  if (status === 'error' || !stats) {
    return (
      <Layout title="Dashboard" subtitle="Here's how things are looking today">
        <ErrorState message="Could not load dashboard stats." onRetry={load} />
      </Layout>
    );
  }

  const completionPercent = stats.totalUsers > 0 ? Math.round((stats.activeToday / stats.totalUsers) * 100) : 0;
  const maxSignups = Math.max(1, ...stats.signupsLast7Days.map((d) => parseInt(d.count)));

  return (
    <Layout title="Dashboard" subtitle="Here's how things are looking today">
      <div className="hero-row">
        <SunriseGauge
          percent={completionPercent}
          label={`${stats.activeToday} of ${stats.totalUsers} users completed an activity today`}
        />

        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>👥</div>
            </div>
            <div className="stat-value mono">{stats.totalUsers}</div>
            <div className="stat-label">Total users</div>
          </div>
          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>✅</div>
            </div>
            <div className="stat-value mono">{stats.totalActivitiesCompleted}</div>
            <div className="stat-label">Activities completed</div>
          </div>
          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon" style={{ background: 'var(--accent-2-soft)', color: 'var(--accent-2)' }}>📋</div>
            </div>
            <div className="stat-value mono">{stats.totalCustomRoutines}</div>
            <div className="stat-label">Custom routines created</div>
          </div>

          <div className="stat-card wide">
            <div className="stat-top">
              <div className="stat-label">New signups — last 7 days</div>
            </div>
            <div className="sparkbar-row">
              {stats.signupsLast7Days.map((d, i) => (
                <div
                  key={i}
                  className="sparkbar"
                  style={{ height: `${Math.max(6, (parseInt(d.count) / maxSignups) * 100)}%` }}
                  title={`${d.label.trim()}: ${d.count}`}
                ></div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="stat-grid" style={{ marginBottom: 22 }}>
        <div className="stat-card">
          <div className="stat-top">
            <div className="stat-icon" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}>📈</div>
          </div>
          <div className="stat-value mono">
            {stats.totalUsers > 0 ? (stats.totalCustomRoutines / stats.totalUsers).toFixed(1) : '0'}
          </div>
          <div className="stat-label">Avg. custom routines per user</div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <div className="stat-icon" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}>🔁</div>
          </div>
          <div className="stat-value mono">
            {stats.totalUsers > 0 ? (stats.totalActivitiesCompleted / stats.totalUsers).toFixed(1) : '0'}
          </div>
          <div className="stat-label">Avg. completions per user</div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <div className="stat-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>⚡</div>
          </div>
          <div className="stat-value mono">{completionPercent}%</div>
          <div className="stat-label">Daily engagement rate</div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">Recent Activity</div>
          <Link to="/activity-log" className="btn">View all →</Link>
        </div>
        <div className="activity-feed">
          {log.length === 0 && <div className="state-msg">No activity yet.</div>}
          {log.map((item) => (
            <div className="feed-item" key={item.id}>
              <div className="feed-dot"></div>
              <div>
                <div className="feed-text">
                  <b>{item.user_name}</b> completed <b>{item.activity_name}</b>
                </div>
                <div className="feed-time">{new Date(item.completed_at).toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
