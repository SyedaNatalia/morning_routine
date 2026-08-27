import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import Pagination from '../components/Pagination';
import { Loading, ErrorState } from '../components/StateMessage';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const PAGE_SIZE = 8;

// Keep this list in sync with lib/utils/icon_mapper.dart in the mobile app —
// picking one of these guarantees the icon actually renders in the app.
const ICON_OPTIONS = [
  { value: 'wb_sunny_rounded', label: '☀️ Sun' },
  { value: 'water_drop_rounded', label: '💧 Water drop' },
  { value: 'bed_rounded', label: '🛏️ Bed' },
  { value: 'face_retouching_natural_rounded', label: '🧴 Hygiene' },
  { value: 'self_improvement_rounded', label: '🧘 Self-improvement' },
  { value: 'free_breakfast_rounded', label: '☕ Breakfast' },
  { value: 'fitness_center_rounded', label: '🏋️ Fitness' },
  { value: 'accessibility_new_rounded', label: '🤸 Stretch' },
  { value: 'shower_rounded', label: '🚿 Shower' },
  { value: 'restaurant_rounded', label: '🍽️ Meal' },
  { value: 'menu_book_rounded', label: '📖 Reading' },
  { value: 'phonelink_off_rounded', label: '📵 No phone' },
  { value: 'checklist_rounded', label: '✅ Checklist' },
  { value: 'spa_rounded', label: '🌿 Spa' },
  { value: 'edit_note_rounded', label: '📝 Journaling' },
  { value: 'favorite_rounded', label: '❤️ Gratitude' },
  { value: 'star_rounded', label: '⭐ Star' },
  { value: 'tune_rounded', label: '🎛️ Custom' },
];

const emptyActivity = () => ({ name: '', durationMinutes: 5, icon: 'star_rounded' });

function initials(name) {
  if (!name) return '?';
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

/* ---------- Custom routines grouped by user ---------- */
function UserRoutineGroup({ group }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="user-group">
      <div className={`user-group-head ${open ? 'open' : ''}`} onClick={() => setOpen((o) => !o)}>
        <div className="user-avatar">{initials(group.user_name)}</div>
        <div>
          <div className="user-name">{group.user_name}</div>
          <div className="user-email">{group.user_email}</div>
        </div>
        <div className="user-group-meta">
          <div style={{ textAlign: 'right' }}>
            <div className="mono" style={{ fontWeight: 600, fontSize: 13 }}>{group.routines.length}</div>
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>routine{group.routines.length === 1 ? '' : 's'}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="mono" style={{ fontWeight: 600, fontSize: 13 }}>{group.totalActivities}</div>
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>activities</div>
          </div>
        </div>
        <span className="chevron">▶</span>
      </div>
      {open && (
        <div className="user-group-body">
          {group.routines.map((r) => (
            <div className="mini-routine-row" key={r.id}>
              <div>
                <div className="mini-routine-name">{r.title}</div>
                <div className="mini-routine-sub">{r.activity_count} activities · created {formatDate(r.created_at)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Global templates grouped by the users who use them ---------- */
function TemplateUserGroup({ template, users, onEdit, onDelete, deleting }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="user-group">
      <div className={`user-group-head ${open ? 'open' : ''}`} onClick={() => setOpen((o) => !o)}>
        <div className="routine-swatch" style={{ width: 32, height: 32, fontSize: 14, background: template.color || 'var(--accent)' }}>
          ☀️
        </div>
        <div>
          <div className="user-name">{template.title}</div>
          <div className="user-email">{template.activity_count} activities</div>
        </div>
        <div className="user-group-meta">
          <div style={{ textAlign: 'right' }}>
            <div className="mono" style={{ fontWeight: 600, fontSize: 13 }}>{users.length}</div>
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>user{users.length === 1 ? '' : 's'} used it</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="mono" style={{ fontWeight: 600, fontSize: 13 }}>{template.total_completions}</div>
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>completions</div>
          </div>
        </div>
        <button
          type="button"
          className="btn"
          style={{ padding: '6px 10px' }}
          onClick={(e) => {
            e.stopPropagation();
            onEdit(template);
          }}
        >
          ✏️
        </button>
        <button
          type="button"
          className="btn btn-danger"
          style={{ padding: '6px 10px' }}
          disabled={deleting}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(template);
          }}
        >
          {deleting ? '…' : '🗑️'}
        </button>
        <span className="chevron">▶</span>
      </div>
      {open && (
        <div className="user-group-body">
          {users.length === 0 && (
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', paddingBottom: 4 }}>
              No user has completed an activity from this template yet.
            </div>
          )}
          {users.map((u) => (
            <div className="mini-routine-row" key={u.email}>
              <div>
                <div className="mini-routine-name">{u.name}</div>
                <div className="mini-routine-sub">{u.email} · {u.count} completion{u.count === 1 ? '' : 's'} · last done {formatDate(u.last)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Create / edit a global template ---------- */
function TemplateFormModal({ templateId, onClose, onSaved }) {
  const toast = useToast();
  const isEdit = Boolean(templateId);
  const [loading, setLoading] = useState(isEdit);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('wb_sunny_rounded');
  const [color, setColor] = useState('#4A90D9');
  const [activities, setActivities] = useState([emptyActivity()]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let mounted = true;
    api.getTemplate(templateId).then((res) => {
      if (!mounted) return;
      if (res.success) {
        const t = res.template;
        setTitle(t.title || '');
        setDescription(t.description || '');
        setIcon(t.icon || 'wb_sunny_rounded');
        setColor(t.color || '#4A90D9');
        setActivities(
          t.activities.length
            ? t.activities.map((a) => ({ name: a.name, durationMinutes: a.duration_minutes, icon: a.icon }))
            : [emptyActivity()]
        );
      } else {
        toast.error(res.message || 'Failed to load template.');
        onClose();
      }
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateId]);

  const updateActivity = (index, key) => (e) => {
    const value = key === 'durationMinutes' ? Number(e.target.value) : e.target.value;
    setActivities((prev) => prev.map((a, i) => (i === index ? { ...a, [key]: value } : a)));
  };

  const addActivityRow = () => setActivities((prev) => [...prev, emptyActivity()]);
  const removeActivityRow = (index) => setActivities((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Give the template a title.');
      return;
    }
    const cleanActivities = activities
      .filter((a) => a.name.trim())
      .map((a) => ({ ...a, durationMinutes: Number(a.durationMinutes) || 5 }));

    if (cleanActivities.length === 0) {
      toast.error('Add at least one activity.');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      icon,
      color,
      activities: cleanActivities,
    };

    setSaving(true);
    try {
      const res = isEdit ? await api.updateTemplate(templateId, payload) : await api.createTemplate(payload);
      if (res.success) {
        toast.success(isEdit ? 'Template updated.' : 'Template created it now shows in the app for everyone.');
        onSaved();
        onClose();
      } else {
        toast.error(res.message || `Failed to ${isEdit ? 'update' : 'create'} template.`);
      }
    } catch (err) {
      toast.error(`Network error could not ${isEdit ? 'update' : 'create'} template.`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 620 }}>
        <div className="modal-head">
          <div className="panel-title">{isEdit ? 'Edit Global Template' : 'New Global Template'}</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {loading ? (
            <Loading />
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="settings-grid">
                <div>
                  <label className="field-label">Title</label>
                  <input
                    className="field-input"
                    type="text"
                    placeholder="e.g. Basic Routine"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="field-label">Card Color</label>
                  <input
                    className="field-input"
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    style={{ padding: 4, height: 46 }}
                  />
                </div>
              </div>

              <label className="field-label">Description</label>
              <input
                className="field-input"
                type="text"
                placeholder="Shown under the title in the app"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              <label className="field-label">Template Icon</label>
              <select className="field-input" value={icon} onChange={(e) => setIcon(e.target.value)}>
                {ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>

              <div className="detail-section-title" style={{ marginTop: 4 }}>Activities</div>
              {isEdit && (
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
                  Saving replaces this template's activity list, so past completion stats for it will reset.
                </div>
              )}

              {activities.map((a, i) => (
                <div
                  key={i}
                  style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1.4fr auto', gap: 8, marginBottom: 10, alignItems: 'start' }}
                >
                  <input
                    className="field-input"
                    style={{ marginBottom: 0 }}
                    type="text"
                    placeholder="Activity name"
                    value={a.name}
                    onChange={updateActivity(i, 'name')}
                  />
                  <input
                    className="field-input"
                    style={{ marginBottom: 0 }}
                    type="number"
                    min="1"
                    placeholder="Minutes"
                    value={a.durationMinutes}
                    onChange={updateActivity(i, 'durationMinutes')}
                  />
                  <select
                    className="field-input"
                    style={{ marginBottom: 0 }}
                    value={a.icon}
                    onChange={updateActivity(i, 'icon')}
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={activities.length === 1}
                    onClick={() => removeActivityRow(i)}
                  >
                    ✕
                  </button>
                </div>
              ))}

              <button type="button" className="btn" onClick={addActivityRow} style={{ marginBottom: 20 }}>
                + Add activity
              </button>

              <div className="settings-actions">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Template'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Routines() {
  const [data, setData] = useState(null);
  const [log, setLog] = useState([]);
  const [status, setStatus] = useState('loading');
  const [userQuery, setUserQuery] = useState('');
  const [templateQuery, setTemplateQuery] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [templatePage, setTemplatePage] = useState(1);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editTemplateId, setEditTemplateId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const toast = useToast();


  const load = async () => {
    setStatus('loading');
    try {
      const [routinesRes, logRes] = await Promise.all([api.getRoutines(), api.getActivityLog()]);
      if (routinesRes.success) {
        setData(routinesRes);
        setLog(logRes.success ? logRes.log : []);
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

  const handleDeleteTemplate = async (template) => {
    if (!window.confirm(`Delete "${template.title}"? It will disappear from the app for everyone.`)) {
      return;
    }
    setDeletingId(template.id);
    try {
      const res = await api.deleteTemplate(template.id);
      if (res.success) {
        toast.success('Template deleted.');
        load();
      } else {
        toast.error(res.message || 'Failed to delete template.');
      }
    } catch (e) {
      toast.error('Network error could not delete template.');
    } finally {
      setDeletingId(null);
    }
  };

  // Custom routines grouped by the user who created them.
  const groupedByUser = useMemo(() => {
    if (!data) return [];
    const map = new Map();
    for (const r of data.customRoutines) {
      const key = r.user_email || r.user_name;
      if (!map.has(key)) {
        map.set(key, { user_name: r.user_name, user_email: r.user_email, routines: [], totalActivities: 0 });
      }
      const g = map.get(key);
      g.routines.push(r);
      g.totalActivities += r.activity_count || 0;
    }
    let groups = Array.from(map.values());
    groups.sort((a, b) => b.routines.length - a.routines.length);
    if (userQuery.trim()) {
      const q = userQuery.toLowerCase();
      groups = groups.filter((g) => g.user_name.toLowerCase().includes(q) || g.user_email.toLowerCase().includes(q));
    }
    return groups;
  }, [data, userQuery]);

  // Global templates grouped by the users who have completed activities from them,
  // derived from the activity log (routine_title matched against known template titles).
  const groupedByTemplate = useMemo(() => {
    if (!data) return [];

    const usersByTemplate = new Map(); // template title -> Map(userKey -> {name,email,count,last})
    for (const t of data.templates) usersByTemplate.set(t.title, new Map());

    for (const entry of log) {
      if (!entry.routine_title || !usersByTemplate.has(entry.routine_title)) continue;
      const bucket = usersByTemplate.get(entry.routine_title);
      const key = entry.user_email || entry.user_name;
      const existing = bucket.get(key);
      if (!existing) {
        bucket.set(key, { name: entry.user_name, email: entry.user_email, count: 1, last: entry.completed_at });
      } else {
        existing.count += 1;
        if (new Date(entry.completed_at) > new Date(existing.last)) existing.last = entry.completed_at;
      }
    }

    let templates = data.templates.map((t) => {
      const users = Array.from(usersByTemplate.get(t.title).values()).sort((a, b) => b.count - a.count);
      return { template: t, users };
    });

    templates.sort((a, b) => b.users.length - a.users.length);

    if (templateQuery.trim()) {
      const q = templateQuery.toLowerCase();
      templates = templates.filter(
        (g) =>
          g.template.title.toLowerCase().includes(q) ||
          g.users.some((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
      );
    }
    return templates;
  }, [data, log, templateQuery]);

  useEffect(() => { setUserPage(1); }, [userQuery]);
  useEffect(() => { setTemplatePage(1); }, [templateQuery]);

  const userPageCount = Math.max(1, Math.ceil(groupedByUser.length / PAGE_SIZE));
  const userPageItems = groupedByUser.slice((userPage - 1) * PAGE_SIZE, userPage * PAGE_SIZE);

  const templatePageCount = Math.max(1, Math.ceil(groupedByTemplate.length / PAGE_SIZE));
  const templatePageItems = groupedByTemplate.slice((templatePage - 1) * PAGE_SIZE, templatePage * PAGE_SIZE);

  return (
    <Layout title="Routines & Templates" subtitle="Custom routines by user, and global templates by the users who follow them">
      {status === 'loading' && <Loading />}
      {status === 'error' && <ErrorState message="Could not load routines." onRetry={load} />}

      {status === 'ready' && data && (
        <>
          <div className="stat-grid" style={{ marginBottom: 4 }}>
            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>📋</div>
              </div>
              <div className="stat-value mono">{data.templates.length}</div>
              <div className="stat-label">Global templates</div>
            </div>
            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon" style={{ background: 'var(--info-soft)', color: 'var(--info)' }}>👤</div>
              </div>
              <div className="stat-value mono">{groupedByUser.length}</div>
              <div className="stat-label">Users with custom routines</div>
            </div>
            <div className="stat-card">
              <div className="stat-top">
                <div className="stat-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>🗂️</div>
              </div>
              <div className="stat-value mono">{data.customRoutines.length}</div>
              <div className="stat-label">Custom routines total</div>
            </div>
          </div>

          {/* Custom routines, grouped by the user who made them */}
          <div className="panel">
            <div className="panel-head">
              <div className="panel-title">
                Custom Routines by User <span className="count">{groupedByUser.length} users · latest 100 routines</span>
              </div>
              <div className="search" style={{ width: 240 }}>
                🔍 <input placeholder="Search user…" value={userQuery} onChange={(e) => setUserQuery(e.target.value)} />
              </div>
            </div>

            {userPageItems.length === 0 && <div className="state-msg">No custom routines match your search.</div>}
            {userPageItems.map((g) => (
              <UserRoutineGroup key={g.user_email} group={g} />
            ))}
            <Pagination page={userPage} pageCount={userPageCount} total={groupedByUser.length} pageSize={PAGE_SIZE} onPageChange={setUserPage} />
          </div>

          {/* Global templates, grouped by the users who use them */}
          <div className="panel">
            <div className="panel-head">
              <div className="panel-title">
                Global Templates by User <span className="count">{data.templates.length} templates · who's using each one</span>
              </div>
              <div className="panel-actions" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <div className="search" style={{ width: 240 }}>
                  🔍 <input placeholder="Search template or user…" value={templateQuery} onChange={(e) => setTemplateQuery(e.target.value)} />
                </div>
                <button type="button" className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
                  + New Template
                </button>
              </div>
            </div>

            {templatePageItems.length === 0 && <div className="state-msg">No templates match your search.</div>}
            {templatePageItems.map((g) => (
              <TemplateUserGroup
                key={g.template.id}
                template={g.template}
                users={g.users}
                onEdit={(t) => setEditTemplateId(t.id)}
                onDelete={handleDeleteTemplate}
                deleting={deletingId === g.template.id}
              />
            ))}
            <Pagination page={templatePage} pageCount={templatePageCount} total={groupedByTemplate.length} pageSize={PAGE_SIZE} onPageChange={setTemplatePage} />
          </div>
        </>
      )}

      {(showCreateModal || editTemplateId !== null) && (
        <TemplateFormModal
          templateId={editTemplateId}
          onClose={() => {
            setShowCreateModal(false);
            setEditTemplateId(null);
          }}
          onSaved={load}
        />
      )}
    </Layout>
  );
}