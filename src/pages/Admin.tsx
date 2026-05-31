import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, Trash2, Download, Users, X, Calendar,
  MapPin, BarChart2, Shield, Loader
} from 'lucide-react';
import api from '../lib/api';
import { useToast } from '../hooks/useToast';

type Tab = 'overview' | 'events' | 'create';

export default function Admin() {
  const navigate = useNavigate();
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  // Auth guard
  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      navigate('/');
    }
  }, []);

  const [tab, setTab] = useState<Tab>('overview');
  const [events, setEvents] = useState<any[]>([]);
  const [totalRegs, setTotalRegs] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [regsLoading, setRegsLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const { show, ToastContainer } = useToast();

  const [formData, setFormData] = useState({
    title: '', description: '', date: '', location: '', capacity: '100', imageUrl: ''
  });

  const fetchAll = async () => {
    setLoading(true);
    try {
      const evRes = await api.get('/api/events');
      setEvents(evRes.data);

      // Tally registrations across all events
      const regsPromises = evRes.data.map((e: any) =>
        api.get(`/api/admin/events/${e._id}/registrations`).then(r => r.data.length).catch(() => 0)
      );
      const counts = await Promise.all(regsPromises);
      setTotalRegs(counts.reduce((a, b) => a + b, 0));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const fetchRegistrations = async (event: any) => {
    setSelectedEvent(event);
    setRegsLoading(true);
    try {
      const res = await api.get(`/api/admin/events/${event._id}/registrations`);
      setRegistrations(res.data);
    } catch {
      show('Failed to load registrations', 'error');
    } finally {
      setRegsLoading(false);
    }
  };

  const createEvent = async (e: any) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      await api.post('/api/events', { ...formData, capacity: Number(formData.capacity) });
      setFormData({ title: '', description: '', date: '', location: '', capacity: '100', imageUrl: '' });
      show('Event created successfully!', 'success');
      await fetchAll();
      setTab('events');
    } catch (err: any) {
      show(err.response?.data?.error || 'Failed to create event', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const deleteEvent = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"? This will also remove all registrations.`)) return;
    try {
      await api.delete(`/api/events/${id}`);
      show('Event deleted successfully', 'success');
      if (selectedEvent?._id === id) setSelectedEvent(null);
      await fetchAll();
    } catch {
      show('Failed to delete event', 'error');
    }
  };

  const deleteRegistration = async (regId: string) => {
    if (!window.confirm('Remove this registration?')) return;
    try {
      await api.delete(`/api/admin/registrations/${regId}`);
      setRegistrations(prev => prev.filter(r => r._id !== regId));
      setTotalRegs(t => t - 1);
      show('Registration removed', 'success');
    } catch {
      show('Failed to remove registration', 'error');
    }
  };

  const downloadCSV = async (eventId: string, title: string) => {
    try {
      const res = await api.get(`/api/admin/events/${eventId}/csv`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `${title}_registrations.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      show('CSV downloaded!', 'success');
    } catch {
      show('Failed to download CSV', 'error');
    }
  };

  if (!user || user.role !== 'ADMIN') return null;

  return (
    <div className="container">
      <ToastContainer />

      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Shield size={28} /> Admin Dashboard
          </h1>
          <p className="page-subtitle">Manage events, registrations, and platform analytics.</p>
        </div>
        <button onClick={() => setTab('create')} className="btn btn-primary">
          <Plus size={16} /> New Event
        </button>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {(['overview', 'events', 'create'] as Tab[]).map(t => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'overview' && <><BarChart2 size={14} /> Overview</>}
            {t === 'events' && <><Calendar size={14} /> Events</>}
            {t === 'create' && <><Plus size={14} /> Create Event</>}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div>
          <div className="grid grid-3" style={{ marginBottom: '2rem' }}>
            <div className="stat-card">
              <div className="stat-value" style={{ background: 'linear-gradient(135deg, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {loading ? '—' : events.length}
              </div>
              <div className="stat-label">Total Events</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ background: 'linear-gradient(135deg, #34d399, #10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {loading ? '—' : totalRegs}
              </div>
              <div className="stat-label">Total Registrations</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ background: 'linear-gradient(135deg, #fb923c, #ef4444)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {loading ? '—' : events.filter(e => new Date(e.date) > new Date()).length}
              </div>
              <div className="stat-label">Upcoming Events</div>
            </div>
          </div>

          <h3 style={{ fontWeight: 700, marginBottom: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '0.05em' }}>Recent Events</h3>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Date</th>
                  <th>Location</th>
                  <th>Capacity</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}><Loader size={20} className="spinner" /></td></tr>
                ) : events.slice(0, 5).map(ev => (
                  <tr key={ev._id}>
                    <td style={{ fontWeight: 600 }}>{ev.title}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{new Date(ev.date).toLocaleDateString()}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{ev.location}</td>
                    <td><span className="badge badge-info">{ev.capacity}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button className="btn btn-info btn-sm" onClick={() => { fetchRegistrations(ev); setTab('events'); }}>
                          <Users size={12} />
                        </button>
                        <button className="btn btn-success btn-sm" onClick={() => downloadCSV(ev._id, ev.title)}>
                          <Download size={12} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteEvent(ev._id, ev.title)}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EVENTS TAB */}
      {tab === 'events' && (
        <div style={{ display: 'grid', gridTemplateColumns: selectedEvent ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
          {/* Events List */}
          <div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Event Title</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map(ev => (
                    <tr key={ev._id} style={{ cursor: 'pointer', background: selectedEvent?._id === ev._id ? 'rgba(99,102,241,0.08)' : undefined }}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{ev.title}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <MapPin size={11} />{ev.location}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                        {new Date(ev.date).toLocaleDateString()}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button className="btn btn-info btn-sm" onClick={() => fetchRegistrations(ev)} title="View Registrations">
                            <Users size={12} /> View
                          </button>
                          <button className="btn btn-success btn-sm" onClick={() => downloadCSV(ev._id, ev.title)} title="Export CSV">
                            <Download size={12} />
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteEvent(ev._id, ev.title)} title="Delete">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Registrations Panel */}
          {selectedEvent && (
            <div className="card card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ fontWeight: 700 }}>{selectedEvent.title}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Registrations ({registrations.length})</p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-success btn-sm" onClick={() => downloadCSV(selectedEvent._id, selectedEvent.title)}>
                    <Download size={13} /> CSV
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setSelectedEvent(null)}><X size={14} /></button>
                </div>
              </div>

              {regsLoading ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}><div className="spinner" /></div>
              ) : registrations.length === 0 ? (
                <div className="empty-state">
                  <div className="icon" style={{ fontSize: '2rem' }}>👤</div>
                  <p>No registrations yet for this event.</p>
                </div>
              ) : (
                <div style={{ overflowY: 'auto', maxHeight: '500px' }}>
                  {registrations.map(reg => (
                    <div key={reg._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{reg.user?.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{reg.user?.email}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                          Registered: {new Date(reg.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <button className="btn btn-danger btn-sm" onClick={() => deleteRegistration(reg._id)}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* CREATE TAB */}
      {tab === 'create' && (
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
          <div className="card card-body">
            <h2 style={{ fontWeight: 700, fontSize: '1.3rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={20} color="#818cf8" /> Create New Event
            </h2>
            <form onSubmit={createEvent}>
              <div className="form-group">
                <label className="form-label">Event Title *</label>
                <input className="input" placeholder="e.g. Global Tech Summit 2026" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="input" placeholder="Describe the event..." rows={4} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required />
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Date & Time *</label>
                  <input className="input" type="datetime-local" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Capacity *</label>
                  <input className="input" type="number" placeholder="100" min="1" value={formData.capacity} onChange={e => setFormData({ ...formData, capacity: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Location *</label>
                <input className="input" placeholder="e.g. San Francisco, CA" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Cover Image URL <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(Optional)</span></label>
                <input className="input" type="url" placeholder="https://images.unsplash.com/..." value={formData.imageUrl} onChange={e => setFormData({ ...formData, imageUrl: e.target.value })} />
                {formData.imageUrl && (
                  <div style={{ marginTop: '0.5rem', borderRadius: 8, overflow: 'hidden', height: '120px', backgroundImage: `url(${formData.imageUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', border: '1px solid var(--border)' }} />
                )}
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="button" className="btn btn-ghost btn-lg" style={{ flex: 1 }} onClick={() => setTab('events')}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-lg" style={{ flex: 2 }} disabled={formLoading}>
                  {formLoading ? <><div className="spinner" />Creating…</> : <><Plus size={16} />Create Event</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
