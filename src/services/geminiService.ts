import { Task, Habit, Assignment, Subject } from '../types';
import { LocalAIEngine, processStateless, LocalEngineResponse } from './LocalAIEngine';

/**
 * Helper to call the server-side Gemini 4 Hydrogen structured endpoint first,
 * falling back cleanly to local synthesis if offline.
 */
async function callServerStructuredAI<T>(taskType: string, payload: any): Promise<T | null> {
  try {
    const res = await fetch('/api/ai/structured', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ taskType, payload })
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.online && data.result !== undefined) {
      return data.result as T;
    }
    return null;
  } catch {
    return null;
  }
}

export const summarizeData = async (
  tasksOrData: Task[] | { tasks?: Task[]; habits?: Habit[]; assignments?: Assignment[]; subjects?: Subject[] },
  habitsArg?: Habit[],
  assignmentsArg?: Assignment[],
  subjectsArg?: Subject[]
) => {
  const tasks: Task[] = Array.isArray(tasksOrData) ? tasksOrData : (tasksOrData?.tasks || []);
  const habits: Habit[] = Array.isArray(tasksOrData) ? (habitsArg || []) : (tasksOrData?.habits || []);
  const assignments: Assignment[] = Array.isArray(tasksOrData) ? (assignmentsArg || []) : (tasksOrData?.assignments || []);
  const subjects: Subject[] = Array.isArray(tasksOrData) ? (subjectsArg || []) : (tasksOrData?.subjects || []);

  const pendingTasks = tasks.filter(t => t.status !== 'Completed');
  const highPriority = pendingTasks.filter(t => t.priority === 'High');
  const pendingAssignments = assignments.filter(a => a.status !== 'Done');

  // 1. Try real server-side Gemini 4 Hydrogen summary first
  const aiSummary = await callServerStructuredAI<string>('summarize_day', {
    pendingTasks: pendingTasks.slice(0, 10).map(t => ({ title: t.title, priority: t.priority, dueDate: t.dueDate })),
    pendingAssignments: pendingAssignments.slice(0, 8).map(a => ({ title: a.title, dueDate: a.dueDate })),
    habits: habits.map(h => ({ title: h.title, current: h.current, goal: h.goal })),
    subjects: subjects.map(s => ({
      name: s.name,
      completedChapters: s.chapters.filter(c => c.completed).length,
      totalChapters: s.chapters.length
    }))
  });

  if (aiSummary) {
    return aiSummary;
  }

  // 2. Context-aware local fallback
  const completedHabits = habits.filter(h => h.current >= h.goal).length;
  const topTaskList = highPriority.length > 0
    ? highPriority.slice(0, 3).map(t => `  - 🔴 **${t.title}** ${t.dueDate ? `*(Due: ${t.dueDate})*` : ''}`).join('\n')
    : pendingTasks.slice(0, 3).map(t => `  - 🟡 **${t.title}** ${t.dueDate ? `*(Due: ${t.dueDate})*` : ''}`).join('\n');

  const assignmentList = pendingAssignments.slice(0, 3)
    .map(a => `  - 📚 **${a.title}** *(Due: ${a.dueDate})*`)
    .join('\n');

  return `### ⚡ Daily Focus Briefing

* **Task Priorities**: You have **${pendingTasks.length}** pending tasks (**${highPriority.length}** high-priority).
${topTaskList || '  - ✅ All immediate tasks are cleared!'}
* **Coursework Deadlines**: **${pendingAssignments.length}** active assignments in your queue.
${assignmentList || '  - 🎉 No pending assignment deadlines.'}
* **Habit Momentum**: **${completedHabits}/${habits.length}** daily habits completed today.
* **Recommended Action**: Start a **25-minute Pomodoro sprint** on **${highPriority[0]?.title || pendingAssignments[0]?.title || pendingTasks[0]?.title || 'your core subject'}** before checking messages.`;
};

/**
 * Generates financial advice using server-side Gemini first, with smart local analytics fallback.
 */
export const getFinanceAdvice = async (transactions: any[] = [], budgets: any[] = []) => {
  const aiAdvice = await callServerStructuredAI<string>('finance_advice', {
    transactions: (transactions || []).slice(0, 25),
    budgets
  });

  if (aiAdvice) {
    return aiAdvice;
  }

  const totalSpent = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, curr) => acc + curr.amount, 0);
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const byCategory: Record<string, number> = {};
  transactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      const cat = t.category || 'Other';
      byCategory[cat] = (byCategory[cat] || 0) + Number(t.amount || 0);
    });

  const topCategory = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];
  const savingsRate = totalIncome > 0 ? Math.round(((totalIncome - totalSpent) / totalIncome) * 100) : 0;

  let advice = `### 💡 Financial Intelligence Report\n\n`;
  advice += `- **Cash Flow Summary**: Income **₹${totalIncome}** vs. Expenses **₹${totalSpent}** *(Net: ₹${totalIncome - totalSpent}, Savings Rate: ${savingsRate}%)*.\n`;
  if (topCategory) {
    advice += `- **Top Spending Category**: **${topCategory[0]}** accounts for **₹${topCategory[1]}** of your total outflow.\n`;
  }
  if (totalSpent > totalIncome && totalIncome > 0) {
    advice += `- **Action Alert**: Your expenses exceed your recorded income by **₹${totalSpent - totalIncome}**. Cap non-essential spending this week and prioritize student discounts.`;
  } else {
    advice += `- **Recommended Strategy**: Follow the **50/30/20 student rule** — keep discretionary spending under 30% and set aside ₹${Math.max(500, Math.round((totalIncome - totalSpent) * 0.2))} for emergency academic expenses.`;
  }

  return advice;
};

/**
 * Extracts assignments, exams, and weekly schedule from syllabus text using Gemini JSON mode or smart regex fallback.
 */
export const analyzeSyllabus = async (
  input: string | { text?: string; imageBase64?: string; mimeType?: string }
): Promise<{
  assignments: { title: string; dueDate: string; weight?: number; type?: string; priority?: string }[];
  exams: { title: string; date: string; weight?: number }[];
  schedule: { week: string; topic: string }[];
}> => {
  const syllabusText = typeof input === 'string' ? input : (input.text || '');

  const aiParsed = await callServerStructuredAI<{
    assignments: any[];
    exams: any[];
    schedule?: { week: string; topic: string }[];
  }>('analyze_syllabus', {
    text: syllabusText
  });

  if (aiParsed && (Array.isArray(aiParsed.assignments) || Array.isArray(aiParsed.exams))) {
    return {
      assignments: aiParsed.assignments || [],
      exams: aiParsed.exams || [],
      schedule: Array.isArray(aiParsed.schedule) ? aiParsed.schedule : []
    };
  }

  const lines = syllabusText.split('\n');
  const assignments: any[] = [];
  const exams: any[] = [];
  const schedule: { week: string; topic: string }[] = [];

  const dateRegex = /(\d{4}-\d{2}-\d{2})|(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)|((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2})/i;

  for (const line of lines) {
    const lower = line.toLowerCase();
    const dateMatch = line.match(dateRegex);
    let extractedDate = new Date().toISOString().split('T')[0];

    if (dateMatch) {
      const parsed = new Date(dateMatch[0]);
      if (!isNaN(parsed.getTime())) {
        if (parsed.getFullYear() < 2024) parsed.setFullYear(new Date().getFullYear());
        extractedDate = parsed.toISOString().split('T')[0];
      }
    }

    const weekMatch = line.match(/^(?:week|module|unit)\s*(\d+)\s*[:\-–]?\s*(.+)/i);
    if (weekMatch) {
      schedule.push({
        week: `Week ${weekMatch[1]}`,
        topic: weekMatch[2].trim()
      });
    }

    const cleanTitle = line.replace(dateRegex, '').replace(/[-:•*]/g, '').trim();
    if (!cleanTitle || cleanTitle.length < 3) continue;

    if (lower.includes('exam') || lower.includes('midterm') || lower.includes('final') || lower.includes('quiz') || lower.includes('test')) {
      exams.push({
        title: cleanTitle.slice(0, 60),
        date: extractedDate
      });
    } else if (lower.includes('assignment') || lower.includes('homework') || lower.includes('hw') || lower.includes('project') || lower.includes('paper') || lower.includes('due') || lower.includes('lab')) {
      assignments.push({
        title: cleanTitle.slice(0, 60),
        dueDate: extractedDate,
        type: 'Homework',
        priority: lower.includes('final') || lower.includes('project') ? 'High' : 'Medium'
      });
    }
  }

  return { assignments, exams, schedule };
};

export const processLocalCommand = (command: string, contextData?: any): LocalEngineResponse => {
  return processStateless(command, contextData);
};

export const processAICommand = async (command: string, contextData?: any) => {
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: command, contextData: contextData || null })
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.message && !data.error) {
        return {
          text: data.message,
          functionCalls: null,
          groundingUrls: data.groundingUrls || []
        };
      }
    }
  } catch {
    // fallback below
  }
  const local = processStateless(command, contextData);
  return {
    text: local.message,
    functionCalls: null,
    groundingUrls: []
  };
};

export const processAICommandStream = async (
  command: string,
  imageBase64: string | null,
  history: { role: string; content: string }[],
  contextData: any,
  onChunk: (textChunk: string) => void,
  onComplete: (fullText: string, functionCalls: any[] | null, groundingUrls?: { uri: string; title: string }[]) => void,
  onError: (err: any) => void
) => {
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: command,
        image: imageBase64 || undefined,
        history,
        contextData,
        stream: true
      })
    });

    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('text/event-stream') && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const jsonStr = trimmed.slice(5).trim();
          if (!jsonStr) continue;
          try {
            const event = JSON.parse(jsonStr);
            if (event.text) {
              fullText += event.text;
              onChunk(event.text);
            }
          } catch {
            // ignore
          }
        }
      }

      if (fullText) {
        onComplete(fullText, null, []);
        return;
      }
    }
  } catch {
    // Fallback to local streaming below
  }

  try {
    const engine = new LocalAIEngine();
    await engine.processStream(
      command,
      (chunk) => onChunk(chunk),
      (res) => onComplete(res.message, null, []),
      contextData
    );
  } catch (err) {
    onError(err);
  }
};

/**
 * Summarizes a lecture note using server-side Gemini first, with structured local synthesis fallback.
 */
export const summarizeNote = async (content: string) => {
  if (!content || content.trim().length < 15) return 'Note content is too brief to generate a study summary.';

  const aiSummary = await callServerStructuredAI<string>('summarize_note', { content });
  if (aiSummary) {
    return aiSummary;
  }

  const sentences = content
    .split(/(?<=[.?!])\s+|\n+/)
    .map(s => s.trim())
    .filter(s => s.length > 12);

  const keyPoints = sentences.slice(0, 4).map(s => `- ${s}`).join('\n');
  return `### 📝 Structured Study Summary\n\n**Key Takeaways:**\n${keyPoints}\n\n**Active Recall Prompt:**\n- *Can you explain the primary relationship between the concepts above without looking at the original note?*`;
};

/**
 * Extracts actionable tasks from a brain-dump paragraph using server-side Gemini JSON mode first.
 */
export const extractTasksFromText = async (
  text: string
): Promise<{ title: string; priority: 'Low' | 'Medium' | 'High'; estimatedDuration: number }[]> => {
  if (!text.trim()) return [];

  const aiTasks = await callServerStructuredAI<
    { title: string; priority: 'Low' | 'Medium' | 'High'; estimatedDuration: number }[]
  >('extract_tasks', { text });

  if (Array.isArray(aiTasks) && aiTasks.length > 0) {
    return aiTasks.map(t => ({
      title: String(t.title || 'Study Task'),
      priority: t.priority === 'High' || t.priority === 'Low' ? t.priority : 'Medium',
      estimatedDuration: Number(t.estimatedDuration) || 25
    }));
  }

  const rawLines = text
    .split(/(?:\r?\n|;|•|\*|\d+\.\s+)/)
    .map(s => s.trim())
    .filter(s => s.length > 2);

  return rawLines.map(line => {
    const lower = line.toLowerCase();
    let priority: 'Low' | 'Medium' | 'High' = 'Medium';

    if (lower.includes('urgent') || lower.includes('asap') || lower.includes('exam') || lower.includes('important') || lower.includes('due')) {
      priority = 'High';
    } else if (lower.includes('maybe') || lower.includes('later') || lower.includes('someday')) {
      priority = 'Low';
    }

    let duration = 25;
    const minMatch = lower.match(/(\d+)\s*(?:m|min|mins|minute|minutes)\b/);
    const hrMatch = lower.match(/(\d+)\s*(?:h|hr|hrs|hour|hours)\b/);
    if (minMatch) duration = parseInt(minMatch[1], 10);
    else if (hrMatch) duration = parseInt(hrMatch[1], 10) * 60;

    const cleanTitle = line.replace(/^[-*•\d.)\s]+/, '').trim();
    return {
      title: cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1),
      priority,
      estimatedDuration: duration
    };
  });
};

/**
 * Converts raw 24kHz 16-bit mono PCM base64 from Gemini TTS into a playable WAV Blob,
 * or falls back cleanly to the browser's built-in SpeechSynthesis API.
 */
function pcmBase64ToWavBlob(base64Pcm: string, sampleRate = 24000): Blob {
  const binaryStr = window.atob(base64Pcm);
  const pcmLength = binaryStr.length;
  const wavBuffer = new ArrayBuffer(44 + pcmLength);
  const view = new DataView(wavBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + pcmLength, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, pcmLength, true);

  const bytes = new Uint8Array(wavBuffer, 44);
  for (let i = 0; i < pcmLength; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }

  return new Blob([wavBuffer], { type: 'audio/wav' });
}

export const speakText = async (text: string, voiceName = 'Zephyr'): Promise<Blob | null> => {
  const cleanText = text.replace(/[#*_`~>-]/g, '').trim();
  if (!cleanText) return null;

  try {
    const response = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: cleanText, voiceName })
    });

    if (response.ok) {
      const data = await response.json();
      if (data.audio) {
        return pcmBase64ToWavBlob(data.audio, 24000);
      }
    }
  } catch {
    // Fall through to browser speechSynthesis
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanText.slice(0, 400));
      utterance.rate = 1.02;
      window.speechSynthesis.speak(utterance);
    } catch {
      // ignore
    }
  }
  return null;
};

export const createVoiceSession = async (_callbacks: any) => {
  return {
    sendRealtimeInput: (_chunks: any) => {},
    close: () => {}
  };
};
