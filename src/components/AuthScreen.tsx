import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import {
  Loader2,
  Target,
  ShieldCheck,
  GraduationCap,
  Briefcase,
  Building2,
  Factory,
  User,
  CheckCircle2
} from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { WorkspaceMode } from '../types';
import { cn } from '../lib/utils';

const PERSONA_OPTIONS: Array<{
  id: WorkspaceMode;
  personLabel: string;
  workspaceName: string;
  desc: string;
  icon: React.ComponentType<any>;
  badgeBg: string;
  activeBorder: string;
}> = [
  {
    id: 'student',
    personLabel: 'Student',
    workspaceName: 'Student OS',
    desc: 'Courses, exams, flashcards & study timer',
    icon: GraduationCap,
    badgeBg: 'bg-emerald-600',
    activeBorder: 'border-emerald-500 bg-emerald-500/10'
  },
  {
    id: 'business',
    personLabel: 'Business Owner',
    workspaceName: 'Business OS',
    desc: 'Clients, invoices, projects & stock',
    icon: Briefcase,
    badgeBg: 'bg-blue-600',
    activeBorder: 'border-blue-500 bg-blue-500/10'
  },
  {
    id: 'company',
    personLabel: 'Company Leader',
    workspaceName: 'Company & ERP',
    desc: 'HR, sales, purchase, DMS & RBAC',
    icon: Building2,
    badgeBg: 'bg-indigo-600',
    activeBorder: 'border-indigo-500 bg-indigo-500/10'
  },
  {
    id: 'industrial',
    personLabel: 'Plant Manager',
    workspaceName: 'Industrial Plant',
    desc: 'Shop-floor MES, OEE & quality control',
    icon: Factory,
    badgeBg: 'bg-amber-600',
    activeBorder: 'border-amber-500 bg-amber-500/10'
  },
  {
    id: 'personal',
    personLabel: 'Individual',
    workspaceName: 'Personal Life',
    desc: 'Daily habits, planner, notes & wallet',
    icon: User,
    badgeBg: 'bg-violet-600',
    activeBorder: 'border-violet-500 bg-violet-500/10'
  }
];

export default function AuthScreen({ onLogin }: { onLogin: (user: any) => void }) {
  const [mode, setMode] = useState<'login' | 'register' | 'verify' | 'client_portal'>('login');
  const [selectedPersona, setSelectedPersona] = useState<WorkspaceMode>('student');
  const [loading, setLoading] = useState(false);
  const [clientLoginForm, setClientLoginForm] = useState({
    emailOrCompany: '',
    accessCode: ''
  });
  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
    name: '',
    email: '',
    phone: '',
    gender: 'Other',
    otp: ''
  });

  const activePersonaMeta = PERSONA_OPTIONS.find((p) => p.id === selectedPersona) || PERSONA_OPTIONS[0];

  const completeLogin = (user: any, overridePersona?: WorkspaceMode) => {
    const chosenMode = overridePersona || selectedPersona;
    onLogin({
      ...user,
      workspaceMode: chosenMode
    });
  };

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      setLoading(true);
      const decoded: any = jwtDecode(credentialResponse.credential);
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: decoded.email,
          name: decoded.name,
          picture: decoded.picture
        })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Welcome, ${data.user.name} (${activePersonaMeta.personLabel})!`);
        completeLogin(data.user);
      } else {
        toast.error(data.error || 'Google Login failed');
      }
    } catch {
      toast.error('An error occurred during Google Login');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    toast.error('Google Sign-In failed');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (
    e: React.FormEvent,
    overrideCreds?: { identifier: string; password: string },
    overridePersona?: WorkspaceMode
  ) => {
    e.preventDefault();
    setLoading(true);
    const payload = overrideCreds || { identifier: formData.identifier, password: formData.password };
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        const persona = PERSONA_OPTIONS.find((p) => p.id === (overridePersona || selectedPersona));
        toast.success(`Welcome back, ${data.user.name} · ${persona?.workspaceName || 'Workspace'}`);
        completeLogin(data.user, overridePersona);
      } else {
        toast.error(data.error || 'Login failed');
      }
    } catch {
      toast.error('An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          gender: formData.gender,
          password: formData.password
        })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message);
        setMode('verify');
      } else {
        toast.error(data.error || 'Registration failed');
      }
    } catch {
      toast.error('An error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, otp: formData.otp })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(`Account verified! Launching ${activePersonaMeta.workspaceName}.`);
        completeLogin(data.user);
      } else {
        toast.error(data.error || 'Verification failed');
      }
    } catch {
      toast.error('An error occurred during verification');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 md:p-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-card/85 backdrop-blur-2xl border border-border rounded-3xl shadow-2xl overflow-hidden relative z-10">
        {/* Left Person Selector & Quick Role Launch Column */}
        <div className="lg:col-span-6 p-7 md:p-10 bg-muted/40 border-b lg:border-b-0 lg:border-r border-border flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
                <Target size={20} strokeWidth={2.5} />
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight block leading-none">ONE Focus</span>
                <span className="text-[11px] text-muted-foreground">Organized Around Who You Are</span>
              </div>
            </div>

            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight mb-2">
              One platform, tailored to each person.
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed mb-5">
              Choose your role below so only the tools, dashboards, and shortcuts built for you appear when you sign in.
            </p>

            {/* Interactive "Who are you?" Persona Cards */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                1. Choose who you are
              </p>
              <div className="grid grid-cols-1 gap-2">
                {PERSONA_OPTIONS.map((persona) => {
                  const Icon = persona.icon;
                  const isSelected = selectedPersona === persona.id;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => setSelectedPersona(persona.id)}
                      className={cn(
                        'w-full flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all',
                        isSelected
                          ? persona.activeBorder
                          : 'bg-background/60 border-border hover:bg-background'
                      )}
                    >
                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0', persona.badgeBg)}>
                        <Icon size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-foreground">{persona.personLabel}</span>
                          <span className="text-[11px] text-muted-foreground">· {persona.workspaceName}</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground truncate">{persona.desc}</p>
                      </div>
                      {isSelected && <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Instant One-Click Demo Entry by Person */}
          <div className="pt-4 border-t border-border/80 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Or try instant demo as:
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading}
                onClick={(e) => handleLogin(e, { identifier: 'student@school.edu', password: 'password' }, selectedPersona)}
                className="h-9 rounded-xl text-xs font-semibold px-3 border-emerald-500/40 hover:bg-emerald-500/10"
              >
                Enter as {activePersonaMeta.personLabel}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading}
                onClick={() => {
                  toast.success('Welcome to the Apex Cloud Systems Client Portal!');
                  onLogin({
                    id: 'client-portal-cli-1',
                    name: 'Elena Rostova (Apex Cloud)',
                    email: 'elena@apexcloud.io',
                    role: 'client',
                    clientId: 'cli-1',
                    plan: 'Client Portal',
                    workspaceMode: 'business'
                  });
                }}
                className="h-9 rounded-xl text-xs font-semibold px-3"
              >
                <Building2 size={13} className="mr-1.5 text-amber-500" />
                Client Portal
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading}
                onClick={(e) => handleLogin(e, { identifier: 'hitarth@admin.com', password: '87996711001' }, 'company')}
                className="h-9 rounded-xl text-xs font-semibold px-3"
              >
                <ShieldCheck size={13} className="mr-1.5 text-indigo-500" />
                Admin
              </Button>
            </div>
          </div>
        </div>

        {/* Right Authentication Form Column */}
        <div className="lg:col-span-6 p-7 md:p-10 flex flex-col justify-center">
          <div className="max-w-sm mx-auto w-full">
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-muted/60 border border-border mb-5">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  mode !== 'client_portal'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Workspace Sign-In
              </button>
              <button
                type="button"
                onClick={() => setMode('client_portal')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  mode === 'client_portal'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Customer Client Portal
              </button>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight mb-1">
              {mode === 'client_portal'
                ? 'Customer Client Portal'
                : mode === 'login'
                ? `Sign in as ${activePersonaMeta.personLabel}`
                : mode === 'register'
                ? `Create your ${activePersonaMeta.personLabel} account`
                : 'Verify your email'}
            </h1>
            <p className="text-sm text-muted-foreground mb-6">
              {mode === 'client_portal'
                ? 'Log in as a customer to view live project progress, invoices, and team messages.'
                : mode === 'login'
                ? `Opens directly into ${activePersonaMeta.workspaceName}. You can switch roles anytime.`
                : mode === 'register'
                ? `Start with only the tools organized for ${activePersonaMeta.workspaceName}.`
                : 'Enter the 6-digit verification code sent to your inbox.'}
            </p>

            <AnimatePresence mode="wait">
              {mode === 'login' && (
                <motion.form
                  key="login"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  onSubmit={(e) => handleLogin(e)}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Email or Account ID</label>
                    <Input
                      placeholder="you@domain.com"
                      name="identifier"
                      value={formData.identifier}
                      onChange={handleChange}
                      required
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Password</label>
                    <Input
                      placeholder="Enter your password"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <Button type="submit" disabled={loading} className="w-full h-11 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white">
                    {loading ? <Loader2 className="animate-spin" size={18} /> : `Sign In to ${activePersonaMeta.workspaceName}`}
                  </Button>

                  <div className="relative my-5">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="bg-card px-3 text-muted-foreground">Or continue with Google</span>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={handleGoogleError}
                      theme="outline"
                      shape="pill"
                    />
                  </div>

                  <div className="text-center pt-4">
                    <button
                      type="button"
                      onClick={() => setMode('register')}
                      className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      New here? Create an account &amp; get 30 days free
                    </button>
                  </div>
                </motion.form>
              )}

              {mode === 'register' && (
                <motion.form
                  key="register"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  onSubmit={handleRegister}
                  className="space-y-3.5"
                >
                  <Input
                    placeholder="Full Name (e.g. Rohan Mehta)"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="h-11 rounded-xl"
                  />
                  <Input
                    placeholder="Work, School, or Personal Email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="h-11 rounded-xl"
                  />
                  <Input
                    placeholder="Phone Number"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="h-11 rounded-xl"
                  />
                  <Input
                    placeholder="Create Password"
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="h-11 rounded-xl"
                  />
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : `Create ${activePersonaMeta.personLabel} Workspace`}
                  </Button>

                  <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="bg-card px-3 text-muted-foreground">Or register with Google</span>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={handleGoogleError}
                      theme="outline"
                      shape="pill"
                    />
                  </div>

                  <div className="text-center pt-3">
                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      Already have an account? Sign In
                    </button>
                  </div>
                </motion.form>
              )}

              {mode === 'verify' && (
                <motion.form
                  key="verify"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  onSubmit={handleVerify}
                  className="space-y-4"
                >
                  <div className="bg-muted p-4 rounded-xl text-center text-xs leading-relaxed">
                    Verification code sent to <strong>{formData.email}</strong>.<br />
                    <span className="text-muted-foreground">Instant demo verification code: <strong>123456</strong></span>
                  </div>
                  <Input
                    placeholder="123456"
                    name="otp"
                    value={formData.otp}
                    onChange={handleChange}
                    required
                    className="h-12 rounded-xl text-center text-xl font-mono tracking-widest tabular-nums"
                    maxLength={6}
                  />
                  <Button type="submit" disabled={loading} className="w-full h-11 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white">
                    {loading ? <Loader2 className="animate-spin" size={18} /> : `Verify & Open ${activePersonaMeta.workspaceName}`}
                  </Button>
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setMode('register')}
                      className="text-xs text-muted-foreground hover:underline"
                    >
                      Back to registration
                    </button>
                  </div>
                </motion.form>
              )}

              {mode === 'client_portal' && (
                <motion.form
                  key="client_portal"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const q = clientLoginForm.emailOrCompany.trim().toLowerCase();
                    const code = clientLoginForm.accessCode.trim().toUpperCase();
                    let matchedClientId = 'cli-1';
                    let matchedName = 'Elena Rostova (Apex Cloud Systems)';
                    if (q.includes('vanguard') || q.includes('rohan') || code.includes('VANG')) {
                      matchedClientId = 'cli-2';
                      matchedName = 'Rohan Mehta (Vanguard Retail Co.)';
                    } else if (q.includes('northstar') || q.includes('marcus') || code.includes('NSTR')) {
                      matchedClientId = 'cli-3';
                      matchedName = 'Marcus Vance (Northstar Logistics)';
                    } else if (q.includes('biomed') || q.includes('priya') || code.includes('BIOM')) {
                      matchedClientId = 'cli-4';
                      matchedName = 'Dr. Priya Nair (BioMed EdTech Lab)';
                    }
                    toast.success(`Logged in to ${matchedName} Client Portal`);
                    onLogin({
                      id: `client-portal-${matchedClientId}`,
                      name: matchedName,
                      email: clientLoginForm.emailOrCompany || 'client@portal.io',
                      role: 'client',
                      clientId: matchedClientId,
                      plan: 'Client Portal',
                      workspaceMode: 'business'
                    });
                  }}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Customer Email or Company</label>
                    <Input
                      placeholder="elena@apexcloud.io or Apex Cloud"
                      value={clientLoginForm.emailOrCompany}
                      onChange={(e) => setClientLoginForm({ ...clientLoginForm, emailOrCompany: e.target.value })}
                      required
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Portal Access Code</label>
                    <Input
                      placeholder="APEX-2026 (or VANG-2026 / NSTR-2026)"
                      value={clientLoginForm.accessCode}
                      onChange={(e) => setClientLoginForm({ ...clientLoginForm, accessCode: e.target.value })}
                      className="h-11 rounded-xl font-mono"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full h-11 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    Launch Customer Portal
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
