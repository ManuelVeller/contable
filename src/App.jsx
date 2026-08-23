import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import MonthlyHoursWidget from './components/MonthlyHoursWidget';
import TempoTimeTracker from './components/TempoTimeTracker';
import CalendarShifts from './components/CalendarShifts';
import AreaWorkstation from './components/AreaWorkstation';
import PeopleManagementPanel from './components/PeopleManagementPanel';
import SuggestedAreasModal from './components/SuggestedAreasModal';

export default function App() {
  // Navigation active tab ('impositiva', 'laboral', 'contable', 'gente')
  const [activeTab, setActiveTab] = useState('impositiva');
  
  // User profiles & active user state (allows easy demo testing of permissions)
  const [profiles, setProfiles] = useState([
    { id: 'u1', email: 'admin@estudiocontable.com', full_name: 'Dra. Valeria Gómez', role: 'admin', default_area: 'impositiva' },
    { id: 'u2', email: 'rrhh@estudiocontable.com', full_name: 'Lic. Martín Peralta', role: 'rrhh', default_area: 'laboral' },
    { id: 'u3', email: 'junior@estudiocontable.com', full_name: 'Carlos Benítez', role: 'junior', default_area: 'contable' }
  ]);
  const [currentUser, setCurrentUser] = useState(profiles[2]); // Default Junior to test Tempo & permissions

  // Dashboard & Tempo States
  const [selectedDate, setSelectedDate] = useState('2026-08-23');
  const [stats, setStats] = useState(null);
  const [tempoData, setTempoData] = useState(null);
  const [calendarData, setCalendarData] = useState(null);

  // Modal State
  const [showSuggestedModal, setShowSuggestedModal] = useState(false);

  // Fetch profiles on mount
  useEffect(() => {
    fetch('/api/profiles')
      .then(res => res.json())
      .then(data => {
        if (data.profiles && data.profiles.length > 0) {
          setProfiles(data.profiles);
          setCurrentUser(data.profiles[2] || data.profiles[0]);
        }
      })
      .catch(err => console.error('Error fetching profiles:', err));
  }, []);

  // Fetch Dashboard Stats & Calendar
  const loadDashboardData = () => {
    if (!currentUser) return;
    
    // Stats
    fetch(`/api/dashboard/stats?user_id=${currentUser.id}&month=2026-08`)
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error(err));

    // Tempo Daily Timeline
    fetch(`/api/time/tempo?user_id=${currentUser.id}&date=${selectedDate}`)
      .then(res => res.json())
      .then(data => setTempoData(data))
      .catch(err => console.error(err));

    // Calendar
    fetch(`/api/calendar/shifts?user_id=${currentUser.id}`)
      .then(res => res.json())
      .then(data => setCalendarData(data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    loadDashboardData();
  }, [currentUser.id, selectedDate]);

  // Tempo Actions
  const handleClockIn = (timeStr) => {
    fetch('/api/time/clock-in', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: currentUser.id, date: selectedDate, time: timeStr })
    })
      .then(res => res.json())
      .then(() => loadDashboardData());
  };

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

  return (
    <div className="min-h-screen bg-[#0B0F19]">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        profiles={profiles}
        setShowSuggestedModal={setShowSuggestedModal}
      />

      {/* Main Content Area */}
      <main className="main-container">
        {/* Render View Based on Active Tab */}
        {activeTab === 'gente' ? (
          /* Panel Especial de Gestión de Gente (RRHH & Admin) */
          <PeopleManagementPanel
            currentUser={currentUser}
            profiles={profiles}
          />
        ) : (
          /* Standard User Workstation & Dashboard */
          <>
            {/* Top Grid: Monthly Hours Widget + Area Workstation summary */}
            <div className="dashboard-top-grid">
              <MonthlyHoursWidget stats={stats} />
              
              {/* Active Area Banner */}
              {activeTab === 'impositiva' && (
                <AreaWorkstation
                  areaKey="impositiva"
                  areaName="Área Impositiva / Fiscal"
                  areaColor="border-pink-500/30 bg-pink-500/10 text-pink-400"
                />
              )}
              {activeTab === 'laboral' && (
                <AreaWorkstation
                  areaKey="laboral"
                  areaName="Área Laboral / Sueldos"
                  areaColor="border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                />
              )}
              {activeTab === 'contable' && (
                <AreaWorkstation
                  areaKey="contable"
                  areaName="Área Contable / Auditoría"
                  areaColor="border-blue-500/30 bg-blue-500/10 text-blue-400"
                />
              )}
            </div>

            {/* Jira Tempo Visual Time Tracker (23/08/2026 Daily Timeline) */}
            <TempoTimeTracker
              tempoData={tempoData}
              onClockIn={handleClockIn}
              onAddLog={handleAddLog}
              onDeleteLog={handleDeleteLog}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
            />

            {/* Calendar with Future Shifts and Completed Days */}
            <CalendarShifts calendarData={calendarData} />
          </>
        )}
      </main>

      {/* Suggested Areas Modal */}
      <SuggestedAreasModal
        isOpen={showSuggestedModal}
        onClose={() => setShowSuggestedModal(false)}
      />
    </div>
  );
}
