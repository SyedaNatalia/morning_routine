import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { Loading, ErrorState } from '../components/StateMessage';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

function FaqFormModal({ faq, onClose, onSaved }) {
  const toast = useToast();
  const isEdit = Boolean(faq);
  const [question, setQuestion] = useState(faq?.question || '');
  const [answer, setAnswer] = useState(faq?.answer || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) {
      toast.error('Question and answer are both required.');
      return;
    }
    setSaving(true);
    try {
      const payload = { question: question.trim(), answer: answer.trim() };
      const res = isEdit ? await api.updateFaq(faq.id, payload) : await api.createFaq(payload);
      if (res.success) {
        toast.success(isEdit ? 'FAQ updated.' : 'FAQ added it now shows on the marketing site.');
        onSaved();
        onClose();
      } else {
        toast.error(res.message || `Failed to ${isEdit ? 'update' : 'create'} FAQ.`);
      }
    } catch (err) {
      toast.error('Network error could not save the FAQ.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560 }}>
        <div className="modal-head">
          <div className="panel-title">{isEdit ? 'Edit FAQ' : 'New FAQ'}</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <label className="field-label">Question</label>
            <input
              className="field-input"
              type="text"
              placeholder="e.g. Is there a free version?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
            />

            <label className="field-label">Answer</label>
            <textarea
              className="field-input"
              style={{ minHeight: 110 }}
              placeholder="Shown when the visitor expands this question"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              required
            />

            <div className="settings-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add FAQ'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function Faqs() {
  const toast = useToast();
  const [faqs, setFaqs] = useState([]);
  const [status, setStatus] = useState('loading');
  const [showCreate, setShowCreate] = useState(false);
  const [editFaq, setEditFaq] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [reordering, setReordering] = useState(false);

  const load = async () => {
    setStatus('loading');
    try {
      const res = await api.getFaqs();
      if (res.success) {
        setFaqs(res.faqs);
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
      const res = await api.deleteFaq(id);
      if (res.success) {
        toast.success('FAQ removed.');
        setFaqs((prev) => prev.filter((f) => f.id !== id));
      } else {
        toast.error(res.message || 'Failed to delete FAQ.');
      }
    } catch (e) {
      toast.error('Network error could not delete FAQ.');
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  const move = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= faqs.length) return;
    const next = [...faqs];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    setFaqs(next);
    setReordering(true);
    try {
      const res = await api.reorderFaqs(next.map((f) => f.id));
      if (res.success) {
        setFaqs(res.faqs);
      } else {
        toast.error(res.message || 'Failed to reorder FAQs.');
        load();
      }
    } catch (e) {
      toast.error('Network error could not reorder FAQs.');
      load();
    } finally {
      setReordering(false);
    }
  };

  return (
    <Layout title="FAQs" subtitle="Manage the questions shown in the marketing site's FAQ section">
      {status === 'loading' && <Loading />}
      {status === 'error' && <ErrorState message="Could not load FAQs." onRetry={load} />}

      {status === 'ready' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button type="button" className="btn btn-primary" onClick={() => setShowCreate(true)}>
              + Add FAQ
            </button>
          </div>

          {faqs.length === 0 && (
            <div className="state-msg">No FAQs yet — add the first one to show it on the marketing site.</div>
          )}

          <div className="template-list">
            {faqs.map((faq, i) => (
              <div className="panel" key={faq.id}>
                <div className="panel-head">
                  <div>
                    <div className="panel-title">{faq.question}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4, maxWidth: 560 }}>
                      {faq.answer}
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
                      disabled={i === faqs.length - 1 || reordering}
                      onClick={() => move(i, 1)}
                      title="Move down"
                    >
                      ▼
                    </button>
                    <button type="button" className="btn" onClick={() => setEditFaq(faq)}>
                      ✏️
                    </button>
                    {confirmDeleteId === faq.id ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-danger"
                          disabled={deletingId === faq.id}
                          onClick={() => handleDelete(faq.id)}
                        >
                          {deletingId === faq.id ? '…' : 'Confirm'}
                        </button>
                        <button type="button" className="btn" onClick={() => setConfirmDeleteId(null)}>
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button type="button" className="btn btn-danger" onClick={() => setConfirmDeleteId(faq.id)}>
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

      {(showCreate || editFaq) && (
        <FaqFormModal
          faq={editFaq}
          onClose={() => {
            setShowCreate(false);
            setEditFaq(null);
          }}
          onSaved={load}
        />
      )}
    </Layout>
  );
}
