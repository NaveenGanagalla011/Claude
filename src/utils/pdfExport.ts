import { jsPDF } from "jspdf";
import { DayLog } from "../types";

// Generates a beautiful, architect-grade structured PDF for a single day's log
export function exportDailyLogPDF(dayLog: DayLog, prompt: any) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const margin = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - margin * 2;
  let currentY = 20;

  // 1. Grid/Architect Header
  doc.setLineWidth(0.5);
  doc.rect(margin, margin, contentWidth, 255); // Outer bounding box
  doc.line(margin, 40, pageWidth - margin, 40); // Top title division line

  // Title block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("ARCHITECT MORNING BLUEPRINT", margin + 5, 29);
  
  doc.setFont("courier", "bold");
  doc.setFontSize(10);
  doc.text(`DAY ${dayLog.dayIndex + 1} REPORT // REF: ${dayLog.dateStr}`, margin + 5, 35);

  // Stats block (right aligned)
  const habitsCount = Object.values(dayLog.habits).filter(Boolean).length;
  doc.setFont("courier", "normal");
  doc.setFontSize(9);
  doc.text(`W${Math.floor(dayLog.dayIndex / 7) + 1}D${(dayLog.dayIndex % 7) + 1}`, pageWidth - margin - 25, 29);
  doc.text(`Habits: ${habitsCount}/12`, pageWidth - margin - 35, 35);

  currentY = 48;

  // Helper to add sectional content
  function addSection(title: string, content: string, hint?: string) {
    if (currentY > 240) {
      doc.addPage();
      currentY = 25;
      // Draw new bounding box on new page
      doc.rect(margin, margin, contentWidth, 255);
    }

    doc.setLineWidth(0.2);
    doc.line(margin, currentY, pageWidth - margin, currentY); // Section separator line
    currentY += 5;

    // Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(title.toUpperCase(), margin + 5, currentY);
    currentY += 5;

    if (hint) {
      doc.setFont("helvetica", "oblique");
      doc.setFontSize(8);
      doc.text(`// Prompt: ${hint}`, margin + 5, currentY, { maxWidth: contentWidth - 10 });
      currentY += 5;
    }

    // Content
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const splitText = doc.splitTextToSize(content || "No records written for this section.", contentWidth - 10);
    doc.text(splitText, margin + 5, currentY);
    currentY += (splitText.length * 4.5) + 5;
  }

  // 2. Completed Habits Table / List
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("01. COMPLETED MORNING SYSTEM ROUTINES", margin + 5, currentY);
  currentY += 5;

  const habitsList = [
    { key: 'wakeUp', label: 'Wake up (5:30 AM)' },
    { key: 'drinkWater', label: 'Drink water' },
    { key: 'stretch', label: 'Body stretch' },
    { key: 'meditation', label: 'Mind Meditation' },
    { key: 'read', label: 'Arch Reading' },
    { key: 'concept', label: 'Learn Concept' },
    { key: 'sketch', label: 'Sketching' },
    { key: 'challenge', label: 'Design Challenge' },
    { key: 'reflection', label: 'Write Journal' },
    { key: 'observation', label: 'Detail Observation' },
    { key: 'workforce', label: 'Workforce Skill' },
    { key: 'planToday', label: "Plan Today's Work" },
  ];

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  
  let habitCol = 0;
  let tempY = currentY;
  
  habitsList.forEach((h, idx) => {
    const isChecked = dayLog.habits[h.key as keyof typeof dayLog.habits];
    const status = isChecked ? "[X]" : "[ ]";
    
    const xPos = margin + 5 + (habitCol * 55);
    doc.text(`${status} ${h.label}`, xPos, tempY);
    
    habitCol++;
    if (habitCol > 2) {
      habitCol = 0;
      tempY += 5;
    }
  });

  currentY = tempY + 8;

  // 3. Block 3: Reading Notes
  addSection(
    "02. Architecture Reading (Block 3)", 
    dayLog.readingNote, 
    `${prompt.readingTopic} - ${prompt.suggestedBook}`
  );

  // 4. Block 4: Sketch notes
  addSection(
    "03. Sketching practice (Block 4)", 
    dayLog.sketchType === "none" ? "No drawing logged." : `Sketch Type: ${dayLog.sketchType.toUpperCase()}`,
    prompt.sketchTopic
  );

  // 5. Block 5: Design Challenge Notes
  addSection(
    "04. Design Thinking Challenge (Block 5)", 
    dayLog.designNote, 
    prompt.designChallengePrompt
  );

  // 6. Block 6: Reflection Journal
  const journalContent = `
    What I Learned today:
    ${dayLog.reflectionJournal?.learned || "N/A"}

    What Inspired me:
    ${dayLog.reflectionJournal?.inspired || "N/A"}

    New Idea generated:
    ${dayLog.reflectionJournal?.newIdea || "N/A"}

    Drawing Improvements:
    ${dayLog.reflectionJournal?.drawingImprovement || "N/A"}

    Next Design Goal:
    ${dayLog.reflectionJournal?.designGoal || "N/A"}
  `;
  addSection("05. Reflection Journal (Block 6)", journalContent.trim());

  // 7. Observation & Workforce
  const obsWorkforceContent = `
    Daily Building Observation:
    "${prompt.observationHint}"
    Notes: ${dayLog.observationNote || "N/A"}

    Workforce Skill Training:
    "${prompt.workforceSkillTitle}"
    Notes: ${dayLog.workforceNote || "N/A"}
  `;
  addSection("06. Daily Observations & Workforce", obsWorkforceContent.trim());

  // Save PDF
  doc.save(`architect_morning_day_${dayLog.dayIndex + 1}_report.pdf`);
}

// Generates an overall 90-day progress booklet/report for the user
export function exportProgressSummaryPDF(days: DayLog[], stats: any) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const margin = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - margin * 2;
  
  // Page Border Box
  doc.setLineWidth(0.5);
  doc.rect(margin, margin, contentWidth, 255);

  // Header Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("ARCHITECT MORNING BLUEPRINT", margin + 5, 30);
  doc.setFont("courier", "bold");
  doc.setFontSize(11);
  doc.text("90-DAY PROGRESS & HABIT PERFORMANCE SUMMARY", margin + 5, 36);

  doc.line(margin, 42, pageWidth - margin, 42);

  // Stats Grid
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("I. PROGRAM LIFETIME METRICS", margin + 5, 50);

  doc.setFont("courier", "normal");
  doc.setFontSize(9);
  doc.text(`- Completed Program Days: ${stats.completedDays} / 84 Target Days`, margin + 5, 58);
  doc.text(`- Total Finished Sketches: ${stats.totalSketches} Sketches`, margin + 5, 64);
  doc.text(`- Design Challenges Logged: ${stats.totalChallenges} Drafts`, margin + 5, 70);
  doc.text(`- Building Detail Observations: ${stats.totalObservations} Logs`, margin + 5, 76);
  doc.text(`- Longest Habit Streak: ${stats.streak} Consecutive Active Days`, margin + 5, 82);
  doc.text(`- Program Habit Completion Score: ${stats.averageScore} / 100 average`, margin + 5, 88);

  doc.line(margin, 94, pageWidth - margin, 94);

  // Habit breakdown grid list
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("II. SYSTEM ROUTINES HABIT PENETRATION RATE", margin + 5, 102);

  const habitsList = [
    { key: 'wakeUp', label: 'Wake up (5:30 AM)' },
    { key: 'drinkWater', label: 'Drink water' },
    { key: 'stretch', label: 'Body stretch' },
    { key: 'meditation', label: 'Mind Meditation' },
    { key: 'read', label: 'Arch Reading' },
    { key: 'concept', label: 'Learn Concept' },
    { key: 'sketch', label: 'Sketching' },
    { key: 'challenge', label: 'Design Challenge' },
    { key: 'reflection', label: 'Write Journal' },
    { key: 'observation', label: 'Detail Observation' },
    { key: 'workforce', label: 'Workforce Skill' },
    { key: 'planToday', label: "Plan Today's Work" },
  ];

  doc.setFont("courier", "normal");
  doc.setFontSize(8.5);

  let tempY = 110;
  habitsList.forEach((h, idx) => {
    // calculate total checked count for this habit across all days
    const totalChecked = days.reduce((count, day) => {
      return count + (day.habits[h.key as keyof typeof day.habits] ? 1 : 0);
    }, 0);
    const pct = ((totalChecked / 84) * 100).toFixed(1);

    const xPos = margin + 5 + (idx % 2 === 1 ? 80 : 0);
    doc.text(`* ${h.label.padEnd(23, '.')}: ${totalChecked.toString().padStart(2, '0')}/84 (${pct}%)`, xPos, tempY);

    if (idx % 2 === 1) {
      tempY += 6;
    }
  });

  doc.line(margin, 155, pageWidth - margin, 155);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("III. ADVISOR PROGRESS SUMMARY NOTE", margin + 5, 163);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  
  const adviceSummary = `
    The daily discipline of dedicating 5:30 AM – 7:30 AM is starting to codify your cognitive and motor-skill dexterity. By completing over ${stats.completedDays} active program sheets, your spatial visualization confidence, tectonic detail identification, and architectural communication standards have significantly expanded. 
    
    RECOMMENDATION: Focus heavily on raising your weakest routine checkmark categories (as detailed in Section II above). Balanced consistency is the ultimate divider of professional visual craftsmen. Keep committing daily sketch layouts and detail journals!
  `;
  const splitAdvice = doc.splitTextToSize(adviceSummary.trim(), contentWidth - 10);
  doc.text(splitAdvice, margin + 5, 171);

  // Footer stamp
  doc.setFont("courier", "bold");
  doc.setFontSize(8);
  doc.text(`[REPORTS RELAY AUTHENTICATION STAMP // SYSTEM TRANSACTION OK // DATE: ${new Date().toLocaleDateString()}]`, margin + 5, 260);

  doc.save("architect_morning_blueprint_90day_summary.pdf");
}
