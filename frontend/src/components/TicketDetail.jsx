import React, { useEffect, useState } from 'react';
import { fetchTicketDetails, updateTicket } from '../api';
import { ArrowLeft, User, Mail, Calendar, Clock, MessageSquare, Plus, RotateCw } from 'lucide-react';

export default function TicketDetail({ ticketId, onBack, onShowToast }) {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newNote, setNewNote] = useState('');
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const loadTicket = async () => {
    try {
      setLoading(true);
      const data = await fetchTicketDetails(ticketId);
      setTicket(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to load ticket details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTicket();
  }, [ticketId]);

  const handleStatusChange = async (newStatus) => {
    if (newStatus === ticket.status) return;

    setIsUpdatingStatus(true);
    try {
      await updateTicket(ticketId, { status: newStatus });
      setTicket(prev => ({ ...prev, status: newStatus, updatedAt: new Date().toISOString() }));
      onShowToast(`Ticket status updated to ${newStatus}`, 'success');
    } catch (err) {
      console.error(err);
      onShowToast('Failed to update status', 'error');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    setIsSubmittingNote(true);
    try {
      const result = await updateTicket(ticketId, { note: newNote });
      const nowString = result.updatedAt || new Date().toISOString();

      // Update local state by appending note
      const addedNote = {
        text: newNote.trim(),
        createdAt: nowString
      };

      setTicket(prev => ({
        ...prev,
        updatedAt: nowString,
        notes: [...(prev.notes || []), addedNote]
      }));

      setNewNote('');
      onShowToast('Internal note added successfully', 'success');
    } catch (err) {
      console.error(err);
      onShowToast('Failed to add note', 'error');
    } finally {
      setIsSubmittingNote(false);
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '6rem 0', color: 'var(--text-secondary)' }}>
        <RotateCw className="spin" size={32} style={{ animation: 'spin 1.5s linear infinite', marginBottom: '1rem' }} />
        <p>Loading ticket details...</p>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div>
        <div className="breadcrumb" onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem', color: 'var(--text-secondary)' }}>
          <p style={{ color: 'var(--danger)', fontSize: '1.1rem', marginBottom: '1rem' }}>{error || 'Ticket not found'}</p>
          <button className="btn btn-secondary" onClick={onBack}>Return to Dashboard</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumb Navigation */}
      <div className="breadcrumb" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Dashboard</span>
      </div>

      <div className="detail-grid">
        {/* Left Column: Ticket Details */}
        <div className="card">
          <div className="ticket-main-header">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                <span className="text-accent" style={{ fontFamily: 'var(--font-header)', fontWeight: '700', fontSize: '1.2rem' }}>
                  {ticket.ticketId}
                </span>
                <h1 style={{ marginTop: '0.25rem', fontFamily: 'var(--font-header)', fontSize: '1.6rem', fontWeight: '700', lineHeight: '1.3' }}>
                  {ticket.subject}
                </h1>
              </div>
              <span className={`status-badge ${ticket.status.toLowerCase().replace(' ', '')}`} style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
                {ticket.status}
              </span>
            </div>

            <div className="ticket-meta-info">
                <span className="meta-item">
                <Calendar size={14} />
                <span>Created {formatDate(ticket.createdAt)}</span>
              </span>
              {ticket.createdAt !== ticket.updatedAt && (
                <span className="meta-item">
                  <Clock size={14} />
                  <span>Updated {formatDate(ticket.updatedAt)}</span>
                </span>
              )}
            </div>
          </div>

          {/* Description Section */}
          <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
              Description
            </h3>
            <div className="ticket-body">{ticket.description}</div>
          </div>

          {/* Customer Profile Card */}
          <div>
            <h3 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
              Customer Information
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'rgba(255, 255, 255, 0.02)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div className="flex-align" style={{ color: 'var(--text-primary)' }}>
                <User size={16} className="text-accent" />
                <span style={{ fontWeight: '500' }}>{ticket.customerName}</span>
              </div>
              <div className="flex-align" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                <Mail size={16} className="text-accent" />
                <a href={`mailto:${ticket.customerEmail}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                  {ticket.customerEmail}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Status Controls & Comments */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Status Operations Card */}
          <div className="card">
            <h3 className="card-title">Manage Status</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
              {['Open', 'In Progress', 'Closed'].map((status) => (
                <button
                  key={status}
                  disabled={isUpdatingStatus}
                  onClick={() => handleStatusChange(status)}
                  className={`btn ${ticket.status === status ? 'btn-primary' : 'btn-secondary'}`}
                  style={{
                    padding: '0.65rem 0.5rem',
                    justifyContent: 'center',
                    fontSize: '0.85rem',
                    boxShadow: ticket.status === status ? '0 4px 12px var(--primary-glow)' : 'none',
                    opacity: isUpdatingStatus ? 0.7 : 1
                  }}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Timeline & Notes Card */}
          <div className="card" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MessageSquare size={18} className="text-accent" />
              <span>Timeline & Notes ({ticket.notes ? ticket.notes.length : 0})</span>
            </h3>

            {/* Note History List */}
            <div className="comment-timeline" style={{ flexGrow: 1 }}>
              {(!ticket.notes || ticket.notes.length === 0) ? (
                <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  No internal notes added yet.
                </div>
              ) : (
                ticket.notes.map((note, index) => (
                  <div key={index} className="comment-bubble">
                    <div className="comment-header">
                      <span className="comment-user">Support Agent</span>
                      <span>{formatDate(note.createdAt)}</span>
                    </div>
                    <div className="comment-text">{note.text}</div>
                  </div>
                ))
              )}
            </div>

            {/* Add Note Form */}
            <form onSubmit={handleAddNote} style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: '80px', padding: '0.75rem', fontSize: '0.9rem' }}
                  placeholder="Add an internal note or comment..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  disabled={isSubmittingNote}
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
                disabled={!newNote.trim() || isSubmittingNote}
              >
                <Plus size={16} />
                <span>{isSubmittingNote ? 'Adding note...' : 'Add Internal Note'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
