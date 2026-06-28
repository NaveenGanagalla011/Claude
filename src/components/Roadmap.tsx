import React, { useState } from 'react';
import { DayLog, WeeklyLog } from '../types';
import { WEEKS } from '../data/schedule';
import { calculateWeeklyScore } from '../utils/storage';
import DrawingCanvas from './DrawingCanvas';
import { 
  Compass, 
  ChevronDown, 
  ChevronUp, 
  Award, 
  CheckSquare, 
  Clock, 
  PenTool, 
  Upload, 
  Save, 
  HelpCircle,
  Activity,
  CheckCircle2
} from 'lucide-react';

interface RoadmapProps {
  days: DayLog[];
  weeks: WeeklyLog[];
  onSaveWeeklyLog: (weekIdx: number, updatedWeek: WeeklyLog) => void;
  activeDayIndex: number;
  setActiveDayIndex: (idx: number) => void;
  onNavigate: (tab: string) => void;
}

export default function Roadmap({
  days,
  weeks,
  onSaveWeeklyLog,
  activeDayIndex,
  setActiveDayIndex,
  onNavigate
}: RoadmapProps) {
  // Keep track of which week is expanded (0 to 11)
  const [expandedWeek, setExpandedWeek] = useState<number | null>(0);
  
  // Weekly project input local states
  const [projectNotes, setProjectNotes] = useState<string>('');
  const [projectImage, setProjectImage] = useState<string>('none');
  const [activeEditingWeek, setActiveEditingWeek] = useState<number | null>(null);

  const [saveStatus, setSaveStatus] = useState<string>('idle');

  const startEditingWeek = (weekIdx: number) => {
    const log = weeks[weekIdx];
    setProjectNotes(log?.projectNotes || '');
    setProjectImage(log?.projectImage || 'none');
    setActiveEditingWeek(weekIdx);
  };

  const handleSaveWeeklyProject = (weekIdx: number) => {
    setSaveStatus('saving');
    
    // Calculate final score
    const startDay = weekIdx * 7;
    const endDay = startDay + 7;
    const weekDays = days.slice(startDay, endDay);

    const updatedWeek: WeeklyLog = {
      weekIndex: weekIdx,
      projectNotes,
      projectImage,
      score: 0 // Will be calculated by parent/utility on save
    };

    onSaveWeeklyLog(weekIdx, updatedWeek);
    
    setTimeout(() => {
      setSaveStatus('saved');
      setActiveEditingWeek(null);
      setTimeout(() => setSaveStatus('idle'), 1500);
    }, 400);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setProjectImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Group weeks by month
  const months = [
    { title: "MONTH 1: FOUNDATION", weeksRange: [0, 1, 2, 3], focus: "Observation & Drafting Basics", goal: "Learn to think like an architect" },
    { title: "MONTH 2: DESIGN DEVELOPMENT", weeksRange: [4, 5, 6, 7], focus: "Structures, Materials & Climate", goal: "Understand why buildings work" },
    { title: "MONTH 3: PROFESSIONAL ARCHITECT", weeksRange: [8, 9, 10, 11], focus: "Details, Presentations & Portfolios", goal: "Work like a professional architect" }
  ];

  return (
    <div className="max-w-7xl mx-auto px-0 space-y-8 pb-12">
      
      {/* Title */}
      <div className="border-b-2 border-brand-dark pb-4">
        <h1 className="text-3xl font-black tracking-tight text-brand-dark font-sans uppercase">
          90-DAY GROWTH ROADMAP
        </h1>
        <p className="text-xs font-mono uppercase tracking-wide text-brand-dark/60 mt-1.5 max-w-2xl">
          // Track your progress through the 12-week program. Expand each week to view daily check-offs, score metrics, and log your Sunday 1-Hour Concept Projects.
        </p>
      </div>

      {/* Grid of Months */}
      <div className="space-y-12">
        {months.map((m, mIdx) => (
          <div key={mIdx} className="space-y-4">
            
            {/* Month Banner */}
            <div className="bg-[#EFEFE9] border-2 border-brand-dark px-5 py-4 rounded-none flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
              <div>
                <span className="text-brand-accent font-black block text-2xs">// SECTION 0{mIdx + 1}</span>
                <h2 className="text-sm font-black text-brand-dark uppercase tracking-tight">{m.title}</h2>
              </div>
              <div className="sm:text-right uppercase text-[10px] font-bold">
                <span className="text-brand-dark/50">Core Focus:</span> <span className="text-brand-dark font-black">{m.focus}</span>
                <span className="text-brand-dark/30 mx-2">|</span>
                <span className="text-brand-dark/50">Goal:</span> <span className="text-brand-dark font-black">{m.goal}</span>
              </div>
            </div>

            {/* Weeks list inside month */}
            <div className="grid grid-cols-1 gap-4">
              {m.weeksRange.map((weekIdx) => {
                const weekInfo = WEEKS[weekIdx];
                const weekLog = weeks[weekIdx] || { weekIndex: weekIdx, projectNotes: '', projectImage: 'none', score: 0 };
                const isExpanded = expandedWeek === weekIdx;
                
                // Get days in this week
                const startDay = weekIdx * 7;
                const endDay = startDay + 7;
                const weekDays = days.slice(startDay, endDay);
                
                // Calculate habits checked count
                let habitsCheckedCount = 0;
                weekDays.forEach(day => {
                  Object.values(day.habits).forEach(val => {
                    if (val) habitsCheckedCount++;
                  });
                });
                
                const percentageHabits = Math.round((habitsCheckedCount / 84) * 100);

                return (
                  <div 
                    key={weekIdx} 
                    className={`border-2 rounded-none bg-brand-card overflow-hidden transition-all ${
                      isExpanded ? 'border-brand-dark shadow-none' : 'border-brand-dark hover:bg-brand-bg/10'
                    }`}
                  >
                    
                    {/* Week Accordion Header */}
                    <div 
                      onClick={() => setExpandedWeek(isExpanded ? null : weekIdx)}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-3 cursor-pointer select-none bg-brand-card"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className={`h-8 w-8 rounded-none flex items-center justify-center font-mono font-black text-xs border ${
                          weekLog.score >= 80 ? 'bg-brand-accent text-white border-brand-dark' :
                          weekLog.score >= 50 ? 'bg-[#EFEFE9] text-brand-dark border-brand-dark' :
                          'bg-brand-bg text-brand-dark/50 border-brand-dark/30'
                        }`}>
                          W{weekIdx + 1}
                        </div>
                        <div>
                          <h3 className="text-sm font-black text-brand-dark uppercase tracking-tight font-sans">
                            {weekInfo.theme}
                          </h3>
                          <p className="text-[10px] font-mono text-brand-accent uppercase font-black tracking-wider mt-0.5">
                            {weekInfo.focus}
                          </p>
                        </div>
                      </div>

                      {/* Week Progress indicators */}
                      <div className="flex flex-wrap items-center gap-4 text-xs font-mono uppercase font-bold text-[10px]">
                        <div className="flex items-center gap-1.5 bg-brand-bg px-2 py-1 rounded-none border border-brand-dark/30 text-brand-dark">
                          <CheckSquare className="h-3.5 w-3.5 text-brand-accent stroke-[2.5]" />
                          <span className="text-brand-dark/50 font-black">Habits:</span>
                          <span className="text-brand-dark font-black">{habitsCheckedCount}/84</span>
                          <span className="text-brand-dark/40 font-bold">({percentageHabits}%)</span>
                        </div>

                        <div className="flex items-center gap-1.5 bg-brand-bg px-2 py-1 rounded-none border border-brand-dark/30 text-brand-dark">
                          <Clock className="h-3.5 w-3.5 text-brand-accent stroke-[2.5]" />
                          <span className="text-brand-dark/50 font-black">Project:</span>
                          <span className={weekLog.projectImage !== 'none' ? 'text-brand-accent font-black' : 'text-brand-dark/40 font-black'}>
                            {weekLog.projectImage !== 'none' ? 'DONE' : 'PENDING'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 bg-brand-dark text-white px-2 py-1 rounded-none border border-brand-dark">
                          <Award className="h-3.5 w-3.5 text-brand-accent stroke-[2.5]" />
                          <span className="text-white/60 font-black">Score:</span>
                          <span className="font-black text-brand-accent">{weekLog.score}/100</span>
                        </div>

                        {isExpanded ? <ChevronUp className="h-4 w-4 text-brand-dark" /> : <ChevronDown className="h-4 w-4 text-brand-dark" />}
                      </div>
                    </div>

                    {/* Week Expanded Content */}
                    {isExpanded && (
                      <div className="border-t-2 border-brand-dark bg-brand-bg/10 p-6 space-y-6">
                        
                        {/* Focus details */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                          <div className="md:col-span-4 bg-brand-card border-2 border-brand-dark rounded-none p-4 space-y-2">
                            <h4 className="text-[10px] font-mono text-brand-accent uppercase font-black tracking-widest">// WEEK GOAL</h4>
                            <p className="text-xs font-bold text-brand-dark">{weekInfo.goal}</p>
                            
                            <div className="h-px bg-brand-dark/20 my-3" />
                            
                            <h4 className="text-[10px] font-mono text-brand-accent uppercase font-black tracking-widest">// DAILY TIMELINE</h4>
                            <div className="space-y-1.5 pt-1.5">
                              {weekDays.map((day, dIdx) => {
                                const checkmarksCount = Object.values(day.habits).filter(Boolean).length;
                                return (
                                  <div 
                                    key={dIdx}
                                    onClick={() => {
                                      setActiveDayIndex(day.dayIndex);
                                      onNavigate('workspace');
                                    }}
                                    className="flex items-center justify-between hover:bg-[#EFEFE9] p-1.5 rounded-none cursor-pointer text-xs transition-colors border-b border-brand-dark/10"
                                  >
                                    <span className="text-brand-dark font-mono text-3xs uppercase font-bold">Day {day.dayIndex + 1} ({day.dateStr})</span>
                                    <span className={`px-1.5 py-0.5 rounded-none text-[9px] font-mono font-black uppercase border ${
                                      checkmarksCount >= 9 ? 'bg-brand-accent text-white border-brand-dark' :
                                      checkmarksCount >= 4 ? 'bg-[#EFEFE9] text-brand-dark border-brand-dark/40' :
                                      'bg-brand-bg text-brand-dark/40 border-brand-dark/20'
                                    }`}>
                                      {checkmarksCount}/12 Done
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* SUNDAY 1-HOUR PROJECT WORKSPACE */}
                          <div className="md:col-span-8 bg-brand-card border-2 border-brand-dark rounded-none p-5 space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-brand-dark pb-3 gap-2">
                              <div>
                                <span className="text-[10px] font-mono bg-brand-accent text-white px-2.5 py-1 rounded-none border border-brand-dark font-black tracking-wide uppercase">
                                  SUNDAY CHALLENGE (1-HOUR BLOCK)
                                </span>
                                <h4 className="text-sm font-black text-brand-dark uppercase tracking-tight mt-1.5 flex items-center gap-1.5">
                                  Project {weekIdx + 1}: {weekInfo.weeklyProject.title}
                                </h4>
                              </div>
                              
                              {activeEditingWeek !== weekIdx ? (
                                <button
                                  onClick={() => startEditingWeek(weekIdx)}
                                  className="text-2xs font-mono uppercase font-black bg-brand-dark hover:bg-brand-accent text-white px-3.5 py-2 rounded-none border border-brand-dark cursor-pointer transition-colors"
                                >
                                  Submit/Edit Project
                                </button>
                              ) : (
                                <div className="flex items-center gap-1.5 font-mono text-2xs font-black uppercase">
                                  <button
                                    onClick={() => handleSaveWeeklyProject(weekIdx)}
                                    className="bg-brand-accent hover:bg-brand-dark text-white px-3 py-2 rounded-none border border-brand-dark flex items-center gap-1 cursor-pointer transition-colors"
                                  >
                                    <Save className="h-3 w-3" /> Save Sheet
                                  </button>
                                  <button
                                    onClick={() => setActiveEditingWeek(null)}
                                    className="bg-[#EFEFE9] hover:bg-brand-bg text-brand-dark px-3 py-2 rounded-none border border-brand-dark cursor-pointer transition-colors"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              )}
                            </div>

                            <div className="space-y-3">
                              <p className="text-xs text-brand-dark/80 leading-relaxed font-sans font-medium">
                                {weekInfo.weeklyProject.description}
                              </p>
                              
                              {/* Deliverable requirements checklist */}
                              <div className="p-3 bg-[#EFEFE9] rounded-none border border-brand-dark/40 text-xs text-brand-dark/70">
                                <span className="font-mono text-[9px] text-brand-accent font-black tracking-wider uppercase block mb-1">DELIVERABLE SHEET REQUIREMENTS</span>
                                <div className="grid grid-cols-2 gap-2 font-sans font-semibold text-xs">
                                  {weekInfo.weeklyProject.requirements.map((req, rIdx) => (
                                    <div key={rIdx} className="flex items-center gap-2">
                                      <CheckSquare className="h-3.5 w-3.5 text-brand-accent stroke-[3]" />
                                      <span>{req}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Form inputs */}
                              {activeEditingWeek === weekIdx ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                                  
                                  {/* Notes field */}
                                  <div className="space-y-2">
                                    <label className="text-[10px] font-mono text-brand-dark/50 block font-black uppercase tracking-wider">DESIGN SPECS & EXPLANATION</label>
                                    <textarea
                                      value={projectNotes}
                                      onChange={(e) => setProjectNotes(e.target.value)}
                                      placeholder="Explain your floor plan layout, longitudinal section, material selections, and dynamic perspective solutions..."
                                      className="w-full h-48 border-2 border-brand-dark px-3 py-2 rounded-none text-xs font-sans focus:border-brand-accent outline-none resize-none bg-white text-brand-dark font-medium"
                                    />
                                  </div>

                                  {/* Canvas / File Upload option */}
                                  <div className="space-y-2">
                                    <label className="text-[10px] font-mono text-brand-dark/50 block font-black uppercase tracking-wider">BLUEPRINT SKETCH SHEETS</label>
                                    <div className="border-2 border-brand-dark rounded-none overflow-hidden bg-white">
                                      <DrawingCanvas 
                                        id={`week-project-canvas-${weekIdx}`}
                                        initialDataUrl={projectImage}
                                        onChange={(dataUrl) => setProjectImage(dataUrl)}
                                        placeholderText="Draw bubble diagram, plan, or section of your Sunday Project..."
                                      />
                                    </div>

                                    {/* Traditional File Upload backup */}
                                    <div className="flex items-center justify-between text-2xs font-mono bg-[#EFEFE9] p-2 rounded-none border border-brand-dark/30">
                                      <span className="text-brand-dark/50">Or attach sketch photo:</span>
                                      <label className="text-brand-dark font-black hover:underline cursor-pointer flex items-center gap-1">
                                        <Upload className="h-3 w-3 text-brand-accent" /> Select file
                                        <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                                      </label>
                                    </div>
                                  </div>

                                </div>
                              ) : (
                                // Viewer state
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                                  <div className="space-y-2 text-xs">
                                    <span className="font-mono text-2xs text-brand-dark/50 block font-black uppercase tracking-wider">DESIGN SPECS OUTLINE</span>
                                    {weekLog.projectNotes ? (
                                      <p className="text-brand-dark bg-white border border-brand-dark p-3 rounded-none font-sans leading-relaxed whitespace-pre-line min-h-32 font-semibold">
                                        {weekLog.projectNotes}
                                      </p>
                                    ) : (
                                      <div className="text-brand-dark/40 bg-[#EFEFE9] p-3 rounded-none text-center border border-dashed border-brand-dark/40 min-h-32 flex items-center justify-center font-mono text-2xs uppercase">
                                        No structural layout or specification details logged yet.
                                      </div>
                                    )}
                                  </div>

                                  <div className="space-y-2">
                                    <span className="font-mono text-2xs text-brand-dark/50 block font-black uppercase tracking-wider">CONCEPT SKETCHES DRAWING SHEET</span>
                                    {weekLog.projectImage && weekLog.projectImage !== 'none' ? (
                                      <div className="border-2 border-brand-dark rounded-none overflow-hidden bg-white aspect-video flex items-center justify-center">
                                        <img src={weekLog.projectImage} alt="Sunday project concept drawing" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                                      </div>
                                    ) : (
                                      <div className="text-brand-dark/40 bg-[#EFEFE9] p-3 rounded-none text-center border border-dashed border-brand-dark/40 aspect-video flex flex-col items-center justify-center text-xs gap-1 font-mono text-2xs uppercase">
                                        <PenTool className="h-6 w-6 text-brand-accent" />
                                        <span>No blueprints or elevations uploaded.</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
