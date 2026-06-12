import React from 'react';
import { LayoutDashboard, PlusCircle, Headphones } from 'lucide-react';

export default function Sidebar({ currentView, setView }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Headphones size={22} color="white" />
        </div>
        <span className="brand-name">SupportFlow</span>
      </div>

      <nav className="nav-menu">
        <button 
          onClick={() => setView('dashboard')}
          className={`nav-item ${currentView === 'dashboard' || currentView === 'detail' ? 'active' : ''}`}
        >
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </button>
        <button 
          onClick={() => setView('create')}
          className={`nav-item ${currentView === 'create' ? 'active' : ''}`}
        >
          <PlusCircle size={18} />
          <span>New Ticket</span>
        </button>
      </nav>
    </aside>
  );
}
