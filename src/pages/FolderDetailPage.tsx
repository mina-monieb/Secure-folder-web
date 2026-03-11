import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../hooks/useApi';

interface Note {
  id: number;
  title: string;
  content: string;
  createdAt: string;
}

interface Recording {
  id: number;
  name: string;
  duration: number;
  audioUrl: string;
  createdAt: string;
}

interface Media {
  id: number;
  name: string;
  fileUrl: string;
  mimeType: string;
  createdAt: string;
}

export default function FolderDetailPage() {
  const { folderId } = useParams<{ folderId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'notes' | 'recordings' | 'media'>('notes');
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const { data: notes = [], isLoading: notesLoading } = useQuery({
    queryKey: ['notes', folderId],
    queryFn: async () => {
      const response = await apiClient.get(`/api/notes/list`, {
        params: { folderId },
      });
      return response.data;
    },
  });

  const { data: recordings = [], isLoading: recordingsLoading } = useQuery({
    queryKey: ['recordings', folderId],
    queryFn: async () => {
      const response = await apiClient.get(`/api/recordings/list`, {
        params: { folderId },
      });
      return response.data;
    },
  });

  const { data: media = [], isLoading: mediaLoading } = useQuery({
    queryKey: ['media', folderId],
    queryFn: async () => {
      const response = await apiClient.get(`/api/media/list`, {
        params: { folderId },
      });
      return response.data;
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: async (noteId: number) => {
      await apiClient.delete(`/api/notes/delete`, { data: { noteId } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes', folderId] });
    },
  });

  const deleteRecordingMutation = useMutation({
    mutationFn: async (recordingId: number) => {
      await apiClient.delete(`/api/recordings/delete`, { data: { recordingId } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recordings', folderId] });
    },
  });

  const deleteMediaMutation = useMutation({
    mutationFn: async (mediaId: number) => {
      await apiClient.delete(`/api/media/delete`, { data: { mediaId } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media', folderId] });
    },
  });

  const handleDeleteNote = async (noteId: number) => {
    if (confirm('Delete this note?')) {
      await deleteNoteMutation.mutateAsync(noteId);
    }
  };

  const handleDeleteRecording = async (recordingId: number) => {
    if (confirm('Delete this recording?')) {
      await deleteRecordingMutation.mutateAsync(recordingId);
    }
  };

  const handleDeleteMedia = async (mediaId: number) => {
    if (confirm('Delete this media?')) {
      await deleteMediaMutation.mutateAsync(mediaId);
    }
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files) return;

    setUploadingMedia(true);
    try {
      for (const file of files) {
        // TODO: Upload to S3 and get URL
        // For now, create a local URL
        const fileUrl = URL.createObjectURL(file);
        await apiClient.post('/api/media/create', {
          folderId,
          name: file.name,
          fileUrl,
          mimeType: file.type,
          fileSize: file.size,
        });
      }
      queryClient.invalidateQueries({ queryKey: ['media', folderId] });
    } catch (error) {
      alert('Failed to upload media');
    } finally {
      setUploadingMedia(false);
    }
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
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Folder Contents</h2>

          {/* Tabs */}
          <div className="tabs">
            <button
              className={`tab ${activeTab === 'notes' ? 'active' : ''}`}
              onClick={() => setActiveTab('notes')}
            >
              📝 Notes ({notes.length})
            </button>
            <button
              className={`tab ${activeTab === 'recordings' ? 'active' : ''}`}
              onClick={() => setActiveTab('recordings')}
            >
              🎙️ Recordings ({recordings.length})
            </button>
            <button
              className={`tab ${activeTab === 'media' ? 'active' : ''}`}
              onClick={() => setActiveTab('media')}
            >
              📸 Media ({media.length})
            </button>
          </div>

          {/* Notes Tab */}
          {activeTab === 'notes' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Notes</h3>
                <Link
                  to={`/folder/${folderId}/create-note`}
                  className="btn btn-primary btn-small"
                >
                  + New Note
                </Link>
              </div>

              {notesLoading ? (
                <div className="loading">
                  <div className="spinner"></div>
                </div>
              ) : notes.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📝</div>
                  <h4 className="empty-state-title">No notes yet</h4>
                  <p className="empty-state-text">Create your first note</p>
                </div>
              ) : (
                <div className="grid grid-cols-1">
                  {notes.map((note: Note) => (
                    <div key={note.id} className="card">
                      <div className="card-header">
                        <div>
                          <h4 className="card-title">{note.title}</h4>
                          <p className="card-subtitle">
                            {new Date(note.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Link
                            to={`/note/${note.id}/edit`}
                            className="btn btn-secondary btn-small"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDeleteNote(note.id)}
                            className="btn btn-danger btn-small"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <p className="text-muted text-sm line-clamp-3">{note.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Recordings Tab */}
          {activeTab === 'recordings' && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Recordings</h3>
              {recordingsLoading ? (
                <div className="loading">
                  <div className="spinner"></div>
                </div>
              ) : recordings.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">🎙️</div>
                  <h4 className="empty-state-title">No recordings yet</h4>
                  <p className="empty-state-text">Record your first voice memo</p>
                </div>
              ) : (
                <div className="grid grid-cols-1">
                  {recordings.map((recording: Recording) => (
                    <div key={recording.id} className="card">
                      <div className="card-header">
                        <div>
                          <h4 className="card-title">{recording.name}</h4>
                          <p className="card-subtitle">
                            {recording.duration}s • {new Date(recording.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteRecording(recording.id)}
                          className="btn btn-danger btn-small"
                        >
                          Delete
                        </button>
                      </div>
                      <audio controls className="w-full">
                        <source src={recording.audioUrl} type="audio/mpeg" />
                      </audio>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Media Tab */}
          {activeTab === 'media' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Media</h3>
                <label className="btn btn-primary btn-small cursor-pointer">
                  + Upload Media
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    onChange={handleMediaUpload}
                    disabled={uploadingMedia}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              {mediaLoading ? (
                <div className="loading">
                  <div className="spinner"></div>
                </div>
              ) : media.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📸</div>
                  <h4 className="empty-state-title">No media yet</h4>
                  <p className="empty-state-text">Upload your first image or video</p>
                </div>
              ) : (
                <div className="grid grid-cols-3">
                  {media.map((item: Media) => (
                    <div key={item.id} className="card">
                      <div className="mb-4">
                        {item.mimeType.startsWith('image/') ? (
                          <img
                            src={item.fileUrl}
                            alt={item.name}
                            className="w-full h-40 object-cover rounded"
                          />
                        ) : (
                          <video
                            src={item.fileUrl}
                            className="w-full h-40 object-cover rounded"
                          />
                        )}
                      </div>
                      <p className="text-sm font-semibold mb-2 truncate">{item.name}</p>
                      <button
                        onClick={() => handleDeleteMedia(item.id)}
                        className="btn btn-danger btn-small w-full"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
