import { DayLog, WeeklyLog, ReflectionJournal } from '../types';

const STORAGE_KEY = 'architect_growth_tracker_state';
const START_DATE_KEY = 'architect_growth_tracker_start_date';

// Initialize clean reflection journal
export function createEmptyReflection(): ReflectionJournal {
  return {
    learned: '',
    inspired: '',
    newIdea: '',
    drawingImprovement: '',
    designGoal: ''
  };
}

// Generate the initial 84-day logs
export function generateInitialDays(startDateStr: string): DayLog[] {
  const startDate = new Date(startDateStr);
  const logs: DayLog[] = [];

  for (let i = 0; i < 84; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + i);
    const dateStr = currentDate.toISOString().split('T')[0];

    logs.push({
      dayIndex: i,
      dateStr,
      habits: {
        wakeUp: false,
        drinkWater: false,
        stretch: false,
        meditation: false,
        read: false,
        concept: false,
        sketch: false,
        challenge: false,
        reflection: false,
        observation: false,
        workforce: false,
        planToday: false
      },
      readingBook: '',
      readingNote: '',
      sketchImage: 'none',
      sketchType: 'none',
      designNote: '',
      designImage: 'none',
      observationNote: '',
      reflectionJournal: createEmptyReflection(),
      workforceNote: '',
      isCompleted: false
    });
  }

  return logs;
}

// Generate initial 12-week logs
export function generateInitialWeeks(): WeeklyLog[] {
  const weeks: WeeklyLog[] = [];
  for (let i = 0; i < 12; i++) {
    weeks.push({
      weekIndex: i,
      projectNotes: '',
      projectImage: 'none',
      score: 0
    });
  }
  return weeks;
}

export interface AppState {
  startDate: string;
  days: DayLog[];
  weeks: WeeklyLog[];
  activeDayIndex: number;
}

export function loadAppState(): AppState {
  if (typeof window === 'undefined') {
    return {
      startDate: new Date().toISOString().split('T')[0],
      days: [],
      weeks: [],
      activeDayIndex: 0
    };
  }

  // Get start date
  let startDate = localStorage.getItem(START_DATE_KEY);
  if (!startDate) {
    startDate = new Date().toISOString().split('T')[0];
    localStorage.setItem(START_DATE_KEY, startDate);
  }

  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      // Validate structure matches
      if (parsed.days && parsed.days.length === 84 && parsed.weeks && parsed.weeks.length === 12) {
        return {
          startDate: parsed.startDate || startDate,
          days: parsed.days,
          weeks: parsed.weeks,
          activeDayIndex: parsed.activeDayIndex !== undefined ? parsed.activeDayIndex : 0
        };
      }
    } catch (e) {
      console.error('Failed to parse saved state, regenerating...', e);
    }
  }

  // Generate fresh state
  const initialDays = generateInitialDays(startDate);
  const initialWeeks = generateInitialWeeks();
  const state = {
    startDate,
    days: initialDays,
    weeks: initialWeeks,
    activeDayIndex: 0
  };
  saveAppState(state);
  return state;
}

export function saveAppState(state: AppState) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  localStorage.setItem(START_DATE_KEY, state.startDate);
}

// Calculate score for a specific week
export function calculateWeeklyScore(daysInWeek: DayLog[], weeklyProjectLog: WeeklyLog): number {
  // A week's score is composed of:
  // - Habits checked: 12 habits * 7 days = 84 total habits. This is 70% of the score.
  // - Weekly project completion and detail notes: 30% of the score.

  let totalHabitsChecked = 0;
  const maxHabits = 84; // 12 habits * 7 days

  daysInWeek.forEach(day => {
    const habits = day.habits;
    Object.values(habits).forEach(val => {
      if (val) totalHabitsChecked++;
    });
  });

  const habitsPercentage = (totalHabitsChecked / maxHabits) * 70;

  let projectPercentage = 0;
  if (weeklyProjectLog.projectImage && weeklyProjectLog.projectImage !== 'none') {
    projectPercentage += 20; // Drew/uploaded a project sketch
  }
  if (weeklyProjectLog.projectNotes && weeklyProjectLog.projectNotes.trim().length > 10) {
    projectPercentage += 10; // Left good detailed notes
  }

  return Math.round(habitsPercentage + projectPercentage);
}

// Calculate general program statistics
export function calculateStats(days: DayLog[], weeks: WeeklyLog[]): {
  totalSketches: number;
  completedDays: number;
  totalChallenges: number;
  totalWeeklyProjects: number;
  totalObservations: number;
  streak: number;
  averageScore: number;
} {
  let totalSketches = 0;
  let completedDays = 0;
  let totalChallenges = 0;
  let totalObservations = 0;

  days.forEach(day => {
    // Check sketch
    if (day.sketchImage && day.sketchImage !== 'none') {
      totalSketches++;
    }
    // Check design challenge
    if (day.designNote && day.designNote.trim().length > 0) {
      totalChallenges++;
    }
    // Check observations
    if (day.observationNote && day.observationNote.trim().length > 0) {
      totalObservations++;
    }
    // Completed day if reflection is done or has at least 4 habits checked
    const checkedHabitsCount = Object.values(day.habits).filter(Boolean).length;
    if (day.isCompleted || checkedHabitsCount >= 6) {
      completedDays++;
    }
  });

  let totalWeeklyProjects = 0;
  let sumScores = 0;
  weeks.forEach(w => {
    if (w.projectImage && w.projectImage !== 'none') {
      totalWeeklyProjects++;
    }
    sumScores += w.score;
  });

  // Calculate streak based on daily habits checked (at least 3 habits checked = active day in streak)
  let streak = 0;
  const today = new Date().toISOString().split('T')[0];
  
  // To keep it clean, let's count consecutively backwards from activeDayIndex
  // find out if consecutive days have active habits
  let tempStreak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    const checkedCount = Object.values(days[i].habits).filter(Boolean).length;
    if (checkedCount >= 3) {
      tempStreak++;
    } else {
      if (tempStreak > 0) {
        break;
      }
    }
  }
  streak = tempStreak;

  return {
    totalSketches,
    completedDays,
    totalChallenges,
    totalWeeklyProjects,
    totalObservations,
    streak,
    averageScore: Math.round(sumScores / 12)
  };
}
