import { useEffect, useMemo, useRef, useState } from 'react';
import Layout from '../components/Layout';
import Pagination from '../components/Pagination';
import { Loading, ErrorState } from '../components/StateMessage';
import { api, imageUrl } from '../services/api';
import { useToast } from '../context/ToastContext';

const PAGE_SIZE = 10;
const DELETE_UNDO_SECONDS = 20;

function initials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function isActiveUser(lastActive) {
  if (!lastActive) return false;
  const days = (Date.now() - new Date(lastActive).getTime()) / (1000 * 60 * 60 * 24);
  return days <= 2;
}

function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function UserDetailModal({ userId, onClose, onDeleteRequested, onBanChanged }) {
  const [detail, setDetail] = useState(null);
  const [status, setStatus] = useState('loading');
  const [confirming, setConfirming] = useState(false);
  const [banning, setBanning] = useState(false);
  const [showBanForm, setShowBanForm] = useState(false);
  const [banReason, setBanReason] = useState('');
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    setStatus('loading');
    api.getUserDetail(userId).then((res) => {
      if (!mounted) return;
      if (res.success) {
        setDetail(res);
        setStatus('ready');
      } else {
        setStatus('error');
      }
    });
    return () => {
      mounted = false;
    };
  }, [userId]);

  const handleDelete = () => {
    onDeleteRequested(userId, detail.user.name);
    onClose();
  };

  const handleBan = async () => {
    setBanning(true);
    try {
      const res = await api.banUser(userId, banReason.trim());
      if (res.success) {
        toast.success('User banned. A notice email has been sent to them.');
        setDetail((prev) => ({ ...prev, user: { ...prev.user, is_banned: true, ban_reason: banReason.trim() } }));
        setShowBanForm(false);
        onBanChanged(userId, true);
      } else {
        toast.error(res.message || 'Failed to ban user.');
      }
    } catch (e) {
      toast.error('Network error could not ban user.');
    } finally {
      setBanning(false);
    }
  };

  const handleUnban = async () => {
    setBanning(true);
    try {
      const res = await api.unbanUser(userId);
      if (res.success) {
        toast.success('User restored. A notice email has been sent to them.');
        setDetail((prev) => ({ ...prev, user: { ...prev.user, is_banned: false, ban_reason: null } }));
        onBanChanged(userId, false);
      } else {
        toast.error(res.message || 'Failed to restore user.');
      }
    } catch (e) {
      toast.error('Network error could not restore user.');
    } finally {
      setBanning(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="panel-title">User Profile</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {status === 'loading' && <Loading />}
          {status === 'error' && <ErrorState message="Could not load user details." />}
          {status === 'ready' && detail && (
            <>
              <div className="user-cell" style={{ marginBottom: 6 }}>
                <div className="user-avatar" style={{ width: 48, height: 48 }}>
                  {detail.user.profile_picture ? (
                    <img src={imageUrl(detail.user.profile_picture)} alt="" />
                  ) : (
                    initials(detail.user.name)
                  )}
                </div>
                <div>
                  <div className="user-name" style={{ fontSize: 15.5 }}>{detail.user.name}</div>
                  <div className="user-email">{detail.user.email}</div>
                </div>
                {detail.user.is_banned && <span className="badge badge-danger" style={{ marginLeft: 'auto' }}>Banned</span>}
              </div>

              {detail.user.is_banned && detail.user.ban_reason && (
                <div className="ban-reason-box">
                  <strong>Ban reason:</strong> {detail.user.ban_reason}
                </div>
              )}

              <div className="detail-section-title">Sign-up &amp; profile details</div>
              <div className="detail-grid">
                <div className="detail-item">
                  <div className="k">Full name</div>
                  <div className="v">{detail.user.name}</div>
                </div>
                <div className="detail-item">
                  <div className="k">Email address</div>
                  <div className="v">{detail.user.email}</div>
                </div>
                <div className="detail-item">
                  <div className="k">Signed up on</div>
                  <div className="v">{formatDateTime(detail.user.created_at)}</div>
                </div>
                <div className="detail-item">
                  <div className="k">Wake time</div>
                  <div className="v">{detail.user.wake_time || 'Not set'}</div>
                </div>
                <div className="detail-item">
                  <div className="k">User ID</div>
                  <div className="v mono">#{detail.user.id}</div>
                </div>
                <div className="detail-item">
                  <div className="k">Profile picture</div>
                  <div className="v">{detail.user.profile_picture ? 'Uploaded' : 'Not uploaded'}</div>
                </div>
              </div>

              <div className="detail-section-title">Usage summary</div>
              <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                <div className="stat-card" style={{ padding: 12 }}>
                  <div className="stat-value mono" style={{ fontSize: 18 }}>{detail.routines.length}</div>
                  <div className="stat-label">Custom routines</div>
                </div>
                <div className="stat-card" style={{ padding: 12 }}>
                  <div className="stat-value mono" style={{ fontSize: 18 }}>{detail.activeDaysCount}</div>
                  <div className="stat-label">Active days</div>
                </div>
                <div className="stat-card" style={{ padding: 12 }}>
                  <div className="stat-value mono" style={{ fontSize: 18 }}>{detail.recentCompletions.length}</div>
                  <div className="stat-label">Recent logs</div>
                </div>
              </div>

              <div className="detail-section-title">Custom routines</div>
              {detail.routines.length === 0 && (
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>No custom routines yet.</div>
              )}
              {detail.routines.map((r) => (
                <div className="detail-row" key={r.id}>
                  <span>{r.title}</span>
                  <span className="mono" style={{ color: 'var(--text-muted)' }}>{formatDate(r.created_at)}</span>
                </div>
              ))}

              <div className="detail-section-title">Recent activity</div>
              {detail.recentCompletions.length === 0 && (
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>No activity logged yet.</div>
              )}
              {detail.recentCompletions.slice(0, 8).map((c) => (
                <div className="detail-row" key={c.id}>
                  <span>{c.activity_name}</span>
                  <span className="mono" style={{ color: 'var(--text-muted)' }}>{formatDate(c.completed_at)}</span>
                </div>
              ))}

              {!detail.user.is_banned ? (
                !showBanForm ? (
                  <button
                    className="btn"
                    style={{ marginTop: 22, width: '100%', justifyContent: 'center' }}
                    onClick={() => setShowBanForm(true)}
                  >
                    🚫 Ban User
                  </button>
                ) : (
                  <div className="confirm-box">
                    <p>This blocks {detail.user.name} from signing in and sends them a notice email. Optionally add a reason:</p>
                    <textarea
                      className="field-input"
                      style={{ marginBottom: 10, minHeight: 60, resize: 'vertical' }}
                      placeholder="Reason (optional)"
                      value={banReason}
                      onChange={(e) => setBanReason(e.target.value)}
                    />
                    <div className="row">
                      <button className="btn" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setShowBanForm(false)} disabled={banning}>
                        Cancel
                      </button>
                      <button className="btn btn-danger" style={{ flex: 1, justifyContent: 'center' }} onClick={handleBan} disabled={banning}>
                        {banning ? 'Banning…' : 'Confirm ban'}
                      </button>
                    </div>
                  </div>
                )
              ) : (
                <button
                  className="btn btn-primary"
                  style={{ marginTop: 22, width: '100%', justifyContent: 'center' }}
                  onClick={handleUnban}
                  disabled={banning}
                >
                  {banning ? 'Restoring…' : '✓ Unban User'}
                </button>
              )}

              {!confirming ? (
                <button
                  className="btn btn-danger"
                  style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}
                  onClick={() => setConfirming(true)}
                >
                  🗑 Delete User
                </button>
              ) : (
                <div className="confirm-box">
                  <p>
                    This will permanently delete {detail.user.name}'s account, routines and activity history.
                    You'll have 20 seconds to undo before it's final.
                  </p>
                  <div className="row">
                    <button className="btn" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setConfirming(false)}>
                      Cancel
                    </button>
                    <button className="btn btn-danger" style={{ flex: 1, justifyContent: 'center' }} onClick={handleDelete}>
                      Confirm delete
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function exportCsv(users) {
  const header = ['ID', 'Name', 'Email', 'Signed Up', 'Custom Routines', 'Active Days', 'Last Active'];
  const rows = users.map((u) => [
    u.id, u.name, u.email, new Date(u.created_at).toISOString(), u.total_routines, u.active_days,
    u.last_active ? new Date(u.last_active).toISOString() : '',
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `users-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Users() {
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('loading');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('joined_desc');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null); // { id, name, secondsLeft }
  const pendingDeleteIntervalRef = useRef(null);
  const toast = useToast();

  const load = async () => {
    setStatus('loading');
    try {
      const res = await api.getUsers();
      if (res.success) {
        setUsers(res.users);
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

  const filtered = useMemo(() => {
    let list = users;
    if (pendingDelete) list = list.filter((u) => u.id !== pendingDelete.id);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
    }
    if (filter === 'active') list = list.filter((u) => isActiveUser(u.last_active));
    if (filter === 'idle') list = list.filter((u) => !isActiveUser(u.last_active));

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sort) {
        case 'joined_asc': return new Date(a.created_at) - new Date(b.created_at);
        case 'name_asc': return a.name.localeCompare(b.name);
        case 'routines_desc': return b.total_routines - a.total_routines;
        case 'active_days_desc': return b.active_days - a.active_days;
        default: return new Date(b.created_at) - new Date(a.created_at); // joined_desc
      }
    });
    return sorted;
  }, [users, query, filter, sort, pendingDelete]);

  useEffect(() => { setPage(1); }, [query, filter, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const activeCount = useMemo(() => users.filter((u) => isActiveUser(u.last_active)).length, [users]);

  // Clamp the current page if the list shrinks (e.g. after a delete finalizes).
  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [pageCount, page]);

  // Always clear any pending countdown if the component unmounts mid-countdown.
  useEffect(() => {
    return () => {
      if (pendingDeleteIntervalRef.current) clearInterval(pendingDeleteIntervalRef.current);
    };
  }, []);

  const finalizeDelete = async (id) => {
    try {
      const res = await api.deleteUser(id);
      if (res.success) {
        setUsers((prev) => prev.filter((u) => u.id !== id));
        toast.success('User deleted permanently.');
      } else {
        toast.error(res.message || 'Failed to delete user it has been kept.');
      }
    } catch (e) {
      toast.error('Network error could not delete user. It has been kept.');
    }
  };

  const handleRequestDelete = (id, name) => {
    // Only one pending deletion at a time — if another is already counting down,
    // finalize it immediately before starting the new one.
    if (pendingDelete) {
      if (pendingDeleteIntervalRef.current) clearInterval(pendingDeleteIntervalRef.current);
      finalizeDelete(pendingDelete.id);
    }

    setPendingDelete({ id, name, secondsLeft: DELETE_UNDO_SECONDS });
    toast.show(`Deleting ${name} in ${DELETE_UNDO_SECONDS}s undo anytime before then.`);

    pendingDeleteIntervalRef.current = setInterval(() => {
      setPendingDelete((prev) => {
        if (!prev) return prev;
        if (prev.secondsLeft <= 1) {
          clearInterval(pendingDeleteIntervalRef.current);
          pendingDeleteIntervalRef.current = null;
          finalizeDelete(prev.id);
          return null;
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
  };

  const handleUndoDelete = () => {
    if (pendingDeleteIntervalRef.current) {
      clearInterval(pendingDeleteIntervalRef.current);
      pendingDeleteIntervalRef.current = null;
    }
    setPendingDelete(null);
    toast.show('Deletion cancelled.');
  };

  const handleBanChanged = (id, isBanned) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, is_banned: isBanned } : u)));
  };

  return (
    <Layout title="Users" subtitle={`${users.length} total registered users · ${activeCount} active in the last 2 days`}>
      <div className="panel">
        <div className="panel-head">
          <div className="panel-title">
            All Users <span className="count">{filtered.length} shown</span>
          </div>
          <div className="panel-actions">
            <div className="chip-row">
              <button className={`chip ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
              <button className={`chip ${filter === 'active' ? 'active' : ''}`} onClick={() => setFilter('active')}>Active</button>
              <button className={`chip ${filter === 'idle' ? 'active' : ''}`} onClick={() => setFilter('idle')}>Idle</button>
            </div>
            <select className="field-select" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="joined_desc">Newest signups</option>
              <option value="joined_asc">Oldest signups</option>
              <option value="name_asc">Name (A–Z)</option>
              <option value="routines_desc">Most routines</option>
              <option value="active_days_desc">Most active days</option>
            </select>
            <div className="search" style={{ width: 220 }}>
              🔍 <input placeholder="Search name or email…" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <button className="btn" onClick={() => exportCsv(filtered)} disabled={filtered.length === 0}>
              ⭳ Export CSV
            </button>
          </div>
        </div>

        {status === 'loading' && <Loading />}
        {status === 'error' && <ErrorState message="Could not load users." onRetry={load} />}

        {status === 'ready' && (
          <>
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Routines</th>
                  <th>Active Days</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {pageItems.length === 0 && (
                  <tr>
                    <td colSpan={6} className="state-msg">No users match your filters.</td>
                  </tr>
                )}
                {pageItems.map((u) => {
                  const active = isActiveUser(u.last_active);
                  return (
                    <tr className="row" key={u.id} onClick={() => setSelectedId(u.id)}>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar">
                            {u.profile_picture ? <img src={imageUrl(u.profile_picture)} alt="" /> : initials(u.name)}
                          </div>
                          <div>
                            <div className="user-name">{u.name}</div>
                            <div className="user-email">{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="mono">{u.total_routines}</td>
                      <td className="mono">{u.active_days}</td>
                      <td className="mono" style={{ color: 'var(--text-muted)' }}>
                        {formatDate(u.created_at)}
                      </td>
                      <td>
                        {u.is_banned ? (
                          <span className="badge badge-danger">Banned</span>
                        ) : (
                          <span className={`badge ${active ? 'badge-active' : 'badge-idle'}`}>
                            {active ? 'Active' : 'Idle'}
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="icon-btn" onClick={(e) => { e.stopPropagation(); setSelectedId(u.id); }}>⋯</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <Pagination page={page} pageCount={pageCount} total={filtered.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
          </>
        )}
      </div>

      {selectedId && (
        <UserDetailModal
          userId={selectedId}
          onClose={() => setSelectedId(null)}
          onDeleteRequested={handleRequestDelete}
          onBanChanged={handleBanChanged}
        />
      )}

      {pendingDelete && (
        <div
          style={{
            position: 'fixed',
            left: '50%',
            bottom: 28,
            transform: 'translateX(-50%)',
            zIndex: 200,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            background: 'var(--ink, #14161C)',
            color: '#fff',
            padding: '12px 16px',
            borderRadius: 12,
            boxShadow: '0 12px 32px rgba(0,0,0,0.28)',
            fontSize: 13.5,
          }}
        >
          <span>
            Deleting <strong>{pendingDelete.name}</strong> in {pendingDelete.secondsLeft}s…
          </span>
          <button
            type="button"
            className="btn"
            style={{ background: '#fff', color: 'var(--ink, #14161C)', padding: '6px 14px' }}
            onClick={handleUndoDelete}
          >
            Undo
          </button>
        </div>
      )}
    </Layout>
  );
}