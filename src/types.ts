export interface ReflectionJournal {
  learned: string;
  inspired: string;
  newIdea: string;
  drawingImprovement: string;
  designGoal: string;
}

export interface DayLog {
  dayIndex: number; // 0 to 83
  dateStr: string; // e.g. "2026-06-28"
  habits: {
    wakeUp: boolean; // Wake up at 5:30
    drinkWater: boolean; // Drink water
    stretch: boolean; // Stretch
    meditation: boolean; // Meditation
    read: boolean; // Read architecture (25m)
    concept: boolean; // Learn one new concept
    sketch: boolean; // Sketch for 30m
    challenge: boolean; // Design challenge (25m)
    reflection: boolean; // Reflection journal (15m)
    observation: boolean; // Observe one building detail
    workforce: boolean; // Learn one workforce skill
    planToday: boolean; // Plan today's work
  };
  readingBook: string;
  readingNote: string;
  sketchImage: string; // Data URI for custom sketches or uploaded photos
  sketchType: 'drawn' | 'uploaded' | 'none';
  designNote: string;
  designImage: string; // Sketch/drawing made for the design challenge
  observationNote: string;
  reflectionJournal: ReflectionJournal;
  workforceNote: string;
  isCompleted: boolean;
}

export interface WeeklyLog {
  weekIndex: number; // 0 to 11
  projectNotes: string;
  projectImage: string; // Drawing or scheme for the Sunday project
  score: number; // calculated score out of 100 based on habits & tasks
}

export interface ProgramStats {
  totalSketchesCount: number;
  booksFinishedCount: number;
  totalChallengesCount: number;
  totalWeeklyProjectsCount: number;
  totalObservationsCount: number;
  streakDays: number;
}
