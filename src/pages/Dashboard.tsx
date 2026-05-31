import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QRCode } from 'react-qr-code';
import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import api from '../lib/api';

export default function Dashboard() {
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [qrModal, setQrModal] = useState<any | null>(null);
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    api.get('/api/my-registrations')
      .then(res => setRegistrations(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (!user) return null;

  return (
    <div className="container">
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">My Dashboard</h1>
          <p className="page-subtitle">Welcome back, <strong style={{ color: 'white' }}>{user.name}</strong>! Here are your event tickets.</p>
        </div>
        <span className={`badge ${user.role === 'ADMIN' ? 'badge-purple' : 'badge-info'}`} style={{ fontSize: '0.85rem', padding: '0.4rem 1rem' }}>
          {user.role === 'ADMIN' ? '👑 Admin' : '👤 Member'}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-3" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-value" style={{ background: 'linear-gradient(135deg, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{registrations.length}</div>
          <div className="stat-label">Events Registered</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ background: 'linear-gradient(135deg, #34d399, #10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {registrations.filter(r => new Date(r.event?.date) > new Date()).length}
          </div>
          <div className="stat-label">Upcoming Events</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ background: 'linear-gradient(135deg, #fb923c, #ef4444)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {registrations.filter(r => new Date(r.event?.date) <= new Date()).length}
          </div>
          <div className="stat-label">Past Events</div>
        </div>
      </div>

      {/* Tickets */}
      <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        🎫 My Tickets
      </h2>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" style={{ width: 36, height: 36 }} /></div>
      ) : registrations.length === 0 ? (
        <div className="card card-body empty-state">
          <div className="icon"><Ticket /></div>
          <p style={{ marginBottom: '1rem' }}>You haven't registered for any events yet.</p>
          <Link to="/" className="btn btn-primary">Browse Events</Link>
        </div>
      ) : (
        <div className="grid grid-2">
          {registrations.map(reg => {
            if (!reg.event) return null;
            const isPast = new Date(reg.event.date) <= new Date();
            return (
              <div key={reg._id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{
                  background: isPast
                    ? 'linear-gradient(135deg, rgba(71,85,105,0.6), rgba(51,65,85,0.6))'
                    : 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))',
                  padding: '1.5rem',
                  borderBottom: '1px solid var(--border)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' }}>{reg.event.title}</h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                        <CalendarDays size={13} />{new Date(reg.event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        <MapPin size={13} />{reg.event.location}
                      </div>
                    </div>
                    <span className={`badge ${isPast ? 'badge-warning' : 'badge-success'}`}>
                      {isPast ? '✓ Attended' : '✓ Confirmed'}
                    </span>
                  </div>
                </div>
                <div style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Ticket ID: <code style={{ color: '#818cf8', fontSize: '0.75rem' }}>{reg._id.slice(-8).toUpperCase()}</code>
                  </div>
                  <button onClick={() => setQrModal(reg)} className="btn btn-info btn-sm">
                    <Ticket size={13} /> QR Ticket
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* QR Modal */}
      {qrModal && (
        <div className="modal-overlay" onClick={() => setQrModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center' }}>
              <h2 className="modal-title">🎫 Event Ticket</h2>
              <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>{qrModal.event.title}</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                {new Date(qrModal.event.date).toLocaleDateString()} — {qrModal.event.location}
              </p>
              <div style={{ background: 'white', padding: '1.5rem', borderRadius: 12, display: 'inline-block', marginBottom: '1.5rem' }}>
                <QRCode value={`TICKET:${qrModal._id}`} size={180} />
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '1.5rem' }}>
                Show this QR code at the event entrance
              </p>
              <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 8, padding: '0.75rem', marginBottom: '1.5rem', fontSize: '0.8rem', color: '#a5b4fc', fontFamily: 'monospace' }}>
                ID: {qrModal._id.toUpperCase()}
              </div>
              <button className="btn btn-primary btn-block" onClick={() => setQrModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
