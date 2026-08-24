import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import UserProfileSidebar from './components/UserProfileSidebar';
import TimeLoggerModule from './components/TimeLoggerModule';
import AreaKanbanBacklog from './components/AreaKanbanBacklog';
import UserWorkCalendar from './components/UserWorkCalendar';
import TeamDirectoryNotes from './components/TeamDirectoryNotes';
import AdminDashboardView from './components/AdminDashboardView';
import AdminObjectivesView from './components/AdminObjectivesView';
import UserObjectivesKanban from './components/UserObjectivesKanban';

export default function App() {
  const initialPath = window.location.pathname.replace('/', '') || 'impositiva';

  const [activeArea, setActiveArea] = useState(
    ['impositiva', 'laboral', 'contable'].includes(initialPath) ? initialPath : 'impositiva'
  );

  const [activeSubTab, setActiveSubTab] = useState('hours'); // 'hours', 'kanban', 'calendar', 'team', 'objectives_user', 'objectives_admin', 'admin'

  const [profiles, setProfiles] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [clients, setClients] = useState([]);
  const [selectedDate, setSelectedDate] = useState('2026-08-24');
  const [stats, setStats] = useState(null);
  const [tempoData, setTempoData] = useState(null);

  // Sync route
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

  // Fetch profiles
  useEffect(() => {
    fetch('/api/profiles')
      .then(res => res.json())
      .then(data => {
        if (data.profiles && data.profiles.length > 0) {
          setProfiles(data.profiles);
          setCurrentUser(data.profiles[8] || data.profiles[0]);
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
  }, [currentUser?.id, selectedDate]);

  const handleClockRangeSubmit = ({ clock_in, clock_out }) => {
    if (!currentUser) return;
    fetch('/api/time/clock-range', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: currentUser.id,
        date: selectedDate,
        clock_in,
        clock_out
      })
    })
      .then(res => res.json())
      .then(() => loadDashboardData());
  };

  const handleAddLog = (newLog) => {
    if (!currentUser) return;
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

  if (!currentUser) {
    return <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center text-slate-500 font-sans text-xs">Cargando sistema...</div>;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900 font-sans antialiased">
      {/* Header Fijo con navegación completa */}
      <Navbar
        activeArea={activeArea}
        setActiveArea={setActiveArea}
        activeSubTab={activeSubTab}
        setActiveSubTab={setActiveSubTab}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        profiles={profiles}
      />

      {/* Main Layout con Sidebar a la Izquierda y Navegación Completa a la Derecha */}
      <main className="max-w-[1400px] mx-auto p-6 flex flex-col lg:flex-row gap-6 items-start">
        {/* PANEL IZQUIERDO: Foto, Nombre, Apellido, Rol y Fichador */}
        <UserProfileSidebar
          currentUser={currentUser}
          onClockRangeSubmit={handleClockRangeSubmit}
          todayEntry={stats?.today_entry}
        />

        {/* ÁREA PRINCIPAL CON NAVEGACIÓN RESTAURADA */}
        <section className="flex-1 w-full min-w-0">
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

          {activeSubTab === 'calendar' && (
            <UserWorkCalendar
              currentUser={currentUser}
            />
          )}

          {activeSubTab === 'team' && (
            <TeamDirectoryNotes
              activeArea={activeArea}
              profiles={profiles}
              onSaveNotes={handleSaveNotes}
            />
          )}

          {activeSubTab === 'objectives_user' && (
            <UserObjectivesKanban
              currentUser={currentUser}
            />
          )}

          {activeSubTab === 'objectives_admin' && (
            <AdminObjectivesView
              profiles={profiles}
              activeArea={activeArea}
            />
          )}

          {activeSubTab === 'admin' && (
            <AdminDashboardView
              activeArea={activeArea}
              profiles={profiles}
              clients={clients}
            />
          )}
        </section>
      </main>
    </div>
  );
}
