import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import apiClient from '../hooks/useApi';

interface Folder {
  id: number;
  name: string;
  description?: string;
  createdAt: string;
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();
  const [folderPassword, setFolderPassword] = useState<{ [key: number]: string }>({});
  const [verifiedFolders, setVerifiedFolders] = useState<Set<number>>(new Set());

  const { data: folders = [], isLoading } = useQuery({
    queryKey: ['folders'],
    queryFn: async () => {
      const response = await apiClient.get('/api/folders/list');
      return response.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (folderId: number) => {
      await apiClient.delete(`/api/folders/delete`, { data: { folderId } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleAccessFolder = async (folderId: number) => {
    const password = folderPassword[folderId];
    if (!password) {
      alert('Please enter the folder password');
      return;
    }

    try {
      // Verify password (this would be an API call)
      // For now, we'll just mark it as verified
      setVerifiedFolders(new Set([...verifiedFolders, folderId]));
      navigate(`/folder/${folderId}`);
    } catch (error) {
      alert('Invalid password');
    }
  };

  const handleDeleteFolder = async (folderId: number) => {
    if (confirm('Are you sure you want to delete this folder?')) {
      try {
        await deleteMutation.mutateAsync(folderId);
      } catch (error) {
        alert('Failed to delete folder');
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="header">
        <div className="container">
          <div className="header-content">
            <h1>Secure Folder</h1>
            <div className="nav-links">
              <span className="text-sm text-muted">{user?.name}</span>
              <Link to="/settings" className="text-sm">⚙️ Settings</Link>
              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-small"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold">Your Folders</h2>
            <p className="text-muted">Manage your secure folders and content</p>
          </div>
          <Link to="/create-folder" className="btn btn-primary">
            + New Folder
          </Link>
        </div>

        {isLoading ? (
          <div className="loading">
            <div className="spinner"></div>
          </div>
        ) : folders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📁</div>
            <h3 className="empty-state-title">No folders yet</h3>
            <p className="empty-state-text">Create your first folder to get started</p>
            <Link to="/create-folder" className="btn btn-primary">
              Create Folder
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2">
            {folders.map((folder: Folder) => (
              <div key={folder.id} className="card">
                <div className="card-header">
                  <div>
                    <h3 className="card-title">📁 {folder.name}</h3>
                    {folder.description && (
                      <p className="card-subtitle">{folder.description}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteFolder(folder.id)}
                    className="btn btn-danger btn-small"
                  >
                    Delete
                  </button>
                </div>

                <div className="form-group mb-4">
                  <label htmlFor={`password-${folder.id}`}>Folder Password</label>
                  <input
                    id={`password-${folder.id}`}
                    type="password"
                    placeholder="Enter password to access"
                    value={folderPassword[folder.id] || ''}
                    onChange={(e) =>
                      setFolderPassword({
                        ...folderPassword,
                        [folder.id]: e.target.value,
                      })
                    }
                  />
                </div>

                <button
                  onClick={() => handleAccessFolder(folder.id)}
                  className="btn btn-primary w-full"
                >
                  Access Folder
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
