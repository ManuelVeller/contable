import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import UserProfileSidebar from './components/UserProfileSidebar';
import AdminObjectivesView from './components/AdminObjectivesView';
import UserObjectivesKanban from './components/UserObjectivesKanban';

export default function App() {
  const initialPath = window.location.pathname.replace('/', '') || 'impositiva';

  const [activeArea, setActiveArea] = useState(
    ['impositiva', 'laboral', 'contable'].includes(initialPath) ? initialPath : 'impositiva'
  );

  const [profiles, setProfiles] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [clients, setClients] = useState([]);
  const [selectedDate, setSelectedDate] = useState('2026-08-24');
  const [stats, setStats] = useState(null);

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
          // Default Carlos Benítez (Usuario) or Dra. Valeria Gómez (Admin)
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

  if (!currentUser) {
    return <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center text-slate-500 font-sans text-xs">Cargando sistema...</div>;
  }

  const isAdmin = currentUser.role === 'admin';

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900 font-sans antialiased">
      {/* Header Fijo con selector de rol Administrador vs Usuario */}
      <Navbar
        activeArea={activeArea}
        setActiveArea={setActiveArea}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        profiles={profiles}
      />

      {/* Main Layout con Sidebar a la Izquierda y Vista Exclusiva de Objetivos a la Derecha */}
      <main className="max-w-[1400px] mx-auto p-6 flex flex-col lg:flex-row gap-6 items-start">
        {/* PANEL IZQUIERDO: Foto, Nombre, Apellido, Rol y Fichador */}
        <UserProfileSidebar
          currentUser={currentUser}
          onClockRangeSubmit={handleClockRangeSubmit}
          todayEntry={stats?.today_entry}
        />

        {/* ÁREA PRINCIPAL: EXCLUSIVIDAD DE OBJETIVOS SEGÚN ROL */}
        <section className="flex-1 w-full min-w-0">
          {!isAdmin ? (
            /* VISTA EXCLUSIVA PERFIL USUARIO: "MIS OBJETIVOS" CON MINI KANBAN */
            <UserObjectivesKanban
              currentUser={currentUser}
            />
          ) : (
            /* VISTA EXCLUSIVA PERFIL ADMIN: "OBJETIVOS SPRINT DEL SECTOR" */
            <AdminObjectivesView
              profiles={profiles}
              activeArea={activeArea}
            />
          )}
        </section>
      </main>
    </div>
  );
}
