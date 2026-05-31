import { useEffect, useState } from 'react';
import { CalendarDays, MapPin, Users, ArrowRight, Sparkles } from 'lucide-react';
import api from '../lib/api';
import { useToast } from '../hooks/useToast';

export default function Home() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState<string | null>(null);
  const [myEventIds, setMyEventIds] = useState<Set<string>>(new Set());
  const { show, ToastContainer } = useToast();
  const token = localStorage.getItem('token');

  useEffect(() => {
    api.get('/api/events')
      .then(res => setEvents(res.data))
      .finally(() => setLoading(false));

    if (token) {
      api.get('/api/my-registrations')
        .then(res => setMyEventIds(new Set(res.data.map((r: any) => r.event._id))));
    }
  }, []);

  const register = async (id: string) => {
    if (!token) { show('Please login to register for events', 'error'); return; }
    setRegistering(id);
    try {
      await api.post('/api/register', { eventId: id });
      setMyEventIds(prev => new Set([...prev, id]));
      show('Successfully registered! Check your dashboard for your ticket.', 'success');
    } catch (e: any) {
      show(e.response?.data?.error || 'Registration failed', 'error');
    } finally {
      setRegistering(null);
    }
  };

  return (
    <div className="container">
      <ToastContainer />
      <div className="hero">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '9999px', padding: '0.35rem 1rem', fontSize: '0.8rem', color: '#818cf8', marginBottom: '1.5rem', fontWeight: 600 }}>
          <Sparkles size={14} /> Smart Event Registration Portal
        </div>
        <h1 className="hero-title">Discover & Register<br />for Amazing Events</h1>
        <p className="hero-subtitle">Find the best tech conferences, hackathons, and networking events — all in one place.</p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <div className="spinner" style={{ width: 40, height: 40 }} />
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state card card-body">
          <div className="icon">📅</div>
          <p>No events available yet. Check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-3">
          {events.map(event => {
            const isRegistered = myEventIds.has(event._id);
            const spotsLeft = event.capacity;
            const isFull = spotsLeft === 0;

            return (
              <div key={event._id} className="card">
                {event.imageUrl ? (
                  <div className="card-img" style={{ backgroundImage: `url(${event.imageUrl})` }}>
                    <div style={{ height: '100%', background: 'linear-gradient(to top, rgba(10,15,30,0.8), transparent)', display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end', padding: '0.75rem' }}>
                      {isRegistered ? (
                        <span className="badge badge-success">✓ Registered</span>
                      ) : isFull ? (
                        <span className="badge badge-danger">Full</span>
                      ) : (
                        <span className="badge badge-info">Open</span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div style={{ height: '180px', background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>🎪</div>
                )}

                <div className="card-body">
                  <h3 className="event-title">{event.title}</h3>

                  <div className="event-card-meta"><CalendarDays size={14} />{new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</div>
                  <div className="event-card-meta"><MapPin size={14} />{event.location}</div>
                  <div className="event-card-meta"><Users size={14} />Capacity: {event.capacity}</div>

                  <p className="event-desc">{event.description}</p>

                  {isRegistered ? (
                    <button disabled className="btn btn-success btn-block">✓ Registered</button>
                  ) : isFull ? (
                    <button disabled className="btn btn-ghost btn-block">Event Full</button>
                  ) : (
                    <button
                      onClick={() => register(event._id)}
                      disabled={registering === event._id}
                      className="btn btn-primary btn-block"
                    >
                      {registering === event._id ? <><div className="spinner" />Registering…</> : <>Register Now <ArrowRight size={15} /></>}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
