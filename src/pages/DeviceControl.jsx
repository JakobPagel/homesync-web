import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';

export default function DeviceControl() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [device, setDevice] = useState(null);
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const deviceRes = await api.get(`/devices/${id}/`);
        setDevice(deviceRes.data);
        const roomRes = await api.get(`/rooms/${deviceRes.data.room}/`);
        setRoom(roomRes.data);
      } catch (err) {
        setError('Device not found');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleToggle = async () => {
    const res = await api.patch(`/devices/${id}/`, { is_on: !device.is_on });
    setDevice(res.data);
  };

  const handleRename = async (newName) => {
    const res = await api.patch(`/devices/${id}/`, { name: newName });
    setDevice(res.data);
  };

  const handleDelete = async () => {
    if (!confirm(`Delete ${device.name}? This cannot be undone.`)) return;
    await api.delete(`/devices/${id}/`);
    navigate('/');
  };

  if (loading) return <div style={{ padding: 24 }}>Loading…</div>;
  if (error) return (
    <div style={{ padding: 24 }}>
      <p>{error}</p>
      <Link to="/" style={{ color: '#60a5fa' }}>← Back to Dashboard</Link>
    </div>
  );

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <Link to="/" style={styles.backLink}>← Dashboard</Link>
        <h1 style={styles.title}>{device.name}</h1>
        <p style={styles.subtitle}>
          {room?.name} · <span style={{ color: device.is_on ? '#60a5fa' : '#94a3b8' }}>
            {device.is_on ? 'ON' : 'OFF'}
          </span>
        </p>
      </header>

      <div
        style={{
          ...styles.card,
          background: device.is_on ? '#1e3a8a' : '#1e293b',
          borderColor: device.is_on ? '#3b82f6' : '#334155',
        }}
      >
        <div style={styles.bigStatus}>
          {device.is_on ? '💡' : '🌑'}
        </div>
        <button
          onClick={handleToggle}
          style={{
            ...styles.toggleButton,
            background: device.is_on ? '#ef4444' : '#3b82f6',
          }}
        >
          {device.is_on ? 'Turn Off' : 'Turn On'}
        </button>
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Details</h3>
        <div style={styles.row}>
          <span style={styles.muted}>Kind</span>
          <span>{device.kind}</span>
        </div>
        <div style={styles.row}>
          <span style={styles.muted}>Room</span>
          <span>{room?.name}</span>
        </div>
        <div style={styles.row}>
          <span style={styles.muted}>Created</span>
          <span>{new Date(device.created_at).toLocaleDateString()}</span>
        </div>
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Rename</h3>
        <RenameField currentName={device.name} onRename={handleRename} />
      </div>

      <button onClick={handleDelete} style={styles.deleteButton}>
        Delete Device
      </button>
    </div>
  );
}

function RenameField({ currentName, onRename }) {
  const [name, setName] = useState(currentName);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (name === currentName || !name.trim()) return;
    setSaving(true);
    await onRename(name);
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} style={styles.renameForm}>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={styles.input}
      />
      <button
        type="submit"
        disabled={saving || name === currentName}
        style={styles.button}
      >
        {saving ? 'Saving…' : 'Save'}
      </button>
    </form>
  );
}

const styles = {
  page: {
    maxWidth: 600,
    margin: '0 auto',
    padding: 24,
  },
  header: {
    marginBottom: 24,
  },
  backLink: {
    color: '#60a5fa',
    fontSize: 13,
    textDecoration: 'none',
  },
  title: {
    margin: '8px 0 4px',
    fontSize: 28,
  },
  subtitle: {
    margin: 0,
    color: '#94a3b8',
    fontSize: 14,
  },
  card: {
    border: '1px solid',
    borderRadius: 12,
    padding: 32,
    textAlign: 'center',
    marginBottom: 24,
    transition: 'all 0.2s',
  },
  bigStatus: {
    fontSize: 64,
    marginBottom: 16,
  },
  toggleButton: {
    padding: '14px 32px',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontWeight: 600,
    fontSize: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 12,
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px 0',
    borderBottom: '1px solid #334155',
    fontSize: 14,
  },
  muted: {
    color: '#94a3b8',
  },
  renameForm: {
    display: 'flex',
    gap: 8,
  },
  input: {
    flex: 1,
    padding: '10px 12px',
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: 6,
    color: '#e2e8f0',
    outline: 'none',
  },
  button: {
    padding: '10px 16px',
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    fontWeight: 600,
  },
  deleteButton: {
    width: '100%',
    padding: '12px',
    background: '#7f1d1d',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    fontWeight: 600,
  },
};