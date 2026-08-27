import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import Pagination from '../components/Pagination';
import { Loading, ErrorState } from '../components/StateMessage';
import { api } from '../services/api';

const PAGE_SIZE = 15;

// Compares calendar dates in Asia/Karachi explicitly, instead of relying on
// Date.toDateString() (which uses the browser/OS's local timezone setting —
// if that's misconfigured, "today" can silently mismatch the backend's date).
const APP_TIMEZONE = 'Asia/Karachi';

function toYMD(value) {
  const d = new Date(value);
  // completed_at comes from a Postgres DATE column serialized as UTC midnight,
  // so reading UTC components here gives back the exact stored calendar date.
  return d.toISOString().split('T')[0];
}

function todayYMD() {
  return new Date().toLocaleDateString('en-CA', { timeZone: APP_TIMEZONE });
}

function isToday(value) {
  if (!value) return false;
  return toYMD(value) === todayYMD();
}

function isThisWeek(value) {
  if (!value) return false;
  const valueDate = new Date(toYMD(value) + 'T00:00:00Z');
  const todayDate = new Date(todayYMD() + 'T00:00:00Z');
  const days = (todayDate.getTime() - valueDate.getTime()) / (1000 * 60 * 60 * 24);
  return days >= 0 && days <= 7;
}

export default function ActivityLog() {
  const [log, setLog] = useState([]);
  const [status, setStatus] = useState('loading');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [routineFilter, setRoutineFilter] = useState('all');
  const [sort, setSort] = useState('recent_desc');
  const [page, setPage] = useState(1);

  const load = async () => {
    setStatus('loading');
    try {
      const res = await api.getActivityLog();
      if (res.success) {
        setLog(res.log);
        setStatus('ready');
      } else {
        setStatus('error');
      }
    } catch (e) {
      setStatus('error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const routineOptions = useMemo(() => {
    const titles = new Set();
    log.forEach((item) => {
      if (item.routine_title) titles.add(item.routine_title);
    });
    return Array.from(titles).sort((a, b) => a.localeCompare(b));
  }, [log]);

  const filtered = useMemo(() => {
    let list = log;

    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (item) =>
          item.user_name?.toLowerCase().includes(q) ||
          item.user_email?.toLowerCase().includes(q) ||
          item.activity_name?.toLowerCase().includes(q) ||
          item.routine_title?.toLowerCase().includes(q)
      );
    }

    if (filter === 'today') list = list.filter((item) => isToday(item.completed_at));
    if (filter === 'week') list = list.filter((item) => isThisWeek(item.completed_at));
    if (routineFilter !== 'all') list = list.filter((item) => item.routine_title === routineFilter);

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sort) {
        case 'recent_asc':
          return new Date(a.completed_at) - new Date(b.completed_at);
        case 'user_asc':
          return (a.user_name || '').localeCompare(b.user_name || '');
        case 'activity_asc':
          return (a.activity_name || '').localeCompare(b.activity_name || '');
        default:
          return new Date(b.completed_at) - new Date(a.completed_at); // recent_desc
      }
    });
    return sorted;
  }, [log, query, filter, routineFilter, sort]);

  useEffect(() => { setPage(1); }, [query, filter, routineFilter, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <Layout title="Activity Log" subtitle="Most recent activity completions across all users">
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">
            Recent Completions <span className="count">{filtered.length} shown · latest 100 total</span>
          </div>
          <div className="panel-actions">
            <div className="chip-row">
              <button className={`chip ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
              <button className={`chip ${filter === 'today' ? 'active' : ''}`} onClick={() => setFilter('today')}>Today</button>
              <button className={`chip ${filter === 'week' ? 'active' : ''}`} onClick={() => setFilter('week')}>This Week</button>
            </div>
            <select className="field-select" value={routineFilter} onChange={(e) => setRoutineFilter(e.target.value)}>
              <option value="all">All routines</option>
              {routineOptions.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <select className="field-select" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="recent_desc">Most recent</option>
              <option value="recent_asc">Oldest first</option>
              <option value="user_asc">User (A–Z)</option>
              <option value="activity_asc">Activity (A–Z)</option>
            </select>
            <div className="search" style={{ width: 260 }}>
              🔍 <input placeholder="Search user, activity, routine…" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
          </div>
        </div>

        {status === 'loading' && <Loading />}
        {status === 'error' && <ErrorState message="Could not load the activity log." onRetry={load} />}

        {status === 'ready' && (
          <>
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Activity</th>
                  <th>Routine</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.length === 0 && (
                  <tr>
                    <td colSpan={4} className="state-msg">No activity matches your search.</td>
                  </tr>
                )}
                {pageItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="user-name">{item.user_name}</div>
                      <div className="user-email">{item.user_email}</div>
                    </td>
                    <td>{item.activity_name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{item.routine_title || '—'}</td>
                    <td className="mono" style={{ color: 'var(--text-muted)' }}>
                      {new Date(item.completed_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination page={page} pageCount={pageCount} total={filtered.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
          </>
        )}
      </div>
    </Layout>
  );
}