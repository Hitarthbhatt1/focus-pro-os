import React, { useState, useEffect } from 'react';
import { Check, Upload, User, Hash, ShieldCheck, Star, Download, Trash, Crown, Sparkles, CreditCard, CheckCircle2 } from 'lucide-react';
import Modal from '../Modal';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { toast } from 'sonner';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: {
    name: string;
    username: string;
    userId: string;
    photo: string;
    role: string;
    isAdmin: boolean;
    plan?: string;
    xp?: number;
    level?: number;
  };
  updateProfile: (newProfile: any) => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
  onOpenAdmin?: () => void;
}

const PRO_PLANS = [
  {
    name: 'Pro Monthly',
    audience: 'For active semester students',
    price: 9,
    days: 30,
    cycle: 'Monthly',
    perks: ['Unlimited AI Mentor & Syllabus Analyzer', 'Multi-Device Cloud Workspace Sync', 'Live Campus Study Rooms & Group Timer']
  },
  {
    name: 'Pro Annual',
    audience: 'Best value for full academic year (Save 27%)',
    price: 79,
    days: 365,
    cycle: 'Annual',
    popular: true,
    perks: ['Everything in Pro Monthly', 'Automated Exam Revision Scheduler', 'Priority GPA & Finance Analytics + 500 Bonus XP']
  },
  {
    name: 'Campus Lifetime',
    audience: 'For 4-year university degree & grad school',
    price: 199,
    days: 3650,
    cycle: 'One-Time',
    perks: ['Permanent Lifetime Pro Access', 'Unlimited Flashcard Decks & Exports', 'Career & Placement Engine Full Access']
  }
];

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  updateProfile,
  onOpenAdmin
}) => {
  const [formData, setFormData] = useState(profile);
  const [upgradingPlan, setUpgradingPlan] = useState<string | null>(null);

  useEffect(() => {
    setFormData(profile);
  }, [profile, isOpen]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, photo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpgradeSubscription = async (plan: typeof PRO_PLANS[0]) => {
    try {
      setUpgradingPlan(plan.name);
      const res = await fetch('/api/subscription/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: profile.userId,
          planName: plan.name,
          amount: plan.price,
          days: plan.days,
          billingCycle: plan.cycle
        })
      });
      const data = await res.json();
      if (res.ok) {
        const updated = {
          ...formData,
          plan: plan.name,
          xp: (formData.xp || 0) + 500
        };
        setFormData(updated);
        updateProfile(updated);

        // Update current_user in localStorage so plan persists
        try {
          const curStr = localStorage.getItem('current_user');
          if (curStr) {
            const cur = JSON.parse(curStr);
            localStorage.setItem('current_user', JSON.stringify({ ...cur, ...data.user }));
          }
        } catch {}

        toast.success(`Upgraded to ${plan.name}! +500 Bonus XP unlocked.`);
      } else {
        toast.error(data.error || 'Upgrade failed');
      }
    } catch (e) {
      toast.error('Network error while upgrading subscription');
    } finally {
      setUpgradingPlan(null);
    }
  };

  const handleExportData = () => {
    try {
      const allData: Record<string, any> = {};
      const prefix = profile.isAdmin ? '' : `${profile.userId}_`;

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (profile.isAdmin || key.startsWith(prefix) || key === 'focus-theme' || key === 'focus-settings')) {
          allData[key] = localStorage.getItem(key);
        }
      }

      const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `focus_study_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Data exported successfully');
    } catch (e) {
      toast.error('Failed to export data');
    }
  };

  const handleFactoryReset = () => {
    const prefix = profile.isAdmin ? '' : `${profile.userId}_`;
    const keysToRemove: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(prefix) && key !== 'current_user' && key !== 'admin_users') {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach((k) => localStorage.removeItem(k));
    toast.success('Workspace reset complete. Reloading...');
    setTimeout(() => window.location.reload(), 800);
  };

  const currentPlan = formData.plan || (formData.isAdmin ? 'Campus Lifetime' : 'Free Trial');

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Student Profile & Pro Membership">
      <div className="flex flex-col gap-6">
        {/* Top Profile Identity Row */}
        <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-muted/40 border border-border">
          <div className="relative group shrink-0">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-emerald-500/30">
              <img
                src={formData.photo}
                alt="Profile"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <label className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-2xl">
              <Upload size={18} className="text-white" />
              <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
            </label>
          </div>

          <div className="flex-1 text-center sm:text-left min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h4 className="text-lg font-extrabold truncate">{formData.name}</h4>
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                · {currentPlan}
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-mono mt-0.5 tabular-nums">
              ID: {formData.userId} · Level {formData.level || 1} ({formData.xp || 0} XP)
            </p>
            {formData.isAdmin && onOpenAdmin && (
              <Button
                onClick={onOpenAdmin}
                size="sm"
                className="mt-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-8 text-xs gap-1.5"
              >
                <ShieldCheck size={14} /> Open Admin Command Deck & Revenue Console
              </Button>
            )}
          </div>
        </div>

        {/* Editable Identity Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold flex items-center gap-1.5">
              <User size={12} /> Full Name
            </Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="h-10 rounded-xl"
              placeholder="Your full name"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold flex items-center gap-1.5">
              <Star size={12} /> Username
            </Label>
            <Input
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="h-10 rounded-xl"
              placeholder="Username"
            />
          </div>
        </div>

        {/* Pro Membership & Subscription Plans */}
        <div className="space-y-3 pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <div>
              <h5 className="text-sm font-extrabold flex items-center gap-2">
                <Crown size={16} className="text-amber-500" />
                Focus Pro Membership Plans
              </h5>
              <p className="text-xs text-muted-foreground">
                Upgrade your student account to unlock unlimited AI coaching, cloud sync & live study rooms.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {PRO_PLANS.map((plan) => {
              const isCurrent = currentPlan === plan.name;
              return (
                <div
                  key={plan.name}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isCurrent
                      ? 'border-emerald-500 bg-emerald-500/5'
                      : plan.popular
                      ? 'border-indigo-500/40 bg-card'
                      : 'border-border bg-card/60'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold">{plan.name}</span>
                      <span className="text-xs text-muted-foreground">· {plan.audience}</span>
                    </div>
                    <ul className="space-y-1 pt-1">
                      {plan.perks.map((perk, idx) => (
                        <li key={idx} className="text-xs text-muted-foreground flex items-center gap-1.5">
                          <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <div className="text-right">
                      <span className="text-xl font-extrabold font-mono tabular-nums">${plan.price}</span>
                      <span className="text-xs text-muted-foreground">
                        {plan.cycle === 'Monthly' ? '/mo' : plan.cycle === 'Annual' ? '/yr' : ' once'}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      disabled={isCurrent || upgradingPlan === plan.name}
                      onClick={() => handleUpgradeSubscription(plan)}
                      className={`h-9 px-4 rounded-xl text-xs font-bold whitespace-nowrap ${
                        isCurrent
                          ? 'bg-emerald-600/20 text-emerald-500'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }`}
                    >
                      {isCurrent
                        ? 'Current Plan'
                        : upgradingPlan === plan.name
                        ? 'Activating...'
                        : `Upgrade to ${plan.name}`}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Account & Data Controls */}
        <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs h-9 rounded-xl" onClick={handleExportData}>
              <Download size={14} /> Export Data
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs h-9 rounded-xl text-rose-500 hover:text-rose-600"
              onClick={handleFactoryReset}
            >
              <Trash size={14} /> Reset Workspace
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs h-9 rounded-xl"
              onClick={() => {
                localStorage.removeItem('current_user');
                window.location.reload();
              }}
            >
              Sign Out
            </Button>
            <Button
              size="sm"
              onClick={() => {
                updateProfile(formData);
                toast.success('Profile updated!');
                onClose();
              }}
              className="h-9 px-4 rounded-xl font-bold text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Check size={14} /> Save Profile
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
