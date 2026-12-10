import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { Loader2, Target, ShieldCheck, GraduationCap, Users, Sparkles, CheckCircle2, Building2 } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { Button } from './ui/button';
import { Input } from './ui/input';

export default function AuthScreen({ onLogin }: { onLogin: (user: any) => void }) {
  const [mode, setMode] = useState<'login' | 'register' | 'verify' | 'client_portal'>('login');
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
        toast.success(`Welcome, ${data.user.name}!`);
        onLogin(data.user);
      } else {
        toast.error(data.error || 'Google Login failed');
      }
    } catch (err) {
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

  const handleLogin = async (e: React.FormEvent, overrideCreds?: { identifier: string; password: string }) => {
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
        toast.success(`Welcome back, ${data.user.name}`);
        onLogin(data.user);
      } else {
        toast.error(data.error || 'Login failed');
      }
    } catch (err) {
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
    } catch (err) {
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
        toast.success('Registration successful! 30-Day Free Trial Activated.');
        onLogin(data.user);
      } else {
        toast.error(data.error || 'Verification failed');
      }
    } catch (err) {
      toast.error('An error occurred during verification');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 md:p-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-card/80 backdrop-blur-2xl border border-border rounded-3xl shadow-2xl overflow-hidden relative z-10">
        {/* Left Academic Branding & Feature Column */}
        <div className="lg:col-span-6 p-8 md:p-12 bg-muted/40 border-b lg:border-b-0 lg:border-r border-border flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
                <Target size={22} strokeWidth={2.5} />
              </div>
              <span className="text-2xl font-extrabold tracking-tight">Focus Pro</span>
            </div>

            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight mb-4">
              The All-in-One Operating System for Businesses, Students &amp; Teams.
            </h2>
            <p className="text-muted-foreground text-sm md:text-base leading-relaxed mb-8">
              Manage everything in one place: Client CRM &amp; Invoices, Inventory &amp; Team SOPs, Coursework &amp; Exams, Deep Focus Blocks, Projects, and Financial Ledgers—on Web, Windows, macOS &amp; Mobile.
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={18} />
                <div>
                  <p className="text-sm font-bold">Multi-User Live Study Rooms & Cloud Sync</p>
                  <p className="text-xs text-muted-foreground">Collaborate on lecture notes, checklists, and group focus timers in real time.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={18} />
                <div>
                  <p className="text-sm font-bold">Daily Focus Engine & Habit Streaks</p>
                  <p className="text-xs text-muted-foreground">Earn XP, climb the campus leaderboard, and automate exam revision schedules.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={18} />
                <div>
                  <p className="text-sm font-bold">Built-in Pro Plans & Admin Command Deck</p>
                  <p className="text-xs text-muted-foreground">Full multi-tenant user directory, subscription billing, and MRR revenue analytics.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Instant Demo Access Switcher for Multi-User Testing */}
          <div className="mt-10 pt-6 border-t border-border/80">
            <p className="text-xs font-bold text-muted-foreground mb-3">
              Instant One-Click Demo Accounts (Test Multi-User & Admin Revenue):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading}
                onClick={(e) => handleLogin(e, { identifier: 'student@school.edu', password: 'password' })}
                className="h-10 rounded-xl text-xs font-bold justify-start px-3 border-emerald-500/30 hover:bg-emerald-500/10"
              >
                <GraduationCap size={14} className="mr-2 text-emerald-500 shrink-0" />
                <span className="truncate">Jane (Pro Workspace)</span>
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
                    plan: 'Client Portal'
                  });
                }}
                className="h-10 rounded-xl text-xs font-bold justify-start px-3 border-amber-500/30 hover:bg-amber-500/10"
              >
                <Building2 size={14} className="mr-2 text-amber-500 shrink-0" />
                <span className="truncate">Customer Client Portal</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading}
                onClick={(e) => handleLogin(e, { identifier: 'aarav.sharma@university.edu', password: 'password123' })}
                className="h-10 rounded-xl text-xs font-bold justify-start px-3 border-sky-500/30 hover:bg-sky-500/10"
              >
                <Users size={14} className="mr-2 text-sky-500 shrink-0" />
                <span className="truncate">Aarav (Peer User)</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading}
                onClick={(e) => handleLogin(e, { identifier: 'hitarth@admin.com', password: '87996711001' })}
                className="h-10 rounded-xl text-xs font-bold justify-start px-3 border-indigo-500/30 hover:bg-indigo-500/10"
              >
                <ShieldCheck size={14} className="mr-2 text-indigo-500 shrink-0" />
                <span className="truncate">Admin Deck</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Right Authentication Form Column */}
        <div className="lg:col-span-6 p-8 md:p-12 flex flex-col justify-center">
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
                ? 'Sign in to your workspace'
                : mode === 'register'
                ? 'Start your 30-day free trial'
                : 'Verify your student email'}
            </h1>
            <p className="text-sm text-muted-foreground mb-6">
              {mode === 'client_portal'
                ? 'Log in as a customer to view live project progress, invoices, and direct team channels.'
                : mode === 'login'
                ? 'Enter your Student ID or email address to continue.'
                : mode === 'register'
                ? 'Join thousands of users mastering their daily workflow.'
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
                    <label className="text-xs font-semibold text-foreground">Email or Student ID</label>
                    <Input
                      placeholder="student@school.edu or STU-54321"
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
                    {loading ? <Loader2 className="animate-spin" size={18} /> : 'Sign In to Workspace'}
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
                      New student? Create an account & get 30 days free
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
                    placeholder="University or School Email"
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
                    {loading ? <Loader2 className="animate-spin" size={18} /> : 'Start 30-Day Free Trial'}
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
                    {loading ? <Loader2 className="animate-spin" size={18} /> : 'Verify & Launch Workspace'}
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
                      plan: 'Client Portal'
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
