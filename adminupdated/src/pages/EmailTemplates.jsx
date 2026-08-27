import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { Loading, ErrorState } from '../components/StateMessage';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

function TemplateCard({ template, onSaved }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState(template.subject);
  const [htmlBody, setHtmlBody] = useState(template.html_body);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [previewEmail, setPreviewEmail] = useState('');
  const [sendingPreview, setSendingPreview] = useState(false);
  const [dirty, setDirty] = useState(false);

  const handleChange = (setter) => (e) => {
    setter(e.target.value);
    setDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.updateEmailTemplate(template.key, subject, htmlBody);
      if (res.success) {
        toast.success(`${template.label} saved.`);
        setDirty(false);
        onSaved(res.template);
      } else {
        toast.error(res.message || 'Could not save template.');
      }
    } catch (e) {
      toast.error('Could not save template.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      const res = await api.resetEmailTemplate(template.key);
      if (res.success) {
        setSubject(res.template.subject);
        setHtmlBody(res.template.html_body);
        setDirty(false);
        toast.success(`${template.label} reset to default.`);
        onSaved(res.template);
      } else {
        toast.error(res.message || 'Could not reset template.');
      }
    } catch (e) {
      toast.error('Could not reset template.');
    } finally {
      setResetting(false);
    }
  };

  const handlePreview = async () => {
    if (!previewEmail.trim()) {
      toast.error('Enter an email address to send the preview to.');
      return;
    }
    setSendingPreview(true);
    try {
      const res = await api.previewEmailTemplate(template.key, previewEmail.trim());
      if (res.success) {
        toast.success(res.message || 'Preview sent.');
      } else {
        toast.error(res.message || res.error || 'Preview failed.');
      }
    } catch (e) {
      toast.error('Preview failed.');
    } finally {
      setSendingPreview(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-head" style={{ cursor: 'pointer' }} onClick={() => setOpen((v) => !v)}>
        <div>
          <div className="panel-title">{template.label}</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>{template.description}</div>
        </div>
        <div className="panel-actions">
          {template.placeholders.map((p) => (
            <span key={p} className="badge badge-info mono">{p}</span>
          ))}
          <span className="chevron" style={{ transform: open ? 'rotate(90deg)' : 'none' }}>›</span>
        </div>
      </div>

      {open && (
        <div className="settings-form">
          <label className="field-label">Subject</label>
          <input className="field-input" type="text" value={subject} onChange={handleChange(setSubject)} />

          <label className="field-label">Email Body (HTML)</label>
          <textarea
            className="field-input template-editor"
            value={htmlBody}
            onChange={handleChange(setHtmlBody)}
            spellCheck={false}
          />

          <p className="settings-hint">
            Use {template.placeholders.join(', ')} anywhere in the subject or body — they'll be swapped for the real values automatically when the email is sent.
          </p>

          <div className="settings-actions" style={{ justifyContent: 'space-between' }}>
            <button type="button" className="btn" onClick={handleReset} disabled={resetting}>
              {resetting ? 'Resetting…' : 'Reset to default'}
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving || !dirty}>
              {saving ? 'Saving…' : 'Save Template'}
            </button>
          </div>

          <div className="settings-test-row" style={{ marginTop: 18, paddingTop: 18, borderTop: '1px solid var(--border)' }}>
            <input
              className="field-input"
              style={{ marginBottom: 0 }}
              type="email"
              placeholder="you@example.com"
              value={previewEmail}
              onChange={(e) => setPreviewEmail(e.target.value)}
            />
            <button type="button" className="btn" onClick={handlePreview} disabled={sendingPreview}>
              {sendingPreview ? 'Sending…' : 'Send Preview'}
            </button>
          </div>
          <p className="settings-hint">Sends this template filled with sample data, without saving unsaved edits above.</p>
        </div>
      )}
    </div>
  );
}

export default function EmailTemplates() {
  const [templates, setTemplates] = useState([]);
  const [status, setStatus] = useState('loading');

  const load = async () => {
    setStatus('loading');
    try {
      const res = await api.getEmailTemplates();
      if (res.success) {
        setTemplates(res.templates);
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

  const handleSaved = (updated) => {
    setTemplates((prev) => prev.map((t) => (t.key === updated.key ? { ...t, ...updated } : t)));
  };

  return (
    <Layout title="Email Templates" subtitle="Every automated email the app sends edit the wording without touching code">
      {status === 'loading' && <Loading />}
      {status === 'error' && <ErrorState message="Could not load email templates." onRetry={load} />}

      {status === 'ready' && (
        <div className="template-list">
          {templates.map((t) => (
            <TemplateCard key={t.key} template={t} onSaved={handleSaved} />
          ))}
        </div>
      )}
    </Layout>
  );
}
