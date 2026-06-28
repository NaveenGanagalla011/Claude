import React, { useState, useEffect } from 'react';
import { DayLog, WeeklyLog } from './types';
import { loadAppState, saveAppState, calculateWeeklyScore } from './utils/storage';
import Dashboard from './components/Dashboard';
import DailyWorkspace from './components/DailyWorkspace';
import Roadmap from './components/Roadmap';
import Gallery from './components/Gallery';
import JournalLogs from './components/JournalLogs';
import AboutGuide from './components/AboutGuide';

import { 
  Compass, 
  Layers, 
  PenTool, 
  Calendar, 
  BookOpen, 
  FileText, 
  Info,
  Menu,
  X
} from 'lucide-react';

export default function App() {
  const [appState, setAppState] = useState(() => loadAppState());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Sync state to local storage when changed
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  const handleToggleHabit = (dayIdx: number, habitKey: string) => {
    const updatedDays = [...appState.days];
    const day = updatedDays[dayIdx];
    
    if (day) {
      const updatedHabits = {
        ...day.habits,
        [habitKey]: !day.habits[habitKey as keyof typeof day.habits]
      };
      
      updatedDays[dayIdx] = {
        ...day,
        habits: updatedHabits
      };

      // Recalculate weekly score
      const weekIdx = Math.floor(dayIdx / 7);
      const startDay = weekIdx * 7;
      const weekDays = updatedDays.slice(startDay, startDay + 7);
      const currentWeeklyLog = appState.weeks[weekIdx];
      const updatedWeeks = [...appState.weeks];
      
      updatedWeeks[weekIdx] = {
        ...currentWeeklyLog,
        score: calculateWeeklyScore(weekDays, currentWeeklyLog)
      };

      setAppState(prev => ({
        ...prev,
        days: updatedDays,
        weeks: updatedWeeks
      }));
    }
  };

  const handleSaveDayLog = (dayIdx: number, updatedDay: DayLog) => {
    const updatedDays = [...appState.days];
    updatedDays[dayIdx] = updatedDay;

    // Recalculate weekly score
    const weekIdx = Math.floor(dayIdx / 7);
    const startDay = weekIdx * 7;
    const weekDays = updatedDays.slice(startDay, startDay + 7);
    const currentWeeklyLog = appState.weeks[weekIdx];
    const updatedWeeks = [...appState.weeks];
    
    updatedWeeks[weekIdx] = {
      ...currentWeeklyLog,
      score: calculateWeeklyScore(weekDays, currentWeeklyLog)
    };

    setAppState(prev => ({
      ...prev,
      days: updatedDays,
      weeks: updatedWeeks
    }));
  };

  const handleSaveWeeklyLog = (weekIdx: number, updatedWeek: WeeklyLog) => {
    const updatedWeeks = [...appState.weeks];
    const startDay = weekIdx * 7;
    const weekDays = appState.days.slice(startDay, startDay + 7);

    updatedWeeks[weekIdx] = {
      ...updatedWeek,
      score: calculateWeeklyScore(weekDays, updatedWeek)
    };

    setAppState(prev => ({
      ...prev,
      weeks: updatedWeeks
    }));
  };

  const handleChangeStartDate = (newDateStr: string) => {
    if (!newDateStr) return;
    
    // Shift all day dates based on new starting point
    const startDate = new Date(newDateStr);
    const updatedDays = appState.days.map((day, idx) => {
      const currentDate = new Date(startDate);
      currentDate.setDate(startDate.getDate() + idx);
      const dateStr = currentDate.toISOString().split('T')[0];
      return {
        ...day,
        dateStr
      };
    });

    setAppState(prev => ({
      ...prev,
      startDate: newDateStr,
      days: updatedDays
    }));
  };

  const navItems = [
    { id: 'dashboard', label: 'Overview Dashboard', icon: Compass },
    { id: 'workspace', label: 'Daily Workspace', icon: PenTool },
    { id: 'roadmap', label: '90-Day Roadmap', icon: Calendar },
    { id: 'gallery', label: 'Sketchbook Gallery', icon: Layers },
    { id: 'journals', label: 'Reflection Logs', icon: FileText },
    { id: 'about', label: 'Curriculum Guide', icon: Info },
  ];

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            days={appState.days}
            weeks={appState.weeks}
            activeDayIndex={appState.activeDayIndex}
            setActiveDayIndex={(idx) => setAppState(prev => ({ ...prev, activeDayIndex: idx }))}
            onNavigate={setActiveTab}
            onToggleHabit={handleToggleHabit}
            startDateStr={appState.startDate}
            onChangeStartDate={handleChangeStartDate}
          />
        );
      case 'workspace':
        return (
          <DailyWorkspace 
            days={appState.days}
            activeDayIndex={appState.activeDayIndex}
            setActiveDayIndex={(idx) => setAppState(prev => ({ ...prev, activeDayIndex: idx }))}
            onSaveDayLog={handleSaveDayLog}
          />
        );
      case 'roadmap':
        return (
          <Roadmap 
            days={appState.days}
            weeks={appState.weeks}
            onSaveWeeklyLog={handleSaveWeeklyLog}
            activeDayIndex={appState.activeDayIndex}
            setActiveDayIndex={(idx) => setAppState(prev => ({ ...prev, activeDayIndex: idx }))}
            onNavigate={setActiveTab}
          />
        );
      case 'gallery':
        return (
          <Gallery 
            days={appState.days}
            weeks={appState.weeks}
            setActiveDayIndex={(idx) => setAppState(prev => ({ ...prev, activeDayIndex: idx }))}
            onNavigate={setActiveTab}
          />
        );
      case 'journals':
        return (
          <JournalLogs 
            days={appState.days}
            setActiveDayIndex={(idx) => setAppState(prev => ({ ...prev, activeDayIndex: idx }))}
            onNavigate={setActiveTab}
          />
        );
      case 'about':
        return <AboutGuide />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg text-brand-dark flex flex-col md:flex-row font-sans selection:bg-brand-dark selection:text-white border-4 md:border-8 border-brand-dark">
      
      {/* Mobile Header Banner */}
      <div className="md:hidden border-b-2 border-brand-dark bg-brand-card px-4 py-3 flex items-center justify-between z-10 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 bg-brand-dark flex items-center justify-center font-mono font-bold text-white text-xs">
            A
          </div>
          <span className="font-mono font-black text-xs tracking-widest text-brand-dark">
            AMB HABITS
          </span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1 border border-brand-dark hover:bg-brand-bg rounded-none"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Sidebar Rail - Persistent on desktop, overlay drawer on mobile */}
      <aside className={`w-full md:w-64 border-r-2 border-brand-dark bg-brand-card flex flex-col shrink-0 ${
        mobileMenuOpen ? 'block fixed inset-x-0 top-12 bottom-0 z-40' : 'hidden md:flex md:h-screen md:sticky md:top-0'
      }`}>
        {/* Sidebar Logo Header */}
        <div className="hidden md:flex items-center gap-2.5 px-6 py-5 border-b-2 border-brand-dark bg-brand-card">
          <div className="h-7 w-7 bg-brand-dark flex items-center justify-center font-mono font-bold text-white text-sm select-none">
            A
          </div>
          <div className="font-mono">
            <span className="font-black text-xs tracking-widest text-brand-dark block">ARCHITECT</span>
            <span className="text-[9px] tracking-widest text-brand-dark/50 block uppercase">MORNING SYSTEM</span>
          </div>
        </div>

        {/* Sidebar Links */}
        <nav className="flex-1 px-4 py-4 space-y-2 bg-brand-card">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-mono transition-colors uppercase tracking-wider ${
                  isActive 
                    ? 'bg-brand-dark text-white font-bold border-2 border-brand-dark rounded-none shadow-xs' 
                    : 'text-brand-dark/70 hover:bg-brand-bg hover:text-brand-dark border-2 border-transparent rounded-none'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-brand-accent' : 'text-brand-dark/50'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer details */}
        <div className="p-5 border-t-2 border-brand-dark bg-brand-bg text-[10px] font-mono text-brand-dark/60 space-y-1 select-none">
          <div>ARCHITECT HABITS v2.4</div>
          <div>GEOMETRIC BALANCE THEME</div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 md:h-screen md:overflow-y-auto bg-brand-bg py-6 md:py-8 px-4 md:px-8">
        {renderActiveTab()}
      </main>

    </div>
  );
}
