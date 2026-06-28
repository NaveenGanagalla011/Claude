import React, { useState, useEffect, useRef } from 'react';
import { DayLog, WeeklyLog } from '../types';
import { getPromptForDay, SUGGESTED_BOOKS } from '../data/schedule';
import DrawingCanvas from './DrawingCanvas';
import { exportDailyLogPDF } from '../utils/pdfExport';
import { 
  Compass, 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Pause, 
  RotateCcw, 
  Save, 
  Upload, 
  BookOpen, 
  PenTool, 
  CheckCircle2, 
  Volume2, 
  VolumeX, 
  FileText, 
  Eye, 
  Award,
  Sparkles,
  Info
} from 'lucide-react';

interface DailyWorkspaceProps {
  days: DayLog[];
  activeDayIndex: number;
  setActiveDayIndex: (idx: number) => void;
  onSaveDayLog: (dayIdx: number, updatedDay: DayLog) => void;
}

export default function DailyWorkspace({
  days,
  activeDayIndex,
  setActiveDayIndex,
  onSaveDayLog
}: DailyWorkspaceProps) {
  const activeDay = days[activeDayIndex] || days[0];
  const prompt = getPromptForDay(activeDayIndex);

  // Local state for all input fields so they don't cause parent re-renders immediately
  const [localDayLog, setLocalDayLog] = useState<DayLog>({ ...activeDay });

  // Update local state when activeDayIndex changes
  useEffect(() => {
    setLocalDayLog({ ...activeDay });
  }, [activeDayIndex, activeDay]);

  // Routine Timer States
  const [timerRunning, setTimerRunning] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0); // in seconds
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Meditation Breathing Helper
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Rest'>('Inhale');
  const [breathCount, setBreathCount] = useState(4);
  const breathIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Track active visual tab for Block 4 (Sketch) & Block 5 (Challenge)
  const [sketchSource, setSketchSource] = useState<'draw' | 'upload'>(
    activeDay.sketchType === 'uploaded' ? 'upload' : 'draw'
  );
  
  // Save status notification
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // --- NEW AI Studio Mentor Critique States ---
  const [aiCritique, setAiCritique] = useState<string>('');
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>('');

  // Clear previous AI critique on day index change to avoid showing mismatching critiques
  useEffect(() => {
    setAiCritique('');
    setAiError('');
  }, [activeDayIndex]);

  const handleGetCritique = async () => {
    setAiLoading(true);
    setAiError('');
    setAiCritique('');
    try {
      const res = await fetch("/api/gemini/analyze-day", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dayLog: localDayLog })
      });
      const data = await res.json();
      if (data.analysis) {
        setAiCritique(data.analysis);
      } else if (data.error) {
        setAiError(data.error);
      }
    } catch (err: any) {
      setAiError("Failed to communicate with AI Studio server relay.");
    } finally {
      setAiLoading(false);
    }
  };

  // Timer controls
  useEffect(() => {
    if (timerRunning) {
      timerIntervalRef.current = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [timerRunning]);

  // Box breathing helper (4-4-4-4 loop)
  useEffect(() => {
    if (timerRunning) {
      breathIntervalRef.current = setInterval(() => {
        setBreathCount(prev => {
          if (prev <= 1) {
            // Shift phase
            setBreathPhase(current => {
              switch (current) {
                case 'Inhale': return 'Hold';
                case 'Hold': return 'Exhale';
                case 'Exhale': return 'Rest';
                case 'Rest': return 'Inhale';
                default: return 'Inhale';
              }
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (breathIntervalRef.current) clearInterval(breathIntervalRef.current);
    }
    return () => {
      if (breathIntervalRef.current) clearInterval(breathIntervalRef.current);
    };
  }, [timerRunning]);

  // Helper to format seconds into MM:SS or HH:MM:SS
  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return [
      hours > 0 ? String(hours).padStart(2, '0') : null,
      String(minutes).padStart(2, '0'),
      String(seconds).padStart(2, '0')
    ].filter(Boolean).join(':');
  };

  // Routine blocks timelines
  const blocks = [
    { name: 'Wake Up, Water & Stretch', duration: '10m', time: '5:30–5:40', key: 'stretch' },
    { name: 'Mind Meditation', duration: '15m', time: '5:40–5:55', key: 'meditation' },
    { name: 'Architecture Reading', duration: '25m', time: '5:55–6:20', key: 'read' },
    { name: 'Sketching Practice', duration: '30m', time: '6:20–6:50', key: 'sketch' },
    { name: 'Design Thinking Challenge', duration: '25m', time: '6:50–7:15', key: 'challenge' },
    { name: 'Reflection & Planning', duration: '15m', time: '7:15–7:30', key: 'reflection' }
  ];

  // Quick navigation
  const prevDay = () => {
    if (activeDayIndex > 0) {
      setActiveDayIndex(activeDayIndex - 1);
    }
  };

  const nextDay = () => {
    if (activeDayIndex < 83) {
      setActiveDayIndex(activeDayIndex + 1);
    }
  };

  // Toggle single habit checkbox in local state
  const handleLocalHabitToggle = (key: string) => {
    setLocalDayLog(prev => ({
      ...prev,
      habits: {
        ...prev.habits,
        [key]: !prev.habits[key as keyof typeof prev.habits]
      }
    }));
  };

  // Handle generic field edits
  const handleFieldChange = (field: string, value: any) => {
    setLocalDayLog(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle reflection nested edits
  const handleReflectionChange = (field: string, value: string) => {
    setLocalDayLog(prev => ({
      ...prev,
      reflectionJournal: {
        ...prev.reflectionJournal,
        [field]: value
      }
    }));
  };

  // Trigger Save to Parent and LocalStorage
  const handleSave = () => {
    setSaveStatus('saving');
    
    // Automatically set isCompleted based on habits or reflection completion
    const checkmarksCount = Object.values(localDayLog.habits).filter(Boolean).length;
    const isCompleted = checkmarksCount >= 6 || localDayLog.reflectionJournal.learned.trim().length > 0;
    
    const finalLog = {
      ...localDayLog,
      isCompleted
    };

    onSaveDayLog(activeDayIndex, finalLog);
    
    setTimeout(() => {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 500);
  };

  // Handle local drawing sketches
  const handleSketchCanvasChange = (dataUrl: string) => {
    setLocalDayLog(prev => ({
      ...prev,
      sketchImage: dataUrl,
      sketchType: 'drawn'
    }));
  };

  // Handle design challenge drawings
  const handleDesignCanvasChange = (dataUrl: string) => {
    setLocalDayLog(prev => ({
      ...prev,
      designImage: dataUrl
    }));
  };

  // Handle physical file uploads (Base64 encoding)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, targetField: 'sketchImage' | 'designImage') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setLocalDayLog(prev => ({
        ...prev,
        [targetField]: reader.result as string,
        sketchType: targetField === 'sketchImage' ? 'uploaded' : prev.sketchType
      }));
    };
    reader.readAsDataURL(file);
  };

  const currentWeekNum = Math.floor(activeDayIndex / 7) + 1;
  const currentDayInWeekNum = (activeDayIndex % 7) + 1;

  return (
    <div className="max-w-7xl mx-auto px-0 space-y-8 pb-12">
      
      {/* Upper Navigation & Save Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between border-b-2 border-brand-dark pb-5 gap-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={prevDay}
            disabled={activeDayIndex === 0}
            className="p-2.5 border-2 border-brand-dark rounded-none bg-brand-card hover:bg-brand-bg text-brand-dark disabled:opacity-30 disabled:hover:bg-brand-card cursor-pointer transition-all font-mono font-bold"
            title="Previous Day"
          >
            <ChevronLeft className="h-4 w-4 stroke-[3]" />
          </button>
          
          <div className="font-sans">
            <span className="text-[10px] font-mono tracking-widest text-brand-accent block uppercase font-black">
              WEEK {currentWeekNum} • DAY {currentDayInWeekNum} // WORKSPACE
            </span>
            <h1 className="text-xl font-black text-brand-dark uppercase tracking-tight flex items-center gap-2">
              Day {activeDayIndex + 1}: {prompt.dayOfWeekName}
              <span className="text-xs font-mono font-bold text-brand-dark/50 lowercase">({localDayLog.dateStr})</span>
            </h1>
          </div>

          <button 
            onClick={nextDay}
            disabled={activeDayIndex === 83}
            className="p-2.5 border-2 border-brand-dark rounded-none bg-brand-card hover:bg-brand-bg text-brand-dark disabled:opacity-30 disabled:hover:bg-brand-card cursor-pointer transition-all font-mono font-bold"
            title="Next Day"
          >
            <ChevronRight className="h-4 w-4 stroke-[3]" />
          </button>
        </div>

        {/* Floating actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            className={`w-full sm:w-auto px-5 py-3 rounded-none text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 transition-all border-2 border-brand-dark cursor-pointer font-black ${
              saveStatus === 'saved'
                ? 'bg-emerald-600 text-white'
                : 'bg-brand-accent text-white hover:bg-brand-dark hover:border-brand-dark'
            }`}
          >
            {saveStatus === 'saving' ? (
              <>Saving changes...</>
            ) : saveStatus === 'saved' ? (
              <>
                <CheckCircle2 className="h-4 w-4 animate-bounce text-white" /> Saved Successfully
              </>
            ) : (
              <>
                <Save className="h-4 w-4 text-white" /> Commit Morning Logs
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Grid: Left Side Workspace & Timers, Right Side Inputs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Routine Engine (Timers, Meditation breathing helper, agenda) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Active Stopwatch Timer Block */}
          <div className="border-2 border-brand-dark rounded-none bg-brand-dark text-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono tracking-widest text-white/55 font-bold uppercase">// MORNING TIMER</span>
              <span className="text-[9px] font-mono bg-brand-accent text-white px-2 py-0.5 rounded-none font-bold uppercase">
                Block: 120 Mins
              </span>
            </div>

            <div className="text-center py-4">
              <h2 className="text-5xl font-mono font-black tracking-tight text-white select-all">
                {formatTime(timeElapsed)}
              </h2>
              <p className="text-xs text-brand-accent font-bold uppercase tracking-wide mt-3 font-mono">
                {timeElapsed < 600 ? "01: Warm-up Routine (Stretch/Water)" :
                 timeElapsed < 1500 ? "02: Mind Meditation (Imagination exercise)" :
                 timeElapsed < 3000 ? "03: Architectural Reading Study" :
                 timeElapsed < 4800 ? "04: Daily Sketch Practice" :
                 timeElapsed < 6300 ? "05: Design Thinking Exercise" :
                 timeElapsed < 7200 ? "06: Reflection & Today's Plan" : "Routine Block Finished! Good job."}
              </p>
            </div>

            {/* Timer Actions */}
            <div className="grid grid-cols-3 gap-2 text-xs font-mono uppercase font-bold">
              <button
                onClick={() => setTimerRunning(!timerRunning)}
                className={`py-2 px-1 rounded-none flex items-center justify-center gap-1 transition-colors cursor-pointer border border-transparent ${
                  timerRunning 
                    ? 'bg-brand-accent text-white hover:bg-brand-accent/90' 
                    : 'bg-white text-brand-dark hover:bg-brand-bg'
                }`}
              >
                {timerRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" /> Focus
                  </>
                )}
              </button>

              <button
                onClick={() => setTimeElapsed(0)}
                className="py-2 rounded-none border border-white/20 bg-brand-dark text-white/80 hover:bg-white hover:text-brand-dark cursor-pointer flex items-center justify-center gap-1 transition-all"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Clear
              </button>

              <button
                onClick={() => setTimeElapsed(7200)}
                className="py-2 rounded-none border border-white/20 bg-brand-dark text-white/80 hover:bg-white hover:text-brand-dark cursor-pointer transition-all"
              >
                Set Done
              </button>
            </div>
          </div>

          {/* Meditation Breathing Visualizer (Box breathing 4-4-4-4) */}
          <div className="border-2 border-brand-dark rounded-none bg-brand-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono tracking-widest text-brand-dark/50 uppercase font-bold">
                MEDITATION BRAIN WAVE
              </span>
              <span className="text-[9px] font-mono bg-brand-bg text-brand-dark border border-brand-dark/30 px-1.5 py-0.5 rounded-none font-bold uppercase">
                Box Breathing
              </span>
            </div>

            <div className="flex flex-col items-center justify-center py-6 space-y-4 bg-brand-bg rounded-none border border-brand-dark overflow-hidden relative">
              {/* Dynamic breathing sphere */}
              <div 
                className={`h-24 w-24 rounded-full flex items-center justify-center border-2 border-brand-dark transition-all duration-[4000ms] ease-in-out ${
                  !timerRunning ? 'scale-90 bg-brand-card' :
                  breathPhase === 'Inhale' ? 'scale-125 bg-brand-accent text-white' :
                  breathPhase === 'Hold' ? 'scale-125 bg-[#FFFBEB] text-brand-dark' :
                  breathPhase === 'Exhale' ? 'scale-90 bg-brand-dark text-white' :
                  'scale-90 bg-brand-card text-brand-dark'
                }`}
              >
                <div className="text-center font-mono">
                  <span className="text-xs font-black block uppercase tracking-wider">
                    {timerRunning ? breathPhase : 'Inhale'}
                  </span>
                  <span className="text-[10px] font-bold block mt-0.5 opacity-80">
                    {timerRunning ? `${breathCount}s` : '4s'}
                  </span>
                </div>
              </div>
              
              <div className="text-center max-w-xs px-2 space-y-1">
                <p className="text-xs font-black text-brand-dark uppercase tracking-tight font-mono">
                  Focus on Spatial Imagination
                </p>
                <p className="text-[10px] text-brand-dark/70 font-sans leading-relaxed">
                  "Imagine walking through famous structures. Why is this space beautiful? Where is the daylight coming from?"
                </p>
              </div>
            </div>
          </div>

          {/* Quick Agenda Sidebar Checklist */}
          <div className="border-2 border-brand-dark rounded-none bg-brand-card p-5 space-y-4">
            <span className="text-[9px] font-mono tracking-widest text-brand-dark/50 uppercase font-bold">
              TODAY'S WORKFLOW BLOCKS
            </span>

            <div className="space-y-2">
              {blocks.map((b, i) => {
                const isChecked = localDayLog.habits[b.key as keyof typeof localDayLog.habits] || false;
                return (
                  <div 
                    key={i}
                    onClick={() => handleLocalHabitToggle(b.key)}
                    className="flex items-center justify-between text-xs cursor-pointer select-none group py-0.5"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`h-4.5 w-4.5 rounded-none border flex items-center justify-center transition-colors ${
                        isChecked 
                          ? 'bg-brand-accent border-brand-dark text-white' 
                          : 'border-brand-dark bg-brand-card group-hover:border-brand-accent'
                      }`}>
                        {isChecked && <CheckCircle2 className="h-3 w-3 stroke-[3]" />}
                      </div>
                      <span className={`font-mono text-2xs uppercase tracking-wide ${isChecked ? 'text-brand-dark/40 line-through' : 'text-brand-dark font-black'}`}>
                        {b.name}
                      </span>
                    </div>
                    <span className="text-[9px] font-mono text-brand-dark/50">{b.time}</span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Interactive Logging (Reading notes, Canvas drawings, reflections) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* BLOCK 1 & 2: PHYSICAL & MENTAL PREPARATION */}
          <div className="border-2 border-brand-dark rounded-none bg-brand-card p-6 space-y-4">
            <h3 className="text-xs font-mono tracking-widest text-brand-accent uppercase border-b-2 border-brand-dark pb-2 font-black">
              01. Wake up & Preparation (5:30 AM – 5:55 AM)
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono uppercase tracking-wider font-bold">
              <div 
                onClick={() => handleLocalHabitToggle('wakeUp')}
                className={`p-3 rounded-none border cursor-pointer select-none flex items-center gap-2.5 transition-colors ${
                  localDayLog.habits.wakeUp ? 'border-2 border-brand-dark bg-[#FFFBEB]' : 'border border-brand-dark/40 bg-brand-card hover:bg-brand-bg'
                }`}
              >
                <input type="checkbox" checked={localDayLog.habits.wakeUp} onChange={() => {}} className="accent-brand-accent cursor-pointer pointer-events-none rounded-none" />
                <span>Wake up 5:30 AM</span>
              </div>

              <div 
                onClick={() => handleLocalHabitToggle('drinkWater')}
                className={`p-3 rounded-none border cursor-pointer select-none flex items-center gap-2.5 transition-colors ${
                  localDayLog.habits.drinkWater ? 'border-2 border-brand-dark bg-[#FFFBEB]' : 'border border-brand-dark/40 bg-brand-card hover:bg-brand-bg'
                }`}
              >
                <input type="checkbox" checked={localDayLog.habits.drinkWater} onChange={() => {}} className="accent-brand-accent cursor-pointer pointer-events-none rounded-none" />
                <span>Drink Water</span>
              </div>

              <div 
                onClick={() => handleLocalHabitToggle('stretch')}
                className={`p-3 rounded-none border cursor-pointer select-none flex items-center gap-2.5 transition-colors ${
                  localDayLog.habits.stretch ? 'border-2 border-brand-dark bg-[#FFFBEB]' : 'border border-brand-dark/40 bg-brand-card hover:bg-brand-bg'
                }`}
              >
                <input type="checkbox" checked={localDayLog.habits.stretch} onChange={() => {}} className="accent-brand-accent cursor-pointer pointer-events-none rounded-none" />
                <span>Open windows & Stretch</span>
              </div>

              <div 
                onClick={() => handleLocalHabitToggle('meditation')}
                className={`p-3 rounded-none border cursor-pointer select-none flex items-center gap-2.5 transition-colors ${
                  localDayLog.habits.meditation ? 'border-2 border-brand-dark bg-[#FFFBEB]' : 'border border-brand-dark/40 bg-brand-card hover:bg-brand-bg'
                }`}
              >
                <input type="checkbox" checked={localDayLog.habits.meditation} onChange={() => {}} className="accent-brand-accent cursor-pointer pointer-events-none rounded-none" />
                <span>Meditation done</span>
              </div>
            </div>
          </div>

          {/* BLOCK 3: ARCHITECTURE READING JOURNAL */}
          <div className="border-2 border-brand-dark rounded-none bg-brand-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-brand-dark pb-2 gap-2">
              <h3 className="text-xs font-mono tracking-widest text-brand-accent uppercase flex items-center gap-2 font-black">
                <BookOpen className="h-4 w-4 text-brand-accent" />
                02. Reading Practice (5:55 AM – 6:20 AM)
              </h3>
              <div 
                onClick={() => handleLocalHabitToggle('read')}
                className="flex items-center gap-1.5 cursor-pointer text-xs select-none font-mono uppercase font-black tracking-wide"
              >
                <input type="checkbox" id="read-checked" checked={localDayLog.habits.read} onChange={() => {}} className="accent-brand-accent pointer-events-none rounded-none h-4 w-4" />
                <label htmlFor="read-checked" className="text-brand-dark/70 cursor-pointer">Mark block complete</label>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-4 bg-[#EFEFE9] p-4 rounded-none border border-brand-dark space-y-2">
                <h4 className="text-[9px] font-mono text-brand-dark/60 uppercase font-black tracking-widest">// TODAY'S SYLLABUS</h4>
                <p className="text-sm font-black text-brand-dark uppercase tracking-tight">{prompt.readingTopic}</p>
                <p className="text-xs text-brand-dark/70 leading-relaxed font-sans">{prompt.readingFocus}</p>
              </div>

              <div className="lg:col-span-8 space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-brand-dark/60 block font-black uppercase tracking-wider">ACTIVE BOOK TITLE</label>
                  <input 
                    type="text" 
                    value={localDayLog.readingBook}
                    onChange={(e) => handleFieldChange('readingBook', e.target.value)}
                    placeholder={`e.g. ${prompt.suggestedBook}`}
                    className="w-full text-xs font-mono uppercase border border-brand-dark px-3 py-2 rounded-none focus:border-brand-accent outline-none bg-brand-bg text-brand-dark font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-brand-dark/60 block font-black uppercase tracking-wider">KEY TAKEAWAYS & RESEARCH NOTES</label>
                  <textarea 
                    value={localDayLog.readingNote}
                    onChange={(e) => handleFieldChange('readingNote', e.target.value)}
                    placeholder="Describe one core thesis, formula, historic date, material quality, or quote you absorbed today..."
                    className="w-full h-24 text-xs font-sans border border-brand-dark px-3 py-2 rounded-none focus:border-brand-accent outline-none bg-brand-bg text-brand-dark resize-none font-medium"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* BLOCK 4: SKETCHING PRACTICE */}
          <div className="border-2 border-brand-dark rounded-none bg-brand-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-brand-dark pb-2 gap-2">
              <h3 className="text-xs font-mono tracking-widest text-brand-accent uppercase flex items-center gap-2 font-black">
                <PenTool className="h-4 w-4 text-brand-accent" />
                03. Sketching practice (6:20 AM – 6:50 AM)
              </h3>
              
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                {/* Source toggle */}
                <div className="flex items-center bg-brand-bg p-0.5 rounded-none border border-brand-dark text-[9px] font-mono uppercase font-black tracking-wider">
                  <button
                    onClick={() => setSketchSource('draw')}
                    className={`px-2 py-1 rounded-none transition-all cursor-pointer ${sketchSource === 'draw' ? 'bg-brand-dark text-white font-bold' : 'text-brand-dark/60'}`}
                  >
                    Digital Canvas
                  </button>
                  <button
                    onClick={() => setSketchSource('upload')}
                    className={`px-2 py-1 rounded-none transition-all cursor-pointer ${sketchSource === 'upload' ? 'bg-brand-dark text-white font-bold' : 'text-brand-dark/60'}`}
                  >
                    Upload Photo
                  </button>
                </div>

                <div 
                  onClick={() => handleLocalHabitToggle('sketch')}
                  className="flex items-center gap-1.5 cursor-pointer text-xs select-none font-mono uppercase font-black tracking-wide"
                >
                  <input type="checkbox" id="sketch-checked" checked={localDayLog.habits.sketch} onChange={() => {}} className="accent-brand-accent pointer-events-none rounded-none h-4 w-4" />
                  <label htmlFor="sketch-checked" className="text-brand-dark/70 cursor-pointer">Mark complete</label>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="bg-[#EFEFE9] p-4 rounded-none border border-brand-dark space-y-1">
                <span className="text-[9px] font-mono text-brand-dark/60 block font-black uppercase tracking-widest">// TODAY'S PRACTICE ASSIGNMENT</span>
                <h4 className="text-xs font-black text-brand-dark uppercase tracking-tight">{prompt.sketchTopic}</h4>
                <p className="text-xs text-brand-dark/70 leading-relaxed font-sans">{prompt.sketchPrompt}</p>
              </div>

              {sketchSource === 'draw' ? (
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-brand-dark/60 block font-black uppercase tracking-wider">DIGITAL SKETCHING BOARD</label>
                  <div className="border-2 border-brand-dark rounded-none overflow-hidden bg-white">
                    <DrawingCanvas 
                      id={`sketch-canvas-${activeDayIndex}`}
                      initialDataUrl={localDayLog.sketchImage}
                      onChange={handleSketchCanvasChange}
                      placeholderText={`Sketch: ${prompt.sketchTopic}...`}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-brand-dark/60 block font-black uppercase tracking-wider">ATTACH PHYSICAL SKETCH PHOTO</label>
                  
                  {localDayLog.sketchImage && localDayLog.sketchImage !== 'none' && localDayLog.sketchType === 'uploaded' ? (
                    <div className="relative aspect-video max-w-md border-2 border-brand-dark rounded-none overflow-hidden bg-brand-bg">
                      <img src={localDayLog.sketchImage} alt="Uploaded sketch" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                      <button
                        onClick={() => handleFieldChange('sketchImage', 'none')}
                        className="absolute top-2 right-2 bg-brand-accent hover:bg-brand-dark text-white font-mono text-2xs px-2 py-1 rounded-none border border-brand-dark uppercase font-bold cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center w-full">
                      <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-brand-dark/60 rounded-none cursor-pointer hover:bg-brand-bg hover:border-brand-accent transition-all bg-brand-card">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                          <Upload className="w-8 h-8 mb-3 text-brand-accent" />
                          <p className="mb-1 text-xs text-brand-dark font-mono font-black uppercase tracking-wide">Drag and drop or click to upload</p>
                          <p className="text-[9px] text-brand-dark/50 font-mono uppercase font-bold tracking-wider">PNG, JPG, or PDF up to 10MB</p>
                        </div>
                        <input 
                          type="file" 
                          className="hidden" 
                          accept="image/*" 
                          onChange={(e) => handleFileUpload(e, 'sketchImage')} 
                        />
                      </label>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* BLOCK 5: DESIGN THINKING CHALLENGE */}
          <div className="border-2 border-brand-dark rounded-none bg-brand-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-brand-dark pb-2 gap-2">
              <h3 className="text-xs font-mono tracking-widest text-brand-accent uppercase flex items-center gap-2 font-black">
                <Sparkles className="h-4 w-4 text-brand-accent" />
                04. Design Challenge (6:50 AM – 7:15 AM)
              </h3>
              
              <div 
                onClick={() => handleLocalHabitToggle('challenge')}
                className="flex items-center gap-1.5 cursor-pointer text-xs select-none font-mono uppercase font-black tracking-wide"
              >
                <input type="checkbox" id="challenge-checked" checked={localDayLog.habits.challenge} onChange={() => {}} className="accent-brand-accent pointer-events-none rounded-none h-4 w-4" />
                <label htmlFor="challenge-checked" className="text-brand-dark/70 cursor-pointer">Mark complete</label>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-[#EFEFE9] p-4 rounded-none border border-brand-dark space-y-1">
                <span className="text-[9px] font-mono text-brand-dark/60 block font-black uppercase tracking-widest">// TODAY'S DESIGN BRIEF</span>
                <h4 className="text-xs font-black text-brand-dark uppercase tracking-tight">{prompt.designChallengeTitle}</h4>
                <p className="text-xs text-brand-dark/70 leading-relaxed font-sans">{prompt.designChallengePrompt}</p>
              </div>

              {/* Layout splits into layout text notes & quick doodle canvas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-brand-dark/60 block font-black uppercase tracking-wider">DESIGN CONCEPT & WRITTEN BRIEF</label>
                  <textarea 
                    value={localDayLog.designNote}
                    onChange={(e) => handleFieldChange('designNote', e.target.value)}
                    placeholder="Draft your design logic here. Describe space composition, zoning, scale relations, materials, and circulation pathways..."
                    className="w-full h-64 text-xs font-sans border border-brand-dark px-3 py-2 rounded-none focus:border-brand-accent outline-none bg-brand-bg text-brand-dark resize-none font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-brand-dark/60 block font-black uppercase tracking-wider">CONCEPT SKETCH BOARD</label>
                  <div className="border-2 border-brand-dark rounded-none overflow-hidden bg-white">
                    <DrawingCanvas 
                      id={`design-canvas-${activeDayIndex}`}
                      initialDataUrl={localDayLog.designImage}
                      onChange={handleDesignCanvasChange}
                      placeholderText="Sketch the conceptual layout, bubble zoning, plan or section..."
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BLOCK 6: DAILY REFLECTION JOURNAL */}
          <div className="border-2 border-brand-dark rounded-none bg-brand-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-brand-dark pb-2 gap-2">
              <h3 className="text-xs font-mono tracking-widest text-brand-accent uppercase flex items-center gap-2 font-black">
                <FileText className="h-4 w-4 text-brand-accent" />
                05. Reflection Journal (7:15 AM – 7:30 AM)
              </h3>
              
              <div 
                onClick={() => handleLocalHabitToggle('reflection')}
                className="flex items-center gap-1.5 cursor-pointer text-xs select-none font-mono uppercase font-black tracking-wide"
              >
                <input type="checkbox" id="reflection-checked" checked={localDayLog.habits.reflection} onChange={() => {}} className="accent-brand-accent pointer-events-none rounded-none h-4 w-4" />
                <label htmlFor="reflection-checked" className="text-brand-dark/70 cursor-pointer">Mark complete</label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-brand-dark/60 block font-black uppercase tracking-wider">WHAT DID I LEARN TODAY?</label>
                <input 
                  type="text" 
                  value={localDayLog.reflectionJournal.learned}
                  onChange={(e) => handleReflectionChange('learned', e.target.value)}
                  placeholder="e.g. Flemish bond brick pattern, sun angle values..."
                  className="w-full border border-brand-dark px-3 py-2 rounded-none focus:border-brand-accent outline-none text-brand-dark bg-brand-bg uppercase font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono text-brand-dark/60 block font-black uppercase tracking-wider">WHAT INSPIRED ME?</label>
                <input 
                  type="text" 
                  value={localDayLog.reflectionJournal.inspired}
                  onChange={(e) => handleReflectionChange('inspired', e.target.value)}
                  placeholder="e.g. Tadao Ando's play with cross light-wells..."
                  className="w-full border border-brand-dark px-3 py-2 rounded-none focus:border-brand-accent outline-none text-brand-dark bg-brand-bg uppercase font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono text-brand-dark/60 block font-black uppercase tracking-wider">ONE NEW ARCHITECTURAL IDEA</label>
                <input 
                  type="text" 
                  value={localDayLog.reflectionJournal.newIdea}
                  onChange={(e) => handleReflectionChange('newIdea', e.target.value)}
                  placeholder="e.g. Elevating structures by 1 meter for passive breeze..."
                  className="w-full border border-brand-dark px-3 py-2 rounded-none focus:border-brand-accent outline-none text-brand-dark bg-brand-bg uppercase font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono text-brand-dark/60 block font-black uppercase tracking-wider">ONE DRAWING IMPROVEMENT TO WORK ON</label>
                <input 
                  type="text" 
                  value={localDayLog.reflectionJournal.drawingImprovement}
                  onChange={(e) => handleReflectionChange('drawingImprovement', e.target.value)}
                  placeholder="e.g. Sharper perspective line weights, lighter layout guides..."
                  className="w-full border border-brand-dark px-3 py-2 rounded-none focus:border-brand-accent outline-none text-brand-dark bg-brand-bg uppercase font-bold"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-[9px] font-mono text-brand-dark/60 block font-black uppercase tracking-wider">TODAY'S GENERAL ARCHITECTURAL GOAL</label>
                <input 
                  type="text" 
                  value={localDayLog.reflectionJournal.designGoal}
                  onChange={(e) => handleReflectionChange('designGoal', e.target.value)}
                  placeholder="e.g. Look up construction codes for corridors; take photos of handrails..."
                  className="w-full border border-brand-dark px-3 py-2 rounded-none focus:border-brand-accent outline-none text-brand-dark bg-brand-bg uppercase font-bold"
                />
              </div>

            </div>
          </div>

          {/* AI STUDIO MENTOR CRITIQUE - DYNAMIC GEMINI COGNITION */}
          <div className="border-2 border-brand-dark rounded-none bg-brand-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-brand-dark pb-3 gap-3">
              <div>
                <h3 className="text-xs font-mono tracking-widest text-brand-accent uppercase font-black flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-brand-accent animate-pulse" /> 05b. AI Studio Mentor Critique
                </h3>
                <p className="text-[10px] font-mono text-brand-dark/50 uppercase mt-0.5">// Instant professional spatial & constructive feedback via Gemini AI</p>
              </div>
              <button
                type="button"
                onClick={handleGetCritique}
                disabled={aiLoading}
                className="bg-brand-dark text-white hover:bg-brand-accent px-4 py-2 font-mono text-2xs uppercase font-black tracking-wider transition-colors border border-brand-dark cursor-pointer disabled:opacity-50 shrink-0 flex items-center gap-1.5 font-bold"
              >
                {aiLoading ? "Reviewing..." : "Request AI Critique"} <Sparkles className="h-3 w-3" />
              </button>
            </div>

            {aiLoading && (
              <div className="flex flex-col items-center justify-center py-12 space-y-3 bg-brand-bg border border-brand-dark/10">
                <div className="h-6 w-6 border-2 border-brand-accent border-t-transparent rounded-full animate-spin" />
                <span className="text-xs font-mono text-brand-dark/60 uppercase font-bold animate-pulse">Gemini is analyzing your sketch logs and reading notes...</span>
              </div>
            )}

            {aiError && (
              <div className="p-3 border border-red-300 bg-red-50 text-red-800 text-xs font-mono rounded-none uppercase flex items-center gap-2">
                <Info className="h-4 w-4 text-red-700 shrink-0" />
                <span>Error: {aiError}</span>
              </div>
            )}

            {aiCritique && (
              <div className="space-y-4 pt-2">
                {(() => {
                  const sections = aiCritique.split(/(?=###\s+)/);
                  return sections.map((section, idx) => {
                    const lines = section.trim().split('\n');
                    const headerLine = lines[0];
                    const isHeader = headerLine.startsWith('###');
                    const title = isHeader ? headerLine.replace('###', '').trim() : '';
                    const contentLines = isHeader ? lines.slice(1) : lines;
                    const contentText = contentLines.join('\n').trim();

                    if (!contentText && !title) return null;

                    return (
                      <div key={idx} className="border border-brand-dark/30 p-4 bg-[#F7F7F2] rounded-none space-y-2">
                        {title && (
                          <h4 className="text-[11px] font-mono font-black text-brand-accent tracking-wider uppercase border-b border-brand-dark/10 pb-1 flex items-center gap-1 font-bold">
                            // {title}
                          </h4>
                        )}
                        <p className="text-xs text-brand-dark/90 leading-relaxed font-sans font-medium whitespace-pre-line">
                          {contentText}
                        </p>
                      </div>
                    );
                  });
                })()}
              </div>
            )}

            {!aiCritique && !aiLoading && !aiError && (
              <div className="text-center py-8 border border-dashed border-brand-dark/40 rounded-none bg-brand-bg text-xs text-brand-dark/50">
                Write some notes in Block 3, 4, or 5 and click "Request AI Critique" to get immediate mentoring on your design logic.
              </div>
            )}
          </div>

          {/* EXTRA SECTIONS: DAILY OBSERVATION & WORKFORCE SKILLS */}
          <div className="border-2 border-brand-dark rounded-none bg-brand-card p-6 space-y-4">
            <h3 className="text-xs font-mono tracking-widest text-brand-accent uppercase border-b-2 border-brand-dark pb-2 font-black">
              06. Additional Observations & Workforce (During Day)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Daily Observation notes */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-brand-dark/60 uppercase flex items-center gap-1 font-black tracking-wider">
                    <Eye className="h-3.5 w-3.5 text-brand-accent" /> Observation note
                  </span>
                  <div 
                    onClick={() => handleLocalHabitToggle('observation')}
                    className="flex items-center gap-1 cursor-pointer text-[10px] font-mono text-brand-dark font-black uppercase"
                  >
                    <input type="checkbox" checked={localDayLog.habits.observation} onChange={() => {}} className="accent-brand-accent pointer-events-none rounded-none" />
                    <span>Logged</span>
                  </div>
                </div>
                
                <p className="text-xs bg-[#EFEFE9] p-2.5 rounded-none border border-brand-dark font-mono italic text-brand-dark/80 font-bold">
                  "{prompt.observationHint}"
                </p>

                <textarea 
                  value={localDayLog.observationNote}
                  onChange={(e) => handleFieldChange('observationNote', e.target.value)}
                  placeholder="Write your physical observations of the real building element nearby. Describe material joints, solar light behavior, staircase dimensions, or pavement..."
                  className="w-full h-24 text-xs font-sans border border-brand-dark px-3 py-2 rounded-none focus:border-brand-accent outline-none bg-brand-bg text-brand-dark resize-none font-medium"
                />
              </div>

              {/* Workforce Skill notes */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-brand-dark/60 uppercase flex items-center gap-1 font-black tracking-wider">
                    <Award className="h-3.5 w-3.5 text-brand-accent" /> Workforce skill notes
                  </span>
                  <div 
                    onClick={() => handleLocalHabitToggle('workforce')}
                    className="flex items-center gap-1 cursor-pointer text-[10px] font-mono text-brand-dark font-black uppercase"
                  >
                    <input type="checkbox" checked={localDayLog.habits.workforce} onChange={() => {}} className="accent-brand-accent pointer-events-none rounded-none" />
                    <span>Logged</span>
                  </div>
                </div>

                <div className="bg-[#EFEFE9] p-2.5 border border-brand-dark rounded-none space-y-1">
                  <h4 className="text-[11px] font-black text-brand-dark uppercase tracking-tight">{prompt.workforceSkillTitle}</h4>
                  <p className="text-[10px] text-brand-dark/70 font-sans leading-relaxed">{prompt.workforceSkillPrompt}</p>
                </div>

                <textarea 
                  value={localDayLog.workforceNote}
                  onChange={(e) => handleFieldChange('workforceNote', e.target.value)}
                  placeholder="Draft your exercise, notes, thoughts, Revit keyboard shortcut combos, or jury presentation scripts here..."
                  className="w-full h-24 text-xs font-sans border border-brand-dark px-3 py-2 rounded-none focus:border-brand-accent outline-none bg-brand-bg text-brand-dark resize-none font-medium"
                />
              </div>

            </div>

            <div className="pt-4 border-t border-brand-dark/20 flex items-center justify-between text-xs font-mono uppercase font-black">
              <div onClick={() => handleLocalHabitToggle('planToday')} className="flex items-center gap-1.5 cursor-pointer select-none">
                <input type="checkbox" id="plan-checked" checked={localDayLog.habits.planToday} onChange={() => {}} className="accent-brand-accent pointer-events-none rounded-none h-4 w-4" />
                <label htmlFor="plan-checked" className="text-brand-dark/60 cursor-pointer">Check if Today's Tasks are fully planned</label>
              </div>
            </div>
          </div>

          {/* Floating Save Reminder banner */}
          <div className="bg-[#EFEFE9] border-2 border-brand-dark p-4 rounded-none flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono font-bold text-brand-dark">
            <div className="flex items-center gap-2 text-brand-dark/80">
              <Info className="h-4 w-4 text-brand-accent shrink-0" />
              <span>REMEMBER TO COMMIT CHANGES BEFORE EXITING YOUR SESSION.</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
              <button
                onClick={() => exportDailyLogPDF(localDayLog, prompt)}
                className="bg-white text-brand-dark hover:bg-brand-bg font-mono px-4 py-2.5 rounded-none border border-brand-dark shrink-0 transition-colors uppercase font-black cursor-pointer flex items-center gap-1.5"
              >
                Export Worksheet (PDF)
              </button>
              <button
                onClick={handleSave}
                className="bg-brand-accent text-white hover:bg-brand-dark font-mono px-4 py-2.5 rounded-none border border-brand-dark shrink-0 transition-colors uppercase font-black cursor-pointer"
              >
                {saveStatus === 'saving' ? 'Committing...' : saveStatus === 'saved' ? 'Committed ✓' : 'Commit Logs'}
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
