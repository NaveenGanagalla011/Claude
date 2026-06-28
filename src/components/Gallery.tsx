import React, { useState } from 'react';
import { DayLog, WeeklyLog } from '../types';
import { getPromptForDay } from '../data/schedule';
import { PenTool, Calendar, BookOpen, Layers, X, Download } from 'lucide-react';

interface GalleryProps {
  days: DayLog[];
  weeks: WeeklyLog[];
  setActiveDayIndex: (idx: number) => void;
  onNavigate: (tab: string) => void;
}

interface GalleryItem {
  type: 'sketch' | 'challenge' | 'sunday';
  dayIndex: number;
  weekIndex: number;
  dateStr: string;
  image: string;
  title: string;
  prompt: string;
  notes?: string;
}

export default function Gallery({
  days,
  weeks,
  setActiveDayIndex,
  onNavigate
}: GalleryProps) {
  const [filterType, setFilterType] = useState<'all' | 'sketch' | 'challenge' | 'sunday'>('all');
  const [filterWeek, setFilterWeek] = useState<number | 'all'>('all');
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);

  // Compile all available sketches
  const galleryItems: GalleryItem[] = [];

  // Compile daily sketches
  days.forEach(day => {
    const prompt = getPromptForDay(day.dayIndex);
    const weekIndex = Math.floor(day.dayIndex / 7);
    
    // Day sketch (Block 4)
    if (day.sketchImage && day.sketchImage !== 'none') {
      galleryItems.push({
        type: 'sketch',
        dayIndex: day.dayIndex,
        weekIndex: weekIndex,
        dateStr: day.dateStr,
        image: day.sketchImage,
        title: `${prompt.sketchTopic} study`,
        prompt: prompt.sketchPrompt,
        notes: day.readingNote ? `Reading Notes: ${day.readingNote}` : undefined
      });
    }

    // Design Challenge sketch (Block 5)
    if (day.designImage && day.designImage !== 'none') {
      galleryItems.push({
        type: 'challenge',
        dayIndex: day.dayIndex,
        weekIndex: weekIndex,
        dateStr: day.dateStr,
        image: day.designImage,
        title: prompt.designChallengeTitle,
        prompt: prompt.designChallengePrompt,
        notes: day.designNote
      });
    }
  });

  // Compile weekly projects (Sundays)
  weeks.forEach(week => {
    if (week.projectImage && week.projectImage !== 'none') {
      galleryItems.push({
        type: 'sunday',
        dayIndex: (week.weekIndex * 7) + 6, // Sunday is day index 6 of the week
        weekIndex: week.weekIndex,
        dateStr: days[(week.weekIndex * 7) + 6]?.dateStr || `Week ${week.weekIndex + 1} Sunday`,
        image: week.projectImage,
        title: `1-Hour Project: ${weeks[week.weekIndex]?.projectNotes.substring(0, 30) || 'Architectural study'}`,
        prompt: "Concept, Bubble circulation map, Floor plans, Sections, and Elevations.",
        notes: week.projectNotes
      });
    }
  });

  // Apply filters
  const filteredItems = galleryItems.filter(item => {
    const matchesType = filterType === 'all' || item.type === filterType;
    const matchesWeek = filterWeek === 'all' || item.weekIndex === Number(filterWeek);
    return matchesType && matchesWeek;
  });

  return (
    <div className="max-w-7xl mx-auto px-0 space-y-8 pb-12">
      
      {/* Header */}
      <div className="border-b-2 border-brand-dark pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-brand-dark font-sans uppercase">
            SKETCHBOOK GALLERY
          </h1>
          <p className="text-xs font-mono uppercase tracking-wide text-brand-dark/60 mt-1.5">
            // Browse and download all technical drawings, perspective studies, and conceptual sketches generated across the 90 days.
          </p>
        </div>

        {/* Filters bar */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono uppercase font-black tracking-wide">
          <div className="flex items-center gap-1.5 bg-brand-bg p-1 rounded-none border border-brand-dark">
            <span className="text-brand-accent pl-1.5 text-2xs">// SOURCE:</span>
            {['all', 'sketch', 'challenge', 'sunday'].map(t => (
              <button
                key={t}
                onClick={() => setFilterType(t as any)}
                className={`px-2.5 py-1 rounded-none uppercase text-2xs transition-all cursor-pointer ${
                  filterType === t 
                    ? 'bg-brand-dark text-white font-black' 
                    : 'text-brand-dark/60 hover:bg-brand-card'
                }`}
              >
                {t === 'all' ? 'All studies' : t === 'sketch' ? 'Daily sketches' : t === 'challenge' ? 'Design challenges' : 'Sunday projects'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 bg-brand-card p-1 rounded-none border border-brand-dark">
            <span className="text-brand-accent pl-1.5 text-2xs">// WEEK:</span>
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

      {/* Grid container */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-brand-dark rounded-none bg-brand-card text-brand-dark/50 flex flex-col items-center justify-center space-y-3 p-8">
          <PenTool className="h-10 w-10 text-brand-accent" />
          <p className="text-sm font-black text-brand-dark uppercase tracking-tight">No architectural sketches match the criteria.</p>
          <p className="text-xs max-w-xs leading-relaxed font-medium">
            Go to the **Daily Workspace** and save drawing canvas strokes or upload physical files to populate your portfolio gallery!
          </p>
          <button 
            onClick={() => onNavigate('workspace')}
            className="text-2xs font-mono uppercase font-black bg-brand-accent text-white hover:bg-brand-dark px-4 py-2.5 rounded-none border border-brand-dark cursor-pointer transition-colors"
          >
            Launch workspace
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredItems.map((item, index) => (
            <div 
              key={index}
              onClick={() => setSelectedItem(item)}
              className="group border-2 border-brand-dark bg-brand-card rounded-none overflow-hidden cursor-pointer shadow-none hover:bg-brand-bg/10 transition-all flex flex-col justify-between"
            >
              <div className="aspect-square bg-white border-b-2 border-brand-dark overflow-hidden relative">
                <img 
                  src={item.image} 
                  alt={item.title} 
                  className="w-full h-full object-contain p-2 group-hover:scale-102 transition-transform"
                  referrerPolicy="no-referrer"
                />
                
                {/* Micro category tag */}
                <span className={`absolute top-3 left-3 text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-none border border-brand-dark text-white font-black ${
                  item.type === 'sketch' ? 'bg-brand-dark' : item.type === 'challenge' ? 'bg-brand-accent' : 'bg-brand-dark'
                }`}>
                  {item.type}
                </span>
              </div>

              {/* Title & info footer */}
              <div className="p-3.5 space-y-1 bg-brand-card">
                <span className="text-[9px] font-mono text-brand-dark/50 block font-bold uppercase">
                  WEEK {item.weekIndex + 1} • {item.dateStr}
                </span>
                <h3 className="text-xs font-black text-brand-dark uppercase tracking-tight line-clamp-1 group-hover:text-brand-accent">
                  {item.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Item Viewer Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-brand-card border-2 border-brand-dark rounded-none max-w-4xl w-full max-h-[90vh] overflow-y-auto flex flex-col shadow-none">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b-2 border-brand-dark font-mono">
              <div>
                <span className="text-[9px] text-brand-accent uppercase tracking-widest block font-black">
                  WEEK {selectedItem.weekIndex + 1} • {selectedItem.dateStr} • {selectedItem.type.toUpperCase()} // SKETCHBOOK DETAIL
                </span>
                <h2 className="text-base font-black text-brand-dark uppercase tracking-tight">{selectedItem.title}</h2>
              </div>
              <button 
                onClick={() => setSelectedItem(null)}
                className="p-1.5 border-2 border-brand-dark hover:bg-brand-bg rounded-none text-brand-dark font-black cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              
              {/* Left Sketch frame */}
              <div className="md:col-span-7 bg-white border-2 border-brand-dark rounded-none p-3 aspect-square flex items-center justify-center">
                <img 
                  src={selectedItem.image} 
                  alt={selectedItem.title} 
                  className="max-h-[50vh] object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Right metadata panel */}
              <div className="md:col-span-5 space-y-4">
                <div className="bg-[#EFEFE9] p-4 rounded-none border border-brand-dark space-y-2">
                  <span className="text-[9px] font-mono text-brand-dark/50 block font-black uppercase tracking-widest">// ASSIGNED EXERCISE BRIEF</span>
                  <p className="text-xs text-brand-dark/85 leading-relaxed font-sans font-bold">
                    {selectedItem.prompt}
                  </p>
                </div>

                {selectedItem.notes && (
                  <div className="space-y-1 text-xs">
                    <span className="font-mono text-2xs text-brand-dark/50 block font-black uppercase tracking-wider">DESIGN SPECIFICATION NOTES</span>
                    <p className="text-brand-dark bg-white border border-brand-dark p-3 rounded-none leading-relaxed font-sans whitespace-pre-line overflow-y-auto max-h-48 font-medium">
                      {selectedItem.notes}
                    </p>
                  </div>
                )}

                <div className="pt-4 border-t border-brand-dark/20 flex flex-col sm:flex-row items-stretch gap-2 font-mono text-xs uppercase font-black">
                  <a 
                    href={selectedItem.image} 
                    download={`architecture-sketch-w${selectedItem.weekIndex + 1}.png`}
                    className="flex-1 bg-brand-accent hover:bg-brand-dark text-white py-2.5 px-3 rounded-none border border-brand-dark flex items-center justify-center gap-1.5 cursor-pointer transition-colors text-center"
                  >
                    <Download className="h-3.5 w-3.5" /> Download Blueprint
                  </a>
                  <button
                    onClick={() => {
                      setSelectedItem(null);
                      setActiveDayIndex(selectedItem.dayIndex);
                      onNavigate('workspace');
                    }}
                    className="flex-1 border-2 border-brand-dark hover:bg-brand-bg text-brand-dark py-2.5 px-3 rounded-none flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                  >
                    <Layers className="h-3.5 w-3.5" /> Edit on Board
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
