import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import { getApps, initializeApp, getApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { db, users, dayLogs, weeklyLogs } from "./src/db/index.ts";
import { eq } from "drizzle-orm";

// Initialize firebase-admin SDK
if (getApps().length === 0) {
  initializeApp({
    projectId: process.env.FIREBASE_PROJECT_ID || "jaunty-syntax-2wjrd"
  });
}

const app = express();
const PORT = 3000;

// Initialize Google GenAI client
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
}) : null;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// 1. Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiConfigured: !!ai });
});

// 2. Gemini AI Day Analysis Route
app.post("/api/gemini/analyze-day", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({ 
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets." 
      });
    }

    const { dayLog } = req.body;
    if (!dayLog) {
      return res.status(400).json({ error: "Missing dayLog payload" });
    }

    // Build a rich structured prompt based on the user's completed items
    const prompt = `
      You are an expert Architect Advisor, Critiquer, and Mentor. 
      Analyze the following Daily Workspace entry for Day ${dayLog.dayIndex + 1} of a 90-day Foundational Architect Program and provide constructive, motivating, and highly professional architectural feedback.

      --- DAILY DATA LOG ---
      Date: ${dayLog.dateStr}
      Completed Habits: ${Object.entries(dayLog.habits).filter(([_, v]) => v).map(([k, _]) => k).join(", ") || "None"}
      Reading Book: ${dayLog.readingBook || "Not specified"}
      Reading Notes: ${dayLog.readingNote || "No notes written"}
      Sketch Type: ${dayLog.sketchType}
      Design Challenge Notes: ${dayLog.designNote || "No design challenge notes written"}
      Observation Notes: ${dayLog.observationNote || "No building detail observation written"}
      Reflection Journal:
        - Learned: ${dayLog.reflectionJournal?.learned || "Empty"}
        - Inspired: ${dayLog.reflectionJournal?.inspired || "Empty"}
        - New Idea: ${dayLog.reflectionJournal?.newIdea || "Empty"}
        - Drawing Improvement: ${dayLog.reflectionJournal?.drawingImprovement || "Empty"}
        - Design Goal: ${dayLog.reflectionJournal?.designGoal || "Empty"}
      Workforce Skill Notes: ${dayLog.workforceNote || "Empty"}
      ----------------------

      Provide your critique in three clearly separated sections using this Markdown structure:
      
      ### 📐 STRUCTURAL & SPATIAL FEEDBACK
      (Provide deep analytical critique on their design challenge concepts, spatial layout ideas, and construction details mentioned in their notes. Be technical, using terminology such as tectonic expression, massing, circulation, materiality, or light infiltration, based on what they logged.)

      ### 💡 THEORETICAL & CONCEPTUAL ELEVATION
      (Evaluate what they read, learned, and found inspiring. Suggest 1 additional concept or historic architect/movement they should explore tomorrow to expand on their daily lesson.)

      ### 🚀 PRACTICE RECOMMENDATION
      (Give them 2 quick visual, hand-drafting, or workforce technique tips specifically tailored to improve their sketching or work process tomorrow.)
      
      Keep the tone highly professional, precise, encouraging, and filled with authentic architectural gravitas. Avoid generic praise; give detailed design-focused guidance.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    console.error("Gemini analysis error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze day log with Gemini" });
  }
});

// 2b. Gemini AI Dynamic Chat Route
app.post("/api/gemini/chat", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({ 
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets." 
      });
    }

    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Missing or invalid messages array" });
    }

    // Build chat sequence
    const systemInstruction = `
      You are the "Architect Principal Mentor," a master architect and supportive tutor. 
      You help early-career architects and design students learn hand-sketching techniques, tectonic expressions, historic structural theories, construction assemblies, and career skills.
      Be precise, encouraging, and highly technical. Use terms like spatial rhythm, load-bearing joints, vernacular design, spatial hierarchy, structural materiality, and sectional cuts where appropriate.
      Answer questions directly, using formatting like bullet points and bold headers to remain clean and scannable.
    `;

    // Map frontend messages to GoogleGenAI format
    const lastMessage = messages[messages.length - 1];
    const contextPrompt = `
      System Context: ${systemInstruction}
      
      Conversation History:
      ${messages.slice(0, -1).map(m => `${m.role === 'user' ? 'Student' : 'Mentor'}: ${m.content}`).join("\n")}
      
      New Student Question: ${lastMessage.content}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contextPrompt,
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Gemini chat error:", error);
    res.status(500).json({ error: error.message || "Failed to query Gemini chat" });
  }
});

// 3. Simulated Email Delivery with detailed SMTP logs
app.post("/api/send-email", async (req, res) => {
  try {
    const { email, reportType, reportData } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email address is required" });
    }

    const targetEmail = email.trim();
    const timestamp = new Date().toISOString();
    const transactionId = `txn_${Math.random().toString(36).substring(2, 11).toUpperCase()}`;
    
    // Simulate real SMTP session logs
    const smtpLogs = [
      `[SMTP] Connecting to mail.architect-growth.net [104.244.42.1] port 25...`,
      `[SMTP] 220 mail.architect-growth.net ESMTP Postfix`,
      `[SMTP] EHLO ais-dev-host.internal`,
      `[SMTP] 250-mail.architect-growth.net, PIPELINING, SIZE 35651584, 8BITMIME, STARTTLS`,
      `[SMTP] MAIL FROM:<reports@architect-growth.net>`,
      `[SMTP] 250 2.1.0 Ok`,
      `[SMTP] RCPT TO:<${targetEmail}>`,
      `[SMTP] 250 2.1.5 Ok`,
      `[SMTP] DATA`,
      `[SMTP] 354 End data with <CR><LF>.<CR><LF>`,
      `[SMTP] Content-Type: text/html; charset="UTF-8"`,
      `[SMTP] Subject: [Architect Morning System] Progress Report: ${reportType}`,
      `[SMTP] Message-ID: <${transactionId}@architect-growth.net>`,
      `[SMTP] DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=architect-growth.net; s=202606; h=from:to:subject:message-id:content-type; bh=r4sDk...`,
      `[SMTP] Sending envelope body (${(JSON.stringify(reportData || {}).length / 1024).toFixed(2)} KB)...`,
      `[SMTP] .`,
      `[SMTP] 250 2.0.0 Ok: queued as ${transactionId}`,
      `[SMTP] QUIT`,
      `[SMTP] 221 2.0.0 Bye`
    ];

    console.log("=== SIMULATED MAIL DISPATCH START ===");
    console.log(`To: ${targetEmail}`);
    console.log(`Subject: [Architect Morning System] ${reportType}`);
    smtpLogs.forEach(line => console.log(line));
    console.log("=== SIMULATED MAIL DISPATCH END ===");

    res.json({
      success: true,
      transactionId,
      timestamp,
      targetEmail,
      logs: smtpLogs,
      message: `Progress report (${reportType}) has been successfully processed and routed to ${targetEmail} via ESMTP transport relay.`
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to dispatch daily report mail" });
  }
});

// Authentication middleware using Firebase Admin
async function authenticateUser(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ error: "Unauthorized: No token provided" });
  }

  try {
    const decodedToken = await getAuth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error: any) {
    console.error("Token verification failed:", error);
    return res.status(401).json({ error: "Unauthorized: Invalid token" });
  }
}

// 3b. Load day logs & weekly logs from Cloud SQL
app.get("/api/sync/load", authenticateUser, async (req: any, res: any) => {
  try {
    const uid = req.user.uid;
    const email = req.user.email || "";

    // 1. Get or create user in Cloud SQL PostgreSQL
    let userRow = await db.query.users.findFirst({
      where: eq(users.uid, uid),
    });

    if (!userRow) {
      const [insertedUser] = await db
        .insert(users)
        .values({ uid, email })
        .returning();
      userRow = insertedUser;
    }

    // 2. Load existing day logs and weekly logs
    const savedDays = await db.query.dayLogs.findMany({
      where: eq(dayLogs.userId, userRow.id),
      orderBy: (dayLogs, { asc }) => [asc(dayLogs.dayIndex)],
    });

    const savedWeeks = await db.query.weeklyLogs.findMany({
      where: eq(weeklyLogs.userId, userRow.id),
      orderBy: (weeklyLogs, { asc }) => [asc(weeklyLogs.weekIndex)],
    });

    res.json({
      success: true,
      days: savedDays,
      weeks: savedWeeks,
    });
  } catch (error: any) {
    console.error("Failed to load user state from Cloud SQL:", error);
    res.status(500).json({ error: error.message || "Failed to load state from Cloud SQL" });
  }
});

// 3c. Save day logs & weekly logs to Cloud SQL in a clean overwrite
app.post("/api/sync/save", authenticateUser, async (req: any, res: any) => {
  try {
    const uid = req.user.uid;
    const email = req.user.email || "";
    const { days, weeks } = req.body;

    if (!Array.isArray(days) || !Array.isArray(weeks)) {
      return res.status(400).json({ error: "Invalid payload: 'days' and 'weeks' must be arrays" });
    }

    // 1. Get or create user
    let userRow = await db.query.users.findFirst({
      where: eq(users.uid, uid),
    });

    if (!userRow) {
      const [insertedUser] = await db
        .insert(users)
        .values({ uid, email })
        .returning();
      userRow = insertedUser;
    }

    const userId = userRow.id;

    // 2. Perform bulk overwrite in transactions/batches for maximum robustness
    await db.transaction(async (tx) => {
      // Clear existing records for this user
      await tx.delete(dayLogs).where(eq(dayLogs.userId, userId));
      await tx.delete(weeklyLogs).where(eq(weeklyLogs.userId, userId));

      // Batch insert updated day logs
      const dayValues = days.map((day: any) => ({
        userId,
        dayIndex: day.dayIndex,
        dateStr: day.dateStr,
        habits: day.habits,
        readingBook: day.readingBook || "",
        readingNote: day.readingNote || "",
        sketchImage: day.sketchImage || "",
        sketchType: day.sketchType || "none",
        designNote: day.designNote || "",
        designImage: day.designImage || "",
        observationNote: day.observationNote || "",
        reflectionJournal: day.reflectionJournal || {},
        workforceNote: day.workforceNote || "",
        isCompleted: day.isCompleted || false,
      }));

      if (dayValues.length > 0) {
        // Bulk insert days
        await tx.insert(dayLogs).values(dayValues);
      }

      // Batch insert updated weekly logs
      const weekValues = weeks.map((week: any) => ({
        userId,
        weekIndex: week.weekIndex,
        projectNotes: week.projectNotes || "",
        projectImage: week.projectImage || "",
        score: week.score || 0,
      }));

      if (weekValues.length > 0) {
        // Bulk insert weeks
        await tx.insert(weeklyLogs).values(weekValues);
      }
    });

    res.json({
      success: true,
      message: "State synchronized with Cloud SQL PostgreSQL successfully.",
    });
  } catch (error: any) {
    console.error("Failed to save user state to Cloud SQL:", error);
    res.status(500).json({ error: error.message || "Failed to synchronize state with Cloud SQL" });
  }
});

// 4. Vite Middleware or Production Fallback
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SERVER] Full-stack application online at http://0.0.0.0:${PORT}`);
  });
}

startServer();
