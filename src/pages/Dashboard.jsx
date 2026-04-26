import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [rooms, setRooms] = useState([]);
  const [devices, setDevices] = useState([]);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  // Forms
  const [newRoomName, setNewRoomName] = useState('');
  const [newDevice, setNewDevice] = useState({ name: '', kind: 'light', room: '' });

  // LLM command bar
  const [command, setCommand] = useState('');
  const [commandResult, setCommandResult] = useState(null);
  const [commandRunning, setCommandRunning] = useState(false);

  const loadData = async () => {
    const [roomsRes, devicesRes, weatherRes] = await Promise.all([
      api.get('/rooms/'),
      api.get('/devices/'),
      api.get('/weather/').catch(() => ({ data: null })),
    ]);
    setRooms(roomsRes.data);
    setDevices(devicesRes.data);
    setWeather(weatherRes.data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggle = async (device) => {
    const res = await api.patch(`/devices/${device.id}/`, { is_on: !device.is_on });
    setDevices((prev) => prev.map((d) => (d.id === device.id ? res.data : d)));
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    const res = await api.post('/rooms/', { name: newRoomName });
    setRooms((prev) => [...prev, res.data]);
    setNewRoomName('');
  };

  const handleCreateDevice = async (e) => {
    e.preventDefault();
    if (!newDevice.name.trim() || !newDevice.room) return;
    const res = await api.post('/devices/', {
      name: newDevice.name,
      kind: newDevice.kind,
      room: Number(newDevice.room),
      is_on: false,
    });
    setDevices((prev) => [...prev, res.data]);
    setNewDevice({ name: '', kind: 'light', room: '' });
  };

  const handleCommand = async (e) => {
    e.preventDefault();
    if (!command.trim()) return;
    setCommandRunning(true);
    setCommandResult(null);
    try {
      const res = await api.post('/assistant/command/', { message: command });
      setCommandResult({ ok: true, data: res.data });
      // Reload devices so the UI reflects the change
      const devicesRes = await api.get('/devices/');
      setDevices(devicesRes.data);
    } catch (err) {
      setCommandResult({ ok: false, error: err.response?.data || 'Request failed' });
    } finally {
      setCommandRunning(false);
      setCommand('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) return <div style={{ padding: 24 }}>Loading…</div>;

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>HomeSync</h1>
        <div style={styles.headerRight}>
          {weather && (
            <span style={styles.weather}>
              🌡️ {Math.round(weather.temperature)}°{weather.unit}
            </span>
          )}
          <Link to="/profile" style={styles.link}>
            {user?.username}
          </Link>
          <button onClick={handleLogout} style={styles.smallButton}>Logout</button>
        </div>
      </header>

      {/* LLM Command Bar */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Voice command</h2>
        <form onSubmit={handleCommand} style={styles.commandForm}>
          <input
            type="text"
            placeholder='Try: "turn off the kitchen light"'
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            style={styles.commandInput}
          />
          <button type="submit" disabled={commandRunning} style={styles.button}>
            {commandRunning ? 'Thinking…' : 'Send'}
          </button>
        </form>
        {commandResult && (
          <div style={commandResult.ok ? styles.successBox : styles.errorBox}>
            {commandResult.ok
              ? `✓ ${commandResult.data.action} → ${commandResult.data.device?.name || 'no match'}`
              : `✗ ${JSON.stringify(commandResult.error)}`}
          </div>
        )}
      </section>

      {/* Rooms */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Rooms</h2>
        <div style={styles.grid}>
          {rooms.map((room) => (
            <div key={room.id} style={styles.roomCard}>
              <strong>{room.name}</strong>
              <span style={styles.muted}>
                {devices.filter((d) => d.room === room.id).length} devices
              </span>
            </div>
          ))}
        </div>
        <form onSubmit={handleCreateRoom} style={styles.inlineForm}>
          <input
            placeholder="New room name"
            value={newRoomName}
            onChange={(e) => setNewRoomName(e.target.value)}
            style={styles.input}
          />
          <button type="submit" style={styles.button}>Add Room</button>
        </form>
      </section>

      {/* Devices */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Devices</h2>
        {devices.length === 0 && <p style={styles.muted}>No devices yet.</p>}
        <div style={styles.grid}>
          {devices.map((device) => {
            const room = rooms.find((r) => r.id === device.room);
            return (
              <div
                key={device.id}
                style={{
                  ...styles.deviceCard,
                  background: device.is_on ? '#1e3a8a' : '#1e293b',
                  borderColor: device.is_on ? '#3b82f6' : '#334155',
                }}
              >
                <div>
                  <strong>{device.name}</strong>
                  <div style={styles.muted}>
                    {room?.name} · {device.kind}
                  </div>
                </div>
                <div style={styles.deviceControls}>
                  <button
                    onClick={() => handleToggle(device)}
                    style={{
                      ...styles.toggleButton,
                      background: device.is_on ? '#3b82f6' : '#475569',
                    }}
                  >
                    {device.is_on ? 'ON' : 'OFF'}
                  </button>
                  <Link to={`/devices/${device.id}`} style={styles.link}>
                    Details →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {rooms.length > 0 && (
          <form onSubmit={handleCreateDevice} style={styles.inlineForm}>
            <input
              placeholder="Device name"
              value={newDevice.name}
              onChange={(e) => setNewDevice({ ...newDevice, name: e.target.value })}
              style={styles.input}
            />
            <select
              value={newDevice.kind}
              onChange={(e) => setNewDevice({ ...newDevice, kind: e.target.value })}
              style={styles.input}
            >
              <option value="light">Light</option>
              <option value="ac">AC</option>
              <option value="fan">Fan</option>
              <option value="tv">TV</option>
              <option value="lock">Lock</option>
            </select>
            <select
              value={newDevice.room}
              onChange={(e) => setNewDevice({ ...newDevice, room: e.target.value })}
              style={styles.input}
              required
            >
              <option value="">Select room…</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
            <button type="submit" style={styles.button}>Add Device</button>
          </form>
        )}
      </section>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: 1100,
    margin: '0 auto',
    padding: 24,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottom: '1px solid #334155',
  },
  headerRight: {
    display: 'flex',
    gap: 16,
    alignItems: 'center',
  },
  title: {
    margin: 0,
    fontSize: 24,
  },
  weather: {
    color: '#94a3b8',
    fontSize: 14,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 16,
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: 12,
  },
  roomCard: {
    padding: 16,
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: 8,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  deviceCard: {
    padding: 16,
    border: '1px solid',
    borderRadius: 8,
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    transition: 'all 0.2s',
  },
  deviceControls: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleButton: {
    padding: '8px 16px',
    border: 'none',
    borderRadius: 6,
    color: '#fff',
    fontWeight: 600,
    minWidth: 60,
  },
  inlineForm: {
    display: 'flex',
    gap: 8,
    marginTop: 16,
    flexWrap: 'wrap',
  },
  input: {
    padding: '8px 12px',
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: 6,
    color: '#e2e8f0',
    outline: 'none',
    flex: 1,
    minWidth: 120,
  },
  button: {
    padding: '8px 16px',
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    fontWeight: 600,
  },
  smallButton: {
    padding: '6px 12px',
    background: '#475569',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    fontSize: 13,
  },
  commandForm: {
    display: 'flex',
    gap: 8,
  },
  commandInput: {
    flex: 1,
    padding: '10px 14px',
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: 6,
    color: '#e2e8f0',
    outline: 'none',
  },
  successBox: {
    marginTop: 12,
    padding: 10,
    background: '#14532d',
    borderRadius: 6,
    fontSize: 13,
  },
  errorBox: {
    marginTop: 12,
    padding: 10,
    background: '#7f1d1d',
    borderRadius: 6,
    fontSize: 13,
  },
  muted: {
    color: '#94a3b8',
    fontSize: 13,
  },
  link: {
    color: '#60a5fa',
    fontSize: 13,
    textDecoration: 'none',
  },
};