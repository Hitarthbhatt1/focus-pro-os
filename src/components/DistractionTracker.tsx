import React from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, 
  History, 
  AlertCircle, 
  Smartphone, 
  Wind,
  ShieldCheck,
  TrendingDown,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Progress } from './ui/progress';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';

const data = [
  { name: 'Mon', study: 300, waste: 120 },
  { name: 'Tue', study: 240, waste: 180 },
  { name: 'Wed', study: 360, waste: 90 },
  { name: 'Thu', study: 180, waste: 240 },
  { name: 'Fri', study: 420, waste: 60 },
  { name: 'Sat', study: 120, waste: 300 },
  { name: 'Sun', study: 90, waste: 150 },
];

const distractionSource = [
  { name: 'Social Media', value: 45, color: '#ef4444' },
  { name: 'Video Streaming', value: 25, color: '#f59e0b' },
  { name: 'Gaming', value: 20, color: '#8b5cf6' },
  { name: 'Daydreaming', value: 10, color: '#06b6d4' },
];

export default function DistractionTracker() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight">Distraction Analytics</h2>
        <p className="text-muted-foreground italic">Identify where your time leaks and plug the holes.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
         <Card className="bg-background/50 border-none shadow-none">
            <CardHeader className="pb-2">
               <CardDescription className="text-[10px] font-black uppercase tracking-widest">Weekly Waste</CardDescription>
               <CardTitle className="text-2xl font-black text-rose-500">18.5h</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="flex items-center gap-1 text-xs text-rose-500 font-bold">
                  <TrendingDown size={14} /> +12% from last week
               </div>
            </CardContent>
         </Card>
         <Card className="bg-background/50 border-none shadow-none">
            <CardHeader className="pb-2">
               <CardDescription className="text-[10px] font-black uppercase tracking-widest">Focus Ratio</CardDescription>
               <CardTitle className="text-2xl font-black text-emerald-500">2.4</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="text-[10px] text-muted-foreground font-medium italic">Study time / Waste time</div>
            </CardContent>
         </Card>
          <Card className="bg-background/50 border-none shadow-none">
            <CardHeader className="pb-2">
               <CardDescription className="text-[10px] font-black uppercase tracking-widest">Peak Focus Hour</CardDescription>
               <CardTitle className="text-2xl font-black text-indigo-500">10:00 AM</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="text-[10px] text-muted-foreground font-medium italic">Consistently productive time</div>
            </CardContent>
         </Card>
          <Card className="bg-background/50 border-none shadow-none">
            <CardHeader className="pb-2">
               <CardDescription className="text-[10px] font-black uppercase tracking-widest">Distraction Score</CardDescription>
               <CardTitle className="text-2xl font-black text-amber-500">B-</CardTitle>
            </CardHeader>
            <CardContent>
               <div className="text-[10px] text-muted-foreground font-medium italic">Needs improvement in weekends</div>
            </CardContent>
         </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-none bg-background/50 md">
          <CardHeader>
            <CardTitle className="text-lg font-black flex items-center gap-2">
              <History size={20} className="text-emerald-500" /> Study vs Waste Heatmap
            </CardTitle>
            <CardDescription>Daily breakdown of productive vs non-productive hours.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', border: 'none', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '11px', fontWeight: 'bold' }}
                />
                <Bar dataKey="study" name="Study (min)" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="waste" name="Waste (min)" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none bg-background/50 md">
          <CardHeader>
            <CardTitle className="text-lg font-black flex items-center gap-2">
              <Smartphone size={20} className="text-rose-500" /> Distraction Sources
            </CardTitle>
            <CardDescription>Top categories stealing your focus.</CardDescription>
          </CardHeader>
          <CardContent className="h-[250px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distractionSource}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {distractionSource.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', border: 'none', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '11px', fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
               {distractionSource.map((item, i) => (
                 <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="font-bold">{item.name}</span>
                    </div>
                    <span className="text-muted-foreground">{item.value}%</span>
                 </div>
               ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none bg-gradient-to-r from-emerald-900/40 to-indigo-900/40 border-l-4 border-l-emerald-500">
         <CardHeader>
            <CardTitle className="text-xl font-black italic flex items-center gap-2">
              <ShieldCheck size={24} className="text-emerald-400" /> Focus Pro Recommendation
            </CardTitle>
         </CardHeader>
         <CardContent>
            <div className="flex flex-col md:flex-row gap-6 items-center">
               <div className="p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/20">
                  <Clock size={40} className="text-emerald-400" />
               </div>
               <div className="space-y-2">
                  <p className="text-sm font-bold leading-relaxed">
                    "I've noticed your weekends are 60% less productive than your weekdays. You tend to lose focus heavily on Saturdays around 2 PM to Video Streaming."
                  </p>
                  <div className="flex gap-2">
                    <button className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black uppercase hover:bg-emerald-700 transition-colors">
                      Block YouTube on Saturdays
                    </button>
                    <button className="px-4 py-2 rounded-xl bg-background text-emerald-500 border border-emerald-500/20 text-xs font-black uppercase hover:bg-emerald-500/10 transition-colors">
                      Remind me to rest instead
                    </button>
                  </div>
               </div>
            </div>
         </CardContent>
      </Card>
    </div>
  );
}
