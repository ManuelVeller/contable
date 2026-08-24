import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import TimeLoggerModule from './components/TimeLoggerModule';
import AreaKanbanBacklog from './components/AreaKanbanBacklog';
import TeamDirectoryNotes from './components/TeamDirectoryNotes';

export default function App() {
  // Read initial path for route navigation (e.g. /laboral -> 'laboral')
  const initialPath = window.location.pathname.replace('/', '') || 'impositiva';

  // Area state ('impositiva', 'laboral', 'contable')
  const [activeArea, setActiveArea] = useState(
    ['impositiva', 'laboral', 'contable'].includes(initialPath) ? initialPath : 'impositiva'
  );

  // SubTab state ('hours', 'kanban', 'team')
  const [activeSubTab, setActiveSubTab] = useState('hours');

  // Profiles & Active User (Allows testing permissions/roles)
  const [profiles, setProfiles] = useState([
    { id: 'u1', email: 'valeria.gomez@estudiocontable.com', full_name: 'Dra. Valeria Gómez', role: 'socio', default_area: 'impositiva', avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', notes: 'Supervisora de AFIP' },
    { id: 'u2', email: 'martin.peralta@estudiocontable.com', full_name: 'Lic. Martín Peralta', role: 'rrhh', default_area: 'laboral', avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150', notes: 'Líder de Sueldos UOCRA' },
    { id: 'u3', email: 'carlos.benitez@estudiocontable.com', full_name: 'Carlos Benítez', role: 'senior', default_area: 'contable', avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', notes: 'Especialista en Balances' },
    { id: 'u4', email: 'sofia.martinez@estudiocontable.com', full_name: 'Sofia Martínez', role: 'junior', default_area: 'impositiva', avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150', notes: 'Analista de Ingresos Brutos' }
  ]);

  const [currentUser, setCurrentUser] = useState(profiles[2]);
  const [clients, setClients] = useState([]);
  const [selectedDate, setSelectedDate] = useState('2026-08-24');
  const [stats, setStats] = useState(null);
  const [tempoData, setTempoData] = useState(null);

  // Sync with browser navigation
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.replace('/', '');
      if (['impositiva', 'laboral', 'contable'].includes(path)) {
        setActiveArea(path);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Fetch initial data
  useEffect(() => {
    fetch('/api/profiles')
      .then(res => res.json())
      .then(data => {
        if (data.profiles && data.profiles.length > 0) {
          setProfiles(data.profiles);
          setCurrentUser(data.profiles[2] || data.profiles[0]);
        }
      })
      .catch(err => console.error(err));

    fetch('/api/clients')
      .then(res => res.json())
      .then(data => {
        if (data.clients) setClients(data.clients);
      })
      .catch(err => console.error(err));
  }, []);

  // Fetch Dashboard Stats & Tempo Logs
  const loadDashboardData = () => {
    if (!currentUser) return;

    fetch(`/api/dashboard/stats?user_id=${currentUser.id}&month=2026-08`)
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error(err));

    fetch(`/api/time/tempo?user_id=${currentUser.id}&date=${selectedDate}`)
      .then(res => res.json())
      .then(data => setTempoData(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    loadDashboardData();
  }, [currentUser.id, selectedDate]);

  // Tempo Actions
  const handleAddLog = (newLog) => {
    fetch('/api/time/tempo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newLog, user_id: currentUser.id })
    })
      .then(res => res.json())
      .then(() => loadDashboardData());
  };

  const handleDeleteLog = (id) => {
    fetch(`/api/time/tempo/${id}`, { method: 'DELETE' })
      .then(res => res.json())
      .then(() => loadDashboardData());
  };

  // Save Team Member Notes
  const handleSaveNotes = (userId, notesText) => {
    fetch('/api/people/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, notes: notesText })
    })
      .then(res => res.json())
      .then(data => {
        if (data.profile) {
          setProfiles(prev => prev.map(p => p.id === userId ? { ...p, notes: notesText } : p));
        }
      });
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900 font-sans antialiased">
      {/* Header en Tema Blanco con Dropdown Unificado y Segmented Control */}
      <Navbar
        activeArea={activeArea}
        setActiveArea={setActiveArea}
        activeSubTab={activeSubTab}
        setActiveSubTab={setActiveSubTab}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        profiles={profiles}
      />

      {/* Main Layout */}
      <main className="max-w-[1360px] mx-auto p-6 flex flex-col gap-6">
        {/* Render Active Module */}
        {activeSubTab === 'hours' && (
          <TimeLoggerModule
            tempoData={tempoData}
            stats={stats}
            onAddLog={handleAddLog}
            onDeleteLog={handleDeleteLog}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            activeArea={activeArea}
          />
        )}

        {activeSubTab === 'kanban' && (
          <AreaKanbanBacklog
            activeArea={activeArea}
            profiles={profiles}
            clients={clients}
          />
        )}

        {activeSubTab === 'team' && (
          <TeamDirectoryNotes
            activeArea={activeArea}
            profiles={profiles}
            onSaveNotes={handleSaveNotes}
          />
        )}
      </main>
    </div>
  );
}
