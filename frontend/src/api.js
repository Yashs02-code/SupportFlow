import axios from 'axios';

const api = axios.create({ baseURL: '/api', headers: { 'Content-Type': 'application/json' } });

export async function fetchTickets(filters = {}) {
  const params = {};
  if (filters.status && filters.status !== 'All') params.status = filters.status;
  if (filters.search) params.search = filters.search;
  const res = await api.get('/tickets', { params });
  return res.data;
}

export async function fetchTicketDetails(ticketId) {
  try {
    const res = await api.get(`/tickets/${ticketId}`);
    return res.data;
  } catch (err) {
    if (err.response && err.response.status === 404) throw new Error('Ticket not found');
    throw new Error('Failed to fetch ticket details');
  }
}

export async function fetchMetrics() {
  const res = await api.get('/tickets/metrics');
  return res.data;
}

export async function createTicket(ticketData) {
  try {
    const res = await api.post('/tickets', ticketData);
    return res.data;
  } catch (err) {
    const error = err.response?.data?.error || (err.response?.data?.errors ? err.response.data.errors.map(e=>e.msg).join(', ') : err.message);
    throw new Error(error || 'Failed to create ticket');
  }
}

export async function updateTicket(ticketId, updateData) {
  try {
    const res = await api.put(`/tickets/${ticketId}`, updateData);
    return res.data;
  } catch (err) {
    const error = err.response?.data?.error || err.message;
    throw new Error(error || 'Failed to update ticket');
  }
}
