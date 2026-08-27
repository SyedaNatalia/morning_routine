import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { Loading, ErrorState } from '../components/StateMessage';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const ZOHO_PRESET = { smtp_host: 'smtp.zoho.com', smtp_port: 465, smtp_secure: true };
const GMAIL_PRESET = { smtp_host: 'smtp.gmail.com', smtp_port: 465, smtp_secure: true };

const emptyForm = {
  smtp_host: '',
  smtp_port: 465,
  smtp_secure: true,
  smtp_user: '',
  smtp_pass: '',
  from_name: '',
  from_email: '',
};

export default function EmailSettings() {
  const toast = useToast();
  const [status, setStatus] = useState('loading');
  const [form, setForm] = useState(emptyForm);
  const [hasPassword, setHasPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [testing, setTesting] = useState(false);

  const load = async () => {
    setStatus('loading');
    try {
      const res = await api.getEmailSettings();
      if (res.success) {
        const s = res.settings;
        setForm({
          smtp_host: s.smtp_host || '',
          smtp_port: s.smtp_port || 465,
          smtp_secure: s.smtp_secure,
          smtp_user: s.smtp_user || '',
          smtp_pass: '',
          from_name: s.from_name || '',
          from_email: s.from_email || '',
        });
        setHasPassword(Boolean(s.hasPassword));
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

  const update = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (preset) => {
    setForm((prev) => ({ ...prev, ...preset }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.updateEmailSettings(form);
      if (res.success) {
        toast.success('SMTP settings saved.');
        setHasPassword(Boolean(res.settings.hasPassword));
        setForm((prev) => ({ ...prev, smtp_pass: '' }));
      } else {
        toast.error(res.message || 'Could not save settings.');
      }
    } catch (e) {
      toast.error('Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (!testEmail.trim()) {
      toast.error('Enter an email address to send the test to.');
      return;
    }
    setTesting(true);
    try {
      const res = await api.testEmailSettings(testEmail.trim());
      if (res.success) {
        toast.success(res.message || 'Test email sent.');
      } else {
        toast.error(res.message || res.error || 'Test email failed.');
      }
    } catch (e) {
      toast.error('Test email failed.');
    } finally {
      setTesting(false);
    }
  };

  return (
    <Layout title="Email Settings" subtitle="Configure the SMTP account used to send all app emails (e.g. password reset codes)">
      {status === 'loading' && <Loading />}
      {status === 'error' && <ErrorState message="Could not load email settings." onRetry={load} />}

      {status === 'ready' && (
        <>
          <div className="panel">
            <div className="panel-head">
              <div className="panel-title">SMTP Configuration</div>
              <div className="panel-actions">
                <button type="button" className="btn" onClick={() => applyPreset(ZOHO_PRESET)}>Use Zoho preset</button>
                <button type="button" className="btn" onClick={() => applyPreset(GMAIL_PRESET)}>Use Gmail preset</button>
              </div>
            </div>

            <form className="settings-form" onSubmit={handleSave}>
              <div className="settings-grid">
                <div>
                  <label className="field-label">SMTP Host</label>
                  <input
                    className="field-input"
                    type="text"
                    placeholder="smtp.zoho.com"
                    value={form.smtp_host}
                    onChange={update('smtp_host')}
                    required
                  />
                </div>

                <div>
                  <label className="field-label">SMTP Port</label>
                  <input
                    className="field-input"
                    type="number"
                    placeholder="465"
                    value={form.smtp_port}
                    onChange={update('smtp_port')}
                    required
                  />
                </div>

                <div>
                  <label className="field-label">SMTP Username (full email address)</label>
                  <input
                    className="field-input"
                    type="text"
                    placeholder="notifications@yourdomain.com"
                    value={form.smtp_user}
                    onChange={update('smtp_user')}
                    required
                  />
                </div>

                <div>
                  <label className="field-label">
                    SMTP Password {hasPassword && <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>(saved — leave blank to keep it)</span>}
                  </label>
                  <input
                    className="field-input"
                    type="password"
                    placeholder={hasPassword ? '••••••••' : 'App password'}
                    value={form.smtp_pass}
                    onChange={update('smtp_pass')}
                    autoComplete="new-password"
                  />
                </div>

                <div>
                  <label className="field-label">From Name</label>
                  <input
                    className="field-input"
                    type="text"
                    placeholder="Morning Routine"
                    value={form.from_name}
                    onChange={update('from_name')}
                    required
                  />
                </div>

                <div>
                  <label className="field-label">From Email</label>
                  <input
                    className="field-input"
                    type="email"
                    placeholder="notifications@yourdomain.com"
                    value={form.from_email}
                    onChange={update('from_email')}
                    required
                  />
                </div>
              </div>

              <label className="settings-checkbox">
                <input type="checkbox" checked={form.smtp_secure} onChange={update('smtp_secure')} />
                Use SSL/TLS (enable for port 465, disable for port 587)
              </label>

              <div className="settings-actions">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Save Settings'}
                </button>
              </div>
            </form>
          </div>

          <div className="panel">
            <div className="panel-head">
              <div className="panel-title">Send a Test Email</div>
            </div>
            <div className="settings-form">
              <div className="settings-test-row">
                <input
                  className="field-input"
                  style={{ marginBottom: 0 }}
                  type="email"
                  placeholder="you@example.com"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                />
                <button type="button" className="btn" onClick={handleTest} disabled={testing}>
                  {testing ? 'Sending…' : 'Send Test'}
                </button>
              </div>
              <p className="settings-hint">Save your settings first, then send a test email to confirm the SMTP connection works.</p>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
