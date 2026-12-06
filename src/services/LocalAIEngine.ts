export type ActionType = 
  | 'NONE' 
  | 'ADD_TASK' 
  | 'SET_TIMER' 
  | 'SET_TIMER_PRESET'
  | 'STOP_TIMER'
  | 'TOGGLE_TIMER'
  | 'SCHEDULE_EXAM' 
  | 'SUMMARIZE' 
  | 'CREATE_FLASHCARDS' 
  | 'SOLVE_PROBLEMS' 
  | 'OPEN_CAREER_HUB'
  | 'ADD_NOTE'
  | 'ADD_TRANSACTION'
  | 'ADD_ASSIGNMENT'
  | 'ADD_CHAPTER'
  | 'NAVIGATE_TAB'
  | 'DELETE_TASK'
  | 'DELETE_ASSIGNMENT'
  | 'UPDATE_HABIT';

export interface ConversationState {
  currentTopic: string | null;
  step: number;
  collectedData: Record<string, any>;
  history: { role: 'user' | 'assistant'; content: string }[];
}

export interface LocalEngineResponse {
  message: string;
  actionIntent: ActionType;
  actionData?: any;
}

const ACADEMIC_KNOWLEDGE_BASE: Array<{
  keywords: RegExp;
  title: string;
  buildResponse: (query: string) => string;
}> = [
  {
    keywords: /\b(calculus|derivative|integral|integration|limit|differentiation|taylor series|chain rule)\b/i,
    title: "Calculus & Mathematical Analysis",
    buildResponse: (q) => `### 📐 Calculus Concept Breakdown
Here is a structured guide for **${q.trim()}**:

1. **Core Principles**:
   - **Differentiation (Rates of Change)**: Uses the limit definition $f'(x) = \\lim_{h \\to 0} \\frac{f(x+h)-f(x)}{h}$. Key rules include the **Chain Rule** $\\frac{d}{dx}[f(g(x))] = f'(g(x))g'(x)$ and **Product Rule** $(uv)' = u'v + uv'$.
   - **Integration (Accumulation)**: The Fundamental Theorem of Calculus connects antiderivatives to definite integrals: $\\int_a^b f(x)\\,dx = F(b) - F(a)$.
2. **Problem-Solving Strategy**:
   - Identify whether you are optimizing a function (set $f'(x) = 0$ and test concavity with $f''(x)$) or finding accumulated area/volume (use u-substitution or integration by parts $\\int u\\,dv = uv - \\int v\\,du$).
3. **Active Recall Check**:
   - *Try writing down the derivative and integral of $\\ln(x)$, $e^{kx}$, and $\\sin(x)$ from memory before checking your formula sheet.*`
  },
  {
    keywords: /\b(linear algebra|matrix|matrices|eigenvalue|eigenvector|determinant|vector space)\b/i,
    title: "Linear Algebra",
    buildResponse: () => `### 🧮 Linear Algebra Study Guide
1. **Fundamental Relationships**:
   - **Eigenvalues & Eigenvectors**: For a square matrix $A$, $Av = \\lambda v$. Solve $\\det(A - \\lambda I) = 0$ to find eigenvalues $\\lambda$, then find the nullspace of $(A - \\lambda I)$ for eigenvectors.
   - **Invertibility Theorem**: A matrix $A$ is invertible if and only if $\\det(A) \\neq 0$, its columns are linearly independent, and $\\text{rank}(A) = n$.
2. **Exam Tip**:
   - Always check matrix dimensions first and verify trace ($\\sum \\lambda_i = \\text{Tr}(A)$) and determinant ($\\prod \\lambda_i = \\det(A)$) to catch arithmetic errors quickly.`
  },
  {
    keywords: /\b(physics|thermodynamics|kinematics|newton|quantum|electromagnetism|momentum|energy|circuit)\b/i,
    title: "Physics & Engineering Mechanics",
    buildResponse: (q) => `### ⚡ Physics Problem-Solving Framework
For **${q.trim()}**, structure your solution in 4 steps:

1. **Isolate the System & Conservation Laws**:
   - **Energy**: $\\Delta E_{\\text{mech}} = W_{\\text{non-conservative}}$ or First Law of Thermodynamics $\\Delta U = Q - W$.
   - **Momentum**: $\\sum \\vec{p}_{\\text{initial}} = \\sum \\vec{p}_{\\text{final}}$ (always conserved in collisions with no external impulse).
   - **Dynamics**: $\\sum \\vec{F} = m\\vec{a}$ (draw a Free-Body Diagram before writing equations).
2. **Dimensional Analysis Check**:
   - Verify that both sides of your final algebraic expression share identical SI base units before plugging in numbers.`
  },
  {
    keywords: /\b(algorithm|data structure|leetcode|big o|time complexity|dynamic programming|binary tree|graph|python|javascript|typescript|react|code|coding)\b/i,
    title: "Computer Science & Algorithms",
    buildResponse: (q) => `### 💻 Computer Science & Algorithm Strategy
Analyzing your query on **${q.trim()}**:

1. **Pattern Recognition**:
   - **Fast Lookups / Duplicates** $\\rightarrow$ Hash Map / Hash Set ($O(1)$ average time).
   - **Contiguous Subarrays / Strings** $\\rightarrow$ Sliding Window or Two Pointers ($O(n)$ time).
   - **Shortest Path (Unweighted)** $\\rightarrow$ Breadth-First Search (BFS) with a Queue.
   - **Optimization / Counting Ways** $\\rightarrow$ Dynamic Programming (define state \`dp[i]\`, base cases, and recurrence transition).
2. **Complexity Target**:
   - Aim to reduce brute-force $O(n^2)$ nested loops to $O(n \\log n)$ (sorting/heap/binary search) or $O(n)$ (hash table/two pointers).`
  },
  {
    keywords: /\b(chemistry|organic|periodic|stoichiometry|acid|base|equilibrium|redox|molarity|bond)\b/i,
    title: "Chemistry Mastery",
    buildResponse: (q) => `### 🧪 Chemistry Study Framework
Key concepts for **${q.trim()}**:

1. **Governing Equations & Principles**:
   - **Gibbs Free Energy**: $\\Delta G = \\Delta H - T\\Delta S$ ($\\Delta G < 0$ is spontaneous/exergonic).
   - **Equilibrium (Le Chatelier's Principle)**: Systems shift to oppose external changes in concentration, pressure, or temperature.
   - **Acid-Base (Henderson-Hasselbalch)**: $\\text{pH} = \\text{p}K_a + \\log\\left(\\frac{[\\text{A}^-]}{[\\text{HA}]}\\right)$.
2. **Study Action**:
   - Convert key reactions or mechanisms into a Flashcard Deck by typing: \`Create flashcards on ${q.replace(/[^a-zA-Z0-9 ]/g, '').trim().slice(0, 30) || 'Chemistry'}\`.`
  },
  {
    keywords: /\b(biology|cell|dna|rna|genetics|mitosis|meiosis|photosynthesis|respiration|anatomy|physiology|neuroscience)\b/i,
    title: "Biological Sciences",
    buildResponse: (q) => `### 🧬 Biology & Life Sciences Guide
Here is a high-retention breakdown for **${q.trim()}**:

1. **System Flow & Mechanism**:
   - Trace the pathway from **molecular input** $\\rightarrow$ **enzymatic regulator / organelle** $\\rightarrow$ **physiological output** and **negative feedback loop**.
   - **Central Dogma**: DNA $\\xrightarrow{\\text{Transcription}}$ mRNA $\\xrightarrow{\\text{Translation}}$ Polypeptide/Protein.
   - **Cellular Energetics**: Glycolysis (Cytosol) $\\rightarrow$ Krebs/Citric Acid Cycle (Mitochondrial Matrix) $\\rightarrow$ Oxidative Phosphorylation / ETC (Inner Mitochondrial Membrane, yielding ~30–32 ATP).
2. **Memory Tip**:
   - Sketch the pathway diagram from memory on a blank sheet, then check your notes for missing intermediates.`
  },
  {
    keywords: /\b(essay|thesis|write|writing|literature|history|research paper|citation|outline|argument)\b/i,
    title: "Academic Writing & Research",
    buildResponse: (q) => `### ✍️ Academic Writing & Thesis Blueprint
To build a compelling paper or response on **${q.trim()}**:

1. **Thesis Statement Formula**:
   - *"[Specific claim/interpretation] because [Primary evidence/mechanism A], [Evidence B], which ultimately demonstrates [Broader significance/implication]."*
2. **Paragraph Structure (MEAL Plan)**:
   - **M**ain Idea (topic sentence tied to thesis)
   - **E**vidence (direct data, primary source quote, or citation)
   - **A**nalysis (explain *how* and *why* the evidence proves your claim)
   - **L**ink (transition smoothly to the next argument)`
  },
  {
    keywords: /\b(study tip|how to study|focus|procrastinat|memorize|active recall|spaced repetition|feynman|exam prep|cram)\b/i,
    title: "Evidence-Based Study Strategy",
    buildResponse: () => `### 🧠 High-Efficiency Academic Protocol
Use these 3 cognitive science techniques today:

1. **The Feynman Technique (Deep Understanding)**:
   - Explain the concept out loud in plain language as if teaching a 12-year-old. Every point where you hesitate or use jargon reveals the exact gap to review.
2. **Active Recall over Passive Re-reading**:
   - Close your textbook and write down everything you remember, or test yourself with flashcards. Retrieval effort strengthens neural pathways 3x faster than highlighting.
3. **25/5 Pomodoro Sprint + Interleaving**:
   - Type \`Start a 25 minute timer\` to launch a zero-distraction sprint, and alternate between problem sets and conceptual review.`
  }
];

export class LocalAIEngine {
  private state: ConversationState;

  constructor(initialState?: ConversationState) {
    this.state = initialState || {
      currentTopic: null,
      step: 0,
      collectedData: {},
      history: []
    };
  }

  public getState(): ConversationState {
    return this.state;
  }

  private resetTopic() {
    this.state.currentTopic = null;
    this.state.step = 0;
    this.state.collectedData = {};
  }

  private inferCategory(title: string): string {
    const t = title.toLowerCase();
    if (/food|coffee|lunch|dinner|breakfast|snack|cafe|pizza|burger|tea/.test(t)) return 'Food';
    if (/book|course|tuition|pen|notebook|stationery|print|exam|lab/.test(t)) return 'Academics';
    if (/bus|uber|metro|train|fuel|cab|flight|transport/.test(t)) return 'Transport';
    if (/movie|game|netflix|spotify|concert|party/.test(t)) return 'Entertainment';
    return 'Other';
  }

  private generateSmartFlashcards(topic: string): Array<{ front: string; back: string }> {
    const clean = topic.trim();
    const lower = clean.toLowerCase();
    if (lower.includes('calculus') || lower.includes('derivative') || lower.includes('integral')) {
      return [
        { front: `Fundamental Theorem of Calculus`, back: `If f is continuous on [a, b], then ∫[a to b] f(x) dx = F(b) - F(a), where F'(x) = f(x).` },
        { front: `Chain Rule Formula`, back: `d/dx [f(g(x))] = f'(g(x)) · g'(x). Differentiate outer function, multiply by derivative of inner function.` },
        { front: `Integration by Parts`, back: `∫ u dv = u·v - ∫ v du. Select u via LIATE (Logarithmic, Inverse trig, Algebraic, Trig, Exponential).` },
        { front: `Second Derivative Concavity Test`, back: `If f'(c) = 0 and f''(c) > 0, c is a local minimum (concave up). If f''(c) < 0, c is a local maximum (concave down).` },
        { front: `L'Hôpital's Rule Condition`, back: `If lim f(x)/g(x) gives 0/0 or ∞/∞, then lim f(x)/g(x) = lim f'(x)/g'(x) provided the latter limit exists.` }
      ];
    }
    if (lower.includes('physics') || lower.includes('thermodynamics') || lower.includes('mechanics')) {
      return [
        { front: `First Law of Thermodynamics`, back: `ΔU = Q - W. Change in internal energy equals heat added minus work done by the system.` },
        { front: `Work-Energy Theorem`, back: `W_net = ΔK = ½mv_f² - ½mv_i². Net work equals change in kinetic energy.` },
        { front: `Impulse-Momentum Theorem`, back: `J = ∫ F dt = Δp = m·v_f - m·v_i.` },
        { front: `Second Law of Thermodynamics`, back: `ΔS_universe ≥ 0. Total entropy of an isolated system never decreases.` },
        { front: `Ohm's Law & Electrical Power`, back: `V = I·R and P = I·V = I²R = V²/R.` }
      ];
    }
    if (lower.includes('algorithm') || lower.includes('data structure') || lower.includes('python') || lower.includes('coding') || lower.includes('javascript')) {
      return [
        { front: `Time Complexity: Hash Table vs. Binary Search Tree`, back: `Hash Table: O(1) average lookup/insert. Balanced BST: O(log n) worst-case lookup/insert with sorted order.` },
        { front: `BFS vs. DFS Graph Traversal`, back: `BFS uses a Queue (FIFO) and finds shortest unweighted paths; DFS uses a Stack/Recursion (LIFO) for cycle detection & topological sorting.` },
        { front: `Two Properties of Dynamic Programming`, back: `1. Optimal Substructure and 2. Overlapping Subproblems (solved via Memoization or Tabulation).` },
        { front: `Sliding Window Technique`, back: `Maintains a dynamic window [left, right] over an array/string to reduce O(n²) subarray checks to O(n).` },
        { front: `Big-O of Merge Sort & Quick Sort`, back: `Merge Sort: O(n log n) worst-case time, O(n) space. Quick Sort: O(n log n) average time, O(log n) in-place stack space.` }
      ];
    }
    return [
      { front: `Core Definition & Objective of ${clean}`, back: `${clean} defines the fundamental principles, governing mechanisms, and analytical rules of this subject domain.` },
      { front: `3 Primary Building Blocks of ${clean}`, back: `1. Foundational assumptions/inputs, 2. Core transformation or mechanism, 3. Measurable output and edge cases.` },
      { front: `Common Exam Pitfalls in ${clean}`, back: `Watch for boundary conditions, unit conversions, and confusing necessary vs. sufficient conditions in ${clean}.` },
      { front: `Practical Application of ${clean}`, back: `Applies theoretical models of ${clean} to solve, predict, and optimize real-world academic and engineering problems.` },
      { front: `Feynman Active-Recall Prompt: ${clean}`, back: `Explain ${clean} from scratch in 2 sentences without looking at your notes, then construct one concrete example.` }
    ];
  }

  private tryEvaluateMath(input: string): string | null {
    const cleaned = input
      .replace(/^(?:what\s+is|calculate|solve|evaluate|compute)\s+/i, '')
      .replace(/[?=]+$/g, '')
      .trim();
    if (!/^[0-9+\-*/().^%\s]+$/.test(cleaned) || !/[+\-*/^%]/.test(cleaned) || !/\d/.test(cleaned)) {
      return null;
    }
    try {
      const jsExpr = cleaned.replace(/\^/g, '**');
      // Safe evaluation for arithmetic only
      const result = Function(`"use strict"; return (${jsExpr});`)();
      if (typeof result === 'number' && Number.isFinite(result)) {
        const formatted = Number.isInteger(result) ? result.toString() : Number(result.toFixed(6)).toString();
        return `### 🧮 Calculation Result\n$$${cleaned} = \\mathbf{${formatted}}$$\n\nNeed a step-by-step algebraic or calculus breakdown? Just ask!`;
      }
    } catch {
      return null;
    }
    return null;
  }

  private buildWorkspaceBriefing(contextData?: any): string {
    const tasks = contextData?.pendingTasks || [];
    const assignments = contextData?.pendingAssignments || [];
    const exams = contextData?.upcomingExams || [];
    const habits = contextData?.habits || [];

    const highPriorityTasks = tasks.filter((t: any) => t.priority === 'High');
    const completedHabits = habits.filter((h: any) => h.current >= h.goal);

    const lines: string[] = [
      `### 🎯 Your Personalized Workspace Briefing`
    ];

    if (tasks.length === 0 && assignments.length === 0 && exams.length === 0) {
      lines.push(
        `Your task board is currently clear! Here are 3 quick ways to build momentum right now:`,
        `- **Add a priority task**: Type \`Add task Complete Chapter 3 practice problems\``,
        `- **Generate study cards**: Type \`Create flashcards on Thermodynamics\``,
        `- **Start a focus sprint**: Type \`Start a 25 minute timer\``
      );
      return lines.join('\n');
    }

    if (tasks.length > 0) {
      lines.push(`\n**📋 Active Tasks (${tasks.length} pending, ${highPriorityTasks.length} high-priority):**`);
      tasks.slice(0, 5).forEach((t: any, idx: number) => {
        const badge = t.priority === 'High' ? '🔴 High' : t.priority === 'Medium' ? '🟡 Medium' : '🟢 Low';
        const due = t.dueDate ? ` *(Due: ${t.dueDate})*` : '';
        lines.push(`${idx + 1}. **${t.title}** — ${badge}${due}`);
      });
    }

    if (assignments.length > 0) {
      lines.push(`\n**📚 Pending Coursework (${assignments.length}):**`);
      assignments.slice(0, 4).forEach((a: any) => {
        lines.push(`- **${a.title}** *(Due: ${a.dueDate || 'Upcoming'})*`);
      });
    }

    if (exams.length > 0) {
      lines.push(`\n**🎓 Upcoming Exams (${exams.length}):**`);
      exams.slice(0, 3).forEach((e: any) => {
        lines.push(`- **${e.title}** on **${e.date}**`);
      });
    }

    if (habits.length > 0) {
      lines.push(`\n**🔥 Habit Consistency:** ${completedHabits.length}/${habits.length} daily goals completed.`);
    }

    const topFocus = highPriorityTasks[0]?.title || assignments[0]?.title || tasks[0]?.title || 'your next study block';
    lines.push(
      `\n**💡 Recommended Next Move:** Start a 25-minute Pomodoro sprint on **${topFocus}**. Type \`Start a 25 minute timer\` when you're ready!`
    );

    return lines.join('\n');
  }

  public async processStream(
    userInput: string,
    onChunk: (chunk: string) => void,
    onComplete: (response: LocalEngineResponse) => void,
    contextData?: any
  ) {
    const response = this.processInput(userInput, contextData);
    const words = response.message.split(' ');
    let i = 0;

    const interval = setInterval(() => {
      if (i < words.length) {
        // Stream 2-3 words at a time for snappy, natural reading speed
        const slice = words.slice(i, i + 3).join(' ');
        onChunk((i === 0 ? '' : ' ') + slice);
        i += 3;
      } else {
        clearInterval(interval);
        onComplete(response);
      }
    }, 18);
  }

  public processInput(userInput: string, contextData?: any): LocalEngineResponse {
    const text = userInput.trim();
    const lowerText = text.toLowerCase();

    this.state.history.push({ role: 'user', content: text });

    let response: LocalEngineResponse = {
      message: '',
      actionIntent: 'NONE'
    };

    if (/^(cancel|stop|nevermind|exit|quit|reset)$/i.test(lowerText)) {
      if (this.state.currentTopic) {
        this.resetTopic();
        response.message = "Cancelled current operation. How else can I help you study or organize your workspace?";
        this.state.history.push({ role: 'assistant', content: response.message });
        return response;
      }
    }

    // If we are in an active multi-step dialog, continue it
    if (this.state.currentTopic) {
      response = this.continueConversation(text, lowerText);
    } else {
      response = this.startNewConversation(text, lowerText, contextData);
    }

    this.state.history.push({ role: 'assistant', content: response.message });
    return response;
  }

  private startNewConversation(text: string, lowerText: string, contextData?: any): LocalEngineResponse {
    // 1. Direct Single-Turn Pomodoro / Timer Commands
    const timerMatch = lowerText.match(/(?:start|set|run|begin)\s+(?:a\s+)?(?:pomodoro|timer|focus\s+session)(?:\s+for)?\s+(\d+)\s*(?:min|minute|minutes|m)\b/i)
      || lowerText.match(/^(\d+)\s*(?:min|minute|minutes)\s*(?:pomodoro|timer|focus)?$/i);
    if (timerMatch) {
      const duration = parseInt(timerMatch[1], 10);
      return {
        message: `⏱️ **Focus Timer Started (${duration} minutes)!** Silence distractions and lock in on your single most important task.`,
        actionIntent: 'SET_TIMER',
        actionData: { duration }
      };
    }

    if (/^(?:start|begin)\s+(?:a\s+)?(?:pomodoro|timer|focus\s+session)$/i.test(lowerText)) {
      return {
        message: `⏱️ **25-Minute Pomodoro Started!** Let's make this session count.`,
        actionIntent: 'SET_TIMER',
        actionData: { duration: 25 }
      };
    }

    if (/(?:stop|reset|end)\s+(?:the\s+)?(?:timer|pomodoro)/i.test(lowerText)) {
      return {
        message: "⏹️ Timer reset. Ready whenever you want to start your next focus block.",
        actionIntent: 'STOP_TIMER'
      };
    }

    if (/(?:pause|resume|toggle)\s+(?:the\s+)?(?:timer|pomodoro)/i.test(lowerText)) {
      return {
        message: "⏯️ Toggled your Pomodoro timer.",
        actionIntent: 'TOGGLE_TIMER'
      };
    }

    // 2. Direct Single-Turn Flashcard Generation
    const flashcardInline = text.match(/(?:create|make|generate|build)\s+(?:a\s+)?(?:flashcard\s+deck|flashcards|deck|cards)\s+(?:on|about|for)\s+(.+)/i);
    if (flashcardInline) {
      const topic = flashcardInline[1].replace(/[.?!]+$/, '').trim();
      if (topic.length > 1) {
        const cards = this.generateSmartFlashcards(topic);
        return {
          message: `🧠 **Generated 5-Card Mastery Deck: "${topic}"**!\n\nI've added this deck to your **Flashcards** hub with active-recall questions and detailed answers.`,
          actionIntent: 'CREATE_FLASHCARDS',
          actionData: {
            deckTitle: `${topic.charAt(0).toUpperCase() + topic.slice(1)} Mastery`,
            subject: topic,
            cards
          }
        };
      }
    }

    // 3. Direct Single-Turn Task Addition
    const inlineTaskMatch = text.match(/^(?:add|create|new|remind\s+me\s+to)\s+(?:a\s+)?(?:high\s+priority\s+|urgent\s+|low\s+priority\s+)?(?:task|todo|to-do)?\s*(?:to\s+|for\s+|:)?\s*(.+)/i);
    if (
      inlineTaskMatch &&
      (/^(?:add|create|new)\s+(?:a\s+)?(?:high\s+priority\s+|urgent\s+|low\s+priority\s+)?(?:task|todo|to-do)\b/i.test(lowerText) ||
        /^remind\s+me\s+to\b/i.test(lowerText))
    ) {
      const cleanedTitle = inlineTaskMatch[1]
        .replace(/^(?:task|todo|to-do)\s*(?:to|:|-)?\s*/i, '')
        .replace(/\s+(?:with|at)\s+(?:high|medium|low)\s+priority$/i, '')
        .trim();

      if (cleanedTitle.length > 1 && !/^(?:task|a\s+task|todo|to-do)$/i.test(cleanedTitle)) {
        let priority: 'Low' | 'Medium' | 'High' = 'Medium';
        if (/\b(?:urgent|asap|high\s+priority|important|critical)\b/i.test(lowerText)) priority = 'High';
        else if (/\b(?:low\s+priority|whenever|minor)\b/i.test(lowerText)) priority = 'Low';

        const finalTitle = cleanedTitle.charAt(0).toUpperCase() + cleanedTitle.slice(1);
        return {
          message: `✅ **Task Added:** "${finalTitle}" *(Priority: ${priority})* has been added to your To-Do List.`,
          actionIntent: 'ADD_TASK',
          actionData: { title: finalTitle, priority }
        };
      }
    }

    // 4. Direct Single-Turn Expense / Income Logging
    const expenseInline = text.match(/(?:spent|paid|bought|expense|cost)\s*(?:₹|\$|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(?:₹|\$|rs\.?|inr)?\s*(?:on|for)\s+(.+)/i);
    if (expenseInline) {
      const amount = parseFloat(expenseInline[1]);
      const title = expenseInline[2].replace(/[.?!]+$/, '').trim();
      const category = this.inferCategory(title);
      return {
        message: `💸 **Expense Logged:** Recorded **₹${amount}** for **${title}** under *${category}*.`,
        actionIntent: 'ADD_TRANSACTION',
        actionData: {
          title: title.charAt(0).toUpperCase() + title.slice(1),
          amount,
          type: 'expense',
          category
        }
      };
    }

    const incomeInline = text.match(/(?:earned|received|got\s+paid|income)\s*(?:₹|\$|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(?:₹|\$|rs\.?|inr)?\s*(?:from|for)?\s*(.+)?/i);
    if (incomeInline) {
      const amount = parseFloat(incomeInline[1]);
      const title = (incomeInline[2] || 'Student Income').replace(/[.?!]+$/, '').trim();
      return {
        message: `💰 **Income Recorded:** Added **₹${amount}** (${title}) to your Finance tracker.`,
        actionIntent: 'ADD_TRANSACTION',
        actionData: {
          title: title.charAt(0).toUpperCase() + title.slice(1),
          amount,
          type: 'income',
          category: 'Allowance'
        }
      };
    }

    // 5. Direct Single-Turn Note Creation
    const noteInline = text.match(/^(?:save|create|add|write)\s+(?:a\s+)?note\s*(?:titled|about|on|:)?\s*(.+)/i);
    if (noteInline && !/^(?:note|a\s+note)$/i.test(noteInline[1].trim())) {
      const rawNote = noteInline[1].trim();
      const parts = rawNote.split(/[:\-–]/);
      const title = parts[0].trim().slice(0, 60) || 'Quick Study Note';
      const content = parts.length > 1 ? parts.slice(1).join(': ').trim() : rawNote;
      return {
        message: `📝 **Note Saved:** "${title}" has been stored in your Lecture Notes.`,
        actionIntent: 'ADD_NOTE',
        actionData: { title, content }
      };
    }

    // 6. Direct Single-Turn Habit Logging
    const habitInline = text.match(/^(?:log|complete|check\s+off|increment|did)\s+habit\s+(.+)/i);
    if (habitInline) {
      const habitName = habitInline[1].trim();
      return {
        message: `🔥 **Habit Updated:** Logged progress for "${habitName}"!`,
        actionIntent: 'UPDATE_HABIT',
        actionData: { habitName, increment: 1 }
      };
    }

    // 7. Direct Single-Turn Navigation
    const navMap: Record<string, string> = {
      'dashboard': 'Dashboard',
      'habit tracker': 'Habit Tracker',
      'habits': 'Habit Tracker',
      'planner': 'Academic Planner',
      'calendar': 'Academic Planner',
      'courses': 'My Courses',
      'coursework': 'My Courses',
      'assignments': 'Assignment Tracker',
      'flashcards': 'Flashcards',
      'academic tools': 'Academic Tools',
      'collab study': 'Collab Study',
      'study room': 'Collab Study',
      'shared pad': 'Shared Pad',
      'tasks': 'To Do List',
      'to do': 'To Do List',
      'todo': 'To Do List',
      'notes': 'Lecture Notes',
      'inbox': 'Inbox',
      'career': 'Career Hub',
      'career hub': 'Career Hub',
      'projects': 'Projects',
      'finance': 'Finance',
      'budget': 'Finance',
      'zen': 'Zen Center',
      'zen center': 'Zen Center',
      'insights': 'Insights',
      'intelligence': 'Insights',
      'settings': 'Settings',
      'exams': 'Exam Tracker'
    };
    const navMatch = lowerText.match(/^(?:open|go\s+to|navigate\s+to|show\s+me|switch\s+to)\s+(?:the\s+)?(.+?)(?:\s+tab|\s+page|\s+view)?$/i);
    if (navMatch) {
      const targetKey = navMatch[1].trim();
      if (navMap[targetKey]) {
        return {
          message: `🚀 Navigating to **${navMap[targetKey]}**...`,
          actionIntent: 'NAVIGATE_TAB',
          actionData: { tabName: navMap[targetKey] }
        };
      }
    }

    // 8. Multi-Turn Interactive Triggers (when user just types "add task", "schedule exam", "create flashcards")
    if (/^(?:add\s+task|new\s+task|create\s+task)$/i.test(lowerText)) {
      this.state.currentTopic = 'ADD_TASK';
      this.state.step = 1;
      return { message: "Let's add a task! What is the title of the task you need to complete?", actionIntent: 'NONE' };
    }

    if (/^(?:create\s+flashcards|make\s+flashcards|new\s+flashcards)$/i.test(lowerText)) {
      this.state.currentTopic = 'CREATE_FLASHCARDS';
      this.state.step = 1;
      return { message: "Which subject or topic would you like me to generate flashcards for?", actionIntent: 'NONE' };
    }

    if (lowerText.includes('schedule exam') || lowerText.includes('add exam') || lowerText.includes('new exam')) {
      const inlineExam = text.match(/(?:schedule|add)\s+exam\s+(.+?)\s+on\s+(\d{4}-\d{2}-\d{2})/i);
      if (inlineExam) {
        return {
          message: `📅 **Exam Scheduled:** "${inlineExam[1]}" on **${inlineExam[2]}** has been added to your Exam Tracker.`,
          actionIntent: 'SCHEDULE_EXAM',
          actionData: { title: inlineExam[1], subject: inlineExam[1], date: inlineExam[2] }
        };
      }
      this.state.currentTopic = 'SCHEDULE_EXAM';
      this.state.step = 1;
      return { message: "Which subject or course is this exam for?", actionIntent: 'NONE' };
    }

    // 9. Workspace Status / Daily Briefing / "What should I do today?" / "My tasks"
    if (
      /\b(what\s+are\s+my\s+tasks|my\s+tasks|pending\s+tasks|what\s+should\s+i\s+do|plan\s+my\s+day|daily\s+briefing|summarize\s+my\s+day|my\s+schedule|upcoming\s+exams|my\s+deadlines|workspace\s+status|how\s+am\s+i\s+doing)\b/i.test(
        lowerText
      )
    ) {
      return {
        message: this.buildWorkspaceBriefing(contextData),
        actionIntent: 'NONE'
      };
    }

    // 10. Math Calculator & Expression Evaluator
    const mathAnswer = this.tryEvaluateMath(text);
    if (mathAnswer) {
      return {
        message: mathAnswer,
        actionIntent: 'NONE'
      };
    }

    // 11. Domain-Specific Academic Tutor Knowledge Base
    for (const entry of ACADEMIC_KNOWLEDGE_BASE) {
      if (entry.keywords.test(lowerText)) {
        return {
          message: entry.buildResponse(text),
          actionIntent: 'NONE'
        };
      }
    }

    // 12. Career & Placement Coaching
    if (/\b(career|internship|resume|interview|job|placement|portfolio|linkedin)\b/i.test(lowerText)) {
      return {
        message: `### 🚀 Career & Internship Readiness Plan
1. **Resume Impact Bullet Formula (XYZ Method)**:
   - *"Accomplished **[X]** as measured by **[Y]**, by doing **[Z]**."* Always quantify latency reductions, accuracy gains, or user impact.
2. **Technical Interview Prep**:
   - Dedicate one 25-minute Pomodoro daily to Data Structures & Algorithms, and document 2 full-stack or research projects with live demos.
3. **Action**: I've opened the **Career Hub** so you can track your applications and skill roadmap.`,
        actionIntent: 'OPEN_CAREER_HUB'
      };
    }

    // 13. Greetings & Capabilities Overview
    if (/^(hi|hello|hey|yo|good\s+morning|good\s+afternoon|good\s+evening|help|what\s+can\s+you\s+do)\b/i.test(lowerText)) {
      return {
        message: `### 👋 Hello! I'm **Focus AI**, your Academic & Productivity Co-Pilot.
Here is what I can do for you immediately:

- **📋 Manage Your Workspace**: *"Add task Finish linear algebra problem set"*, *"Spent 150 on coffee"*, or *"Save note Fundamental Theorem of Calculus"*
- **🧠 Generate Study Decks**: *"Create flashcards on Cellular Respiration"* or *"Create flashcards on Data Structures"*
- **⏱️ Control Focus Sessions**: *"Start a 45 minute timer"* or *"Plan my day"*
- **🎓 Tutor Any Subject**: Ask me to explain concepts or solve problems in **Calculus, Linear Algebra, Physics, Chemistry, Biology, Computer Science, or Academic Writing**!`,
        actionIntent: 'NONE'
      };
    }

    // 14. Intelligent General Academic Synthesis (for any open-ended topic or question)
    const cleanedTopic = text.replace(/^(?:explain|what\s+is|tell\s+me\s+about|how\s+does|teach\s+me|define)\s+/i, '').replace(/[?.!]+$/, '').trim() || text;
    return {
      message: `### 🎓 Academic Synthesis: **${cleanedTopic}**

Here is a structured study framework to master **${cleanedTopic}**:

1. **Core Concept & First Principles**:
   - Break **${cleanedTopic}** down into its foundational definition, primary variables/actors, and cause-and-effect mechanism.
2. **Analytical Breakdown**:
   - **Inputs / Prerequisites**: What conditions or prior theorems must hold?
   - **Mechanism / Process**: How does the transformation or argument unfold step by step?
   - **Implications / Edge Cases**: Where does the standard model break down or require modification?
3. **Active Recall & Next Steps**:
   - 💡 Want to lock this into long-term memory? Type \`Create flashcards on ${cleanedTopic.slice(0, 35)}\` to generate a 5-card spaced-repetition deck, or type \`Save note ${cleanedTopic.slice(0, 25)}: Key summary points\`!`,
      actionIntent: 'NONE'
    };
  }

  private continueConversation(text: string, lowerText: string): LocalEngineResponse {
    const topic = this.state.currentTopic;
    const step = this.state.step;

    if (topic === 'ADD_TASK') {
      if (step === 1) {
        this.state.collectedData.title = text;
        this.state.step = 2;
        return { message: `Got it: **"${text}"**. What priority should this be? *(High, Medium, or Low)*`, actionIntent: 'NONE' };
      } else if (step === 2) {
        let priority: 'Low' | 'Medium' | 'High' = 'Medium';
        if (lowerText.includes('high') || lowerText.includes('urgent')) priority = 'High';
        else if (lowerText.includes('low')) priority = 'Low';

        const data = { title: this.state.collectedData.title, priority };
        this.resetTopic();
        return {
          message: `✅ Added **"${data.title}"** with **${data.priority}** priority to your To-Do List!`,
          actionIntent: 'ADD_TASK',
          actionData: data
        };
      }
    }

    if (topic === 'SCHEDULE_EXAM') {
      if (step === 1) {
        this.state.collectedData.subject = text;
        this.state.collectedData.title = `${text} Exam`;
        this.state.step = 2;
        return { message: `When is your **${text}** exam? *(e.g. YYYY-MM-DD)*`, actionIntent: 'NONE' };
      } else if (step === 2) {
        const data = {
          title: this.state.collectedData.title,
          subject: this.state.collectedData.subject,
          date: text
        };
        this.resetTopic();
        return {
          message: `📅 Scheduled **${data.title}** for **${data.date}** in your Exam Tracker!`,
          actionIntent: 'SCHEDULE_EXAM',
          actionData: data
        };
      }
    }

    if (topic === 'CREATE_FLASHCARDS') {
      if (step === 1) {
        const subject = text.trim();
        const cards = this.generateSmartFlashcards(subject);
        const data = {
          deckTitle: `${subject.charAt(0).toUpperCase() + subject.slice(1)} Mastery`,
          subject,
          cards
        };
        this.resetTopic();
        return {
          message: `🧠 Generated a 5-card mastery deck for **${subject}**! Opening your Flashcards hub now.`,
          actionIntent: 'CREATE_FLASHCARDS',
          actionData: data
        };
      }
    }

    this.resetTopic();
    return this.startNewConversation(text, lowerText);
  }
}

export const processStateless = (input: string, contextData?: any): LocalEngineResponse => {
  const engine = new LocalAIEngine();
  return engine.processInput(input, contextData);
};
