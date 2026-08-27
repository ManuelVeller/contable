import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import UserProfileSidebar from './components/UserProfileSidebar';
import TimeLoggerModule from './components/TimeLoggerModule';
import AreaKanbanBacklog from './components/AreaKanbanBacklog';
import UserWorkCalendar from './components/UserWorkCalendar';
import AdminDashboardView from './components/AdminDashboardView';
import AdminObjectivesView from './components/AdminObjectivesView';
import UserObjectivesKanban from './components/UserObjectivesKanban';
import { API_BASE } from './config';

const INITIAL_ANONYMOUS_PROFILES = [
  { id: 'u1', email: 'perfil1@mail.com', full_name: 'Perfil 1', role: 'admin', default_area: 'impositiva', notes: 'Supervisión de inspecciones y DDJJ.' },
  { id: 'u2', email: 'perfil2@mail.com', full_name: 'Perfil 2', role: 'usuario', default_area: 'impositiva', notes: 'Liquidación de IVA y Convenio Multilateral.' },
  { id: 'u3', email: 'perfil3@mail.com', full_name: 'Perfil 3', role: 'usuario', default_area: 'impositiva', notes: 'Carga de comprobantes e Ingresos Brutos.' },
  { id: 'u4', email: 'perfil4@mail.com', full_name: 'Perfil 4', role: 'usuario', default_area: 'impositiva', notes: 'Regímenes de retención y percepción.' },
  { id: 'u5', email: 'perfil5@mail.com', full_name: 'Perfil 5', role: 'admin', default_area: 'laboral', notes: 'Gerencia de RRHH y CCT complejos.' },
  { id: 'u6', email: 'perfil6@mail.com', full_name: 'Perfil 6', role: 'usuario', default_area: 'laboral', notes: 'Liquidación CCT Comercio y UOCRA.' },
  { id: 'u7', email: 'perfil7@mail.com', full_name: 'Perfil 7', role: 'usuario', default_area: 'laboral', notes: 'Formulario 931 AFIP y Libro Sueldos Digital.' },
  { id: 'u8', email: 'perfil8@mail.com', full_name: 'Perfil 8', role: 'usuario', default_area: 'laboral', notes: 'Novedades y licencias de personal.' },
  { id: 'u9', email: 'perfil9@mail.com', full_name: 'Perfil 9', role: 'usuario', default_area: 'contable', notes: 'Cierre y auditoría de Balances Anuales.' },
  { id: 'u10', email: 'perfil10@mail.com', full_name: 'Perfil 10', role: 'usuario', default_area: 'contable', notes: 'Auditoría externa y trámites IGJ.' },
  { id: 'u11', email: 'perfil11@mail.com', full_name: 'Perfil 11', role: 'usuario', default_area: 'contable', notes: 'Conciliaciones bancarias y arqueos.' },
  { id: 'u12', email: 'perfil12@mail.com', full_name: 'Perfil 12', role: 'usuario', default_area: 'contable', notes: 'Asientos de cierre y amortizaciones.' },
  { id: 'u13', email: 'perfil13@mail.com', full_name: 'Perfil 13', role: 'usuario', default_area: 'contable', notes: 'Rúbrica de libros contables.' }
];

export default function App() {
  const initialPath = window.location.pathname.replace('/', '') || 'impositiva';

  const [activeArea, setActiveArea] = useState(
    ['impositiva', 'laboral', 'contable'].includes(initialPath) ? initialPath : 'impositiva'
  );

  const [activeSubTab, setActiveSubTab] = useState('hours');

  const [profiles, setProfiles] = useState(INITIAL_ANONYMOUS_PROFILES);
  const [currentUser, setCurrentUser] = useState(INITIAL_ANONYMOUS_PROFILES[0]);
  const [clients, setClients] = useState([]);
  const [selectedDate, setSelectedDate] = useState('2026-08-24');
  const [stats, setStats] = useState(null);
  const [tempoData, setTempoData] = useState(null);
  // Ref local por sesion para garantizar respuesta instantanea al fichar y reset a 0 al recargar
  const sessionClockMapRef = React.useRef({});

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

  useEffect(() => {
    fetch(`${API_BASE}/api/profiles`)
      .then(res => res.json())
      .then(data => {
        if (data.profiles && data.profiles.length > 0) {
          // Sanitización estricta: Nombres "Perfil 1..13" y Mails "perfilX@mail.com"
          const sanitized = data.profiles.map((p, idx) => ({
            ...p,
            full_name: `Perfil ${idx + 1}`,
            email: `perfil${idx + 1}@mail.com`
          }));
          setProfiles(sanitized);
          setCurrentUser(sanitized[0]);
        }
      })
      .catch(err => console.error(err));

    fetch(`${API_BASE}/api/clients`)
      .then(res => res.json())
      .then(data => {
        if (data.clients) setClients(data.clients);
      })
      .catch(err => console.error(err));
  }, []);

  const loadDashboardData = () => {
    if (!currentUser) return;

    fetch(`${API_BASE}/api/dashboard/stats?user_id=${currentUser.id}&month=2026-08`)
      .then(res => res.json())
      .then(data => {
        const activeEntry = sessionClockMapRef.current[currentUser.id] || null;
        setStats({
          ...data,
          today_entry: activeEntry
        });
      })
      .catch(err => console.error(err));

    fetch(`${API_BASE}/api/time/tempo?user_id=${currentUser.id}&date=${selectedDate}`)
      .then(res => res.json())
      .then(data => setTempoData(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    loadDashboardData();
  }, [currentUser?.id, selectedDate]);

  const handleClockRangeSubmit = ({ clock_in, clock_out, clock_in_logged_at, clock_out_logged_at }) => {
    if (!currentUser) return;

    const prevEntry = sessionClockMapRef.current[currentUser.id] || {};
    const updatedEntry = {
      clock_in: clock_in || prevEntry.clock_in || null,
      clock_out: clock_out || null,
      clock_in_logged_at: clock_in_logged_at || prevEntry.clock_in_logged_at || null,
      clock_out_logged_at: clock_out_logged_at || null,
      status: clock_out ? 'completed' : 'in_progress',
      total_worked_hours: (clock_in || prevEntry.clock_in) && clock_out ? 8.0 : 0
    };

    sessionClockMapRef.current[currentUser.id] = updatedEntry;

    // Actualización síncrona e inmediata del estado para evitar "amagues" o parpadeos
    setStats(prevStats => ({
      ...(prevStats || {}),
      today_entry: updatedEntry
    }));

    fetch(`${API_BASE}/api/time/clock-range`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: currentUser.id,
        date: selectedDate,
        clock_in,
        clock_out,
        clock_in_logged_at,
        clock_out_logged_at
      })
    }).catch(err => console.error(err));
  };

  const handleAddLog = (newLog) => {
    if (!currentUser) return;
    fetch(`${API_BASE}/api/time/tempo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newLog, user_id: currentUser.id })
    })
      .then(res => res.json())
      .then(() => loadDashboardData());
  };

  const handleDeleteLog = (id) => {
    fetch(`${API_BASE}/api/time/tempo/${id}`, { method: 'DELETE' })
      .then(res => res.json())
      .then(() => loadDashboardData());
  };

  if (!currentUser) {
    return <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center text-slate-500 font-sans text-xs">Cargando sistema...</div>;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900 font-sans antialiased">
      <Navbar
        activeArea={activeArea}
        setActiveArea={setActiveArea}
        activeSubTab={activeSubTab}
        setActiveSubTab={setActiveSubTab}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        profiles={profiles}
      />

      <main className="max-w-[1400px] mx-auto p-3 sm:p-6 flex flex-col lg:flex-row gap-6 items-start">
        <UserProfileSidebar
          currentUser={currentUser}
          onClockRangeSubmit={handleClockRangeSubmit}
          todayEntry={stats?.today_entry}
        />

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
