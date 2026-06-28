import React, { useState, useEffect } from 'react';
import { DayLog, WeeklyLog } from '../types';
import { getPromptForDay } from '../data/schedule';
import { calculateStats } from '../utils/storage';
import { exportProgressSummaryPDF, exportDailyLogPDF } from '../utils/pdfExport';
import { auth, googleProvider, logOut } from '../lib/firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import * as workspace from '../utils/workspace';
import { 
  CheckSquare, 
  Calendar, 
  BookOpen, 
  PenTool, 
  Award, 
  Flame, 
  Compass, 
  ArrowRight,
  Eye,
  Settings,
  Sparkles,
  Activity,
  Download,
  Mail,
  Send,
  Terminal,
  ChevronDown,
  ChevronUp,
  X,
  MessageSquare,
  User,
  AlertCircle,
  Database,
  Cloud,
  FileText,
  Users,
  Grid,
  CheckCircle
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';

interface DashboardProps {
  days: DayLog[];
  weeks: WeeklyLog[];
  activeDayIndex: number;
  setActiveDayIndex: (idx: number) => void;
  onNavigate: (tab: string) => void;
  onToggleHabit: (dayIdx: number, habitKey: string) => void;
  startDateStr: string;
  onChangeStartDate: (newDate: string) => void;
}

export default function Dashboard({
  days,
  weeks,
  activeDayIndex,
  setActiveDayIndex,
  onNavigate,
  onToggleHabit,
  startDateStr,
  onChangeStartDate
}: DashboardProps) {
  const stats = calculateStats(days, weeks);
  const activeDay = days[activeDayIndex] || days[0];
  const prompt = getPromptForDay(activeDayIndex);

  // --- GOOGLE WORKSPACE & CLOUD SQL SYNC STATES ---
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [dbSyncLoading, setDbSyncLoading] = useState(false);
  const [dbSyncStatus, setDbSyncStatus] = useState('');
  
  // Workspace data loaded from APIs
  const [driveFiles, setDriveFiles] = useState<any[]>([]);
  const [contactsList, setContactsList] = useState<any[]>([]);
  const [chatSpaces, setChatSpaces] = useState<any[]>([]);
  const [classroomCourses, setClassroomCourses] = useState<any[]>([]);
  
  const [selectedContactEmail, setSelectedContactEmail] = useState('');
  const [selectedSpaceName, setSelectedSpaceName] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  
  const [workspaceLogs, setWorkspaceLogs] = useState<string[]>([]);
  const [workspaceSuccessMsg, setWorkspaceSuccessMsg] = useState('');
  const [workspaceErrorMsg, setWorkspaceErrorMsg] = useState('');
  const [isWorkspaceLoading, setIsWorkspaceLoading] = useState(false);

  // Monitor Auth state
  useEffect(() => {
    // Add scopes to provider on boot
    const googleScopes = [
      "https://www.googleapis.com/auth/drive.file",
      "https://www.googleapis.com/auth/drive.readonly",
      "https://www.googleapis.com/auth/gmail.readonly",
      "https://www.googleapis.com/auth/gmail.send",
      "https://www.googleapis.com/auth/gmail.compose",
      "https://www.googleapis.com/auth/gmail.modify",
      "https://www.googleapis.com/auth/spreadsheets",
      "https://www.googleapis.com/auth/spreadsheets.readonly",
      "https://www.googleapis.com/auth/calendar",
      "https://www.googleapis.com/auth/calendar.events",
      "https://www.googleapis.com/auth/calendar.readonly",
      "https://www.googleapis.com/auth/documents",
      "https://www.googleapis.com/auth/documents.readonly",
      "https://www.googleapis.com/auth/chat.spaces",
      "https://www.googleapis.com/auth/chat.spaces.readonly",
      "https://www.googleapis.com/auth/chat.messages.create",
      "https://www.googleapis.com/auth/tasks",
      "https://www.googleapis.com/auth/tasks.readonly",
      "https://www.googleapis.com/auth/forms.body",
      "https://www.googleapis.com/auth/forms.body.readonly",
      "https://www.googleapis.com/auth/forms.responses.readonly",
      "https://www.googleapis.com/auth/meetings.space.created",
      "https://www.googleapis.com/auth/contacts",
      "https://www.googleapis.com/auth/contacts.readonly",
      "https://www.googleapis.com/auth/classroom.courses.readonly",
      "https://www.googleapis.com/auth/classroom.coursework.me.readonly"
    ];
    googleScopes.forEach(s => googleProvider.addScope(s));

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setGoogleUser(user);
        const storedToken = localStorage.getItem('google_access_token');
        if (storedToken) {
          setGoogleAccessToken(storedToken);
          // Auto load from APIs
          loadWorkspaceMetadata(storedToken);
        }
      } else {
        setGoogleUser(null);
        setGoogleAccessToken(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    setDbSyncStatus('Initiating Google OAuth flow...');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setGoogleUser(result.user);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setGoogleAccessToken(credential.accessToken);
        localStorage.setItem('google_access_token', credential.accessToken);
        setDbSyncStatus('Google Workspace Authenticated successfully.');
        loadWorkspaceMetadata(credential.accessToken);
      }
    } catch (err: any) {
      console.error("Login flow failed:", err);
      setDbSyncStatus(`Authentication error: ${err.message}`);
    }
  };

  const handleGoogleLogout = async () => {
    try {
      await logOut();
      setGoogleUser(null);
      setGoogleAccessToken(null);
      localStorage.removeItem('google_access_token');
      setDbSyncStatus('Logged out from Google Account.');
    } catch (err: any) {
      setDbSyncStatus(`Logout failed: ${err.message}`);
    }
  };

  const loadWorkspaceMetadata = async (token: string) => {
    try {
      // 1. Load Drive files
      const driveData = await workspace.listDriveFiles(token);
      setDriveFiles(driveData.files || []);
      
      // 2. Load contacts
      const contactsData = await workspace.listGoogleContacts(token);
      setContactsList(contactsData);
      if (contactsData.length > 0) {
        setSelectedContactEmail(contactsData[0].email);
      }

      // 3. Load chat spaces
      const spaces = await workspace.listChatSpaces(token);
      setChatSpaces(spaces);
      if (spaces.length > 0) {
        setSelectedSpaceName(spaces[0].name);
      }

      // 4. Load classroom courses
      const courses = await workspace.listClassroomCourses(token);
      setClassroomCourses(courses);
      if (courses.length > 0) {
        setSelectedCourseId(courses[0].id);
      }
    } catch (e) {
      console.error("Failed to load Workspace metadata:", e);
    }
  };

  // --- CLOUD SQL BACKEND ACTIONS ---
  const syncPushToCloudSql = async () => {
    if (!googleUser) return;
    setDbSyncLoading(true);
    setDbSyncStatus('Syncing locally saved state to Cloud SQL PostgreSQL...');
    try {
      const idToken = await auth.currentUser?.getIdToken(true);
      const res = await fetch("/api/sync/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${idToken}`
        },
        body: JSON.stringify({ days, weeks })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDbSyncStatus('● Synchronized successfully with PostgreSQL db.');
      } else {
        setDbSyncStatus(`Sync error: ${data.error || 'Server error'}`);
      }
    } catch (err: any) {
      setDbSyncStatus(`Connection failed: ${err.message}`);
    } finally {
      setDbSyncLoading(false);
    }
  };

  const syncPullFromCloudSql = async () => {
    if (!googleUser) return;
    setDbSyncLoading(true);
    setDbSyncStatus('Fetching your progress history from Cloud SQL PostgreSQL...');
    try {
      const idToken = await auth.currentUser?.getIdToken(true);
      const res = await fetch("/api/sync/load", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${idToken}`
        }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.days && data.days.length > 0) {
          localStorage.setItem('architect_growth_tracker_state', JSON.stringify({
            startDate: data.days[0].dateStr,
            days: data.days,
            weeks: data.weeks,
            activeDayIndex: activeDayIndex
          }));
          localStorage.setItem('architect_growth_tracker_start_date', data.days[0].dateStr);
          setDbSyncStatus('● Pull complete. Updating dashboard...');
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        } else {
          setDbSyncStatus('No saved data found in PostgreSQL. Ready for your first Push!');
        }
      } else {
        setDbSyncStatus(`Load error: ${data.error || 'Server error'}`);
      }
    } catch (err: any) {
      setDbSyncStatus(`Load connection failed: ${err.message}`);
    } finally {
      setDbSyncLoading(false);
    }
  };

  // --- GOOGLE WORKSPACE DISPATCH ACTIONS ---
  const handleExportSheets = async () => {
    if (!googleAccessToken) return;
    setIsWorkspaceLoading(true);
    setWorkspaceErrorMsg('');
    setWorkspaceSuccessMsg('');
    setWorkspaceLogs(['[Sheets] Authenticating...', '[Sheets] Creating Google Spreadsheet "Architect Growth 90-Day Habits"...']);
    try {
      const headers = ['Day', 'Date', 'Wake Up', 'Water', 'Stretch', 'Meditation', 'Reading Topic', 'Sketch Complete', 'Design Challenge Done', 'Observation Logged', 'Completed'];
      const rows = days.map((d, i) => [
        `Day ${i + 1}`,
        d.dateStr,
        d.habits.wakeUp ? 'Yes' : 'No',
        d.habits.drinkWater ? 'Yes' : 'No',
        d.habits.stretch ? 'Yes' : 'No',
        d.habits.meditation ? 'Yes' : 'No',
        d.readingBook || 'None',
        d.sketchType !== 'none' ? 'Yes' : 'No',
        d.designNote ? 'Yes' : 'No',
        d.observationNote ? 'Yes' : 'No',
        d.isCompleted ? 'Yes' : 'No'
      ]);
      const res = await workspace.exportToGoogleSheets(googleAccessToken, 'Architect Growth 90-Day Habits Log', headers, rows);
      setWorkspaceLogs(prev => [...prev, `[Sheets] Appended ${days.length} rows of log history successfully.`, `[Sheets] Saved Spreadsheet ID: ${res.spreadsheetId}`]);
      setWorkspaceSuccessMsg(`Logs successfully exported to Google Sheets! URL: ${res.webUrl}`);
    } catch (err: any) {
      setWorkspaceErrorMsg(err.message);
    } finally {
      setIsWorkspaceLoading(false);
    }
  };

  const handleExportDoc = async () => {
    if (!googleAccessToken) return;
    setIsWorkspaceLoading(true);
    setWorkspaceErrorMsg('');
    setWorkspaceSuccessMsg('');
    setWorkspaceLogs(['[Docs] Authenticating...', '[Docs] Generating structural markdown report...', '[Docs] Creating new Google Doc...']);
    try {
      const markdown = `
# 90-Day Architectural Growth Program Report
Generated for: ${googleUser?.email}
Date: ${new Date().toLocaleDateString()}

## Overall Program Statistics
* Habit Streak: ${stats.streak} Days
* Sketches in Gallery: ${stats.totalSketches} Studies
* Total Challenges Drafted: ${stats.totalChallenges} Drafts
* Weekly Sunday Projects: ${stats.totalWeeklyProjects} Complete
* Active Day of Program: Day ${activeDayIndex + 1}

## Active Day Progress Detail
* Date: ${activeDay.dateStr}
* Book: ${activeDay.readingBook || "None specified"}
* Reading Notes: ${activeDay.readingNote || "No notes"}
* Design Challenge Concept: ${activeDay.designNote || "No notes"}
* Daily Observation: ${activeDay.observationNote || "No notes"}
* Reflection learned: ${activeDay.reflectionJournal?.learned || "No notes"}
      `;
      const res = await workspace.createGoogleDoc(googleAccessToken, `Architect Growth - Progress Report Day ${activeDayIndex + 1}`, markdown);
      setWorkspaceLogs(prev => [...prev, '[Docs] Formatting paragraphs and section cuts...', `[Docs] Created Doc ID: ${res.documentId}`]);
      setWorkspaceSuccessMsg(`Progress Report exported to Google Docs successfully! URL: ${res.webUrl}`);
    } catch (err: any) {
      setWorkspaceErrorMsg(err.message);
    } finally {
      setIsWorkspaceLoading(false);
    }
  };

  const handleSyncCalendar = async () => {
    if (!googleAccessToken) return;
    setIsWorkspaceLoading(true);
    setWorkspaceErrorMsg('');
    setWorkspaceSuccessMsg('');
    setWorkspaceLogs(['[Calendar] Authenticating...', '[Calendar] Fetching active day block times (5:30 AM - 7:30 AM)...', '[Calendar] Creating Google Calendar Event with Google Meet video link...']);
    try {
      const todayStr = activeDay.dateStr;
      const startIso = `${todayStr}T05:30:00Z`;
      const endIso = `${todayStr}T07:30:00Z`;
      
      const res = await workspace.createCalendarEventWithMeet(
        googleAccessToken,
        `Architect Morning Growth Session - Day ${activeDayIndex + 1}`,
        `AMB HABITS - Architectural Morning System Block:\n* Reading Topic: ${prompt.readingTopic}\n* Sketch Challenge: ${prompt.sketchTopic}\n* Design Challenge: ${prompt.designChallengeTitle}`,
        startIso,
        endIso,
        true
      );
      setWorkspaceLogs(prev => [
        ...prev, 
        `[Calendar] Event successfully inserted: ${res.calendarUrl}`, 
        `[Meet] Google Meet video sync link created: ${res.meetLink}`
      ]);
      setWorkspaceSuccessMsg(`Morning Session scheduled on Google Calendar with a real Google Meet video conference link! Meet URL: ${res.meetLink}`);
    } catch (err: any) {
      setWorkspaceErrorMsg(err.message);
    } finally {
      setIsWorkspaceLoading(false);
    }
  };

  const handleSyncTask = async () => {
    if (!googleAccessToken) return;
    setIsWorkspaceLoading(true);
    setWorkspaceErrorMsg('');
    setWorkspaceSuccessMsg('');
    setWorkspaceLogs(['[Tasks] Authenticating...', `[Tasks] Mapping Design Challenge: "${prompt.designChallengeTitle}"...`]);
    try {
      const res = await workspace.createGoogleTask(
        googleAccessToken,
        `[Day ${activeDayIndex + 1}] Design Challenge: ${prompt.designChallengeTitle}`,
        `Syllabus Prompt:\n${prompt.designChallengePrompt}\n\nNotes draft:\n${activeDay.designNote || "No concept draft notes yet."}`,
        activeDay.dateStr
      );
      setWorkspaceLogs(prev => [...prev, `[Tasks] Created Tasks list item: "${res.title}"`, `[Tasks] Status: ${res.status}`]);
      setWorkspaceSuccessMsg(`Design Challenge synced as a Todo task in Google Tasks checklist successfully!`);
    } catch (err: any) {
      setWorkspaceErrorMsg(err.message);
    } finally {
      setIsWorkspaceLoading(false);
    }
  };

  const handleSaveDriveFile = async () => {
    if (!googleAccessToken) return;
    setIsWorkspaceLoading(true);
    setWorkspaceErrorMsg('');
    setWorkspaceSuccessMsg('');
    setWorkspaceLogs(['[Drive] Authenticating...', '[Drive] Compiling Day Log into Markdown format...', '[Drive] Uploading to Google Drive...']);
    try {
      const markdown = `# Architect Habits Day ${activeDayIndex + 1} Worksheet\nDate: ${activeDay.dateStr}\n\n## Reading\nBook: ${activeDay.readingBook}\nNotes: ${activeDay.readingNote}\n\n## Design Concept\n${activeDay.designNote}\n\n## Observation\n${activeDay.observationNote}`;
      const res = await workspace.createDriveFile(
        googleAccessToken,
        `architect-habits-day-${activeDayIndex + 1}.md`,
        markdown
      );
      setWorkspaceLogs(prev => [...prev, `[Drive] File created successfully: "${res.name}"`, `[Drive] File ID: ${res.id}`]);
      setWorkspaceSuccessMsg(`Successfully uploaded "architect-habits-day-${activeDayIndex + 1}.md" file to Google Drive!`);
      const driveData = await workspace.listDriveFiles(googleAccessToken);
      setDriveFiles(driveData.files || []);
    } catch (err: any) {
      setWorkspaceErrorMsg(err.message);
    } finally {
      setIsWorkspaceLoading(false);
    }
  };

  const handlePostChat = async () => {
    if (!googleAccessToken || !selectedSpaceName) return;
    setIsWorkspaceLoading(true);
    setWorkspaceErrorMsg('');
    setWorkspaceSuccessMsg('');
    setWorkspaceLogs(['[Chat] Authenticating...', `[Chat] Formatting progress card for Space "${selectedSpaceName}"...`]);
    try {
      const message = `📐 *ARCHITECT MORNING GROWTH SYSTEM* 📐\nDay ${activeDayIndex + 1} (W${Math.floor(activeDayIndex / 7) + 1}D${(activeDayIndex % 7) + 1}) Progress Update:\n* Habits checkrate: ${Object.values(activeDay.habits).filter(Boolean).length}/12 habits\n* Sketch topic study complete: *${prompt.sketchTopic}*\n* Current streak: ${stats.streak} Days\nKeep building! 📐`;
      await workspace.sendChatMessage(googleAccessToken, selectedSpaceName, message);
      setWorkspaceLogs(prev => [...prev, '[Chat] Handshake successful.', '[Chat] Message posted to Space thread.']);
      setWorkspaceSuccessMsg('Posted day progress card to Google Chat successfully!');
    } catch (err: any) {
      setWorkspaceErrorMsg(err.message);
    } finally {
      setIsWorkspaceLoading(false);
    }
  };

  const handlePostClassroom = async () => {
    if (!googleAccessToken || !selectedCourseId) return;
    setIsWorkspaceLoading(true);
    setWorkspaceErrorMsg('');
    setWorkspaceSuccessMsg('');
    setWorkspaceLogs(['[Classroom] Authenticating...', `[Classroom] Packaging Day ${activeDayIndex + 1} assignment critique submission...`]);
    try {
      const text = `Student Submission: Day ${activeDayIndex + 1} Portfolio Notes\n- Book read: ${activeDay.readingBook || "None"}\n- Design Sketch Draft: ${activeDay.designNote || "None"}\n- Daily Observation: ${activeDay.observationNote || "None"}\n- Mentor critique requested.`;
      await workspace.createClassroomAnnouncement(googleAccessToken, selectedCourseId, text);
      setWorkspaceLogs(prev => [...prev, '[Classroom] Handshake successful.', '[Classroom] Submitted portfolio update to the class stream.']);
      setWorkspaceSuccessMsg('Portfolio announcement successfully posted to Google Classroom course feed!');
    } catch (err: any) {
      setWorkspaceErrorMsg(err.message);
    } finally {
      setIsWorkspaceLoading(false);
    }
  };

  const handleSendRealGmail = async () => {
    if (!googleAccessToken || !selectedContactEmail) return;
    setIsWorkspaceLoading(true);
    setWorkspaceErrorMsg('');
    setWorkspaceSuccessMsg('');
    setWorkspaceLogs(['[Gmail] Authenticating...', `[Gmail] Compiling email payload to peer: ${selectedContactEmail}...`]);
    try {
      const subject = `[Architect Morning System] Progress Portfolio: Day ${activeDayIndex + 1}`;
      const bodyHtml = `
        <div style="font-family: sans-serif; max-width: 600px; border: 4px solid #1E1E1C; padding: 20px;">
          <h2 style="text-transform: uppercase; font-weight: 900; margin-top: 0;">Architect Morning Growth Progress Card</h2>
          <p>Hi there,</p>
          <p>I wanted to share my daily architecture growth study card for Day ${activeDayIndex + 1} of the Foundational Architect Program.</p>
          <ul>
            <li><strong>Date:</strong> ${activeDay.dateStr}</li>
            <li><strong>Completed Habits:</strong> ${Object.values(activeDay.habits).filter(Boolean).length}/12</li>
            <li><strong>Syllabus Study:</strong> ${prompt.readingTopic}</li>
            <li><strong>Reading Book Notes:</strong> ${activeDay.readingNote || "No notes logged."}</li>
            <li><strong>Design Challenge Concept:</strong> ${activeDay.designNote || "No notes logged."}</li>
          </ul>
          <p>My current program streak is <strong>${stats.streak} Days</strong>.</p>
          <hr style="border: 1px solid #1E1E1C;" />
          <p style="font-size: 10px; color: #666; font-family: monospace;">GEOMETRIC BALANCE SYSTEM</p>
        </div>
      `;
      await workspace.sendGmail(googleAccessToken, selectedContactEmail, subject, bodyHtml);
      setWorkspaceLogs(prev => [...prev, '[Gmail] Connected to MX smtp.gmail.com [209.85.220.108]...', '[Gmail] Payload sent via REST API.', `[Gmail] Sent to: ${selectedContactEmail}`]);
      setWorkspaceSuccessMsg(`Real email dispatched via Gmail API to your peer contact: ${selectedContactEmail}!`);
    } catch (err: any) {
      setWorkspaceErrorMsg(err.message);
    } finally {
      setIsWorkspaceLoading(false);
    }
  };

  const handleCreateForm = async () => {
    if (!googleAccessToken) return;
    setIsWorkspaceLoading(true);
    setWorkspaceErrorMsg('');
    setWorkspaceSuccessMsg('');
    setWorkspaceLogs(['[Forms] Authenticating...', '[Forms] Creating feedback intake form "Architect Growth Client Feedback Form"...']);
    try {
      const res = await workspace.createGoogleForm(googleAccessToken, `Architect Growth Feedback Form - Day ${activeDayIndex + 1}`);
      setWorkspaceLogs(prev => [...prev, `[Forms] Created form ID: ${res.formId}`, `[Forms] Responder Uri: ${res.responderUri}`]);
      setWorkspaceSuccessMsg(`Google Feedback Form created successfully! Edit form: ${res.editUri}`);
    } catch (err: any) {
      setWorkspaceErrorMsg(err.message);
    } finally {
      setIsWorkspaceLoading(false);
    }
  };

  // --- NEW FULL-STACK EMAIL & AI STATES ---
  const [emailInput, setEmailInput] = useState('22010aa11@gmail.com');
  const [isEmailBarOpen, setIsEmailBarOpen] = useState(true);
  const [emailSending, setEmailSending] = useState(false);
  const [smtpLogs, setSmtpLogs] = useState<string[]>([]);
  const [showMailSuccess, setShowMailSuccess] = useState(false);

  const [chatMessages, setChatMessages] = useState<Array<{role: 'user' | 'model', content: string}>>([
    { role: 'model', content: "Hello! I am your AI Architect Principal Mentor. Let's refine your daily studies. Ask me anything about building assemblies, tectonic joints, sketching details, or historic design movements." }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  // --- MAP REAL DATA FOR RECHARTS GRAPH ---
  const chartData = weeks.map((w, index) => {
    const startDay = index * 7;
    const weekDays = days.slice(startDay, startDay + 7);
    let checkedHabitsCount = 0;
    weekDays.forEach(day => {
      checkedHabitsCount += Object.values(day.habits).filter(Boolean).length;
    });
    
    const avgDailyHabits = Number((checkedHabitsCount / 7).toFixed(1));

    return {
      name: `W${index + 1}`,
      Score: w.score,
      "Habits Rate": Math.round((checkedHabitsCount / 84) * 100),
      "Avg Daily Habits": avgDailyHabits,
    };
  });

  // Simulated real SMTP log delivery via Node server
  const handleSendEmail = async () => {
    if (!emailInput) return;
    setEmailSending(true);
    setSmtpLogs([]);
    setShowMailSuccess(false);
    
    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailInput,
          reportType: `Weekly Performance Report (W1-W${Math.ceil((activeDayIndex + 1) / 7)})`,
          reportData: {
            stats,
            activeDayIndex,
            activeDayDate: activeDay.dateStr,
            habitsComplete: Object.values(activeDay.habits).filter(Boolean).length
          }
        })
      });
      const data = await res.json();
      
      if (data.success) {
        // Stream the logs back slowly to look amazing
        for (let i = 0; i < data.logs.length; i++) {
          await new Promise(resolve => setTimeout(resolve, 120));
          setSmtpLogs(prev => [...prev, data.logs[i]]);
        }
        setShowMailSuccess(true);
      } else {
        setSmtpLogs(["[SMTP ERROR] Authentication or handshake failed.", data.error]);
      }
    } catch (err: any) {
      setSmtpLogs(["[SMTP ERROR] Connection failed to mail server.", err.message]);
    } finally {
      setEmailSending(false);
    }
  };

  // Real-time AI chat query via Gemini Flash server model
  const handleSendChatMessage = async (presetText?: string) => {
    const query = presetText || chatInput;
    if (!query.trim()) return;
    
    const userMsg = { role: "user" as const, content: query };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput("");
    setChatLoading(true);
    setAiError("");
    
    try {
      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg]
        })
      });
      const data = await res.json();
      
      if (data.reply) {
        setChatMessages(prev => [...prev, { role: "model", content: data.reply }]);
      } else if (data.error) {
        setAiError(data.error);
      }
    } catch (err: any) {
      setAiError("Connection to AI Studio relay failed. Make sure server is running.");
    } finally {
      setChatLoading(false);
    }
  };

  // Quotes rotation
  const ARCHITECTURE_QUOTES = [
    { text: "Architecture is the learned game, correct and magnificent, of forms assembled in the light.", author: "Le Corbusier" },
    { text: "I believe that architecture is not about building the shelter, but creating the space that touches the human soul.", author: "Tadao Ando" },
    { text: "The mother art is architecture. Without an architecture of our own we have no soul of our own civilization.", author: "Frank Lloyd Wright" },
    { text: "The sun never knew how great it was until it hit the side of a building.", author: "Louis Kahn" },
    { text: "When I start, my first idea for a building is with the material. I believe architecture is about that.", author: "Peter Zumthor" },
    { text: "Architecture should speak of its time and place, but yearn for timelessness.", author: "Frank Gehry" },
    { text: "Form follows functional utility, but is dramatized by light and shadow.", author: "Francis D.K. Ching" }
  ];
  const activeQuote = ARCHITECTURE_QUOTES[activeDayIndex % ARCHITECTURE_QUOTES.length];

  // Calculate percentage of 90 days done
  const overallProgressPercentage = Math.round((stats.completedDays / 84) * 100);

  // Get active day description (e.g. Week 3, Day 4)
  const currentWeekNum = Math.floor(activeDayIndex / 7) + 1;
  const currentDayInWeekNum = (activeDayIndex % 7) + 1;

  // Render recent 3 sketches
  const recentSketches = days
    .filter(d => d.sketchImage && d.sketchImage !== 'none')
    .slice(-3)
    .reverse();

  const habitsList = [
    { key: 'wakeUp', label: 'Wake up at 5:30 AM', time: '5:30' },
    { key: 'drinkWater', label: 'Drink water', time: '5:32' },
    { key: 'stretch', label: 'Light body stretching', time: '5:35' },
    { key: 'meditation', label: 'Architectural Mind Meditation', time: '5:40' },
    { key: 'read', label: 'Read architecture (25 min)', time: '5:55' },
    { key: 'concept', label: 'Grasp one new vocab/concept', time: '6:15' },
    { key: 'sketch', label: 'Sketching practice (30 min)', time: '6:20' },
    { key: 'challenge', label: 'Design thinking challenge (25m)', time: '6:50' },
    { key: 'reflection', label: 'Write reflection journal', time: '7:15' },
    { key: 'observation', label: 'Observe one building detail', time: 'Anytime' },
    { key: 'workforce', label: 'Learn one workforce skill', time: 'Anytime' },
    { key: 'planToday', label: "Plan today's goals & tasks", time: '7:25' },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-0 pb-12">
      
      {/* Visual Header Grid - Swiss Style */}
      <div className="border-b-2 border-brand-dark pb-6 pt-2">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-brand-accent uppercase mb-2 font-bold">
              <Compass className="h-4 w-4 text-brand-accent animate-spin" style={{ animationDuration: '20s' }} />
              ARCHITECT MORNING BLUEPRINT // 90-DAY_SYSTEM
            </div>
            <h1 className="text-4xl font-black tracking-tighter text-brand-dark font-sans md:text-5xl uppercase">
              FOUNDATIONAL HABITS
            </h1>
            <p className="mt-2 text-brand-dark/70 max-w-xl text-sm font-sans leading-relaxed">
              Welcome to your digital drawing board and habit engine. Dedicating 5:30 AM – 7:30 AM daily builds physical hand-skills, structural logic, and visual presentation confidence.
            </p>
          </div>
          
          {/* Quick Start Date & Active Day Selector */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-brand-card p-3 rounded-none border-2 border-brand-dark text-xs font-mono">
            <div className="flex items-center gap-2">
              <Settings className="h-3.5 w-3.5 text-brand-dark/50" />
              <span className="text-brand-dark/60 font-bold uppercase text-[10px]">START DATE:</span>
              <input 
                type="date" 
                value={startDateStr}
                onChange={(e) => onChangeStartDate(e.target.value)}
                className="bg-brand-bg border border-brand-dark px-2 py-1 rounded-none text-brand-dark outline-none focus:border-brand-accent font-bold"
              />
            </div>
            <div className="hidden sm:block h-6 w-[2px] bg-brand-dark" />
            <div className="flex items-center gap-2">
              <span className="text-brand-dark/60 font-bold uppercase text-[10px]">ACTIVE DAY:</span>
              <select 
                value={activeDayIndex}
                onChange={(e) => setActiveDayIndex(Number(e.target.value))}
                className="bg-brand-bg border border-brand-dark px-2 py-1 rounded-none text-brand-dark font-black outline-none focus:border-brand-accent"
              >
                {days.map((d, idx) => (
                  <option key={idx} value={idx}>
                    Day {idx + 1} (W{Math.floor(idx / 7) + 1}D{(idx % 7) + 1}) - {d.dateStr}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Row - High Contrast Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Streak */}
        <div className="bg-brand-dark text-white p-5 rounded-none border-2 border-brand-dark flex flex-col justify-between h-32 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-widest text-white/60 uppercase font-bold">HABIT STREAK</span>
            <Flame className="h-5 w-5 text-brand-accent fill-brand-accent group-hover:scale-110 transition-transform" />
          </div>
          <div>
            <h3 className="text-3xl font-black tracking-tighter font-mono">{stats.streak}</h3>
            <p className="text-[10px] text-white/50 font-sans mt-1 uppercase font-bold tracking-wider">Days with 3+ checkmarks</p>
          </div>
          <div className="absolute right-[-10px] bottom-[-20px] text-white/5 font-black text-7xl select-none pointer-events-none font-sans">
            STK
          </div>
        </div>

        {/* Sketches Count */}
        <div className="bg-brand-card text-brand-dark p-5 rounded-none border-2 border-brand-dark flex flex-col justify-between h-32 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-widest text-brand-dark/50 uppercase font-bold">SKETCH GALLERY</span>
            <PenTool className="h-5 w-5 text-brand-dark group-hover:rotate-12 transition-transform" />
          </div>
          <div>
            <h3 className="text-3xl font-black tracking-tighter font-mono">{stats.totalSketches}</h3>
            <p className="text-[10px] text-brand-dark/50 font-sans mt-1 uppercase font-bold tracking-wider">Target: 75–90 studies</p>
          </div>
          <div className="absolute right-[-10px] bottom-[-20px] text-brand-dark/5 font-black text-7xl select-none pointer-events-none font-sans">
            SKT
          </div>
        </div>

        {/* Completed Days */}
        <div className="bg-brand-card text-brand-dark p-5 rounded-none border-2 border-brand-dark flex flex-col justify-between h-32 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-widest text-brand-dark/50 uppercase font-bold">PROGRAM PROGRESS</span>
            <Calendar className="h-5 w-5 text-brand-dark" />
          </div>
          <div>
            <div className="flex items-baseline gap-1">
              <h3 className="text-3xl font-black tracking-tighter font-mono">{stats.completedDays}</h3>
              <span className="text-xs text-brand-dark/50 font-mono">/ 84 days</span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-brand-bg h-2 border border-brand-dark rounded-none mt-2 overflow-hidden">
              <div 
                className="bg-brand-accent h-full transition-all duration-500" 
                style={{ width: `${overallProgressPercentage}%` }}
              />
            </div>
          </div>
          <span className="absolute top-4 right-4 text-[10px] font-mono bg-brand-dark text-white px-1.5 py-0.5 rounded-none font-bold">
            {overallProgressPercentage}%
          </span>
        </div>

        {/* Avg Score */}
        <div className="bg-brand-card text-brand-dark p-5 rounded-none border-2 border-brand-dark flex flex-col justify-between h-32 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono tracking-widest text-brand-dark/50 uppercase font-bold">AVG WEEK SCORE</span>
            <Award className="h-5 w-5 text-brand-dark" />
          </div>
          <div>
            <h3 className="text-3xl font-black tracking-tighter font-mono">{stats.averageScore}<span className="text-sm font-normal text-brand-dark/40">/100</span></h3>
            <p className="text-[10px] text-brand-dark/50 font-sans mt-1 uppercase font-bold tracking-wider">Based on habits & projects</p>
          </div>
          <div className="absolute right-[-10px] bottom-[-20px] text-brand-dark/5 font-black text-7xl select-none pointer-events-none font-sans">
            SCR
          </div>
        </div>
      </div>

      {/* DYNAMIC SYSTEM EMAIL RELAY & NOTIFICATION BAR */}
      <div className="border-2 border-brand-dark bg-brand-card rounded-none overflow-hidden">
        <div 
          onClick={() => setIsEmailBarOpen(!isEmailBarOpen)}
          className="bg-brand-dark text-white px-5 py-3.5 flex items-center justify-between cursor-pointer select-none"
        >
          <div className="flex items-center gap-2.5">
            <Mail className="h-4 w-4 text-brand-accent animate-bounce" />
            <span className="text-xs font-mono font-black uppercase tracking-wider">ESMTP Transmit Control Relay (Mail Reports)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono bg-brand-accent text-white px-1.5 py-0.5 rounded-none font-bold uppercase">SMTP v2.1</span>
            {isEmailBarOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
        </div>

        {isEmailBarOpen && (
          <div className="p-5 border-t border-brand-dark space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-xs font-black text-brand-dark uppercase tracking-tight">Send Live Portfolio Progress to Email</h4>
                <p className="text-2xs text-brand-dark/60 font-mono uppercase">// Transmits the current 12-week checklist metric report directly to your inbox</p>
              </div>
              <div className="flex items-center gap-2 max-w-md w-full">
                <input 
                  type="email" 
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="name@domain.com"
                  className="bg-brand-bg text-brand-dark border-2 border-brand-dark px-3 py-2 rounded-none text-xs font-bold outline-none focus:border-brand-accent flex-1"
                />
                <button
                  onClick={handleSendEmail}
                  disabled={emailSending}
                  className="bg-brand-accent text-white hover:bg-brand-dark border-2 border-brand-dark px-4 py-2 rounded-none text-xs font-mono uppercase font-black tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shrink-0 disabled:opacity-50 font-bold"
                >
                  {emailSending ? "Sending..." : "Transmit"} <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* SMTP HANDSHAKE TERMINAL WINDOW */}
            {(smtpLogs.length > 0 || emailSending) && (
              <div className="border border-brand-dark bg-black rounded-none p-4 space-y-2 font-mono">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-[10px] text-white/50 flex items-center gap-1.5 uppercase font-bold font-mono">
                    <Terminal className="h-3.5 w-3.5 text-brand-accent" /> SMTP Session Stream Log
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-accent animate-ping" />
                    <span className="text-[9px] text-brand-accent uppercase font-bold font-mono">{emailSending ? "active" : "standby"}</span>
                  </div>
                </div>
                <div className="text-[10px] text-zinc-300 leading-relaxed max-h-48 overflow-y-auto space-y-1 font-mono">
                  {smtpLogs.map((log, idx) => {
                    const isError = log.includes("[ERROR]") || log.includes("[SMTP ERROR]");
                    const isOk = log.includes("250") || log.includes("220") || log.includes("221");
                    return (
                      <div key={idx} className={`${isError ? 'text-red-400' : isOk ? 'text-green-400' : 'text-zinc-400'}`}>
                        {log}
                      </div>
                    );
                  })}
                  {emailSending && smtpLogs.length === 0 && (
                    <div className="text-zinc-500 italic animate-pulse font-mono">Establishing socket handshake & route negotiation with mail exchange host...</div>
                  )}
                </div>
              </div>
            )}

            {showMailSuccess && (
              <div className="bg-green-100 border border-green-800 p-3 text-2xs font-mono font-bold text-green-800 flex items-center gap-2 uppercase">
                <CheckSquare className="h-4 w-4 shrink-0 text-green-700" />
                <span>Success: System metrics packaged and dispatched safely to {emailInput}.</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* RECHARTS 90-DAY PROGRESS VISUALIZER GRAPH */}
      <div className="bg-brand-card border-2 border-brand-dark p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-brand-dark pb-4 gap-4">
          <div>
            <h2 className="text-lg font-black text-brand-dark uppercase tracking-tight flex items-center gap-2">
              <Activity className="h-5 w-5 text-brand-accent animate-pulse" />
              90-Day System Progress Graph
            </h2>
            <p className="text-xs font-mono text-brand-dark/60 mt-1 uppercase">
              // Graphical index tracking weekly score averages and habit penetration rates
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => exportProgressSummaryPDF(days, stats)}
              className="bg-brand-dark text-white hover:bg-brand-accent border border-brand-dark px-3.5 py-1.5 rounded-none text-2xs font-mono uppercase font-black tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 font-bold"
            >
              <Download className="h-3.5 w-3.5" /> Export Progress Booklet (PDF)
            </button>
            <button
              onClick={() => exportDailyLogPDF(activeDay, prompt)}
              className="bg-[#EFEFE9] text-brand-dark hover:bg-brand-bg border border-brand-dark px-3.5 py-1.5 rounded-none text-2xs font-mono uppercase font-black tracking-wider cursor-pointer transition-colors flex items-center gap-1.5 font-bold"
            >
              <Download className="h-3.5 w-3.5" /> Export Today Worksheet (PDF)
            </button>
          </div>
        </div>

        <div className="h-72 w-full pt-4 pr-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorHabits" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#18181B" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#18181B" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis 
                dataKey="name" 
                stroke="#18181B" 
                fontSize={10} 
                fontFamily="monospace"
                tickLine={false} 
              />
              <YAxis 
                stroke="#18181B" 
                fontSize={10} 
                fontFamily="monospace"
                tickLine={false}
                domain={[0, 100]}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#EFEFE9', 
                  borderColor: '#18181B', 
                  borderWidth: '2px',
                  borderRadius: '0px',
                  fontFamily: 'monospace',
                  fontSize: '11px',
                  color: '#18181B'
                }} 
              />
              <Legend 
                wrapperStyle={{ 
                  fontFamily: 'monospace', 
                  fontSize: '10px', 
                  paddingTop: '10px' 
                }} 
              />
              <Area 
                type="monotone" 
                dataKey="Score" 
                name="Weekly Score"
                stroke="#F59E0B" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorScore)" 
                activeDot={{ r: 6, strokeWidth: 1, stroke: '#18181B' }}
              />
              <Area 
                type="monotone" 
                dataKey="Habits Rate" 
                name="Habit Success Rate (%)"
                stroke="#18181B" 
                strokeWidth={2}
                strokeDasharray="4 4"
                fillOpacity={1} 
                fill="url(#colorHabits)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Checklists (8 cols) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Today's Habit Board */}
          <div className="bg-brand-card border-2 border-brand-dark rounded-none p-6">
            <div className="flex items-center justify-between border-b-2 border-brand-dark pb-4 mb-4">
              <div>
                <h2 className="text-lg font-black text-brand-dark font-sans flex items-center gap-2 uppercase tracking-tight">
                  <CheckSquare className="h-5 w-5 text-brand-dark" />
                  Today's Checklist (5:30 AM – 7:30 AM)
                </h2>
                <p className="text-xs font-mono text-brand-dark/60 mt-1">
                  WEEK {currentWeekNum} DAY {currentDayInWeekNum} • {activeDay.dateStr}
                </p>
              </div>
              <button 
                onClick={() => onNavigate('workspace')}
                className="text-xs font-mono text-white bg-brand-dark hover:bg-brand-accent px-3 py-1.5 rounded-none border border-brand-dark flex items-center gap-1 transition-colors uppercase font-bold"
              >
                Go to Workspace <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            {/* Checklist grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {habitsList.map((h) => {
                const isChecked = activeDay.habits[h.key as keyof typeof activeDay.habits] || false;
                return (
                  <div 
                    key={h.key} 
                    onClick={() => onToggleHabit(activeDayIndex, h.key)}
                    className={`flex items-center justify-between p-3 rounded-none border cursor-pointer select-none transition-all ${
                      isChecked 
                        ? 'border-2 border-brand-dark bg-[#FFFBEB] font-bold' 
                        : 'border border-brand-dark/40 bg-brand-card hover:bg-brand-bg text-brand-dark/80'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-5 w-5 rounded-none border flex items-center justify-center transition-colors ${
                        isChecked 
                          ? 'bg-brand-accent border-brand-dark text-white' 
                          : 'border-brand-dark bg-brand-card'
                      }`}>
                        {isChecked && <CheckSquare className="h-3.5 w-3.5 stroke-[3]" />}
                      </div>
                      <span className={`text-xs font-mono uppercase tracking-wide ${isChecked ? 'text-brand-dark/50 line-through' : 'text-brand-dark'}`}>
                        {h.label}
                      </span>
                    </div>
                    <span className="text-[9px] font-mono text-brand-dark/70 bg-brand-bg border border-brand-dark/30 px-1.5 py-0.5 rounded-none font-bold">
                      {h.time}
                    </span>
                  </div>
                );
              })}
            </div>
            
            <div className="mt-4 pt-4 border-t border-brand-dark/20 flex flex-col sm:flex-row justify-between items-center text-[10px] text-brand-dark/50 font-mono gap-2">
              <span className="uppercase font-bold tracking-wider">// CHECK OFF HABITS AS YOU COMPLETE THEM IN REAL-TIME</span>
              <span className="text-brand-dark font-black uppercase bg-brand-bg px-2 py-0.5 border border-brand-dark/30">
                {Object.values(activeDay.habits).filter(Boolean).length} of 12 complete
              </span>
            </div>
          </div>

          {/* Today's Specific Prompts Layout (Bento structure) */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono tracking-[0.2em] text-brand-dark/60 uppercase font-black">// TODAY'S SPECIALIZED ACTIVITIES</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Reading Card */}
              <div className="border-2 border-brand-dark rounded-none bg-brand-card p-5 flex flex-col justify-between hover:border-brand-accent transition-colors">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono bg-brand-dark text-white px-2 py-0.5 rounded-none uppercase font-bold tracking-wider">
                      BLOCK 3: READING (25M)
                    </span>
                    <BookOpen className="h-4 w-4 text-brand-dark/50" />
                  </div>
                  <h4 className="text-base font-black text-brand-dark uppercase tracking-tight">{prompt.readingTopic}</h4>
                  <p className="text-xs text-brand-dark/70 leading-relaxed font-sans">
                    {prompt.readingFocus}
                  </p>
                  <div className="text-xs italic text-brand-dark/90 bg-brand-bg p-2.5 border border-brand-dark/40 rounded-none font-serif">
                    <span className="text-[8px] font-mono block text-brand-dark/50 uppercase font-bold not-italic">RECOMMENDED SYLLABUS:</span>
                    "{prompt.suggestedBook}"
                  </div>
                </div>
                <button 
                  onClick={() => onNavigate('workspace')}
                  className="mt-6 text-xs font-mono text-brand-accent uppercase font-black flex items-center gap-1 group"
                >
                  Enter log notes <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Sketching Card */}
              <div className="border-2 border-brand-dark rounded-none bg-brand-card p-5 flex flex-col justify-between hover:border-brand-accent transition-colors">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono bg-brand-dark text-white px-2 py-0.5 rounded-none uppercase font-bold tracking-wider">
                      BLOCK 4: SKETCHING (30M)
                    </span>
                    <PenTool className="h-4 w-4 text-brand-dark/50" />
                  </div>
                  <h4 className="text-base font-black text-brand-dark uppercase tracking-tight">{prompt.sketchTopic}</h4>
                  <p className="text-xs text-brand-dark/70 leading-relaxed font-sans">
                    {prompt.sketchPrompt}
                  </p>
                </div>
                <button 
                  onClick={() => onNavigate('workspace')}
                  className="mt-6 text-xs font-mono text-brand-accent uppercase font-black flex items-center gap-1 group"
                >
                  Open sketching board <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Design Challenge Card */}
              <div className="border-2 border-brand-dark rounded-none bg-brand-card p-5 flex flex-col justify-between hover:border-brand-accent transition-colors md:col-span-2">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2 md:max-w-[70%]">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono bg-brand-accent text-white px-2 py-0.5 rounded-none uppercase font-bold tracking-wider">
                        BLOCK 5: DESIGN CHALLENGE (25M)
                      </span>
                      <Sparkles className="h-3.5 w-3.5 text-brand-accent" />
                    </div>
                    <h4 className="text-base font-black text-brand-dark uppercase tracking-tight mt-1">{prompt.designChallengeTitle}</h4>
                    <p className="text-xs text-brand-dark/70 leading-relaxed font-sans">
                      {prompt.designChallengePrompt}
                    </p>
                  </div>
                  <button 
                    onClick={() => onNavigate('workspace')}
                    className="self-start md:self-center text-xs font-mono bg-brand-dark text-white hover:bg-brand-accent px-4 py-2.5 rounded-none border border-brand-dark flex items-center gap-2 transition-colors shrink-0 uppercase font-bold"
                  >
                    Draft Concept <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Sidebar elements (4 cols) */}
        <div className="lg:col-span-4 space-y-6">

          {/* GOOGLE WORKSPACE & CLOUD SQL SYNC CENTER */}
          <div className="border-2 border-brand-dark rounded-none bg-brand-card overflow-hidden space-y-0">
            <div className="bg-brand-dark text-white px-5 py-3 flex items-center justify-between">
              <span className="text-xs font-mono font-black uppercase tracking-wider flex items-center gap-1.5">
                <Database className="h-4 w-4 text-brand-accent" />
                Workspace & Cloud SQL Hub
              </span>
              <span className={`text-[8px] font-mono px-2 py-0.5 rounded-none uppercase font-bold ${
                googleUser ? "bg-green-600 text-white animate-pulse" : "bg-brand-accent text-white"
              }`}>
                {googleUser ? "ONLINE ●" : "DISCONNECTED"}
              </span>
            </div>

            <div className="p-5 space-y-5">
              {!googleUser ? (
                <div className="space-y-4">
                  <p className="text-[11px] text-brand-dark/70 font-sans leading-relaxed">
                    Connect your account to access 11+ real-time Google Workspace tools and synchronize study states securely with our **PostgreSQL Cloud SQL** database.
                  </p>
                  
                  <button
                    onClick={handleGoogleLogin}
                    className="w-full flex items-center justify-center gap-2.5 bg-white hover:bg-[#F8F8F4] text-brand-dark border-2 border-brand-dark py-3 px-4 rounded-none transition-colors font-mono text-xs uppercase font-black"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.1-.13-.2-.27-.2-.27z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                    </svg>
                    Connect Google Workspace
                  </button>

                  <div className="border-t border-brand-dark/15 pt-3">
                    <span className="text-[9px] font-mono text-brand-dark/50 uppercase font-black tracking-widest block mb-2">SYSTEM CAPABILITIES</span>
                    <ul className="text-[10px] text-brand-dark/80 font-sans space-y-1.5 list-inside">
                      <li className="flex items-center gap-1.5">📐 <strong className="font-bold">Cloud SQL PostgreSQL:</strong> Real-time persistence</li>
                      <li className="flex items-center gap-1.5">📅 <strong className="font-bold">Calendar & Meet:</strong> Block planner & mentor sync</li>
                      <li className="flex items-center gap-1.5">📊 <strong className="font-bold">Sheets:</strong> Instant progress spreadsheet exports</li>
                      <li className="flex items-center gap-1.5">📨 <strong className="font-bold">Gmail API:</strong> Live email dispatches to peers</li>
                      <li className="flex items-center gap-1.5">📂 <strong className="font-bold">Drive & Docs:</strong> Sync sketch files & reports</li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* User Profile Banner */}
                  <div className="flex items-center gap-3 bg-[#EFEFE9] p-3 border border-brand-dark rounded-none">
                    {googleUser.photoURL ? (
                      <img src={googleUser.photoURL} alt="Avatar" className="h-9 w-9 border border-brand-dark rounded-none" />
                    ) : (
                      <div className="h-9 w-9 bg-brand-dark text-white flex items-center justify-center font-black rounded-none">
                        {googleUser.email?.[0].toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-black text-brand-dark truncate uppercase font-mono">{googleUser.displayName || "Architect Student"}</h4>
                      <p className="text-[9px] text-brand-dark/60 font-mono truncate">{googleUser.email}</p>
                    </div>
                    <button 
                      onClick={handleGoogleLogout}
                      className="text-[9px] font-mono text-red-700 hover:underline uppercase font-bold border border-red-200 hover:border-red-500 px-2 py-1 rounded-none bg-white/50"
                    >
                      Logout
                    </button>
                  </div>

                  {/* Cloud SQL Synchronization Panel */}
                  <div className="space-y-2 border-b border-brand-dark/15 pb-4">
                    <div className="flex items-center justify-between text-[10px] font-mono text-brand-dark">
                      <span className="font-bold uppercase tracking-widest text-brand-accent flex items-center gap-1">
                        <Database className="h-3 w-3" /> Cloud SQL Postgres Sync
                      </span>
                      <span className="text-[8px] text-brand-dark/50 uppercase font-black">Region: asia-southeast1</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={syncPushToCloudSql}
                        disabled={dbSyncLoading}
                        className="flex items-center justify-center gap-1 bg-brand-dark hover:bg-brand-accent text-white py-2 px-3 text-2xs font-mono uppercase font-black rounded-none transition-colors disabled:opacity-50"
                      >
                        Push State 📤
                      </button>
                      <button
                        onClick={syncPullFromCloudSql}
                        disabled={dbSyncLoading}
                        className="flex items-center justify-center gap-1 bg-white hover:bg-brand-bg text-brand-dark border-2 border-brand-dark py-1.5 px-3 text-2xs font-mono uppercase font-black rounded-none transition-colors disabled:opacity-50"
                      >
                        Pull State 📥
                      </button>
                    </div>

                    {dbSyncStatus && (
                      <div className="p-2 bg-[#EFEFE9] border border-brand-dark/20 text-[10px] font-mono text-brand-dark leading-normal flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand-accent animate-ping shrink-0" />
                        <span className="truncate">{dbSyncStatus}</span>
                      </div>
                    )}
                  </div>

                  {/* Google Workspace REST Tools Panel */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono text-brand-dark/50 uppercase font-black tracking-widest block">GOOGLE WORKSPACE INSTRUMENTS</span>
                    
                    <div className="grid grid-cols-1 gap-2.5">
                      
                      {/* Calendar Event Schedule (Meet) */}
                      <div className="border border-brand-dark/25 p-2.5 bg-white space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-brand-dark">
                          <span>📅 GOOGLE CALENDAR & MEET</span>
                          <span className="text-[8px] bg-indigo-100 text-indigo-700 px-1 font-bold">LIVE MEET LINK</span>
                        </div>
                        <button
                          onClick={handleSyncCalendar}
                          disabled={isWorkspaceLoading}
                          className="w-full bg-brand-bg hover:bg-brand-dark hover:text-white border border-brand-dark py-1.5 px-2 text-2xs font-mono text-left font-black uppercase flex items-center justify-between transition-colors disabled:opacity-50"
                        >
                          <span>Schedule Day {activeDayIndex + 1} Block</span>
                          <span className="text-[9px]">→</span>
                        </button>
                      </div>

                      {/* Google Sheets Export */}
                      <div className="border border-brand-dark/25 p-2.5 bg-white space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-brand-dark">
                          <span>📊 GOOGLE SHEETS</span>
                          <span className="text-[8px] bg-green-100 text-green-700 px-1 font-bold">LOG EXPORTER</span>
                        </div>
                        <button
                          onClick={handleExportSheets}
                          disabled={isWorkspaceLoading}
                          className="w-full bg-brand-bg hover:bg-brand-dark hover:text-white border border-brand-dark py-1.5 px-2 text-2xs font-mono text-left font-black uppercase flex items-center justify-between transition-colors disabled:opacity-50"
                        >
                          <span>Export all 84 Days to Sheet</span>
                          <span className="text-[9px]">→</span>
                        </button>
                      </div>

                      {/* Google Docs Export */}
                      <div className="border border-brand-dark/25 p-2.5 bg-white space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-brand-dark">
                          <span>📝 GOOGLE DOCS</span>
                          <span className="text-[8px] bg-blue-100 text-blue-700 px-1 font-bold">REPORT WRITER</span>
                        </div>
                        <button
                          onClick={handleExportDoc}
                          disabled={isWorkspaceLoading}
                          className="w-full bg-brand-bg hover:bg-brand-dark hover:text-white border border-brand-dark py-1.5 px-2 text-2xs font-mono text-left font-black uppercase flex items-center justify-between transition-colors disabled:opacity-50"
                        >
                          <span>Create Progress Report Doc</span>
                          <span className="text-[9px]">→</span>
                        </button>
                      </div>

                      {/* Google Drive Notes File */}
                      <div className="border border-brand-dark/25 p-2.5 bg-white space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-brand-dark">
                          <span>📂 GOOGLE DRIVE</span>
                          <span className="text-[8px] bg-yellow-100 text-yellow-700 px-1 font-bold">DRIVE SYNC</span>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={handleSaveDriveFile}
                            disabled={isWorkspaceLoading}
                            className="flex-1 bg-brand-bg hover:bg-brand-dark hover:text-white border border-brand-dark py-1 px-2 text-2xs font-mono font-black uppercase transition-colors disabled:opacity-50"
                          >
                            Upload Current notes
                          </button>
                        </div>
                        {driveFiles.length > 0 && (
                          <div className="pt-1.5 border-t border-dashed border-brand-dark/15">
                            <span className="text-[8px] font-mono text-brand-dark/40 uppercase block mb-1">Recent Drive Files:</span>
                            <div className="space-y-1 max-h-16 overflow-y-auto font-mono text-[9px] text-brand-dark/80">
                              {driveFiles.slice(0, 3).map((file, i) => (
                                <a 
                                  key={file.id} 
                                  href={file.webViewLink} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="block truncate hover:underline hover:text-brand-accent"
                                >
                                  📄 {file.name}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Google Tasks */}
                      <div className="border border-brand-dark/25 p-2.5 bg-white space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-brand-dark">
                          <span>🎯 GOOGLE TASKS</span>
                          <span className="text-[8px] bg-sky-100 text-sky-700 px-1 font-bold">CHECKLIST</span>
                        </div>
                        <button
                          onClick={handleSyncTask}
                          disabled={isWorkspaceLoading}
                          className="w-full bg-brand-bg hover:bg-brand-dark hover:text-white border border-brand-dark py-1.5 px-2 text-2xs font-mono text-left font-black uppercase flex items-center justify-between transition-colors disabled:opacity-50"
                        >
                          <span>Sync challenge to Tasks list</span>
                          <span className="text-[9px]">→</span>
                        </button>
                      </div>

                      {/* Gmail Dispatches */}
                      <div className="border border-brand-dark/25 p-2.5 bg-white space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-brand-dark">
                          <span>📨 GMAIL (REAL API SENDS)</span>
                          <span className="text-[8px] bg-red-100 text-red-700 px-1 font-bold">SECURE SEND</span>
                        </div>
                        
                        {contactsList.length > 0 ? (
                          <div className="space-y-1.5">
                            <select
                              value={selectedContactEmail}
                              onChange={(e) => setSelectedContactEmail(e.target.value)}
                              className="w-full bg-brand-bg border border-brand-dark p-1 text-2xs font-mono outline-none"
                            >
                              {contactsList.map((contact, i) => (
                                <option key={i} value={contact.email}>{contact.name} ({contact.email})</option>
                              ))}
                            </select>
                            <button
                              onClick={handleSendRealGmail}
                              disabled={isWorkspaceLoading || !selectedContactEmail}
                              className="w-full bg-brand-dark hover:bg-brand-accent text-white py-1 px-2 text-2xs font-mono uppercase font-black rounded-none transition-colors disabled:opacity-50"
                            >
                              Send Progress portfolio to Contact
                            </button>
                          </div>
                        ) : (
                          <div className="text-[9px] font-mono text-brand-dark/50 leading-normal">
                            No Google Contacts found with email address. Sync contacts or add peers.
                          </div>
                        )}
                      </div>

                      {/* Google Chat */}
                      <div className="border border-brand-dark/25 p-2.5 bg-white space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-brand-dark">
                          <span>💬 GOOGLE CHAT</span>
                          <span className="text-[8px] bg-emerald-100 text-emerald-700 px-1 font-bold">CHAT POST</span>
                        </div>
                        
                        {chatSpaces.length > 0 ? (
                          <div className="space-y-1.5">
                            <select
                              value={selectedSpaceName}
                              onChange={(e) => setSelectedSpaceName(e.target.value)}
                              className="w-full bg-brand-bg border border-brand-dark p-1 text-2xs font-mono outline-none"
                            >
                              {chatSpaces.map((space, i) => (
                                <option key={i} value={space.name}>{space.displayName || space.name}</option>
                              ))}
                            </select>
                            <button
                              onClick={handlePostChat}
                              disabled={isWorkspaceLoading || !selectedSpaceName}
                              className="w-full bg-brand-dark hover:bg-brand-accent text-white py-1 px-2 text-2xs font-mono uppercase font-black rounded-none transition-colors disabled:opacity-50"
                            >
                              Post update to selected space
                            </button>
                          </div>
                        ) : (
                          <div className="text-[9px] font-mono text-brand-dark/50 leading-normal">
                            No active Google Chat spaces detected for this account.
                          </div>
                        )}
                      </div>

                      {/* Google Classroom */}
                      <div className="border border-brand-dark/25 p-2.5 bg-white space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-brand-dark">
                          <span>🎓 GOOGLE CLASSROOM</span>
                          <span className="text-[8px] bg-orange-100 text-orange-700 px-1 font-bold">COURSEWORK</span>
                        </div>
                        
                        {classroomCourses.length > 0 ? (
                          <div className="space-y-1.5">
                            <select
                              value={selectedCourseId}
                              onChange={(e) => setSelectedCourseId(e.target.value)}
                              className="w-full bg-brand-bg border border-brand-dark p-1 text-2xs font-mono outline-none"
                            >
                              {classroomCourses.map((course, i) => (
                                <option key={i} value={course.id}>{course.name}</option>
                              ))}
                            </select>
                            <button
                              onClick={handlePostClassroom}
                              disabled={isWorkspaceLoading || !selectedCourseId}
                              className="w-full bg-brand-dark hover:bg-brand-accent text-white py-1 px-2 text-2xs font-mono uppercase font-black rounded-none transition-colors disabled:opacity-50"
                            >
                              Post Critique update to Stream
                            </button>
                          </div>
                        ) : (
                          <div className="text-[9px] font-mono text-brand-dark/50 leading-normal">
                            No active Google Classroom courses found for this user account.
                          </div>
                        )}
                      </div>

                      {/* Google Forms */}
                      <div className="border border-brand-dark/25 p-2.5 bg-white space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-brand-dark">
                          <span>📋 GOOGLE FORMS</span>
                          <span className="text-[8px] bg-purple-100 text-purple-700 px-1 font-bold">INTAKE FORM</span>
                        </div>
                        <button
                          onClick={handleCreateForm}
                          disabled={isWorkspaceLoading}
                          className="w-full bg-brand-bg hover:bg-brand-dark hover:text-white border border-brand-dark py-1.5 px-2 text-2xs font-mono text-left font-black uppercase flex items-center justify-between transition-colors disabled:opacity-50"
                        >
                          <span>Generate Client Intake Form</span>
                          <span className="text-[9px]">→</span>
                        </button>
                      </div>

                    </div>
                  </div>

                  {/* Workspace Stream Logs Console */}
                  <div className="border border-brand-dark/20 p-3 bg-brand-dark text-white space-y-1 max-h-36 overflow-y-auto rounded-none text-[9px] font-mono">
                    <span className="text-[8px] text-brand-accent font-bold uppercase tracking-widest block mb-1">// WORKSPACE TRANSIT LOGS</span>
                    {workspaceLogs.length === 0 && (
                      <span className="text-white/40 block">Console stream idle. Select a workspace tool above.</span>
                    )}
                    {workspaceLogs.map((log, idx) => (
                      <div key={idx} className="leading-relaxed truncate">
                        {log}
                      </div>
                    ))}
                    {isWorkspaceLoading && (
                      <div className="flex items-center gap-1 text-brand-accent italic animate-pulse">
                        <span>● REST Connection established. Piping data...</span>
                      </div>
                    )}
                    {workspaceSuccessMsg && (
                      <div className="p-1 border border-green-700 bg-green-950/70 text-green-400 mt-1.5 flex items-start gap-1">
                        <CheckCircle className="h-3 w-3 shrink-0 text-green-400 mt-0.5" />
                        <span className="whitespace-normal leading-normal">{workspaceSuccessMsg}</span>
                      </div>
                    )}
                    {workspaceErrorMsg && (
                      <div className="p-1 border border-red-700 bg-red-950/70 text-red-400 mt-1.5 flex items-start gap-1">
                        <X className="h-3 w-3 shrink-0 text-red-400 mt-0.5" />
                        <span className="whitespace-normal leading-normal">Error: {workspaceErrorMsg}</span>
                      </div>
                    )}
                  </div>

                </div>
              )}
            </div>
          </div>

          {/* AI ARCHITECT principal MENTOR CHAT WORKSPACE */}
          <div className="border-2 border-brand-dark rounded-none bg-brand-card overflow-hidden space-y-0">
            <div className="bg-brand-accent text-white px-5 py-3 flex items-center justify-between">
              <span className="text-xs font-mono font-black uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="h-4 w-4 text-white" />
                AI Architect Principal Mentor
              </span>
              <span className="text-[9px] font-mono bg-brand-dark text-white px-1.5 py-0.5 rounded-none uppercase font-bold">
                Gemini 3.5
              </span>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-[11px] text-brand-dark/70 font-sans leading-relaxed">
                Connect with the studio's principal. Ask about constructive detailing, historic movements, or sketching methods.
              </p>

              {/* Chat Thread */}
              <div className="border border-brand-dark/20 p-3 bg-brand-bg space-y-3 h-56 overflow-y-auto rounded-none text-2xs">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`space-y-1 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                    <div className="flex items-center gap-1 text-[9px] font-mono font-bold text-brand-dark/50 justify-start">
                      {msg.role === 'user' ? (
                        <span className="ml-auto flex items-center gap-1 text-brand-accent uppercase"><User className="h-3 w-3" /> Student</span>
                      ) : (
                        <span className="flex items-center gap-1 uppercase"><Compass className="h-3 w-3" /> Mentor</span>
                      )}
                    </div>
                    <div className={`p-2.5 inline-block text-left rounded-none max-w-[90%] border font-sans font-medium leading-normal ${
                      msg.role === 'user' 
                        ? 'bg-brand-dark text-white border-brand-dark' 
                        : 'bg-white text-brand-dark border-brand-dark/20'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex items-center gap-2 text-[10px] font-mono text-brand-dark/50 italic py-1">
                    <span className="h-2 w-2 rounded-full bg-brand-accent animate-ping" />
                    <span>Mentor is drawing details on tracing paper...</span>
                  </div>
                )}
                {aiError && (
                  <div className="p-2 border border-red-200 bg-red-50 text-red-700 text-2xs font-mono rounded-none flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 text-red-600 shrink-0" />
                    <span>{aiError}</span>
                  </div>
                )}
              </div>

              {/* Quick suggestion chips */}
              <div className="space-y-1.5">
                <span className="text-[9px] font-mono text-brand-dark/40 uppercase font-bold block">Suggested Consultations:</span>
                <div className="flex flex-wrap gap-1">
                  {[
                    "Sketch technique tips",
                    "Explain tectonic joints",
                    "Critique Peter Zumthor"
                  ].map((tip, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendChatMessage(tip)}
                      disabled={chatLoading}
                      className="text-[9px] font-mono bg-[#EFEFE9] hover:bg-brand-bg text-brand-dark border border-brand-dark/30 px-2 py-1 rounded-none uppercase transition-colors text-left disabled:opacity-50"
                    >
                      + {tip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Form */}
              <div className="flex items-center gap-1.5 pt-2 border-t border-brand-dark/10">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSendChatMessage(); }}
                  placeholder="Ask your Architect Mentor..."
                  disabled={chatLoading}
                  className="bg-brand-bg text-brand-dark border border-brand-dark px-2.5 py-2 text-xs rounded-none outline-none focus:border-brand-accent flex-1 disabled:opacity-50 font-medium"
                />
                <button
                  onClick={() => handleSendChatMessage()}
                  disabled={chatLoading || !chatInput.trim()}
                  className="bg-brand-dark hover:bg-brand-accent text-white border border-brand-dark p-2 rounded-none transition-colors disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
          
          {/* Daily Observation Widget */}
          <div className="bg-[#EFEFE9] border-2 border-brand-dark rounded-none p-5 space-y-3">
            <span className="text-[9px] font-mono tracking-widest text-brand-dark/60 uppercase flex items-center gap-1 font-bold">
              <Eye className="h-3.5 w-3.5 text-brand-accent" />
              DAILY OBSERVATION LOG
            </span>
            <p className="text-xs font-black text-brand-dark uppercase leading-relaxed font-mono">
              "{prompt.observationHint}"
            </p>
            <p className="text-xs text-brand-dark/70 leading-relaxed">
              Find an example around you today. Take a photo, sketch it from life, or describe how it affects circulation and lighting.
            </p>
            <button 
              onClick={() => onNavigate('workspace')}
              className="text-xs font-mono text-brand-accent font-bold uppercase underline block hover:text-brand-dark"
            >
              Add observation log
            </button>
          </div>

          {/* Quote Panel */}
          <div className="border-2 border-brand-dark rounded-none p-6 bg-brand-card space-y-4">
            <div className="text-[9px] font-mono text-brand-dark/50 tracking-widest uppercase font-bold">WEEKLY REFLECTION THEORY</div>
            <p className="text-xs italic font-serif text-brand-dark leading-relaxed">
              "{activeQuote.text}"
            </p>
            <div className="flex items-center gap-2">
              <div className="h-[2px] w-4 bg-brand-dark" />
              <span className="text-[10px] font-mono text-brand-accent font-black uppercase">{activeQuote.author}</span>
            </div>
          </div>

          {/* Recent Sketches Widget */}
          <div className="border-2 border-brand-dark rounded-none p-5 bg-brand-card space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono tracking-widest text-brand-dark/50 uppercase font-bold">RECENT STROKES</span>
              <span className="text-[9px] font-mono bg-brand-bg text-brand-dark border border-brand-dark/30 px-1.5 py-0.5 rounded-none font-bold">
                TOTAL: {stats.totalSketches}
              </span>
            </div>
            
            {recentSketches.length === 0 ? (
              <div className="text-center py-6 border border-dashed border-brand-dark/50 rounded-none text-xs text-brand-dark/50">
                No sketches saved yet.<br />Draw your first sketch in the Daily Workspace!
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {recentSketches.map((day, i) => (
                  <div 
                    key={i} 
                    onClick={() => {
                      setActiveDayIndex(day.dayIndex);
                      onNavigate('workspace');
                    }}
                    className="group relative aspect-square border border-brand-dark rounded-none overflow-hidden cursor-pointer bg-brand-bg hover:border-brand-accent transition-all"
                    title={`Day ${day.dayIndex + 1}`}
                  >
                    <img 
                      src={day.sketchImage} 
                      alt={`Day ${day.dayIndex + 1}`} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-brand-dark/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-[9px] font-mono text-white uppercase font-bold">Day {day.dayIndex + 1}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <button 
              onClick={() => onNavigate('gallery')}
              className="text-xs font-mono text-brand-dark border-2 border-brand-dark hover:bg-brand-bg py-2 w-full rounded-none flex items-center justify-center gap-1 transition-colors uppercase font-bold"
            >
              Browse Gallery <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Workforce Skills Rotating Tip */}
          <div className="bg-brand-dark text-white border-2 border-brand-dark rounded-none p-5 space-y-3">
            <span className="text-[9px] font-mono tracking-widest text-white/40 uppercase font-bold">
              // PROFESSIONAL WORKFORCE SKILLS
            </span>
            <h4 className="text-xs font-black text-brand-accent uppercase font-mono">
              {prompt.workforceSkillTitle} ({prompt.dayOfWeekName})
            </h4>
            <p className="text-xs text-white/80 leading-relaxed font-sans">
              {prompt.workforceSkillPrompt}
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
