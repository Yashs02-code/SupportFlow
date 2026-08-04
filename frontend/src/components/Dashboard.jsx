import React, { useEffect, useState } from 'react';
import { fetchTickets, fetchMetrics } from '../api';
import useDebounce from '../hooks/useDebounce';
import { Search, Inbox, AlertCircle, RotateCw, CheckCircle, Ticket } from 'lucide-react';

export default function Dashboard({ onSelectTicket, onCreateClick }) {
  const [tickets, setTickets] = useState([]);
  const [metrics, setMetrics] = useState({ Total: 0, Open: 0, 'In Progress': 0, Closed: 0 });
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load metrics and tickets
  const loadData = async () => {
    try {
      setLoading(true);
      const [ticketsData, metricsData] = await Promise.all([
        fetchTickets({
          status: statusFilter === 'All' ? null : statusFilter,
          search: debouncedSearch
        }),
        fetchMetrics()
      ]);
      setTickets(ticketsData);
      setMetrics(metricsData);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Failed to load tickets. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = useDebounce(searchQuery, 350);

  useEffect(() => {
    // Fetch data when filter or debounced search query changes
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, debouncedSearch]);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  return (
    <div>
      {/* Metrics Banner */}
      <section className="stats-grid">
        <div className="stat-card total">
          <div className="stat-info">
            <h3>Total Tickets</h3>
            <span className="stat-val">{metrics.Total}</span>
          </div>
          <div className="stat-icon">
            <Inbox size={22} />
          </div>
        </div>
        <div className="stat-card open">
          <div className="stat-info">
            <h3>Open</h3>
            <span className="stat-val">{metrics.Open}</span>
          </div>
          <div className="stat-icon">
            <AlertCircle size={22} />
          </div>
        </div>
        <div className="stat-card progress">
          <div className="stat-info">
            <h3>In Progress</h3>
            <span className="stat-val">{metrics['In Progress']}</span>
          </div>
          <div className="stat-icon">
            <RotateCw size={22} />
          </div>
        </div>
        <div className="stat-card closed">
          <div className="stat-info">
            <h3>Closed</h3>
            <span className="stat-val">{metrics.Closed}</span>
          </div>
          <div className="stat-icon">
            <CheckCircle size={22} />
          </div>
        </div>
      </section>

      {/* Main Table Card */}
      <div className="card">
        <div className="section-header">
          <h1>Customer Support Tickets</h1>
          <button className="btn btn-primary" onClick={onCreateClick}>
            <Ticket size={18} />
            <span>Create Ticket</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="control-bar">
          <div className="search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by ID, customer name, email or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-group">
            {['All', 'Open', 'In Progress', 'Closed'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`filter-btn ${statusFilter === status ? 'active' : ''}`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Display Error Message */}
        {error && (
          <div style={{ color: 'var(--danger)', padding: '1rem', backgroundColor: 'var(--danger-bg)', borderRadius: 'var(--radius-sm)', marginBottom: '1.5rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            {error}
          </div>
        )}

        {/* Tickets Table / List */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-secondary)' }}>
            <RotateCw className="spin" size={32} style={{ animation: 'spin 1.5s linear infinite', marginBottom: '1rem' }} />
            <p>Retrieving tickets...</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="empty-state">
            <Inbox size={48} className="empty-icon" />
            <h3>No tickets found</h3>
            <p>We couldn't find any tickets matching your search query or filters.</p>
            {(searchQuery || statusFilter !== 'All') && (
              <button 
                className="btn btn-secondary" 
                style={{ marginTop: '1rem' }}
                onClick={() => { setSearchQuery(''); setStatusFilter('All'); }}
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="table-container">
            <table className="ticket-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Customer</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Created Date</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr
                    key={t.ticketId}
                    className="ticket-row"
                    onClick={() => onSelectTicket(t.ticketId)}
                  >
                    <td className="ticket-id-cell">{t.ticketId}</td>
                    <td>
                      <div>
                        <div style={{ fontWeight: '500' }}>{t.customerName}</div>
                        <div className="ticket-email">{t.customerEmail}</div>
                      </div>
                    </td>
                    <td>
                      <div className="ticket-subject" title={t.subject}>
                        {t.subject}
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge ${t.status.toLowerCase().replace(' ', '')}`}>
                        {t.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{formatDate(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Spinner animation definition */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
