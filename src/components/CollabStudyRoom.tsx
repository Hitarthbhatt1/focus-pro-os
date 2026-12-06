import React, { useEffect, useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Users, MousePointer2, Type, MessageSquare, Check, Plus, Trash2, UsersRound, Plug, Timer, Play, Pause, RotateCcw, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { cn } from '../lib/utils';
import { Input } from './ui/input';

interface ChecklistItem {
  id: string;
  task: string;
  done: boolean;
  author?: string;
}

interface ChatMessage {
  id: string;
  user: string;
  color: string;
  text: string;
  timestamp: string;
}

interface ConnectedPeer {
  clientId: string;
  user: {
    name: string;
    color: string;
    avatar?: string;
    cursor?: { x: number; y: number } | null;
  };
}

const COLORS = ['#10b981', '#0ea5e9', '#8b5cf6', '#f59e0b', '#ec4899', '#3b82f6'];

export default function CollabStudyRoom({ userProfile }: { userProfile: any; accentColor?: string }) {
  const [roomId, setRoomId] = useState('campus-study-room-1');
  const [status, setStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [myClientId, setMyClientId] = useState<string>('');
  const [myColor] = useState(() => COLORS[Math.floor(Math.random() * COLORS.length)]);
  const [documentText, setDocumentText] = useState('');
  const [sharedChecklist, setSharedChecklist] = useState<ChecklistItem[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [peers, setPeers] = useState<ConnectedPeer[]>([]);
  const [remoteCursors, setRemoteCursors] = useState<Record<string, { user: any; cursor: { x: number; y: number } | null }>>({});
  const [chatInput, setChatInput] = useState('');
  const [pomodoro, setPomodoro] = useState<{ timeRemaining: number; isActive: boolean; mode: 'focus' | 'break' }>({
    timeRemaining: 25 * 60,
    isActive: false,
    mode: 'focus'
  });

  const wsRef = useRef<WebSocket | null>(null);
  const roomWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let reconnectTimer: any;

    const connectSocket = () => {
      setStatus('connecting');
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/ws?room=${encodeURIComponent(roomId)}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setStatus('connected');
        ws.send(
          JSON.stringify({
            type: 'join',
            user: {
              name: userProfile?.name || 'Student Learner',
              color: myColor,
              avatar: userProfile?.photo && !userProfile.photo.includes('picsum.photos') ? userProfile.photo : undefined
            }
          })
        );
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'sync') {
            if (data.clientId) setMyClientId(data.clientId);
            if (typeof data.content === 'string') setDocumentText(data.content);
            if (Array.isArray(data.checklist)) setSharedChecklist(data.checklist);
            if (Array.isArray(data.chatMessages)) setChatMessages(data.chatMessages);
            if (data.pomodoro) setPomodoro(data.pomodoro);
          } else if (data.type === 'update') {
            if (typeof data.content === 'string') setDocumentText(data.content);
          } else if (data.type === 'checklist:sync') {
            if (Array.isArray(data.checklist)) setSharedChecklist(data.checklist);
          } else if (data.type === 'chat:new' && data.message) {
            setChatMessages((prev) => {
              if (prev.some((m) => m.id === data.message.id)) return prev;
              return [...prev, data.message];
            });
          } else if (data.type === 'presence' && Array.isArray(data.users)) {
            setPeers(data.users);
          } else if (data.type === 'cursor' && data.clientId) {
            setRemoteCursors((prev) => ({
              ...prev,
              [data.clientId]: { user: data.user, cursor: data.cursor }
            }));
          } else if (data.type === 'pomodoro:sync' && data.pomodoro) {
            setPomodoro(data.pomodoro);
          }
        } catch (err) {
          console.error('[Collab WS] Parse error:', err);
        }
      };

      ws.onclose = () => {
        setStatus('disconnected');
        reconnectTimer = setTimeout(connectSocket, 2500);
      };
    };

    connectSocket();

    return () => {
      clearTimeout(reconnectTimer);
      wsRef.current?.close();
    };
  }, [roomId, userProfile?.name, userProfile?.photo, myColor]);

  // Group Pomodoro countdown tick when active
  useEffect(() => {
    if (!pomodoro.isActive) return;
    const timer = setInterval(() => {
      setPomodoro((prev) => {
        if (!prev.isActive) return prev;
        if (prev.timeRemaining <= 1) {
          const nextMode = prev.mode === 'focus' ? 'break' : 'focus';
          const nextState = {
            mode: nextMode as 'focus' | 'break',
            timeRemaining: nextMode === 'focus' ? 25 * 60 : 5 * 60,
            isActive: false
          };
          if (wsRef.current?.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ type: 'pomodoro:update', pomodoro: nextState }));
          }
          return nextState;
        }
        return { ...prev, timeRemaining: prev.timeRemaining - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [pomodoro.isActive]);

  const sendMessage = (payload: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setDocumentText(val);
    sendMessage({
      type: 'update',
      content: val,
      user: userProfile?.name || 'Student'
    });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!roomWrapperRef.current) return;
    const rect = roomWrapperRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    sendMessage({
      type: 'cursor',
      cursor: { x, y }
    });
  };

  const handlePointerLeave = () => {
    sendMessage({
      type: 'cursor',
      cursor: null
    });
  };

  const handleAddChecklist = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const taskTitle = (formData.get('task') as string) || '';
    if (!taskTitle.trim()) return;

    const newItem: ChecklistItem = {
      id: `chk-${Date.now()}`,
      task: taskTitle.trim(),
      done: false,
      author: userProfile?.name || 'Student'
    };

    setSharedChecklist((prev) => [...prev, newItem]);
    sendMessage({ type: 'checklist:add', item: newItem });
    e.currentTarget.reset();
  };

  const handleToggleChecklist = (id: string) => {
    setSharedChecklist((prev) => prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
    sendMessage({ type: 'checklist:toggle', id });
  };

  const handleRemoveChecklist = (id: string) => {
    setSharedChecklist((prev) => prev.filter((i) => i.id !== id));
    sendMessage({ type: 'checklist:remove', id });
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      user: userProfile?.name || 'Student',
      color: myColor,
      text: chatInput.trim(),
      timestamp: new Date().toISOString()
    };
    setChatMessages((prev) => [...prev, msg]);
    sendMessage({ type: 'chat:send', message: msg });
    setChatInput('');
  };

  const toggleGroupPomodoro = () => {
    const next = { ...pomodoro, isActive: !pomodoro.isActive };
    setPomodoro(next);
    sendMessage({ type: 'pomodoro:update', pomodoro: next });
  };

  const resetGroupPomodoro = () => {
    const next = {
      mode: 'focus' as const,
      timeRemaining: 25 * 60,
      isActive: false
    };
    setPomodoro(next);
    sendMessage({ type: 'pomodoro:update', pomodoro: next });
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div
      className="max-w-7xl mx-auto flex flex-col gap-6 relative overflow-hidden"
      ref={roomWrapperRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Top Room Header & Group Timer */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-card/70 border border-border rounded-2xl p-5">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-extrabold tracking-tight">Live Campus Study Room</h2>
            <span className="text-xs font-semibold text-muted-foreground">
              {status === 'connected' ? '· Live WebSocket Sync Active' : '· Reconnecting to Room...'}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Co-author study guides, complete group problem sets, and run a synchronized Pomodoro sprint with classmates.
          </p>
        </div>

        {/* Room Switcher & Group Pomodoro */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-muted rounded-xl border border-border">
            {[
              { id: 'campus-study-room-1', label: 'CS & Engineering' },
              { id: 'campus-study-room-2', label: 'Pre-Med & Bio' },
              { id: 'campus-study-room-3', label: 'Quiet Finals Library' }
            ].map((r) => (
              <button
                key={r.id}
                onClick={() => setRoomId(r.id)}
                className={cn(
                  'px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0',
                  roomId === r.id ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Synchronized Group Timer */}
          <div className="flex items-center gap-2 bg-background border border-border px-3.5 py-2 rounded-xl">
            <Timer size={16} className="text-emerald-500" />
            <span className="font-mono font-bold text-sm tabular-nums">{formatTimer(pomodoro.timeRemaining)}</span>
            <button
              onClick={toggleGroupPomodoro}
              className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition-colors"
              title={pomodoro.isActive ? 'Pause Group Timer' : 'Start Group Timer'}
            >
              {pomodoro.isActive ? <Pause size={13} /> : <Play size={13} />}
            </button>
            <button
              onClick={resetGroupPomodoro}
              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
              title="Reset Group Timer"
            >
              <RotateCcw size={13} />
            </button>
          </div>

          {/* Active Peers */}
          <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-3 py-2 rounded-xl text-xs font-bold">
            <UsersRound size={15} />
            <span className="tabular-nums">{Math.max(1, peers.length)} Online</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Shared Live Study Guide Document (7 cols) */}
        <Card className="lg:col-span-7 border-border bg-card/70 flex flex-col min-h-[540px]">
          <CardHeader className="border-b border-border py-3.5 px-5 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Type size={16} className="text-emerald-500" />
              Collaborative Study Notes
            </CardTitle>
            <span className="text-xs text-muted-foreground">Real-time multi-user editor</span>
          </CardHeader>
          <CardContent className="p-0 flex-1">
            <textarea
              value={documentText}
              onChange={handleTextChange}
              className="w-full h-full min-h-[480px] border-none resize-none focus:outline-none text-sm md:text-base leading-relaxed p-6 bg-transparent font-sans"
              placeholder="Write shared lecture notes, formulas, or exam summaries here..."
            />
          </CardContent>
        </Card>

        {/* Right Column: Group Objectives & Peer Chat (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Shared Checklist */}
          <Card className="border-border bg-card/70 flex flex-col">
            <CardHeader className="border-b border-border py-3.5 px-5">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Check size={16} className="text-emerald-500" />
                Shared Study Sprint Checklist
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <form onSubmit={handleAddChecklist} className="flex gap-2 mb-4">
                <Input
                  name="task"
                  placeholder="Add group study milestone..."
                  className="h-9 text-xs bg-background"
                  autoComplete="off"
                />
                <Button type="submit" size="sm" className="h-9 px-3 bg-emerald-600 hover:bg-emerald-700 text-white shrink-0">
                  <Plus size={14} className="mr-1" /> Add
                </Button>
              </form>

              <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1 custom-scrollbar">
                {sharedChecklist.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-background/70 border border-border/60 group"
                  >
                    <button
                      onClick={() => handleToggleChecklist(item.id)}
                      className={cn(
                        'w-4 h-4 rounded flex items-center justify-center border transition-all shrink-0',
                        item.done
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-muted-foreground/40 hover:border-emerald-500'
                      )}
                    >
                      {item.done && <Check size={11} strokeWidth={3} />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className={cn('text-xs font-semibold truncate', item.done && 'line-through text-muted-foreground')}>
                        {item.task}
                      </p>
                      {item.author && <p className="text-[10px] text-muted-foreground">Added by {item.author}</p>}
                    </div>
                    <button
                      onClick={() => handleRemoveChecklist(item.id)}
                      className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-rose-500 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Live Study Room Peer Chat */}
          <Card className="border-border bg-card/70 flex flex-col flex-1 min-h-[250px]">
            <CardHeader className="border-b border-border py-3.5 px-5">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <MessageSquare size={16} className="text-indigo-500" />
                Room Discussion
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 flex flex-col flex-1 justify-between gap-3">
              <div className="space-y-2.5 max-h-[180px] overflow-y-auto pr-1 custom-scrollbar">
                {chatMessages.map((m) => (
                  <div key={m.id} className="text-xs bg-background/60 border border-border/50 rounded-xl p-2.5">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold" style={{ color: m.color }}>
                        {m.user}
                      </span>
                      <span className="text-[10px] text-muted-foreground tabular-nums">
                        {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-foreground/90 leading-relaxed">{m.text}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendChat} className="flex gap-2 pt-2 border-t border-border/60">
                <Input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask classmates a question..."
                  className="h-9 text-xs bg-background"
                />
                <Button type="submit" size="sm" className="h-9 px-3 shrink-0">
                  <Send size={13} />
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Foreign Live Cursors */}
      {Object.entries(remoteCursors).map(([cId, info]) => {
        if (cId === myClientId || !info.cursor || !info.user) return null;
        return (
          <div
            key={cId}
            className="absolute z-50 pointer-events-none transition-all duration-100 ease-linear flex flex-col items-start"
            style={{
              left: `${info.cursor.x}%`,
              top: `${info.cursor.y}%`
            }}
          >
            <MousePointer2
              size={20}
              className="fill-current stroke-white stroke-[2]"
              style={{ color: info.user.color || '#10b981' }}
            />
            <div
              className="ml-3 mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold text-white whitespace-nowrap shadow"
              style={{ backgroundColor: info.user.color || '#10b981' }}
            >
              {info.user.name}
            </div>
          </div>
        );
      })}
    </div>
  );
}
