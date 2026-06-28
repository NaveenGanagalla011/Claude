import React, { useState } from 'react';
import { DayLog } from '../types';
import { getPromptForDay } from '../data/schedule';
import { Search, FileText, Eye, BookOpen, Award, Compass, AlertCircle } from 'lucide-react';

interface JournalLogsProps {
  days: DayLog[];
  setActiveDayIndex: (idx: number) => void;
  onNavigate: (tab: string) => void;
}

export default function JournalLogs({
  days,
  setActiveDayIndex,
  onNavigate
}: JournalLogsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterWeek, setFilterWeek] = useState<number | 'all'>('all');

  // Filter logs that have active journal/notes content
  const contentLogs = days.filter(day => {
    // Check if day has any entered text
    const hasReadingNote = day.readingNote && day.readingNote.trim().length > 0;
    const hasDesignNote = day.designNote && day.designNote.trim().length > 0;
    const hasObservationNote = day.observationNote && day.observationNote.trim().length > 0;
    const hasWorkforceNote = day.workforceNote && day.workforceNote.trim().length > 0;
    
    const r = day.reflectionJournal;
    const hasReflection = (r.learned + r.inspired + r.newIdea + r.drawingImprovement + r.designGoal).trim().length > 0;

    const matchesSearch = searchTerm.trim() === '' || 
      (day.readingNote + day.readingBook + day.designNote + day.observationNote + day.workforceNote + 
       r.learned + r.inspired + r.newIdea + r.drawingImprovement + r.designGoal)
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesWeek = filterWeek === 'all' || Math.floor(day.dayIndex / 7) === Number(filterWeek);

    return (hasReadingNote || hasDesignNote || hasObservationNote || hasWorkforceNote || hasReflection) && matchesSearch && matchesWeek;
  });

  return (
    <div className="max-w-7xl mx-auto px-0 space-y-8 pb-12">
      
      {/* Header */}
      <div className="border-b-2 border-brand-dark pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-brand-dark font-sans uppercase">
            REFLECTION JOURNAL HISTORY
          </h1>
          <p className="text-xs font-mono uppercase tracking-wide text-brand-dark/60 mt-1.5">
            // Browse, search, and audit your daily readings, written design rationale, physical architectural observations, and milestone logs.
          </p>
        </div>

        {/* Search controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 text-xs font-mono">
          <div className="flex items-center gap-2 bg-brand-bg border-2 border-brand-dark px-3 py-1.5 rounded-none text-brand-dark">
            <Search className="h-3.5 w-3.5 text-brand-accent" />
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search concepts, books, master architects..."
              className="bg-transparent border-none outline-none text-2xs focus:ring-0 w-48 sm:w-64 placeholder-brand-dark/40 font-bold uppercase"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-brand-card p-1.5 rounded-none border-2 border-brand-dark uppercase">
            <span className="text-brand-accent pl-1 font-black text-2xs">// WEEK:</span>
            <select
              value={filterWeek}
              onChange={(e) => setFilterWeek(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="bg-transparent border-none outline-none text-2xs font-black text-brand-dark uppercase cursor-pointer"
            >
              <option value="all">All Weeks (1-12)</option>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i}>Week {i + 1}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* History List */}
      {contentLogs.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-brand-dark bg-brand-card text-brand-dark/50 flex flex-col items-center justify-center space-y-3 rounded-none p-8">
          <AlertCircle className="h-8 w-8 text-brand-accent" />
          <p className="text-sm font-black text-brand-dark uppercase tracking-tight">No matching logs found.</p>
          <p className="text-xs max-w-sm leading-relaxed font-medium">
            Fill out notes in the daily blocks inside the **Daily Workspace** to accumulate a searchable reference database of your training!
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {contentLogs.map((day, index) => {
            const prompt = getPromptForDay(day.dayIndex);
            return (
              <div 
                key={index}
                className="border-2 border-brand-dark bg-brand-card rounded-none p-6 space-y-6 hover:bg-brand-bg/10 transition-all shadow-none"
              >
                {/* Log Meta Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-brand-dark pb-3 gap-2 text-xs font-mono">
                  <div>
                    <span className="text-brand-accent font-black block uppercase text-2xs">
                      WEEK {Math.floor(day.dayIndex / 7) + 1} • DAY {(day.dayIndex % 7) + 1} ({prompt.dayOfWeekName}) // LOG ENTRY
                    </span>
                    <h3 className="text-sm font-black text-brand-dark uppercase tracking-tight">{day.dateStr}</h3>
                  </div>
                  <button
                    onClick={() => {
                      setActiveDayIndex(day.dayIndex);
                      onNavigate('workspace');
                    }}
                    className="self-start sm:self-center font-mono text-2xs uppercase font-black bg-brand-accent text-white hover:bg-brand-dark hover:border-brand-dark px-3 py-2 rounded-none border border-brand-dark cursor-pointer transition-colors"
                  >
                    Load in Workspace
                  </button>
                </div>

                {/* Subsections grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  
                  {/* Reading Takeaways */}
                  {day.readingNote && (
                    <div className="space-y-2">
                      <h4 className="font-mono text-brand-accent uppercase text-2xs flex items-center gap-1 font-black tracking-wider">
                        <BookOpen className="h-3.5 w-3.5" /> READING STUDY: {day.readingBook || prompt.suggestedBook}
                      </h4>
                      <p className="text-brand-dark/80 bg-[#EFEFE9] p-3 rounded-none leading-relaxed font-sans border border-brand-dark/40 whitespace-pre-line font-medium">
                        {day.readingNote}
                      </p>
                    </div>
                  )}

                  {/* Design Challenge rationale */}
                  {day.designNote && (
                    <div className="space-y-2">
                      <h4 className="font-mono text-brand-accent uppercase text-2xs flex items-center gap-1 font-black tracking-wider">
                        <Compass className="h-3.5 w-3.5" /> DESIGN BRIEF: {prompt.designChallengeTitle}
                      </h4>
                      <p className="text-brand-dark/80 bg-[#EFEFE9] p-3 rounded-none leading-relaxed font-sans border border-brand-dark/40 whitespace-pre-line font-medium">
                        {day.designNote}
                      </p>
                    </div>
                  )}

                  {/* Observation logging */}
                  {day.observationNote && (
                    <div className="space-y-2">
                      <h4 className="font-mono text-brand-accent uppercase text-2xs flex items-center gap-1 font-black tracking-wider">
                        <Eye className="h-3.5 w-3.5" /> PHYSICAL OBSERVATION LOG
                      </h4>
                      <p className="text-brand-dark/80 bg-[#EFEFE9] p-3 rounded-none leading-relaxed font-sans border border-brand-dark/40 whitespace-pre-line font-medium">
                        {day.observationNote}
                      </p>
                    </div>
                  )}

                  {/* Workforce Development */}
                  {day.workforceNote && (
                    <div className="space-y-2">
                      <h4 className="font-mono text-brand-accent uppercase text-2xs flex items-center gap-1 font-black tracking-wider">
                        <Award className="h-3.5 w-3.5" /> PROFESSIONAL SKILLS EXERCISE
                      </h4>
                      <p className="text-brand-dark/80 bg-[#EFEFE9] p-3 rounded-none leading-relaxed font-sans border border-brand-dark/40 whitespace-pre-line font-medium">
                        {day.workforceNote}
                      </p>
                    </div>
                  )}

                  {/* Reflection Journal block */}
                  {Object.values(day.reflectionJournal).some(v => v.trim().length > 0) && (
                    <div className="md:col-span-2 bg-[#EFEFE9] p-4 rounded-none border border-brand-dark space-y-3">
                      <h4 className="font-mono text-brand-accent uppercase text-2xs flex items-center gap-1 border-b border-brand-dark/30 pb-1.5 font-black tracking-wider">
                        <FileText className="h-3.5 w-3.5" /> DAILY REFLECTION & PLANNING
                      </h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-sans">
                        {day.reflectionJournal.learned && (
                          <div>
                            <span className="text-[10px] font-mono text-brand-accent block uppercase font-black tracking-wide">What did I learn?</span>
                            <span className="text-brand-dark font-semibold">{day.reflectionJournal.learned}</span>
                          </div>
                        )}
                        {day.reflectionJournal.inspired && (
                          <div>
                            <span className="text-[10px] font-mono text-brand-accent block uppercase font-black tracking-wide">What inspired me?</span>
                            <span className="text-brand-dark font-semibold">{day.reflectionJournal.inspired}</span>
                          </div>
                        )}
                        {day.reflectionJournal.newIdea && (
                          <div>
                            <span className="text-[10px] font-mono text-brand-accent block uppercase font-black tracking-wide">New architectural idea</span>
                            <span className="text-brand-dark font-semibold">{day.reflectionJournal.newIdea}</span>
                          </div>
                        )}
                        {day.reflectionJournal.drawingImprovement && (
                          <div>
                            <span className="text-[10px] font-mono text-brand-accent block uppercase font-black tracking-wide">Drawing improvement goal</span>
                            <span className="text-brand-dark font-semibold">{day.reflectionJournal.drawingImprovement}</span>
                          </div>
                        )}
                        {day.reflectionJournal.designGoal && (
                          <div className="sm:col-span-2 border-t border-brand-dark/20 pt-2 mt-1">
                            <span className="text-[10px] font-mono text-brand-accent block uppercase font-black tracking-wide">Today's design goal</span>
                            <span className="text-brand-dark font-black uppercase tracking-tight">{day.reflectionJournal.designGoal}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
