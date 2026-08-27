import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { Loading, ErrorState } from '../components/StateMessage';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

function StepFormModal({ step, onClose, onSaved }) {
  const toast = useToast();
  const isEdit = Boolean(step);
  const [title, setTitle] = useState(step?.title || '');
  const [description, setDescription] = useState(step?.description || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error('Title and description are both required.');
      return;
    }
    setSaving(true);
    try {
      const payload = { title: title.trim(), description: description.trim() };
      const res = isEdit
        ? await api.updateHowItWorksStep(step.id, payload)
        : await api.createHowItWorksStep(payload);
      if (res.success) {
        toast.success(isEdit ? 'Step updated.' : 'Step added it now shows on the marketing site.');
        onSaved();
        onClose();
      } else {
        toast.error(res.message || `Failed to ${isEdit ? 'update' : 'create'} step.`);
      }
    } catch (err) {
      toast.error('Network error could not save the step.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560 }}>
        <div className="modal-head">
          <div className="panel-title">{isEdit ? 'Edit Step' : 'New Step'}</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <label className="field-label">Title</label>
            <input
              className="field-input"
              type="text"
              placeholder="e.g. Pick your routine"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <label className="field-label">Description</label>
            <textarea
              className="field-input"
              style={{ minHeight: 90 }}
              placeholder="Shown under the title on the marketing site"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />

            <div className="settings-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Step'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function HowItWorksSteps() {
  const toast = useToast();
  const [steps, setSteps] = useState([]);
  const [status, setStatus] = useState('loading');
  const [showCreate, setShowCreate] = useState(false);
  const [editStep, setEditStep] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [reordering, setReordering] = useState(false);

  const load = async () => {
    setStatus('loading');
    try {
      const res = await api.getHowItWorksSteps();
      if (res.success) {
        setSteps(res.steps);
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

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      const res = await api.deleteHowItWorksStep(id);
      if (res.success) {
        toast.success('Step removed.');
        setSteps((prev) => prev.filter((s) => s.id !== id));
      } else {
        toast.error(res.message || 'Failed to delete step.');
      }
    } catch (e) {
      toast.error('Network error could not delete step.');
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  const move = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= steps.length) return;
    const next = [...steps];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    setSteps(next);
    setReordering(true);
    try {
      const res = await api.reorderHowItWorksSteps(next.map((s) => s.id));
      if (res.success) {
        setSteps(res.steps);
      } else {
        toast.error(res.message || 'Failed to reorder steps.');
        load();
      }
    } catch (e) {
      toast.error('Network error could not reorder steps.');
      load();
    } finally {
      setReordering(false);
    }
  };

  return (
    <Layout
      title="How It Works"
      subtitle="Manage the numbered steps shown in the marketing site's How It Works section"
    >
      {status === 'loading' && <Loading />}
      {status === 'error' && <ErrorState message="Could not load steps." onRetry={load} />}

      {status === 'ready' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button type="button" className="btn btn-primary" onClick={() => setShowCreate(true)}>
              + Add Step
            </button>
          </div>

          {steps.length === 0 && (
            <div className="state-msg">No steps yet — add the first one to show it on the marketing site.</div>
          )}

          <div className="template-list">
            {steps.map((step, i) => (
              <div className="panel" key={step.id}>
                <div className="panel-head">
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                    <span className="mono" style={{ fontWeight: 700, fontSize: 15, color: 'var(--accent)', minWidth: 26 }}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <div className="panel-title">{step.title}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4, maxWidth: 480 }}>
                        {step.description}
                      </div>
                    </div>
                  </div>
                  <div className="panel-actions">
                    <button
                      type="button"
                      className="btn"
                      disabled={i === 0 || reordering}
                      onClick={() => move(i, -1)}
                      title="Move up"
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      className="btn"
                      disabled={i === steps.length - 1 || reordering}
                      onClick={() => move(i, 1)}
                      title="Move down"
                    >
                      ▼
                    </button>
                    <button type="button" className="btn" onClick={() => setEditStep(step)}>
                      ✏️
                    </button>
                    {confirmDeleteId === step.id ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-danger"
                          disabled={deletingId === step.id}
                          onClick={() => handleDelete(step.id)}
                        >
                          {deletingId === step.id ? '…' : 'Confirm'}
                        </button>
                        <button type="button" className="btn" onClick={() => setConfirmDeleteId(null)}>
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button type="button" className="btn btn-danger" onClick={() => setConfirmDeleteId(step.id)}>
                        🗑️
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {(showCreate || editStep) && (
        <StepFormModal
          step={editStep}
          onClose={() => {
            setShowCreate(false);
            setEditStep(null);
          }}
          onSaved={load}
        />
      )}
    </Layout>
  );
}
