import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import apiClient from '../hooks/useApi';

export default function CreateFolderPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [backupEmail, setBackupEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const createMutation = useMutation({
    mutationFn: async (data: {
      name: string;
      description: string;
      backupEmail: string;
      password: string;
    }) => {
      const response = await apiClient.post('/api/folders/create', data);
      return response.data;
    },
    onSuccess: () => {
      navigate('/dashboard');
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : 'Failed to create folder');
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Folder name is required');
      return;
    }

    if (!backupEmail.trim()) {
      setError('Backup email is required');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    await createMutation.mutateAsync({
      name,
      description,
      backupEmail,
      password,
    });
  };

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
        <div className="max-w-md mx-auto">
          <h2 className="text-2xl font-bold mb-2">Create New Folder</h2>
          <p className="text-muted mb-8">Set up a new secure folder with password protection</p>

          {error && (
            <div className="alert alert-error mb-4">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="card">
            <div className="form-group">
              <label htmlFor="name">Folder Name *</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="My Important Documents"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description"
              />
            </div>

            <div className="form-group">
              <label htmlFor="backupEmail">Backup Email *</label>
              <input
                id="backupEmail"
                type="email"
                value={backupEmail}
                onChange={(e) => setBackupEmail(e.target.value)}
                placeholder="backup@email.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Folder Password *</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password *</label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? 'Creating...' : 'Create Folder'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
