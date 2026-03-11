import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import apiClient from '../hooks/useApi';

export default function CreateNotePage() {
  const { folderId } = useParams<{ folderId: string }>();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');

  const createMutation = useMutation({
    mutationFn: async (data: { title: string; content: string }) => {
      const response = await apiClient.post('/api/notes/create', {
        folderId: parseInt(folderId!),
        ...data,
      });
      return response.data;
    },
    onSuccess: () => {
      navigate(`/folder/${folderId}`);
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : 'Failed to create note');
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Note title is required');
      return;
    }

    if (!content.trim()) {
      setError('Note content is required');
      return;
    }

    await createMutation.mutateAsync({ title, content });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="header">
        <div className="container">
          <div className="header-content">
            <h1>Secure Folder</h1>
            <button
              onClick={() => navigate(`/folder/${folderId}`)}
              className="btn btn-secondary"
            >
              ← Back
            </button>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-2">Create New Note</h2>
          <p className="text-muted mb-8">Write and save your note</p>

          {error && (
            <div className="alert alert-error mb-4">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="card">
            <div className="form-group">
              <label htmlFor="title">Note Title *</label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My Note Title"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="content">Note Content *</label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your note here..."
                style={{ minHeight: '300px' }}
                required
              />
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                className="btn btn-primary flex-1"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? 'Saving...' : 'Save Note'}
              </button>
              <button
                type="button"
                onClick={() => navigate(`/folder/${folderId}`)}
                className="btn btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
