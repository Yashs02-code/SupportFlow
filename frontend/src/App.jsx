import React from 'react';
import { Routes, Route, useNavigate, useParams } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import CreateTicket from './components/CreateTicket';
import TicketDetail from './components/TicketDetail';
import { Sparkles } from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function TicketDetailWrapper({ onShowToast }) {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  return <TicketDetail ticketId={ticketId} onBack={() => navigate('/')} onShowToast={onShowToast} />;
}

export default function App() {
  const navigate = useNavigate();

  const showToast = (message, type = 'success') => {
    if (type === 'error') toast.error(message);
    else toast.success(message);
  };

  const handleSelectTicket = (ticketId) => navigate(`/tickets/${ticketId}`);
  const handleCreateClick = () => navigate('/create');
  const handleCreateSuccess = (ticketId) => {
    showToast(`Ticket ${ticketId} created successfully!`, 'success');
    navigate(`/tickets/${ticketId}`);
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar currentView={null} setView={(v) => { if (v === 'create') navigate('/create'); else navigate('/'); }} />

      {/* Main Workspace */}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard onSelectTicket={handleSelectTicket} onCreateClick={handleCreateClick} />} />
          <Route path="/create" element={<CreateTicket onCancel={() => navigate('/')} onSubmitSuccess={handleCreateSuccess} onShowToast={showToast} />} />
          <Route path="/tickets/:ticketId" element={<TicketDetailWrapper onShowToast={showToast} />} />
        </Routes>
      </main>

      <ToastContainer position="top-right" autoClose={4000} />
    </div>
  );
}
