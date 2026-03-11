import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import apiClient from '../hooks/useApi';

export default function SettingsPage() {
  const navigate = useNavigate();
  const [handshakeInterval, setHandshakeInterval] = useState('30');
  const [noResponseInterval, setNoResponseInterval] = useState('7');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { data: settings, isLoading } = useQuery({
    queryKey: ['notificationSettings'],
    queryFn: async () => {
      const response = await apiClient.get('/api/settings/getNotificationSettings');
      return response.data;
    },
  });

  useEffect(() => {
    if (settings) {
      setHandshakeInterval(settings.handshakeInterval.toString());
      setNoResponseInterval(settings.noResponseInterval.toString());
    }
  }, [settings]);

  const updateMutation = useMutation({
    mutationFn: async (data: {
      handshakeInterval: number;
      noResponseInterval: number;
    }) => {
      const response = await apiClient.post(
        '/api/settings/updateNotificationSettings',
        data
      );
      return response.data;
    },
    onSuccess: () => {
      setSuccess('Settings updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : 'Failed to update settings');
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const handshake = parseInt(handshakeInterval, 10);
    const noResponse = parseInt(noResponseInterval, 10);

    if (isNaN(handshake) || handshake < 1 || handshake > 365) {
      setError('Handshake interval must be between 1 and 365 days');
      return;
    }

    if (isNaN(noResponse) || noResponse < 1 || noResponse > 365) {
      setError('No response interval must be between 1 and 365 days');
      return;
    }

    await updateMutation.mutateAsync({
      handshakeInterval: handshake,
      noResponseInterval: noResponse,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="header">
        <div className="container">
          <div className="header-content">
            <h1>Secure Folder</h1>
            <button
              onClick={() => navigate('/dashboard')}
              className="btn btn-secondary"
            >
              ← Back
            </button>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-2">Settings</h2>
          <p className="text-muted mb-8">Email Notification Configuration</p>

          {error && (
            <div className="alert alert-error mb-4">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert alert-success mb-4">
              <span>✓</span>
              <span>{success}</span>
            </div>
          )}

          <div className="card mb-6">
            <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-2">ℹ️ Email Notification System</h3>
              <p className="text-sm text-blue-800">
                Configure when you want to receive login reminders and backup notifications.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="handshakeInterval">Handshake Interval (days)</label>
                <input
                  id="handshakeInterval"
                  type="number"
                  min="1"
                  max="365"
                  value={handshakeInterval}
                  onChange={(e) => setHandshakeInterval(e.target.value)}
                  disabled={updateMutation.isPending}
                />
                <p className="text-xs text-muted mt-2">
                  Days before sending first login reminder email
                </p>
              </div>

              <div className="form-group">
                <label htmlFor="noResponseInterval">No Response Interval (days)</label>
                <input
                  id="noResponseInterval"
                  type="number"
                  min="1"
                  max="365"
                  value={noResponseInterval}
                  onChange={(e) => setNoResponseInterval(e.target.value)}
                  disabled={updateMutation.isPending}
                />
                <p className="text-xs text-muted mt-2">
                  Days before sending follow-up reminder emails (3 emails total)
                </p>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? 'Saving...' : 'Save Settings'}
              </button>
            </form>
          </div>

          <div className="card">
            <h3 className="font-semibold mb-4">How it works:</h3>
            <ol className="space-y-3 text-sm">
              <li className="flex gap-3">
                <span className="font-bold text-primary">1.</span>
                <span>
                  If you don't login for <strong>{handshakeInterval} days</strong>, we'll send you a reminder email.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-primary">2.</span>
                <span>
                  If you still don't login after <strong>{noResponseInterval} more days</strong>, we'll send 3 follow-up emails.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-primary">3.</span>
                <span>
                  If you still don't login, we'll notify your <strong>folder backup emails</strong>.
                </span>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
