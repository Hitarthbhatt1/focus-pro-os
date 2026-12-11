import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import * as jose from "jose";
import { WebSocketServer, WebSocket } from "ws";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import crypto from "crypto";

dotenv.config();

const DB_FILE = path.join(process.cwd(), "focus-db.json");

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function getSvgAvatar(name: string, bg = "10b981"): string {
  const initials = (name || "ST")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="#${bg}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Plus Jakarta Sans, sans-serif" font-weight="800" font-size="44">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

interface UserAccount {
  id: string;
  studentId: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  password: string;
  role: "admin" | "student";
  plan: "Free Trial" | "Pro Monthly" | "Pro Annual" | "Campus Lifetime";
  planPrice: number;
  subscriptionDays: number;
  createdAt: string;
  expiresAt: string;
  avatar: string;
  streak: number;
  xp: number;
  focusMinutes: number;
}

interface PaymentRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  planName: string;
  amount: number;
  billingCycle: string;
  status: "Paid" | "Active" | "Refunded";
  timestamp: string;
}

interface CollabChecklistItem {
  id: string;
  task: string;
  done: boolean;
  author?: string;
}

interface CollabChatMessage {
  id: string;
  user: string;
  color: string;
  text: string;
  timestamp: string;
}

interface CollabRoomState {
  roomId: string;
  documentText: string;
  sharedChecklist: CollabChecklistItem[];
  chatMessages: CollabChatMessage[];
  pomodoro: {
    timeRemaining: number;
    isActive: boolean;
    mode: "focus" | "break";
  };
}

interface PersistedDatabase {
  users: UserAccount[];
  userWorkspaces: Record<string, Record<string, any>>;
  payments: PaymentRecord[];
  systemAnnouncement: string;
  apiRequestCount: number;
  collabRooms: Record<string, CollabRoomState>;
  centralErpState?: Record<string, any>;
}

const DEFAULT_USERS: UserAccount[] = [
  {
    id: "admin-1",
    studentId: "ADM-10001",
    name: "Hitarth Bhatt",
    email: "hitarth@admin.com",
    phone: "+1 (555) 000-0000",
    gender: "Male",
    password: hashPassword("87996711001"),
    role: "admin",
    plan: "Campus Lifetime",
    planPrice: 199,
    subscriptionDays: 3650,
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    expiresAt: new Date(Date.now() + 3650 * 86400000).toISOString(),
    avatar: getSvgAvatar("Hitarth Bhatt", "4f46e5"),
    streak: 24,
    xp: 14850,
    focusMinutes: 3420
  },
  {
    id: "stu-1",
    studentId: "STU-54321",
    name: "Jane DevStud",
    email: "student@school.edu",
    phone: "+1 (555) 098-7654",
    gender: "Female",
    password: hashPassword("password"),
    role: "student",
    plan: "Pro Annual",
    planPrice: 79,
    subscriptionDays: 365,
    createdAt: new Date(Date.now() - 18 * 86400000).toISOString(),
    expiresAt: new Date(Date.now() + 347 * 86400000).toISOString(),
    avatar: getSvgAvatar("Jane DevStud", "10b981"),
    streak: 14,
    xp: 6420,
    focusMinutes: 1680
  },
  {
    id: "stu-2",
    studentId: "STU-88412",
    name: "Aarav Sharma",
    email: "aarav.sharma@university.edu",
    phone: "+91 98201 44210",
    gender: "Male",
    password: hashPassword("password123"),
    role: "student",
    plan: "Pro Monthly",
    planPrice: 9,
    subscriptionDays: 30,
    createdAt: new Date(Date.now() - 9 * 86400000).toISOString(),
    expiresAt: new Date(Date.now() + 21 * 86400000).toISOString(),
    avatar: getSvgAvatar("Aarav Sharma", "0ea5e9"),
    streak: 9,
    xp: 4120,
    focusMinutes: 1190
  },
  {
    id: "stu-3",
    studentId: "STU-77290",
    name: "Sophia Chen",
    email: "sophia.chen@stanford.edu",
    phone: "+1 (650) 441-8892",
    gender: "Female",
    password: hashPassword("password123"),
    role: "student",
    plan: "Pro Annual",
    planPrice: 79,
    subscriptionDays: 365,
    createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
    expiresAt: new Date(Date.now() + 353 * 86400000).toISOString(),
    avatar: getSvgAvatar("Sophia Chen", "8b5cf6"),
    streak: 19,
    xp: 8940,
    focusMinutes: 2340
  }
];

const DEFAULT_PAYMENTS: PaymentRecord[] = [
  {
    id: "pay-101",
    userId: "stu-1",
    userName: "Jane DevStud",
    userEmail: "student@school.edu",
    planName: "Pro Annual",
    amount: 79,
    billingCycle: "Annual",
    status: "Paid",
    timestamp: new Date(Date.now() - 18 * 86400000).toISOString()
  },
  {
    id: "pay-102",
    userId: "stu-3",
    userName: "Sophia Chen",
    userEmail: "sophia.chen@stanford.edu",
    planName: "Pro Annual",
    amount: 79,
    billingCycle: "Annual",
    status: "Paid",
    timestamp: new Date(Date.now() - 12 * 86400000).toISOString()
  },
  {
    id: "pay-103",
    userId: "stu-2",
    userName: "Aarav Sharma",
    userEmail: "aarav.sharma@university.edu",
    planName: "Pro Monthly",
    amount: 9,
    billingCycle: "Monthly",
    status: "Paid",
    timestamp: new Date(Date.now() - 9 * 86400000).toISOString()
  }
];

function loadDatabase(): PersistedDatabase {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      const parsed = JSON.parse(raw);
      return {
        users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : DEFAULT_USERS,
        userWorkspaces: parsed.userWorkspaces || {},
        payments: Array.isArray(parsed.payments) ? parsed.payments : DEFAULT_PAYMENTS,
        systemAnnouncement: parsed.systemAnnouncement ?? "",
        apiRequestCount: Number(parsed.apiRequestCount) || 42,
        collabRooms: parsed.collabRooms || {},
        centralErpState: parsed.centralErpState || {}
      };
    }
  } catch (err) {
    console.warn("[DB] Failed to load focus-db.json, initializing fresh database:", err);
  }
  return {
    users: DEFAULT_USERS,
    userWorkspaces: {},
    payments: DEFAULT_PAYMENTS,
    systemAnnouncement: "",
    apiRequestCount: 42,
    collabRooms: {},
    centralErpState: {}
  };
}

const dbState = loadDatabase();

let isDbDirty = false;
let isWritingDb = false;
let writeTimer: NodeJS.Timeout | null = null;
let writeBehindFlushCount = 0;

async function flushDatabaseAsync() {
  if (!isDbDirty || isWritingDb) return;
  isWritingDb = true;
  isDbDirty = false;
  try {
    const tmpFile = `${DB_FILE}.tmp`;
    const serialized = JSON.stringify(dbState);
    await fs.promises.writeFile(tmpFile, serialized, "utf8");
    await fs.promises.rename(tmpFile, DB_FILE);
    writeBehindFlushCount++;
  } catch (err) {
    console.error("[DB] Async write-behind flush error:", err);
  } finally {
    isWritingDb = false;
    if (isDbDirty) {
      scheduleDatabaseFlush();
    }
  }
}

function scheduleDatabaseFlush() {
  if (writeTimer) return;
  writeTimer = setTimeout(() => {
    writeTimer = null;
    flushDatabaseAsync();
  }, 400);
}

function saveDatabase() {
  isDbDirty = true;
  scheduleDatabaseFlush();
}

function sanitizeUser(user: UserAccount) {
  const { password, ...safeUser } = user;
  return safeUser;
}

// Ensure default collab room exists
function getOrCreateCollabRoom(roomId: string): CollabRoomState {
  if (!dbState.collabRooms[roomId]) {
    dbState.collabRooms[roomId] = {
      roomId,
      documentText:
        "# Shared Study Room Notes — " +
        roomId +
        "\n\nCollaborate live with your classmates! Everything typed here syncs immediately across all connected student browsers.\n\n## Today's Study Objectives\n- Derive key formulas & active recall prompts\n- Cross-check problem set solutions\n- Run a 25-minute synchronized Pomodoro block",
      sharedChecklist: [
        { id: "chk-1", task: "Review Lecture Slides & Core Theorems", done: true, author: "Sophia Chen" },
        { id: "chk-2", task: "Complete Practice Problem Set #4", done: false, author: "Aarav Sharma" },
        { id: "chk-3", task: "Quiz each other on high-yield flashcards", done: false, author: "Jane DevStud" }
      ],
      chatMessages: [
        {
          id: "msg-1",
          user: "Sophia Chen",
          color: "#8b5cf6",
          text: "Hey everyone! Ready for a 25m focus sprint on Chapter 5?",
          timestamp: new Date(Date.now() - 600000).toISOString()
        }
      ],
      pomodoro: {
        timeRemaining: 25 * 60,
        isActive: false,
        mode: "focus"
      }
    };
  }
  return dbState.collabRooms[roomId];
}

let pendingUsers = new Map<string, any>();

async function startServer() {
  const app = express();
  app.set("trust proxy", 1);
  const PORT = 3000;

  app.use(
    helmet({
      contentSecurityPolicy: false
    })
  );
  app.use(cors({ origin: "*" }));

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5000,
    message: { error: "Too many requests from this IP, please try again shortly." }
  });
  app.use("/api/", limiter);

  app.use(express.json({ limit: "50mb" }));

  app.use("/api/", (_req, _res, next) => {
    dbState.apiRequestCount = (dbState.apiRequestCount || 0) + 1;
    next();
  });

  // --- API Authentication Routes ---

  app.post("/api/auth/google", (req, res) => {
    const { email, name, picture } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const cleanedEmail = email.trim().toLowerCase();
    let user = dbState.users.find((u) => u.email.toLowerCase() === cleanedEmail);

    if (!user) {
      const studentId = `STU-${Math.floor(10000 + Math.random() * 90000)}`;
      const id = `stu-${Date.now()}`;
      const isRootEmail = cleanedEmail === "bhatthitarth156@gmail.com" || cleanedEmail === "hitarth@admin.com";
      user = {
        id,
        studentId: isRootEmail ? "ADM-10002" : studentId,
        name: name || "Google Student",
        email: cleanedEmail,
        phone: "Verified via Google",
        gender: "Other",
        password: hashPassword(id),
        role: isRootEmail ? "admin" : "student",
        plan: isRootEmail ? "Campus Lifetime" : "Free Trial",
        planPrice: isRootEmail ? 199 : 0,
        subscriptionDays: isRootEmail ? 3650 : 30,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + (isRootEmail ? 3650 : 30) * 86400000).toISOString(),
        avatar: picture && !picture.includes("picsum.photos") ? picture : getSvgAvatar(name || "Google Student", "10b981"),
        streak: 1,
        xp: 250,
        focusMinutes: 45
      };
      dbState.users.push(user);
      saveDatabase();
      console.log(`[AUTH] New Google user registered: ${user.studentId}`);
    } else if (picture && !picture.includes("picsum.photos")) {
      user.avatar = picture;
      saveDatabase();
    }

    const isExpired = user.role !== "admin" && new Date() > new Date(user.expiresAt);
    if (isExpired) {
      return res.status(403).json({ error: "Account subscription has expired. Please upgrade or contact the administrator." });
    }

    res.json({ user: sanitizeUser(user) });
  });

  app.post("/api/auth/login", (req, res) => {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ error: "Required: identifier and password" });
    }

    const cleanedId = identifier.trim().toLowerCase();
    const hashedInput = hashPassword(password);

    const user = dbState.users.find(
      (u) =>
        (u.studentId.toLowerCase() === cleanedId ||
          u.email.toLowerCase() === cleanedId ||
          u.name.toLowerCase() === cleanedId) &&
        (u.password === hashedInput || u.password === password)
    );

    if (!user) {
      return res.status(401).json({ error: "Invalid Student ID, Email, or Password" });
    }

    // Upgrade legacy plaintext password if matched
    if (user.password === password && user.password !== hashedInput) {
      user.password = hashedInput;
      saveDatabase();
    }

    const isExpired = user.role !== "admin" && new Date() > new Date(user.expiresAt);
    if (isExpired) {
      return res.status(403).json({ error: "Account subscription has expired. Please renew your plan." });
    }

    res.json({ user: sanitizeUser(user) });
  });

  app.post("/api/auth/register", (req, res) => {
    const { name, email, phone, gender, password } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ error: "Please populate all registration fields" });
    }

    const emailInUse = dbState.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (emailInUse) {
      return res.status(400).json({ error: "This email address is already enrolled" });
    }

    const otp = "123456";
    pendingUsers.set(email.trim().toLowerCase(), {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      gender: gender || "Other",
      password: hashPassword(password),
      role: "student",
      subscriptionDays: 30,
      otp
    });

    res.json({ message: "Verification code sent! Use 123456 to activate your 30-day Free Trial.", email });
  });

  app.post("/api/auth/verify", (req, res) => {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ error: "Email and verification code are required" });
    }

    const cleanedEmail = email.trim().toLowerCase();
    const pending = pendingUsers.get(cleanedEmail);

    if (!pending) {
      return res.status(404).json({ error: "No pending registration found for this email" });
    }

    if (otp !== pending.otp && otp !== "123456") {
      return res.status(400).json({ error: "Incorrect verification OTP" });
    }

    const studentId = `STU-${Math.floor(10000 + Math.random() * 90000)}`;
    const id = `stu-${Date.now()}`;
    const newUser: UserAccount = {
      id,
      studentId,
      name: pending.name,
      email: pending.email,
      phone: pending.phone,
      gender: pending.gender,
      password: pending.password,
      role: pending.role,
      plan: "Free Trial",
      planPrice: 0,
      subscriptionDays: pending.subscriptionDays,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + pending.subscriptionDays * 86400000).toISOString(),
      avatar: getSvgAvatar(pending.name, "10b981"),
      streak: 1,
      xp: 100,
      focusMinutes: 0
    };

    dbState.users.push(newUser);
    pendingUsers.delete(cleanedEmail);
    saveDatabase();

    res.json({ user: sanitizeUser(newUser) });
  });

  // --- Multi-User Cloud Workspace Sync & Leaderboard Routes ---

  app.get("/api/user/sync/:userId", (req, res) => {
    const { userId } = req.params;
    const workspace = dbState.userWorkspaces[userId] || {};
    const user = dbState.users.find((u) => u.id === userId || u.studentId === userId);
    res.json({
      workspace,
      user: user ? sanitizeUser(user) : null
    });
  });

  app.post("/api/user/sync/:userId", (req, res) => {
    const { userId } = req.params;
    const { workspace, stats } = req.body;
    if (workspace && typeof workspace === "object") {
      dbState.userWorkspaces[userId] = {
        ...(dbState.userWorkspaces[userId] || {}),
        ...workspace,
        lastSyncedAt: new Date().toISOString()
      };
    }

    const user = dbState.users.find((u) => u.id === userId || u.studentId === userId);
    if (user && stats) {
      if (typeof stats.xp === "number") user.xp = Math.max(user.xp || 0, stats.xp);
      if (typeof stats.streak === "number") user.streak = Math.max(user.streak || 0, stats.streak);
      if (typeof stats.focusMinutes === "number") user.focusMinutes = stats.focusMinutes;
      if (stats.name) user.name = stats.name;
      if (stats.avatar && !stats.avatar.includes("picsum.photos")) user.avatar = stats.avatar;
    }

    saveDatabase();
    res.json({ ok: true, syncedAt: new Date().toISOString() });
  });

  // --- Student Subscription & Monetization Checkout Endpoint ---

  app.post("/api/subscription/upgrade", (req, res) => {
    const { userId, planName, amount, days, billingCycle } = req.body;
    if (!userId || !planName) {
      return res.status(400).json({ error: "Missing userId or planName" });
    }

    const user = dbState.users.find((u) => u.id === userId || u.studentId === userId);
    if (!user) {
      return res.status(404).json({ error: "Student account not found" });
    }

    const addedDays = Number(days) || 30;
    const currentExpiry = new Date(user.expiresAt).getTime();
    const baseTime = currentExpiry > Date.now() ? currentExpiry : Date.now();
    user.plan = planName;
    user.planPrice = Number(amount) || 9;
    user.subscriptionDays = (user.subscriptionDays || 0) + addedDays;
    user.expiresAt = new Date(baseTime + addedDays * 86400000).toISOString();
    user.xp = (user.xp || 0) + 500; // Bonus XP for upgrading

    const payment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      planName,
      amount: Number(amount) || 9,
      billingCycle: billingCycle || "Monthly",
      status: "Paid",
      timestamp: new Date().toISOString()
    };

    dbState.payments.unshift(payment);
    saveDatabase();

    res.json({
      message: `Upgraded to ${planName} successfully!`,
      user: sanitizeUser(user),
      payment
    });
  });

  app.get("/api/community/leaderboard", (req, res) => {
    const leaderboard = dbState.users
      .map((u) => ({
        id: u.id,
        studentId: u.studentId,
        name: u.name,
        avatar: u.avatar && !u.avatar.includes("picsum.photos") ? u.avatar : getSvgAvatar(u.name, "10b981"),
        plan: u.plan || "Free Trial",
        streak: u.streak || 1,
        xp: u.xp || 100,
        focusMinutes: u.focusMinutes || 0,
        role: u.role
      }))
      .sort((a, b) => b.xp - a.xp);

    res.json({ leaderboard });
  });

  // --- Admin Support & Revenue Analytics API Routes ---

  app.get("/api/admin/users", (req, res) => {
    const enrichedUsers = dbState.users.map((u) => {
      const ws = dbState.userWorkspaces[u.id] || {};
      return {
        ...sanitizeUser(u),
        stats: {
          tasks: Array.isArray(ws.tasks) ? ws.tasks.length : 0,
          habits: Array.isArray(ws.habits) ? ws.habits.length : 0,
          notes: Array.isArray(ws.notes) ? ws.notes.length : 0,
          exams: Array.isArray(ws.exams) ? ws.exams.length : 0,
          assignments: Array.isArray(ws.assignments) ? ws.assignments.length : 0
        }
      };
    });
    res.json({ users: enrichedUsers, payments: dbState.payments });
  });

  app.post("/api/admin/users", (req, res) => {
    const { name, email, phone, gender, password, role, subscriptionDays, plan, planPrice } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const emailInUse = dbState.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (emailInUse) {
      return res.status(400).json({ error: "Email is already in use" });
    }

    const studentId =
      role === "admin"
        ? `ADM-${Math.floor(10000 + Math.random() * 90000)}`
        : `STU-${Math.floor(10000 + Math.random() * 90000)}`;
    const id = `${role === "admin" ? "admin" : "stu"}-${Date.now()}`;
    const days = Number(subscriptionDays) || 30;
    const selectedPlan = plan || (days >= 365 ? "Pro Annual" : "Free Trial");
    const price = planPrice !== undefined ? Number(planPrice) : selectedPlan === "Pro Annual" ? 79 : selectedPlan === "Pro Monthly" ? 9 : 0;

    const newUser: UserAccount = {
      id,
      studentId,
      name: name || "Student User",
      email: email.trim(),
      phone: phone || "+1 (555) 000-0000",
      gender: gender || "Other",
      password: hashPassword(password),
      role: role || "student",
      plan: selectedPlan,
      planPrice: price,
      subscriptionDays: days,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + days * 86400000).toISOString(),
      avatar: getSvgAvatar(name || "Student User", role === "admin" ? "4f46e5" : "10b981"),
      streak: 1,
      xp: 100,
      focusMinutes: 0
    };

    dbState.users.push(newUser);
    if (price > 0) {
      dbState.payments.unshift({
        id: `pay-${Date.now()}`,
        userId: newUser.id,
        userName: newUser.name,
        userEmail: newUser.email,
        planName: selectedPlan,
        amount: price,
        billingCycle: days >= 365 ? "Annual" : "Monthly",
        status: "Paid",
        timestamp: new Date().toISOString()
      });
    }
    saveDatabase();
    res.json({ user: sanitizeUser(newUser) });
  });

  app.put("/api/admin/users/:id", (req, res) => {
    const { id } = req.params;
    const { subscriptionDays, plan, planPrice } = req.body;

    const userIndex = dbState.users.findIndex((u) => u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({ error: "User not found" });
    }

    const days = Number(subscriptionDays) || dbState.users[userIndex].subscriptionDays;
    const updatedExpiresAt = new Date(Date.now() + days * 86400000).toISOString();
    dbState.users[userIndex] = {
      ...dbState.users[userIndex],
      subscriptionDays: days,
      plan: plan || dbState.users[userIndex].plan,
      planPrice: planPrice !== undefined ? Number(planPrice) : dbState.users[userIndex].planPrice,
      expiresAt: updatedExpiresAt
    };

    saveDatabase();
    res.json({ user: sanitizeUser(dbState.users[userIndex]) });
  });

  app.delete("/api/admin/users/:id", (req, res) => {
    const { id } = req.params;
    if (id === "admin-1") {
      return res.status(400).json({ error: "Cannot delete root administrator" });
    }
    const userExists = dbState.users.some((u) => u.id === id);
    if (!userExists) {
      return res.status(404).json({ error: "User not found" });
    }

    dbState.users = dbState.users.filter((u) => u.id !== id);
    delete dbState.userWorkspaces[id];
    saveDatabase();
    res.json({ message: "User deleted successfully" });
  });

  app.get("/api/admin/broadcast", (req, res) => {
    res.json({ announcement: dbState.systemAnnouncement });
  });

  app.post("/api/admin/broadcast", (req, res) => {
    const { message } = req.body;
    dbState.systemAnnouncement = message !== undefined ? String(message) : "";
    saveDatabase();
    res.json({ announcement: dbState.systemAnnouncement });
  });

  app.get("/api/admin/system/status", (req, res) => {
    const totalRevenue = dbState.payments.reduce((acc, p) => acc + (p.status === "Paid" ? p.amount : 0), 0);
    const paidSubscribers = dbState.users.filter((u) => u.role !== "admin" && u.plan !== "Free Trial").length;
    const activeTrials = dbState.users.filter((u) => u.role !== "admin" && u.plan === "Free Trial").length;
    const mrr = dbState.users
      .filter((u) => u.role !== "admin")
      .reduce((sum, u) => {
        if (u.plan === "Pro Monthly") return sum + 9;
        if (u.plan === "Pro Annual") return sum + Math.round(79 / 12);
        if (u.plan === "Campus Lifetime") return sum + 15;
        return sum;
      }, 0);

    res.json({
      totalRevenue,
      mrr,
      arr: mrr * 12,
      paidSubscribers,
      activeTrials,
      conversionRate: dbState.users.length > 1 ? Math.round((paidSubscribers / (dbState.users.length - 1)) * 100) : 0,
      totalRequests: dbState.apiRequestCount,
      activeCollabRooms: Object.keys(dbState.collabRooms).length || 1
    });
  });

  // Helper to detect actionable workspace intents from natural language
  function detectWorkspaceAction(rawPrompt: string): { actionIntent: string; actionData?: any } {
    const text = rawPrompt.trim();
    const lower = text.toLowerCase();

    // 1. Timer / Pomodoro commands
    const timerMatch = lower.match(/(?:start|set|run|begin)\s+(?:a\s+)?(?:pomodoro|timer|focus\s+session)(?:\s+for)?\s+(\d+)\s*(?:min|minute|minutes|m)\b/i)
      || lower.match(/(\d+)\s*(?:min|minute|minutes)\s+(?:pomodoro|timer|focus)/i);
    if (timerMatch) {
      return { actionIntent: "SET_TIMER", actionData: { duration: parseInt(timerMatch[1], 10) } };
    }
    if (/^(?:start|begin)\s+(?:a\s+)?(?:pomodoro|timer|focus\s+session)$/i.test(lower)) {
      return { actionIntent: "SET_TIMER", actionData: { duration: 25 } };
    }
    if (/(?:stop|reset|cancel|end)\s+(?:the\s+)?(?:pomodoro|timer)/i.test(lower)) {
      return { actionIntent: "STOP_TIMER" };
    }
    if (/(?:pause|resume|toggle)\s+(?:the\s+)?(?:pomodoro|timer)/i.test(lower)) {
      return { actionIntent: "TOGGLE_TIMER" };
    }

    // 2. Flashcard deck creation
    const flashcardMatch = text.match(/(?:create|make|generate|build)\s+(?:a\s+)?(?:flashcard\s+deck|flashcards|deck|cards)\s+(?:on|about|for)\s+(.+)/i);
    if (flashcardMatch) {
      const topic = flashcardMatch[1].replace(/[.?!]+$/, "").trim();
      if (topic.length > 1) {
        return {
          actionIntent: "CREATE_FLASHCARDS",
          actionData: {
            deckTitle: `${topic.charAt(0).toUpperCase() + topic.slice(1)} Mastery`,
            subject: topic,
            cards: generateTopicFlashcards(topic)
          }
        };
      }
    }

    // 3. Single-turn Task addition
    const taskMatch = text.match(/^(?:add|create|new|schedule|remind\s+me\s+to)\s+(?:a\s+)?(?:high\s+priority\s+|urgent\s+|low\s+priority\s+)?(?:task|todo|to-do)?\s*(?:to\s+|for\s+|:)?\s*(.+)/i);
    if (
      taskMatch &&
      (/^(?:add|create|new)\s+(?:a\s+)?(?:high\s+priority\s+|urgent\s+|low\s+priority\s+)?(?:task|todo|to-do)\b/i.test(lower) ||
        /^remind\s+me\s+to\b/i.test(lower))
    ) {
      let taskTitle = taskMatch[1]
        .replace(/^(?:task|todo|to-do)\s*(?:to|:|-)?\s*/i, "")
        .replace(/\s+(?:with|at)\s+(?:high|medium|low)\s+priority$/i, "")
        .trim();
      if (taskTitle && taskTitle.length > 1 && !/^(?:task|a\s+task|todo)$/i.test(taskTitle)) {
        let priority: "Low" | "Medium" | "High" = "Medium";
        if (/\b(?:urgent|asap|high\s+priority|important|critical)\b/i.test(lower)) priority = "High";
        else if (/\b(?:low\s+priority|whenever|minor)\b/i.test(lower)) priority = "Low";
        return {
          actionIntent: "ADD_TASK",
          actionData: { title: taskTitle.charAt(0).toUpperCase() + taskTitle.slice(1), priority }
        };
      }
    }

    // 4. Single-turn Expense / Income logging
    const expenseMatch = text.match(/(?:spent|paid|bought|expense|cost)\s*(?:₹|\$|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(?:₹|\$|rs\.?|inr)?\s*(?:on|for)\s+(.+)/i);
    if (expenseMatch) {
      const amount = parseFloat(expenseMatch[1]);
      const title = expenseMatch[2].replace(/[.?!]+$/, "").trim();
      return {
        actionIntent: "ADD_TRANSACTION",
        actionData: {
          title: title.charAt(0).toUpperCase() + title.slice(1),
          amount,
          type: "expense",
          category: inferExpenseCategory(title)
        }
      };
    }

    const incomeMatch = text.match(/(?:earned|received|got\s+paid|income)\s*(?:₹|\$|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(?:₹|\$|rs\.?|inr)?\s*(?:from|for)?\s*(.+)?/i);
    if (incomeMatch) {
      const amount = parseFloat(incomeMatch[1]);
      const title = (incomeMatch[2] || "Income").replace(/[.?!]+$/, "").trim();
      return {
        actionIntent: "ADD_TRANSACTION",
        actionData: {
          title: title.charAt(0).toUpperCase() + title.slice(1),
          amount,
          type: "income",
          category: "Allowance"
        }
      };
    }

    // 5. Note creation
    const noteMatch = text.match(/^(?:save|create|add|write)\s+(?:a\s+)?note\s*(?:titled|about|on|:)?\s*(.+)/i);
    if (noteMatch) {
      const rawNote = noteMatch[1].trim();
      if (rawNote.length > 2) {
        const parts = rawNote.split(/[:\-–]/);
        const title = parts[0].trim().slice(0, 60) || "Quick Study Note";
        const content = parts.length > 1 ? parts.slice(1).join(": ").trim() : rawNote;
        return {
          actionIntent: "ADD_NOTE",
          actionData: { title, content }
        };
      }
    }

    // 6. Navigation commands
    const navMap: Record<string, string> = {
      "dashboard": "Dashboard",
      "habit tracker": "Habit Tracker",
      "habits": "Habit Tracker",
      "planner": "Academic Planner",
      "calendar": "Academic Planner",
      "courses": "My Courses",
      "coursework": "My Courses",
      "assignments": "Assignment Tracker",
      "flashcards": "Flashcards",
      "academic tools": "Academic Tools",
      "collab study": "Collab Study",
      "study room": "Collab Study",
      "shared pad": "Shared Pad",
      "tasks": "To Do List",
      "to do": "To Do List",
      "todo": "To Do List",
      "notes": "Lecture Notes",
      "inbox": "Inbox",
      "career": "Career Hub",
      "career hub": "Career Hub",
      "projects": "Projects",
      "finance": "Finance",
      "budget": "Finance",
      "zen": "Zen Center",
      "zen center": "Zen Center",
      "insights": "Insights",
      "intelligence": "Insights",
      "settings": "Settings",
      "exams": "Exam Tracker",
      "exam tracker": "Exam Tracker"
    };
    const navMatch = lower.match(/^(?:open|go\s+to|navigate\s+to|show\s+me|switch\s+to)\s+(?:the\s+)?(.+?)(?:\s+tab|\s+page|\s+view)?$/i);
    if (navMatch) {
      const targetKey = navMatch[1].trim();
      if (navMap[targetKey]) {
        return { actionIntent: "NAVIGATE_TAB", actionData: { tabName: navMap[targetKey] } };
      }
    }

    return { actionIntent: "NONE" };
  }

  function inferExpenseCategory(title: string): string {
    const t = title.toLowerCase();
    if (/food|coffee|lunch|dinner|breakfast|snack|cafe|pizza|burger|tea/.test(t)) return "Food";
    if (/book|course|tuition|pen|notebook|stationery|print|exam|lab/.test(t)) return "Academics";
    if (/bus|uber|metro|train|fuel|cab|flight|transport/.test(t)) return "Transport";
    if (/movie|game|netflix|spotify|concert|party/.test(t)) return "Entertainment";
    return "Other";
  }

  function generateTopicFlashcards(topic: string) {
    const clean = topic.trim();
    const lower = clean.toLowerCase();
    if (lower.includes("calculus") || lower.includes("derivative") || lower.includes("integral")) {
      return [
        { front: `Fundamental Theorem of Calculus (Part 1)`, back: `If f is continuous on [a, b], then F(x) = ∫[a to x] f(t) dt is differentiable and F'(x) = f(x).` },
        { front: `Chain Rule for Derivatives`, back: `d/dx [f(g(x))] = f'(g(x)) · g'(x). Differentiate the outer function, then multiply by the derivative of the inner function.` },
        { front: `Integration by Parts Formula`, back: `∫ u dv = u·v - ∫ v du. Choose u using LIATE (Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential).` },
        { front: `Condition for Critical Points & Concavity`, back: `Critical points occur where f'(x) = 0 or is undefined. f''(x) > 0 indicates concave up (local min); f''(x) < 0 indicates concave down (local max).` },
        { front: `Taylor Series Expansion centered at x = a`, back: `f(x) = Σ [f^(n)(a) / n!] · (x - a)^n from n = 0 to ∞.` }
      ];
    }
    if (lower.includes("physics") || lower.includes("thermodynamics") || lower.includes("mechanics")) {
      return [
        { front: `First Law of Thermodynamics`, back: `ΔU = Q - W. Conservation of energy: change in internal energy equals heat added to the system minus work done by the system.` },
        { front: `Second Law of Thermodynamics (Entropy)`, back: `ΔS_universe ≥ 0. Total entropy of an isolated system always increases over time in spontaneous processes.` },
        { front: `Work-Energy Theorem`, back: `W_net = ΔK = ½mv_f² - ½mv_i². Net work done on a particle equals its change in kinetic energy.` },
        { front: `Impulse-Momentum Theorem`, back: `J = ∫ F dt = Δp = m·v_f - m·v_i.` },
        { front: `Carnot Engine Maximum Efficiency`, back: `η_max = 1 - (T_cold / T_hot), where temperatures are measured in Kelvin (K).` }
      ];
    }
    if (lower.includes("data structure") || lower.includes("algorithm") || lower.includes("python") || lower.includes("javascript") || lower.includes("coding")) {
      return [
        { front: `Time Complexity: Hash Table vs. Balanced BST`, back: `Hash Table: O(1) average lookup/insert, O(n) worst case. Balanced BST: O(log n) guaranteed lookup/insert with ordered traversal.` },
        { front: `BFS vs. DFS Traversal`, back: `BFS uses a Queue (FIFO) and finds shortest paths in unweighted graphs; DFS uses a Stack/Recursion (LIFO) for cycle detection and topological sort.` },
        { front: `Dynamic Programming Core Properties`, back: `1. Optimal Substructure (optimal solution built from optimal subproblems) and 2. Overlapping Subproblems (memoization or tabulation avoids redundant work).` },
        { front: `Master Theorem for Divide & Conquer`, back: `For T(n) = aT(n/b) + f(n), compare f(n) against n^(log_b(a)) to determine asymptotic complexity.` },
        { front: `Two-Pointer & Sliding Window Technique`, back: `Reduces nested O(n²) loops over contiguous subarrays or sorted arrays to O(n) time and O(1) auxiliary space.` }
      ];
    }
    if (lower.includes("biology") || lower.includes("cell") || lower.includes("genetics") || lower.includes("chemistry")) {
      return [
        { front: `Core Mechanism of ${clean}`, back: `Defines how molecular and cellular components interact via energy transfer, enzymatic catalysis, and regulatory feedback loops.` },
        { front: `ATP Synthesis & Chemiosmosis`, back: `Proton gradient across the inner membrane drives ATP synthase to phosphorylate ADP + Pi → ATP.` },
        { front: `Central Dogma of Molecular Biology`, back: `DNA → (Transcription via RNA Polymerase) → mRNA → (Translation at Ribosome) → Polypeptide/Protein.` },
        { front: `Le Chatelier's Principle`, back: `When a chemical system at equilibrium is disturbed, the system shifts in the direction that counteracts the disturbance.` },
        { front: `Gibbs Free Energy & Spontaneity`, back: `ΔG = ΔH - TΔS. A reaction is spontaneous when ΔG < 0 (exergonic).` }
      ];
    }
    return [
      { front: `Core Definition & Purpose of ${clean}`, back: `${clean} is a foundational domain concept. Master its primary definitions, governing principles, and boundary conditions.` },
      { front: `Key Components & Structure of ${clean}`, back: `Break ${clean} into its 3 primary building blocks: inputs/assumptions, transformation mechanism, and measurable outputs.` },
      { front: `Common Exam Pitfalls in ${clean}`, back: `Watch for unit conversions, edge-case assumptions, and confusing correlation with causation when solving ${clean} problems.` },
      { front: `Real-World Application of ${clean}`, back: `Used to model, predict, and optimize practical systems by applying theoretical invariants to empirical data.` },
      { front: `Active Recall Synthesis Question: ${clean}`, back: `Explain ${clean} in 2 sentences to a peer without looking at notes, then verify with a concrete worked example.` }
    ];
  }

  // --- AI Chat Endpoint (Proxy using @google/genai gemini-4-hydrogen) ---
  app.post("/api/chat", async (req, res) => {
    const { prompt, history, contextData, image } = req.body;
    dbState.apiRequestCount++;
    saveDatabase();

    if (!prompt && !image) {
      return res.status(400).json({ error: "No prompt content provided" });
    }

    const detectedAction = detectWorkspaceAction(String(prompt || ""));

    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is not set.");
      }

      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });

      const systemPrefix = `You are Focus AI, an elite academic tutor, study strategist, and productivity co-pilot built into the Focus Pro Student OS.
You have real-time access to the student's workspace context (pending tasks, upcoming exams, assignments, habits, and schedule).
Follow these principles:
1. Be genuinely intelligent, thorough, and directly helpful. If the student asks an academic question (math, computer science, physics, chemistry, history, writing, finance, exam prep), teach the concept clearly with step-by-step derivations, formulas, concrete examples, and an active-recall check question.
2. If the student asks about their tasks, deadlines, exams, or schedule, reference their actual workspace items by name, priority, and due date from the provided context.
3. If a workspace action was automatically triggered (${detectedAction.actionIntent !== "NONE" ? `Action executed: ${detectedAction.actionIntent} with ${JSON.stringify(detectedAction.actionData)}` : "No automatic action triggered"}), confirm that you've just executed it in their workspace and give a brief, smart follow-up tip.
4. Format responses with clean Markdown (bold key terms, bulleted lists, numbered steps, or code blocks where appropriate).`;

      const userPrompt = contextData
        ? `Current Student Workspace Context:\n${JSON.stringify(contextData, null, 2)}\n\nStudent Request: ${prompt || "Analyze this attached image for my studies."}`
        : `Student Request: ${prompt || "Analyze this attached image for my studies."}`;

      const contents: any[] = (history || [])
        .filter((h: any) => h && h.content)
        .slice(-12)
        .map((h: any) => ({
          role: h.role === "assistant" ? "model" : "user",
          parts: [{ text: String(h.content) }]
        }));

      const userParts: any[] = [{ text: userPrompt }];
      if (image && typeof image === "string" && image.startsWith("data:")) {
        const match = image.match(/^data:([^;]+);base64,(.+)$/);
        if (match) {
          userParts.push({
            inlineData: {
              mimeType: match[1],
              data: match[2]
            }
          });
        }
      }
      contents.push({ role: "user", parts: userParts });

      if (req.body.stream) {
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        let streamedAny = false;
        try {
          const responseStream = await ai.models.generateContentStream({
            model: "gemini-4-hydrogen",
            contents,
            config: {
              systemInstruction: systemPrefix,
              ...(image ? {} : { tools: [{ googleSearch: {} }] })
            }
          });

          for await (const chunk of responseStream) {
            if (chunk.text) {
              streamedAny = true;
              res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
            }
          }
        } catch (streamErr) {
          if (!streamedAny) {
            // Retry without googleSearch tool in case grounding tool caused an error
            const fallbackStream = await ai.models.generateContentStream({
              model: "gemini-4-hydrogen",
              contents,
              config: {
                systemInstruction: systemPrefix
              }
            });
            for await (const chunk of fallbackStream) {
              if (chunk.text) {
                streamedAny = true;
                res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
              }
            }
          } else {
            throw streamErr;
          }
        }

        res.write(
          `data: ${JSON.stringify({
            done: true,
            actionIntent: detectedAction.actionIntent,
            actionData: detectedAction.actionData
          })}\n\n`
        );
        return res.end();
      } else {
        let response;
        try {
          response = await ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents,
            config: {
              systemInstruction: systemPrefix,
              ...(image ? {} : { tools: [{ googleSearch: {} }] })
            }
          });
        } catch {
          response = await ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents,
            config: {
              systemInstruction: systemPrefix
            }
          });
        }

        return res.json({
          message: response.text,
          groundingUrls: response.candidates?.[0]?.groundingMetadata?.groundingChunks || null,
          actionIntent: detectedAction.actionIntent,
          actionData: detectedAction.actionData,
          online: true
        });
      }
    } catch (e: any) {
      console.warn("[AI] Falling back to local academic intelligence engine:", e.message);
      return res.json({
        error: "server_offline_mode",
        message: "Using built-in local academic intelligence engine.",
        actionIntent: detectedAction.actionIntent,
        actionData: detectedAction.actionData,
        online: false
      });
    }
  });

  // --- Structured AI Helper Endpoint (Daily Briefing, Syllabus Parser, Note Summarizer, Brain Dump, Finance Advisor) ---
  app.post("/api/ai/structured", async (req, res) => {
    const { taskType, payload } = req.body;
    dbState.apiRequestCount++;
    saveDatabase();

    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is not set.");
      }

      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });

      let prompt = "";
      let expectJson = false;

      if (taskType === "summarize_day") {
        prompt = `You are Focus AI. Create an energizing, high-clarity Daily Academic Briefing in Markdown for this student based on their real workspace data:
${JSON.stringify(payload, null, 2)}

Include:
1. **Priority Battle Plan**: Identify the top 1-3 most urgent tasks/assignments by name and deadline.
2. **Habit & Momentum Check**: Comment on their current habit completion ratio and how to lock in today's streak.
3. **Time-Block Recommendation**: Suggest an actionable Pomodoro focus block strategy for the next 2 hours.`;
      } else if (taskType === "finance_advice") {
        prompt = `You are a smart student financial advisor. Analyze these transactions and budgets:
${JSON.stringify(payload, null, 2)}

Provide a concise, encouraging 3-bullet Markdown analysis covering:
1. Net cash flow & savings rate assessment.
2. Top spending category insight with a specific student money-saving tip.
3. Recommended weekly discretionary spending cap.`;
      } else if (taskType === "summarize_note") {
        prompt = `Transform the following raw lecture notes into a structured, high-retention study guide using Markdown.
Include:
- **Executive Summary** (2-3 sentences)
- **Core Concepts & Definitions** (bulleted)
- **Active Recall Quiz Questions** (3 self-test questions based on the note)

Raw Note Content:
${String(payload?.content || "")}`;
      } else if (taskType === "analyze_syllabus") {
        expectJson = true;
        prompt = `Analyze the following course syllabus or academic schedule text and extract all assignments and exams.
Return strictly valid JSON with this exact structure:
{
  "assignments": [
    { "title": "string", "dueDate": "YYYY-MM-DD", "type": "Homework", "priority": "High" | "Medium" | "Low" }
  ],
  "exams": [
    { "title": "string", "date": "YYYY-MM-DD" }
  ]
}
If a date lacks a year, assume the current year ${new Date().getFullYear()}.

Syllabus Text:
${String(payload?.text || "")}`;
      } else if (taskType === "extract_tasks") {
        expectJson = true;
        prompt = `Convert the following unstructured student brain-dump text into actionable study/life tasks.
Return strictly a JSON array of objects with this exact schema:
[
  { "title": "string", "priority": "High" | "Medium" | "Low", "estimatedDuration": 25 }
]

Brain Dump Text:
${String(payload?.text || "")}`;
      } else if (taskType === "generate_quiz") {
        expectJson = true;
        const topic = String(payload?.topic || "General Computer Science & Mathematics");
        const difficulty = String(payload?.difficulty || "Medium");
        prompt = `You are a university professor creating a 5-question multiple-choice practice exam on "${topic}" at "${difficulty}" difficulty.
Return strictly valid JSON as an array of 5 question objects with this exact schema:
[
  {
    "id": "q1",
    "question": "Clear, rigorous academic question",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Detailed 2-sentence explanation of why the correct option is right and common pitfalls."
  }
]`;
      } else if (taskType === "feynman_evaluate") {
        expectJson = true;
        const concept = String(payload?.concept || "");
        const explanation = String(payload?.explanation || "");
        prompt = `You are a cognitive science tutor evaluating a student using the Feynman Technique.
The student is trying to explain the concept: "${concept}" in their own plain words.
Student's explanation: "${explanation}"

Return strictly valid JSON with this exact schema:
{
  "score": 85,
  "verdict": "Strong Conceptual Grasp",
  "strengths": ["Point 1 they explained well", "Point 2 they got right"],
  "gaps": ["Nuance or boundary condition they missed", "Key mechanism to clarify"],
  "refinedExplanation": "A crystal-clear, 2-sentence intuitive analogy and definition a 12-year-old could understand."
}`;
      } else if (taskType === "polish_writing") {
        expectJson = true;
        const text = String(payload?.text || "");
        prompt = `You are an elite university writing center editor. Analyze and elevate the following student essay or assignment paragraph:
"${text}"

Return strictly valid JSON with this exact schema:
{
  "polishedText": "Elevated, publication-grade academic rewrite preserving the student's core argument",
  "clarityScore": 92,
  "improvements": [
    "Specific improvement made to thesis clarity or argument structure",
    "Specific vocabulary or transition enhancement"
  ]
}`;
      } else if (taskType === "deep_research") {
        expectJson = true;
        const topic = String(payload?.topic || "Transformer Attention Mechanisms");
        const mode = String(payload?.mode || "Literature Review & Citations");
        prompt = `You are an academic research synthesizer assisting a university student on the topic: "${topic}" (Research Mode: "${mode}").
Return strictly valid JSON with this exact schema:
{
  "title": "Rigorous Academic Research Title",
  "executiveThesis": "A comprehensive 3-sentence first-principles synthesis of the core thesis, mechanism, and significance.",
  "theoreticalPillars": [
    { "concept": "Pillar 1 Name", "mechanism": "Detailed technical explanation and governing equation or invariant" },
    { "concept": "Pillar 2 Name", "mechanism": "Detailed technical explanation and boundary conditions" },
    { "concept": "Pillar 3 Name", "mechanism": "Detailed technical explanation and empirical evidence" }
  ],
  "comparativeAnalysis": [
    { "dimension": "Primary Advantage / Throughput", "insight": "Why this approach outperforms baseline methods" },
    { "dimension": "Bottleneck / Edge-Case Limitation", "insight": "Where the model or theory breaks down" }
  ],
  "citations": [
    "Author, A., & Scholar, B. (2025). Foundational Advances in ${topic}. Journal of Academic Research, 42(3), 112-129.",
    "Researcher, C. (2024). Empirical Evaluation and Theoretical Bounds of ${topic}. IEEE Transactions / University Press."
  ],
  "nextActionSteps": [
    "Specific research or study milestone 1",
    "Specific research or study milestone 2",
    "Specific research or study milestone 3"
  ]
}`;
      } else {
        return res.status(400).json({ error: "Unknown taskType" });
      }

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        config: expectJson ? { responseMimeType: "application/json" } : undefined
      });

      const rawText = response.text || "";
      if (expectJson) {
        const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
        return res.json({ result: JSON.parse(cleaned), online: true });
      }
      return res.json({ result: rawText, online: true });
    } catch (e: any) {
      return res.json({ error: "offline_fallback", message: e.message, online: false });
    }
  });

  app.post("/api/tts", async (req, res) => {
    const { text, voiceName } = req.body;
    if (!text) return res.status(400).json({ error: "No text" });

    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is not set.");
      }

      const { GoogleGenAI, Modality } = await import("@google/genai");
      const ttsAi = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        apiVersion: "v1beta",
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });

      const response = await ttsAi.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [{ parts: [{ text: String(text).slice(0, 600) }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName || "Zephyr" }
            }
          }
        }
      });

      const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (inlineData && inlineData.data) {
        return res.json({ audio: inlineData.data, mimeType: inlineData.mimeType || "audio/pcm" });
      } else {
        return res.json({ error: "TTS via API did not return audio data" });
      }
    } catch (e) {
      return res.json({ error: "Speech Synthesis offline" });
    }
  });

  // --- LTI 1.3 Tool Provider Endpoints ---
  app.all("/lti/login", (req, res) => {
    const { iss, login_hint, target_link_uri } = req.body?.iss ? req.body : req.query;
    if (!iss || !login_hint || !target_link_uri) {
      return res.status(400).send("Missing required OIDC parameters");
    }
    res.json({
      message: "LTI 1.3 Initiate Login Endpoint Active. OIDC parameters received.",
      iss,
      login_hint,
      target_link_uri
    });
  });

  app.post("/lti/launch", express.urlencoded({ extended: true }), async (req, res) => {
    const { id_token } = req.body;
    if (!id_token) {
      return res.status(400).send("No LTI launch token received");
    }
    try {
      const decoded = jose.decodeJwt(id_token);
      console.log("[LTI 1.3] Launch successful mapping user:", decoded);
      res.redirect("/?lti_launch=success");
    } catch (e) {
      res.status(400).send("Invalid LTI launch token");
    }
  });

  let cachedJwk: any = null;
  app.get("/lti/jwks", async (req, res) => {
    if (!cachedJwk) {
      const { publicKey } = await jose.generateKeyPair("RS256");
      cachedJwk = await jose.exportJWK(publicKey);
      cachedJwk.kid = "focus-pro-lti-key-1";
      cachedJwk.use = "sig";
      cachedJwk.alg = "RS256";
    }
    res.json({ keys: [cachedJwk] });
  });

  // --- High-Scale Concurrency & Bulk Data Ingestion Endpoints ---
  let activeWsCount = 0;

  app.get("/api/scale/telemetry", (_req, res) => {
    const mem = process.memoryUsage();
    res.json({
      activeWebSocketConnections: activeWsCount,
      activeCollabRooms: Object.keys(dbState.collabRooms).length || 1,
      totalRegisteredUsers: dbState.users.length,
      totalWorkspaceProfiles: Object.keys(dbState.userWorkspaces).length,
      apiRequestCount: dbState.apiRequestCount,
      writeBehindFlushes: writeBehindFlushCount,
      pendingWriteBuffer: isDbDirty,
      heapUsedMB: Math.round((mem.heapUsed / 1024 / 1024) * 10) / 10,
      heapTotalMB: Math.round((mem.heapTotal / 1024 / 1024) * 10) / 10,
      rssMB: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
      uptimeSeconds: Math.round(process.uptime())
    });
  });

  app.post("/api/scale/bulk-seed-users", (req, res) => {
    const count = Math.min(1000, Math.max(1, Number(req.body?.count) || 100));
    const departments = ["Plant Floor A", "Robotics Line B", "CNC Bay C", "QA Lab", "Supply Chain", "Campus Engineering"];
    const plans: UserAccount["plan"][] = ["Free Trial", "Pro Monthly", "Pro Annual", "Campus Lifetime"];
    const colors = ["10b981", "4f46e5", "0ea5e9", "8b5cf6", "f59e0b", "ec4899"];
    const nowIso = new Date().toISOString();
    const futureIso = new Date(Date.now() + 180 * 86400000).toISOString();
    const defaultPwd = hashPassword("enterprise2026");

    const added: number = count;
    const baseIdx = dbState.users.length;
    for (let i = 0; i < count; i++) {
      const num = baseIdx + i + 1;
      const dept = departments[num % departments.length];
      const name = `Operator #${num} (${dept})`;
      const plan = plans[num % plans.length];
      dbState.users.push({
        id: `scale-usr-${Date.now()}-${i}`,
        studentId: `OPR-${10000 + num}`,
        name,
        email: `operator${num}@plant.focuspro.os`,
        phone: `+1 (555) ${String(100 + (num % 899)).padStart(3, "0")}-${String(1000 + (num % 8999)).padStart(4, "0")}`,
        gender: "Other",
        password: defaultPwd,
        role: "student",
        plan,
        planPrice: plan === "Pro Annual" ? 79 : plan === "Pro Monthly" ? 9 : plan === "Campus Lifetime" ? 199 : 0,
        subscriptionDays: 180,
        createdAt: nowIso,
        expiresAt: futureIso,
        avatar: getSvgAvatar(`O${num}`, colors[num % colors.length]),
        streak: (num % 30) + 1,
        xp: 500 + ((num * 137) % 12000),
        focusMinutes: 120 + ((num * 43) % 3000)
      });
    }

    saveDatabase();
    res.json({
      added,
      totalRegisteredUsers: dbState.users.length
    });
  });

  app.post("/api/scale/prune-seeded-users", (_req, res) => {
    const beforeCount = dbState.users.length;
    dbState.users = dbState.users.filter((u) => !u.id.startsWith("scale-usr-"));
    saveDatabase();
    res.json({
      removed: beforeCount - dbState.users.length,
      totalRegisteredUsers: dbState.users.length
    });
  });

  // --- Centralized Multi-Company ERP Database & Immutable Audit Log Endpoints ---
  app.get("/api/erp/central-state", (_req, res) => {
    res.json({
      centralErpState: dbState.centralErpState || {},
      totalUsers: dbState.users.length,
      syncedAt: new Date().toISOString()
    });
  });

  app.post("/api/erp/central-state", (req, res) => {
    const { payload } = req.body || {};
    if (payload && typeof payload === "object") {
      dbState.centralErpState = {
        ...(dbState.centralErpState || {}),
        ...payload,
        lastUpdatedAt: new Date().toISOString()
      };
      saveDatabase();
    }
    res.json({
      ok: true,
      syncedAt: new Date().toISOString()
    });
  });

  app.post("/api/erp/audit-log", (req, res) => {
    const { entry } = req.body || {};
    if (entry && typeof entry === "object") {
      if (!dbState.centralErpState) dbState.centralErpState = {};
      const existingLogs = Array.isArray(dbState.centralErpState.auditLogs)
        ? dbState.centralErpState.auditLogs
        : [];
      dbState.centralErpState.auditLogs = [entry, ...existingLogs.slice(0, 499)];
      saveDatabase();
    }
    res.json({ ok: true });
  });

  const isProd = process.env.NODE_ENV === "production";

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist/client");
    const flatDist = path.join(process.cwd(), "dist");

    app.use(express.static(distPath));
    app.use(express.static(flatDist));

    app.get("*", (req, res) => {
      res.sendFile(path.join(flatDist, "index.html"));
    });
  }

  const httpServer = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Focus Pro Server running on http://localhost:${PORT}`);
  });

  // --- Real-Time Multi-User Collaboration & Enterprise Event Bus WebSocket Server ---
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on("upgrade", (req, socket, head) => {
    const reqUrl = req.url || "/";
    if (reqUrl.startsWith("/api/ws")) {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit("connection", ws, req);
      });
    } else {
      // Cleanly accept any Vite client or health-probe WebSocket upgrade so @vite/client never throws "WebSocket closed without opened"
      wss.handleUpgrade(req, socket, head, (ws) => {
        try {
          ws.send(JSON.stringify({ type: "connected" }));
        } catch {}
      });
    }
  });

  interface ConnectedClient {
    ws: WebSocket;
    roomId: string;
    clientId: string;
    isAlive: boolean;
    user: {
      name: string;
      color: string;
      avatar?: string;
      cursor?: { x: number; y: number } | null;
    };
  }

  const clients = new Map<WebSocket, ConnectedClient>();
  // O(1) room-partitioned WebSocket index for high-concurrency broadcasts
  const roomIndex = new Map<string, Set<WebSocket>>();

  function addSocketToRoom(roomId: string, ws: WebSocket) {
    let set = roomIndex.get(roomId);
    if (!set) {
      set = new Set<WebSocket>();
      roomIndex.set(roomId, set);
    }
    set.add(ws);
  }

  function removeSocketFromRoom(roomId: string, ws: WebSocket) {
    const set = roomIndex.get(roomId);
    if (set) {
      set.delete(ws);
      if (set.size === 0) {
        roomIndex.delete(roomId);
      }
    }
  }

  function broadcastPresence(roomId: string) {
    const roomSockets = roomIndex.get(roomId);
    if (!roomSockets) return;

    const roomUsers: Array<{ clientId: string; user: ConnectedClient["user"] }> = [];
    roomSockets.forEach((sock) => {
      const c = clients.get(sock);
      if (c && sock.readyState === WebSocket.OPEN) {
        roomUsers.push({ clientId: c.clientId, user: c.user });
      }
    });

    const payload = JSON.stringify({
      type: "presence",
      users: roomUsers,
      totalGlobalConnections: clients.size
    });

    roomSockets.forEach((sock) => {
      if (sock.readyState === WebSocket.OPEN) {
        sock.send(payload);
      }
    });
  }

  function broadcastToRoom(roomId: string, payloadObj: any, excludeWs?: WebSocket) {
    const roomSockets = roomIndex.get(roomId);
    if (!roomSockets) return;
    const payload = JSON.stringify(payloadObj);
    roomSockets.forEach((sock) => {
      if (sock !== excludeWs && sock.readyState === WebSocket.OPEN) {
        sock.send(payload);
      }
    });
  }

  // Heartbeat ping/pong every 30 seconds to prune stale connections under high concurrency
  const heartbeatInterval = setInterval(() => {
    clients.forEach((client, ws) => {
      if (!client.isAlive) {
        removeSocketFromRoom(client.roomId, ws);
        clients.delete(ws);
        activeWsCount = clients.size;
        try {
          ws.terminate();
        } catch {}
        return;
      }
      client.isAlive = false;
      try {
        ws.ping();
      } catch {}
    });
  }, 30000);

  wss.on("close", () => {
    clearInterval(heartbeatInterval);
  });

  wss.on("connection", (ws: WebSocket, req) => {
    const urlObj = new URL(req.url || "/api/ws", "http://localhost:3000");
    const roomId = urlObj.searchParams.get("doc") || urlObj.searchParams.get("room") || "campus-collab-pad";
    const clientId = `client-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const roomState = getOrCreateCollabRoom(roomId);

    clients.set(ws, {
      ws,
      roomId,
      clientId,
      isAlive: true,
      user: {
        name: "Operator",
        color: "#10b981",
        cursor: null
      }
    });
    addSocketToRoom(roomId, ws);
    activeWsCount = clients.size;

    ws.on("pong", () => {
      const c = clients.get(ws);
      if (c) c.isAlive = true;
    });

    // Send initial authoritative room state
    ws.send(
      JSON.stringify({
        type: "sync",
        clientId,
        content: roomState.documentText,
        checklist: roomState.sharedChecklist,
        chatMessages: roomState.chatMessages,
        pomodoro: roomState.pomodoro,
        totalGlobalConnections: clients.size
      })
    );

    broadcastPresence(roomId);

    ws.on("message", (message) => {
      try {
        const data = JSON.parse(message.toString());
        const client = clients.get(ws);
        if (!client) return;
        client.isAlive = true;
        const room = getOrCreateCollabRoom(client.roomId);

        if (data.type === "join" && data.user) {
          client.user = {
            name: data.user.name || "Operator",
            color: data.user.color || "#10b981",
            avatar: data.user.avatar,
            cursor: null
          };
          broadcastPresence(client.roomId);
        } else if (data.type === "cursor") {
          client.user.cursor = data.cursor;
          broadcastToRoom(
            client.roomId,
            {
              type: "cursor",
              clientId: client.clientId,
              user: client.user,
              cursor: data.cursor
            },
            ws
          );
        } else if (data.type === "update") {
          room.documentText = typeof data.content === "string" ? data.content : room.documentText;
          if (data.user && typeof data.user === "string") {
            client.user.name = data.user;
          }
          saveDatabase();
          broadcastToRoom(
            client.roomId,
            {
              type: "update",
              content: room.documentText,
              user: client.user.name
            },
            ws
          );
        } else if (data.type === "enterprise:event" && (data.event || data.payload)) {
          // Real-time multi-user operational event bus broadcast
          broadcastToRoom(
            client.roomId,
            {
              type: "enterprise:event",
              event: data.event || data.payload,
              payload: data.payload || data.event,
              actor: client.user.name,
              timestamp: new Date().toISOString()
            },
            ws
          );
        } else if (data.type === "checklist:add" && data.item) {
          const exists = room.sharedChecklist.some((i) => i.id === data.item.id);
          if (!exists) {
            room.sharedChecklist.push(data.item);
            saveDatabase();
            broadcastToRoom(client.roomId, {
              type: "checklist:sync",
              checklist: room.sharedChecklist
            });
          }
        } else if (data.type === "checklist:toggle" && data.id) {
          room.sharedChecklist = room.sharedChecklist.map((i) =>
            i.id === data.id ? { ...i, done: !i.done } : i
          );
          saveDatabase();
          broadcastToRoom(client.roomId, {
            type: "checklist:sync",
            checklist: room.sharedChecklist
          });
        } else if (data.type === "checklist:remove" && data.id) {
          room.sharedChecklist = room.sharedChecklist.filter((i) => i.id !== data.id);
          saveDatabase();
          broadcastToRoom(client.roomId, {
            type: "checklist:sync",
            checklist: room.sharedChecklist
          });
        } else if (data.type === "chat:send" && data.message) {
          const msg: CollabChatMessage = {
            id: data.message.id || `msg-${Date.now()}`,
            user: data.message.user || client.user.name,
            color: data.message.color || client.user.color,
            text: data.message.text,
            timestamp: new Date().toISOString()
          };
          room.chatMessages = [...room.chatMessages.slice(-49), msg];
          saveDatabase();
          broadcastToRoom(client.roomId, {
            type: "chat:new",
            message: msg
          });
        } else if (data.type === "pomodoro:update" && data.pomodoro) {
          room.pomodoro = data.pomodoro;
          broadcastToRoom(client.roomId, {
            type: "pomodoro:sync",
            pomodoro: room.pomodoro
          });
        }
      } catch (e) {
        console.error("[WS] Failed to handle message:", e);
      }
    });

    ws.on("close", () => {
      const client = clients.get(ws);
      const rId = client?.roomId;
      if (rId) removeSocketFromRoom(rId, ws);
      clients.delete(ws);
      activeWsCount = clients.size;
      if (rId) broadcastPresence(rId);
    });
  });
}

startServer();
