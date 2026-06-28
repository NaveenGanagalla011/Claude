import React from 'react';
import { SUGGESTED_BOOKS } from '../data/schedule';
import { BookOpen, Sparkles, HelpCircle, Compass, Award, ExternalLink } from 'lucide-react';

export default function AboutGuide() {
  const curriculumDetails = [
    {
      month: "Month 1: Foundation (Weeks 1-4)",
      focus: "Think like an architect",
      topics: [
        { title: "Week 1: Observation", desc: "Learn to trace, measure, and analyze physical geometries, light sources, and human traffic flow in everyday environments." },
        { title: "Week 2: Drawing Basics", desc: "Master eye-level perspective lines, horizon heights, projection depths, and confident line-weight distributions." },
        { title: "Week 3: Architecture History", desc: "Absorb historic structural breakthroughs—from Roman masonry vaults to Brutalist forms—to contextualize modern patterns." },
        { title: "Week 4: Space Planning", desc: "Understand room dimensions, clear circulation pathways, ergonomic requirements, and furniture zoning grids." }
      ]
    },
    {
      month: "Month 2: Design Development (Weeks 5-8)",
      focus: "Understand why buildings work",
      topics: [
        { title: "Week 5: Materials", desc: "Express material authenticity (wood, masonry, glass, concrete). Study tectonic properties and assembly detailing." },
        { title: "Week 6: Structure", desc: "Learn column spacing, trusses, large-span beams, load-bearing paths, and steel suspension dynamics." },
        { title: "Week 7: Climate", desc: "Incorporate passive cooling, solar orientation heat gains, prevailing wind chutes, and bioretention drainage." },
        { title: "Week 8: Human Scale", desc: "Observe ergonomic dimensions, accessibility codes, human sight-lines, and cozy proportions (Golden Ratio)." }
      ]
    },
    {
      month: "Month 3: Professional Architect (Weeks 9-12)",
      focus: "Work like an architect",
      topics: [
        { title: "Week 9: Construction Details", desc: "Draw water barriers, insulation envelopes, metal flashings, expansion joints, and structural concrete footings." },
        { title: "Week 10: Presentation Skills", desc: "Organize visual storyboards, color material boards, exploding axonometric layouts, and verbal pitching decks." },
        { title: "Week 11: Portfolio Development", desc: "Curate selected work spreads, process booklets, and CV sheets styled with technical blueprint alignments." },
        { title: "Week 12: Real Project Study", desc: "Contextualize layouts around existing public spaces or historical master builders to prove responsive design capability." }
      ]
    }
  ];

  const coreBookDetails = [
    { title: "101 Things I Learned in Architecture School", author: "Matthew Frederick", synopsis: "A concise primer of essential visual theories, drafting rules, and creative guidelines compiled by an architect and professor." },
    { title: "Architecture: Form, Space, and Order", author: "Francis D. K. Ching", synopsis: "The absolute classic bible mapping out formal vocabulary, volumetric relationships, structural frameworks, and perspective drawings." },
    { title: "The Architecture of Happiness", author: "Alain de Botton", synopsis: "An elegant philosophical discussion on how spaces and materials alter human psychology, moods, and societal values." },
    { title: "A Pattern Language", author: "Christopher Alexander", synopsis: "A monumental catalog of modular, town-centric layouts, house frameworks, and window-seat arrangements detailing timeless design habits." },
    { title: "Thinking Architecture", author: "Peter Zumthor", synopsis: "Atmospheric, personal essays regarding structural honesty, light, tactile materials, and spatial memory by a Pritzker-winning master." }
  ];

  return (
    <div className="max-w-4xl mx-auto px-0 space-y-12 pb-12">
      
      {/* Page Header */}
      <div className="border-b-2 border-brand-dark pb-4">
        <h1 className="text-3xl font-black tracking-tight text-brand-dark font-sans uppercase">
          TRAINING CURRICULUM MANUAL
        </h1>
        <p className="text-xs font-mono uppercase tracking-wide text-brand-dark/60 mt-1.5">
          // A deep dive into the habits, reading syllabi, box-breathing techniques, and weekly milestones structuring your 90-day progress.
        </p>
      </div>

      {/* Routine Blocks Explanation */}
      <div className="space-y-4">
        <h2 className="text-xs font-mono tracking-widest text-brand-accent uppercase font-black">
          01. THE 2-HOUR MORNING BLOCK SYSTEM
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
          <div className="border-2 border-brand-dark p-5 rounded-none bg-brand-card space-y-2">
            <h3 className="font-black text-brand-dark uppercase flex items-center gap-1.5 tracking-tight">
              <Compass className="h-4 w-4 text-brand-accent" /> Phase 1: Mind & Body (5:30 AM – 5:55 AM)
            </h3>
            <p className="text-brand-dark/80 leading-relaxed font-medium">
              Start with a clean physical canvas: drink water, open window blinds for natural circadian daylight, and perform light muscular stretching.
            </p>
            <p className="text-brand-dark/60 italic font-medium">
              Dedicate 15 minutes to **Architectural Mind Meditation** (using the box breathing visualizer). Close your eyes and mentally walk through masterpiece corridors—observing light paths, column spacing, and doors.
            </p>
          </div>

          <div className="border-2 border-brand-dark p-5 rounded-none bg-brand-card space-y-2">
            <h3 className="font-black text-brand-dark uppercase flex items-center gap-1.5 tracking-tight">
              <BookOpen className="h-4 w-4 text-brand-accent" /> Phase 2: Technical Intake (5:55 AM – 6:50 AM)
            </h3>
            <p className="text-brand-dark/80 leading-relaxed font-medium">
              Spend 25 minutes reading specialized architecture history, climate-responsive structures, or biographies. Log core insights in your journal database.
            </p>
            <p className="text-brand-dark/60 italic font-medium">
              Transition directly to 30 minutes of **Sketching Practice**. Sharpen your perspective lines, door details, tree profiles, or furniture textures. Constant hand practice builds subconscious visual translation muscle.
            </p>
          </div>

          <div className="border-2 border-brand-dark p-5 rounded-none bg-brand-card space-y-2 sm:col-span-2">
            <h3 className="font-black text-brand-dark uppercase flex items-center gap-1.5 tracking-tight">
              <Sparkles className="h-4 w-4 text-brand-accent" /> Phase 3: Conception & Reflection (6:50 AM – 7:30 AM)
            </h3>
            <p className="text-brand-dark/80 leading-relaxed font-medium">
              Challenge yourself with the daily **25-Minute Design Challenge** (bus stop, tea kiosk, micro-library). Draw rapid plans, sections, or axonometrics on your concept canvas. Don't seek perfection—focus on speed and spatial zoning.
            </p>
            <p className="text-brand-dark/60 italic font-medium">
              Conclude with 15 minutes of structured **Reflection & Journaling**. Answer: What did I learn? What inspired me? What is my goal today? This anchors your knowledge and plans your day like a practicing architect.
            </p>
          </div>
        </div>
      </div>

      {/* Suggested Books Syllabus */}
      <div className="space-y-4">
        <h2 className="text-xs font-mono tracking-widest text-brand-accent uppercase font-black">
          02. CORE REFERENCE SYLLABUS (BOOK LIST)
        </h2>

        <div className="border-2 border-brand-dark rounded-none divide-y-2 divide-brand-dark overflow-hidden bg-brand-card">
          {coreBookDetails.map((book, bIdx) => (
            <div key={bIdx} className="p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-start text-xs font-sans hover:bg-brand-bg transition-colors">
              <div className="md:col-span-4 space-y-1">
                <span className="font-mono text-brand-accent uppercase font-black text-[9px]">// VOLUME 0{bIdx + 1}</span>
                <h3 className="text-xs font-black text-brand-dark uppercase tracking-tight leading-tight">{book.title}</h3>
                <p className="text-brand-dark/60 font-mono text-3xs uppercase font-bold">By {book.author}</p>
              </div>
              <div className="md:col-span-8">
                <p className="text-brand-dark/80 leading-relaxed text-xs font-medium">
                  {book.synopsis}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Month-by-month Curriculum detailed breakdown */}
      <div className="space-y-4">
        <h2 className="text-xs font-mono tracking-widest text-brand-accent uppercase font-black">
          03. 12-WEEK TRAINING TIMELINE
        </h2>

        <div className="space-y-6">
          {curriculumDetails.map((sec, sIdx) => (
            <div key={sIdx} className="border-2 border-brand-dark rounded-none overflow-hidden bg-brand-card">
              <div className="bg-[#EFEFE9] border-b-2 border-brand-dark px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono">
                <span className="text-xs font-black text-brand-dark uppercase tracking-tight">{sec.month}</span>
                <span className="text-[10px] text-brand-dark/60 uppercase font-bold">
                  Milestone Goal: <strong className="text-brand-dark font-black">{sec.focus}</strong>
                </span>
              </div>

              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                {sec.topics.map((top, tIdx) => (
                  <div key={tIdx} className="space-y-1">
                    <h4 className="font-black text-brand-dark uppercase tracking-tight">{top.title}</h4>
                    <p className="text-brand-dark/80 leading-relaxed font-medium">{top.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
