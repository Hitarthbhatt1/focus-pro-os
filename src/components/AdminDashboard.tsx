import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Plus,
  Users,
  Clock,
  Mail,
  Phone,
  Trash2,
  Eye,
  Edit2,
  CheckCircle2,
  Megaphone,
  Send,
  ShieldCheck,
  Download,
  RefreshCw,
  DollarSign,
  TrendingUp,
  CreditCard,
  Award
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { toast } from 'sonner';

export default function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [users, setUsers] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useLocalStorage<any>('current_user', null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editDays, setEditDays] = useState<number>(30);
  const [editPlan, setEditPlan] = useState<string>('Pro Monthly');
  const [announcement, setAnnouncement] = useLocalStorage<string>('system_announcement', '');
  const [announcementInput, setAnnouncementInput] = useState('');

  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    subscriptionDays: 365,
    plan: 'Pro Annual',
    planPrice: 79,
    role: 'student',
    gender: 'Other'
  });

  const [revenueMetrics, setRevenueMetrics] = useState({
    totalRevenue: 167,
    mrr: 23,
    arr: 276,
    paidSubscribers: 3,
    activeTrials: 0,
    conversionRate: 100,
    totalRequests: 42,
    activeCollabRooms: 1
  });

  useEffect(() => {
    fetchUsers();
    fetchAnnouncement();
    fetchRevenueStatus();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
        setPayments(data.payments || []);
      }
    } catch (err) {
      toast.error('Failed to contact the backend database.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnnouncement = async () => {
    try {
      const res = await fetch('/api/admin/broadcast');
      if (res.ok) {
        const data = await res.json();
        setAnnouncement(data.announcement);
        setAnnouncementInput(data.announcement);
      }
    } catch {}
  };

  const fetchRevenueStatus = async () => {
    try {
      const res = await fetch('/api/admin/system/status');
      if (res.ok) {
        const data = await res.json();
        setRevenueMetrics(data);
      }
    } catch {}
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.email || !newUser.password) {
      toast.error('Email and password fields are required.');
      return;
    }

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });

      if (res.ok) {
        toast.success('Student account enrolled and subscription recorded!');
        setShowAddUser(false);
        setNewUser({
          name: '',
          email: '',
          phone: '',
          password: '',
          subscriptionDays: 365,
          plan: 'Pro Annual',
          planPrice: 79,
          role: 'student',
          gender: 'Other'
        });
        fetchUsers();
        fetchRevenueStatus();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to create user entry');
      }
    } catch {
      toast.error('Network error while adding user.');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (id === 'admin-1') {
      toast.error('Cannot delete root administrator.');
      return;
    }

    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Student account removed from directory.');
        fetchUsers();
        fetchRevenueStatus();
      } else {
        toast.error('Failed to remove student record.');
      }
    } catch {
      toast.error('Unable to reach server.');
    }
  };

  const handleUpdateSubscription = async (id: string) => {
    try {
      const planPrice =
        editPlan === 'Pro Annual' ? 79 : editPlan === 'Pro Monthly' ? 9 : editPlan === 'Campus Lifetime' ? 199 : 0;
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscriptionDays: editDays, plan: editPlan, planPrice })
      });

      if (res.ok) {
        toast.success('Student plan and subscription validity updated!');
        setEditingUserId(null);
        fetchUsers();
        fetchRevenueStatus();
      } else {
        toast.error('Failed to update subscription.');
      }
    } catch {
      toast.error('Network error updating subscription.');
    }
  };

  const handleImpersonate = (user: any) => {
    setCurrentUser({
      id: user.id,
      studentId: user.studentId,
      email: user.email,
      name: user.name,
      role: user.role,
      plan: user.plan,
      avatar: user.avatar,
      xp: user.xp,
      streak: user.streak
    });
    toast.success(`Switched active session to ${user.name}`);
    setTimeout(() => {
      window.location.reload();
    }, 600);
  };

  const handleSendAnnouncement = async () => {
    try {
      const res = await fetch('/api/admin/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: announcementInput })
      });

      if (res.ok) {
        const data = await res.json();
        setAnnouncement(data.announcement);
        toast.success('Campus broadcast banner published to all student workspaces.');
      }
    } catch {
      toast.error('Failed to publish broadcast.');
    }
  };

  const handleClearAnnouncement = async () => {
    try {
      const res = await fetch('/api/admin/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: '' })
      });

      if (res.ok) {
        setAnnouncement('');
        setAnnouncementInput('');
        toast.success('Broadcast banner cleared.');
      }
    } catch {
      toast.error('Failed to clear broadcast.');
    }
  };

  const handleExportSystemSchema = () => {
    try {
      const dbSnapshot = {
        users,
        payments,
        revenueMetrics,
        announcement,
        exportTimestamp: new Date().toISOString(),
        exportedBy: currentUser?.name || 'Administrator'
      };

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(dbSnapshot, null, 2))}`;
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jsonString);
      downloadAnchor.setAttribute('download', `focus_pro_revenue_directory_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      toast.success('Revenue and student directory exported to JSON.');
    } catch {
      toast.error('Failed to export JSON.');
    }
  };

  const getLocalFallbackStats = (userId: string, serverStats?: any) => {
    if (serverStats && (serverStats.tasks || serverStats.habits || serverStats.notes)) {
      return serverStats;
    }
    try {
      const getCount = (key: string) => {
        const data = localStorage.getItem(`${userId}_${key}`);
        return data ? JSON.parse(data).length || 0 : 0;
      };
      return {
        tasks: getCount('tasks'),
        habits: getCount('habits'),
        notes: getCount('notes'),
        exams: getCount('exams'),
        assignments: getCount('assignments')
      };
    } catch {
      return { tasks: 0, habits: 0, notes: 0, exams: 0, assignments: 0 };
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans antialiased overflow-y-auto">
      <div className="max-w-7xl mx-auto p-4 sm:p-8 space-y-8">
        {/* Top Bar Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-indigo-500/10 border border-indigo-500/30 rounded-xl flex items-center justify-center text-indigo-500">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Admin Command Deck & Revenue Console
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Multi-user student directory · Subscription billing · MRR & ARR growth analytics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportSystemSchema}
              className="h-9 rounded-xl text-xs font-semibold"
            >
              <Download size={13} className="mr-1.5" /> Export Ledger
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                fetchUsers();
                fetchRevenueStatus();
              }}
              className="h-9 rounded-xl text-xs font-semibold"
            >
              <RefreshCw size={13} className="mr-1.5" /> Refresh
            </Button>
            <Button
              size="sm"
              onClick={onLogout}
              className="h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 text-xs"
            >
              Back to Workspace
            </Button>
          </div>
        </div>

        {/* 4-Column SaaS Revenue & Multi-User KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-muted-foreground font-semibold flex items-center justify-between">
                <span>Total Collected Revenue</span>
                <DollarSign size={15} className="text-emerald-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold font-mono tabular-nums text-emerald-500">
                ${revenueMetrics.totalRevenue.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                From {payments.length} verified subscription payments
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-muted-foreground font-semibold flex items-center justify-between">
                <span>Monthly Recurring (MRR)</span>
                <TrendingUp size={15} className="text-indigo-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold font-mono tabular-nums">
                ${revenueMetrics.mrr}/mo
              </div>
              <p className="text-xs text-muted-foreground mt-1 font-mono tabular-nums">
                Projected ARR: ${revenueMetrics.arr.toLocaleString()}/yr
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-muted-foreground font-semibold flex items-center justify-between">
                <span>Enrolled Multi-User Accounts</span>
                <Users size={15} className="text-sky-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold font-mono tabular-nums">
                {loading ? '...' : users.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {revenueMetrics.paidSubscribers} Paid Pro · {revenueMetrics.activeTrials} Free Trial
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs text-muted-foreground font-semibold flex items-center justify-between">
                <span>Trial-to-Pro Conversion</span>
                <Award size={15} className="text-amber-500" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-extrabold font-mono tabular-nums">
                {revenueMetrics.conversionRate}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {revenueMetrics.activeCollabRooms} live study room(s) active
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Global Broadcast Banner & Recent Payments Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-5 bg-card border-border flex flex-col justify-between">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Megaphone size={16} className="text-indigo-500" />
                Campus-Wide Announcement Banner
              </CardTitle>
              <CardDescription className="text-xs">
                Push an instant notification banner to the top of every logged-in student's workspace.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                placeholder="e.g. Finals Week Live Study Rooms are now open! Upgrade to Pro Annual for 27% off."
                value={announcementInput}
                onChange={(e) => setAnnouncementInput(e.target.value)}
                className="h-10 text-xs"
              />
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleSendAnnouncement}
                  size="sm"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-9 px-4 text-xs rounded-xl"
                >
                  <Send size={13} className="mr-1.5" /> Publish Banner
                </Button>
                {announcement && (
                  <Button onClick={handleClearAnnouncement} variant="outline" size="sm" className="h-9 px-3 text-xs rounded-xl">
                    Clear Active Banner
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7 bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <CreditCard size={16} className="text-emerald-500" />
                Recent Student Subscription Transactions
              </CardTitle>
              <CardDescription className="text-xs">
                Real-time billing ledger from student upgrades and manual enrollments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-3 font-semibold">Student</th>
                      <th className="py-2 px-3 font-semibold">Plan Tier</th>
                      <th className="py-2 px-3 font-semibold">Cycle</th>
                      <th className="py-2 px-3 font-semibold text-right">Amount</th>
                      <th className="py-2 pl-3 font-semibold text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {payments.slice(0, 5).map((pay) => (
                      <tr key={pay.id} className="hover:bg-muted/30">
                        <td className="py-2.5 pr-3 font-bold">
                          {pay.userName}
                          <span className="block text-[10px] font-normal text-muted-foreground">{pay.userEmail}</span>
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-emerald-600 dark:text-emerald-400">
                          {pay.planName}
                        </td>
                        <td className="py-2.5 px-3 text-muted-foreground">{pay.billingCycle}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums">
                          ${pay.amount}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono text-muted-foreground tabular-nums">
                          {new Date(pay.timestamp).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Multi-User Student Registry Directory */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2">
              <Users className="text-emerald-500" size={20} />
              Enrolled Student & Subscriber Directory
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Manage student accounts, modify subscription tiers, inspect cloud workspace counts, or switch into any user session.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Input
              type="text"
              placeholder="Filter by name, email, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-card border-border text-xs h-10 w-full sm:w-64 rounded-xl"
            />
            <Button
              onClick={() => setShowAddUser(!showAddUser)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-10 px-4 rounded-xl text-xs whitespace-nowrap"
            >
              <Plus size={15} className="mr-1.5" /> Enroll Student
            </Button>
          </div>
        </div>

        {/* Manual Student Enrollment Modal/Card */}
        {showAddUser && (
          <Card className="bg-card border-border">
            <CardHeader className="border-b border-border py-4 px-6">
              <CardTitle className="text-base font-bold">Enroll New Student Account</CardTitle>
              <CardDescription className="text-xs">
                Creates a new student login and records their subscription plan in the revenue ledger.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleAddUser} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Student Full Name</Label>
                    <Input
                      required
                      placeholder="e.g. Priya Patel"
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Email Address</Label>
                    <Input
                      required
                      type="email"
                      placeholder="priya@university.edu"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Phone Number</Label>
                    <Input
                      required
                      type="tel"
                      placeholder="+1 (555) 234-5678"
                      value={newUser.phone}
                      onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Initial Password</Label>
                    <Input
                      required
                      placeholder="Temporary password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Subscription Plan Tier</Label>
                    <select
                      value={newUser.plan}
                      onChange={(e) => {
                        const plan = e.target.value;
                        const days = plan === 'Pro Annual' ? 365 : plan === 'Campus Lifetime' ? 3650 : 30;
                        const price = plan === 'Pro Annual' ? 79 : plan === 'Campus Lifetime' ? 199 : plan === 'Pro Monthly' ? 9 : 0;
                        setNewUser({ ...newUser, plan, subscriptionDays: days, planPrice: price });
                      }}
                      className="w-full h-10 px-3 rounded-md bg-background border border-border text-foreground text-xs"
                    >
                      <option value="Free Trial">Free Trial ($0 · 30 Days)</option>
                      <option value="Pro Monthly">Pro Monthly ($9/mo · 30 Days)</option>
                      <option value="Pro Annual">Pro Annual ($79/yr · 365 Days)</option>
                      <option value="Campus Lifetime">Campus Lifetime ($199 · 3650 Days)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Validity Days</Label>
                    <Input
                      required
                      type="number"
                      min="1"
                      value={newUser.subscriptionDays}
                      onChange={(e) => setNewUser({ ...newUser, subscriptionDays: Number(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4 border-t border-border">
                  <Button type="button" variant="outline" size="sm" onClick={() => setShowAddUser(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                    Enroll Student
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* User Registry Cards */}
        <div className="grid gap-4">
          {users
            .filter(
              (u) =>
                (u.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (u.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (u.studentId || '').toLowerCase().includes(searchQuery.toLowerCase())
            )
            .map((user: any) => {
              const isExpired = user.role !== 'admin' && new Date() > new Date(user.expiresAt);
              const stats = getLocalFallbackStats(user.id, user.stats);
              const isEditing = editingUserId === user.id;

              return (
                <Card key={user.id} className="bg-card border-border">
                  <CardContent className="p-5">
                    <div className="flex flex-col md:flex-row items-start justify-between gap-6">
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <img
                          src={user.avatar}
                          alt={user.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-xl object-cover border border-border shrink-0"
                        />

                        <div className="space-y-2.5 flex-1 min-w-0">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-extrabold text-base text-foreground truncate">{user.name}</h3>
                              <span className="text-xs font-mono text-muted-foreground">· {user.studentId}</span>
                              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                · {user.plan || 'Free Trial'}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                · {user.role === 'admin' ? 'Administrator' : isExpired ? 'Expired' : 'Active'}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground mt-1">
                              <span className="flex items-center gap-1.5">
                                <Mail size={12} /> {user.email}
                              </span>
                              {user.phone && (
                                <span className="flex items-center gap-1.5">
                                  <Phone size={12} /> {user.phone}
                                </span>
                              )}
                              <span className="font-mono tabular-nums">
                                {user.xp || 100} XP · {user.streak || 1}d streak
                              </span>
                            </div>
                          </div>

                          {/* Subscription & Plan Editor */}
                          {user.role !== 'admin' && (
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <Clock size={13} className="text-indigo-500" />
                              <span className="font-mono tabular-nums">
                                Valid through: {new Date(user.expiresAt).toLocaleDateString()}
                              </span>
                              {isEditing ? (
                                <div className="flex flex-wrap items-center gap-2 ml-2">
                                  <select
                                    value={editPlan}
                                    onChange={(e) => setEditPlan(e.target.value)}
                                    className="h-7 px-2 rounded bg-background border border-border text-xs"
                                  >
                                    <option value="Free Trial">Free Trial</option>
                                    <option value="Pro Monthly">Pro Monthly ($9)</option>
                                    <option value="Pro Annual">Pro Annual ($79)</option>
                                    <option value="Campus Lifetime">Campus Lifetime ($199)</option>
                                  </select>
                                  <Input
                                    type="number"
                                    className="w-20 h-7 text-xs px-2 font-mono"
                                    value={editDays}
                                    onChange={(e) => setEditDays(Number(e.target.value))}
                                    min={1}
                                  />
                                  <Button
                                    size="sm"
                                    className="h-7 px-2.5 text-xs bg-emerald-600 text-white"
                                    onClick={() => handleUpdateSubscription(user.id)}
                                  >
                                    <CheckCircle2 size={12} className="mr-1" /> Save
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 px-2 text-xs"
                                    onClick={() => setEditingUserId(null)}
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              ) : (
                                <button
                                  className="text-xs font-semibold text-indigo-500 hover:underline ml-2 flex items-center gap-1"
                                  onClick={() => {
                                    setEditingUserId(user.id);
                                    setEditDays(user.subscriptionDays || 30);
                                    setEditPlan(user.plan || 'Pro Monthly');
                                  }}
                                >
                                  <Edit2 size={11} /> Modify Plan / Extend
                                </button>
                              )}
                            </div>
                          )}

                          {/* Synchronized Cloud Workspace Item Counts */}
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2">
                            <div className="bg-muted/40 px-3 py-1.5 rounded-lg border border-border">
                              <div className="text-[10px] font-semibold text-muted-foreground">Tasks</div>
                              <div className="font-mono text-xs font-bold tabular-nums">{stats.tasks} items</div>
                            </div>
                            <div className="bg-muted/40 px-3 py-1.5 rounded-lg border border-border">
                              <div className="text-[10px] font-semibold text-muted-foreground">Habits</div>
                              <div className="font-mono text-xs font-bold tabular-nums">{stats.habits} tracked</div>
                            </div>
                            <div className="bg-muted/40 px-3 py-1.5 rounded-lg border border-border">
                              <div className="text-[10px] font-semibold text-muted-foreground">Notes</div>
                              <div className="font-mono text-xs font-bold tabular-nums">{stats.notes} docs</div>
                            </div>
                            <div className="bg-muted/40 px-3 py-1.5 rounded-lg border border-border">
                              <div className="text-[10px] font-semibold text-muted-foreground">Exams</div>
                              <div className="font-mono text-xs font-bold tabular-nums">{stats.exams} dates</div>
                            </div>
                            <div className="bg-muted/40 px-3 py-1.5 rounded-lg border border-border">
                              <div className="text-[10px] font-semibold text-muted-foreground">Assignments</div>
                              <div className="font-mono text-xs font-bold tabular-nums">{stats.assignments} due</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center gap-2 shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleImpersonate(user)}
                          className="text-xs h-9 px-3.5 rounded-xl font-bold flex items-center gap-1.5"
                        >
                          <Eye size={13} /> Switch to User
                        </Button>
                        {user.role !== 'admin' && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-rose-500 hover:bg-rose-500/10 border-rose-500/20 rounded-xl h-9 px-3 text-xs"
                            onClick={() => handleDeleteUser(user.id)}
                          >
                            <Trash2 size={13} className="mr-1" /> Remove
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
        </div>
      </div>
    </div>
  );
}
