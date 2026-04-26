import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <Link to="/" style={styles.backLink}>← Dashboard</Link>
        <h1 style={styles.title}>Profile</h1>
      </header>

      <div style={styles.card}>
        <div style={styles.avatar}>
          {user?.username?.slice(0, 2).toUpperCase() || '??'}
        </div>
        <h2 style={styles.name}>{user?.username}</h2>
        <p style={styles.email}>{user?.email || 'No email'}</p>

        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Account</h3>
          <div style={styles.row}>
            <span style={styles.muted}>Username</span>
            <span>{user?.username}</span>
          </div>
          <div style={styles.row}>
            <span style={styles.muted}>Email</span>
            <span>{user?.email || '—'}</span>
          </div>
          <div style={styles.row}>
            <span style={styles.muted}>User ID</span>
            <span>{user?.id}</span>
          </div>
        </div>

        <button onClick={handleLogout} style={styles.signOutButton}>
          Sign Out
        </button>
      </div>
    </div>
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
    margin: '8px 0 0',
    fontSize: 24,
  },
  card: {
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: 12,
    padding: 32,
    textAlign: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: '50%',
    background: '#3b82f6',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 28,
    fontWeight: 700,
    margin: '0 auto 16px',
  },
  name: {
    margin: '0 0 4px',
    fontSize: 22,
  },
  email: {
    margin: 0,
    color: '#94a3b8',
    fontSize: 14,
  },
  section: {
    marginTop: 32,
    textAlign: 'left',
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
  signOutButton: {
    marginTop: 24,
    width: '100%',
    padding: '12px',
    background: '#7f1d1d',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    fontWeight: 600,
  },
};