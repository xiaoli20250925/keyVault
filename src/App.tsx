import { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import * as Dialog from '@radix-ui/react-dialog';
import * as AlertDialog from '@radix-ui/react-alert-dialog';
import * as Toast from '@radix-ui/react-toast';
import {
  Key,
  Plus,
  Edit,
  Trash2,
  Copy,
  CheckCircle,
  XCircle,
  Loader2,
  KeyRound,
} from 'lucide-react';
import { ApiKey, Provider } from './types';
import './App.css';

const PROVIDERS: Provider[] = ['OpenAI', 'Anthropic', 'Google', 'Mistral', 'Other'];

function App() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingKey, setEditingKey] = useState<ApiKey | null>(null);
  const [deleteKeyId, setDeleteKeyId] = useState<string | null>(null);
  const [checkingStatus, setCheckingStatus] = useState<Record<string, boolean>>({});
  const [keyStatus, setKeyStatus] = useState<Record<string, boolean | null>>({});
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    provider: 'OpenAI' as Provider,
    api_key: '',
  });

  useEffect(() => {
    loadApiKeys();
  }, []);

  const loadApiKeys = async () => {
    try {
      const keys = await invoke<ApiKey[]>('get_api_keys');
      setApiKeys(keys);
    } catch (error) {
      showToast('Failed to load API keys');
    }
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setToastOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingKey) {
        await invoke('update_api_key', {
          id: editingKey.id,
          name: formData.name,
          provider: formData.provider,
          apiKey: formData.api_key,
        });
        showToast('API key updated successfully');
      } else {
        await invoke('add_api_key', {
          name: formData.name,
          provider: formData.provider,
          apiKey: formData.api_key,
        });
        showToast('API key added successfully');
      }
      await loadApiKeys();
      closeDialog();
    } catch (error) {
      showToast('Failed to save API key');
    }
  };

  const handleEdit = (key: ApiKey) => {
    setEditingKey(key);
    setFormData({
      name: key.name,
      provider: key.provider as Provider,
      api_key: key.api_key,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteKeyId) return;
    try {
      await invoke('delete_api_key', { id: deleteKeyId });
      showToast('API key deleted successfully');
      await loadApiKeys();
      setDeleteKeyId(null);
    } catch (error) {
      showToast('Failed to delete API key');
    }
  };

  const handleCopy = async (apiKey: string) => {
    try {
      await navigator.clipboard.writeText(apiKey);
      showToast('API key copied to clipboard');
    } catch (error) {
      showToast('Failed to copy API key');
    }
  };

  const handleCheckKey = async (key: ApiKey) => {
    setCheckingStatus((prev) => ({ ...prev, [key.id]: true }));
    try {
      const isValid = await invoke<boolean>('check_api_key', {
        provider: key.provider,
        apiKey: key.api_key,
      });
      setKeyStatus((prev) => ({ ...prev, [key.id]: isValid }));
      showToast(isValid ? 'API key is valid' : 'API key is invalid');
    } catch (error) {
      setKeyStatus((prev) => ({ ...prev, [key.id]: false }));
      showToast('Failed to check API key');
    } finally {
      setCheckingStatus((prev) => ({ ...prev, [key.id]: false }));
    }
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingKey(null);
    setFormData({ name: '', provider: 'OpenAI', api_key: '' });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const maskApiKey = (key: string) => {
    if (key.length <= 8) return key;
    return `${key.slice(0, 4)}${'*'.repeat(key.length - 8)}${key.slice(-4)}`;
  };

  return (
    <Toast.Provider swipeDirection="right">
      <div className="app">
        <header className="header">
          <div className="header-content">
            <h1>
              <KeyRound size={28} />
              API Key Manager
            </h1>
            <Dialog.Root open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <Dialog.Trigger asChild>
                <button className="add-button" onClick={() => setEditingKey(null)}>
                  <Plus size={20} />
                  Add API Key
                </button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="dialog-overlay" />
                <Dialog.Content className="dialog-content">
                  <Dialog.Title className="dialog-title">
                    {editingKey ? 'Edit API Key' : 'Add New API Key'}
                  </Dialog.Title>
                  <form onSubmit={handleSubmit}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="name">
                        Name
                      </label>
                      <input
                        id="name"
                        className="form-input"
                        placeholder="My OpenAI Key"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="provider">
                        Provider
                      </label>
                      <select
                        id="provider"
                        className="form-select"
                        value={formData.provider}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            provider: e.target.value as Provider,
                          })
                        }
                        required
                      >
                        {PROVIDERS.map((provider) => (
                          <option key={provider} value={provider}>
                            {provider}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="api_key">
                        API Key
                      </label>
                      <input
                        id="api_key"
                        className="form-input"
                        type="password"
                        placeholder="sk-..."
                        value={formData.api_key}
                        onChange={(e) =>
                          setFormData({ ...formData, api_key: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="dialog-footer">
                      <Dialog.Close asChild>
                        <button type="button" className="button button-cancel">
                          Cancel
                        </button>
                      </Dialog.Close>
                      <button type="submit" className="button button-primary">
                        {editingKey ? 'Update' : 'Add'} API Key
                      </button>
                    </div>
                  </form>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
          </div>
        </header>

        <main className="container">
          {apiKeys.length === 0 ? (
            <div className="empty-state">
              <Key className="empty-icon" size={80} strokeWidth={1} />
              <h2 className="empty-title">No API Keys Yet</h2>
              <p className="empty-description">
                Get started by adding your first API key
              </p>
              <button
                className="add-button"
                onClick={() => setIsDialogOpen(true)}
              >
                <Plus size={20} />
                Add Your First Key
              </button>
            </div>
          ) : (
            <div className="api-keys-grid">
              {apiKeys.map((key) => (
                <div key={key.id} className="api-key-card">
                  <div className="card-header">
                    <div className="card-info">
                      <h3 className="card-name">{key.name}</h3>
                      <p className="card-provider">{key.provider}</p>
                    </div>
                  </div>

                  <div className="api-key-display">{maskApiKey(key.api_key)}</div>

                  <div className="card-actions">
                    <button
                      className="icon-button check"
                      onClick={() => handleCheckKey(key)}
                      disabled={checkingStatus[key.id]}
                      title="Check connection"
                    >
                      {checkingStatus[key.id] ? (
                        <Loader2 size={18} className="loading-spinner" />
                      ) : (
                        <CheckCircle size={18} />
                      )}
                    </button>
                    <button
                      className="icon-button copy"
                      onClick={() => handleCopy(key.api_key)}
                      title="Copy API key"
                    >
                      <Copy size={18} />
                    </button>
                    <button
                      className="icon-button edit"
                      onClick={() => handleEdit(key)}
                      title="Edit"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      className="icon-button delete"
                      onClick={() => setDeleteKeyId(key.id)}
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="card-footer">
                    <span className="created-date">
                      Added {formatDate(key.created_at)}
                    </span>
                    {keyStatus[key.id] !== undefined && (
                      <span
                        className={`status-badge ${
                          keyStatus[key.id] ? 'success' : 'error'
                        }`}
                      >
                        {keyStatus[key.id] ? (
                          <>
                            <CheckCircle size={14} />
                            Valid
                          </>
                        ) : (
                          <>
                            <XCircle size={14} />
                            Invalid
                          </>
                        )}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        <AlertDialog.Root
          open={deleteKeyId !== null}
          onOpenChange={(open) => !open && setDeleteKeyId(null)}
        >
          <AlertDialog.Portal>
            <AlertDialog.Overlay className="alert-dialog-overlay" />
            <AlertDialog.Content className="alert-dialog-content">
              <AlertDialog.Title className="alert-dialog-title">
                Delete API Key
              </AlertDialog.Title>
              <AlertDialog.Description className="alert-dialog-description">
                Are you sure you want to delete this API key? This action cannot be
                undone.
              </AlertDialog.Description>
              <div className="dialog-footer">
                <AlertDialog.Cancel asChild>
                  <button className="button button-cancel">Cancel</button>
                </AlertDialog.Cancel>
                <AlertDialog.Action asChild>
                  <button
                    className="button button-primary"
                    style={{ background: '#ef4444' }}
                    onClick={handleDelete}
                  >
                    Delete
                  </button>
                </AlertDialog.Action>
              </div>
            </AlertDialog.Content>
          </AlertDialog.Portal>
        </AlertDialog.Root>

        <Toast.Viewport className="toast-viewport" />
        <Toast.Root
          className="toast-root"
          open={toastOpen}
          onOpenChange={setToastOpen}
          duration={3000}
        >
          <Toast.Title className="toast-title">{toastMessage}</Toast.Title>
        </Toast.Root>
      </div>
    </Toast.Provider>
  );
}

export default App;
