import React, { useEffect, useState, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { FileText, Users, Share2, Download, Copy, Check } from 'lucide-react';
import { Button } from './ui/button';
import { Label } from './ui/label';

interface CollaborativePadProps {
  userProfile: any;
}

export const CollaborativePad = ({ userProfile }: CollaborativePadProps) => {
  const [content, setContent] = useState('');
  const [socketStatus, setSocketStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [activeUsers, setActiveUsers] = useState<string[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const [copied, setCopied] = useState(false);
  
  // Use a predictable room ID for this demo
  const roomId = "campus-collab-pad";

  useEffect(() => {
    // Determine WS URL based on current host
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/api/ws?doc=${roomId}`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setSocketStatus('connected');
      setActiveUsers(prev => [...new Set([...prev, userProfile?.name || 'Anonymous'])]);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'sync' || data.type === 'update') {
          setContent(data.content);
          if (data.user && !activeUsers.includes(data.user)) {
             setActiveUsers(prev => [...new Set([...prev, data.user])]);
          }
        }
      } catch (e) {
        console.error("Failed to parse WS message", e);
      }
    };

    ws.onclose = () => {
      setSocketStatus('disconnected');
    };

    return () => {
      ws.close();
    };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);
    
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ 
        type: 'update', 
        content: newContent,
        user: userProfile?.name || 'Anonymous'
      }));
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = () => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `collab-pad-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="h-[calc(100vh-8rem)] flex flex-col bg-card/50 backdrop-blur border-border/50 shadow-sm overflow-hidden group hover:border-primary/20 transition-all">
      <CardHeader className="border-b border-border/30 bg-background/50 py-4 flex flex-row items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-primary/10 rounded-xl">
             <FileText className="text-primary h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-lg font-black tracking-tight">Live Collaborative File</CardTitle>
            <div className="flex items-center gap-2 mt-1 -ml-0.5">
               <span className={`w-2 h-2 rounded-full ${socketStatus === 'connected' ? 'bg-emerald-500 animate-pulse' : socketStatus === 'connecting' ? 'bg-amber-500' : 'bg-rose-500'}`} />
               <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{socketStatus.toUpperCase()}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 mr-4 bg-muted/50 px-3 py-1.5 rounded-full border border-border/50">
             <Users size={12} className="text-muted-foreground" />
             <span className="text-xs font-black">{activeUsers.length} Online</span>
          </div>
          
          <Button variant="outline" size="sm" onClick={copyToClipboard} className="h-8">
            {copied ? <Check size={14} className="mr-1.5 text-emerald-500" /> : <Copy size={14} className="mr-1.5" />}
            {copied ? 'Copied' : 'Copy Text'}
          </Button>
          <Button variant="outline" size="sm" onClick={downloadFile} className="h-8">
            <Download size={14} className="mr-1.5" /> Export
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 relative bg-background/30">
        <textarea
          value={content}
          onChange={handleChange}
          placeholder="Start typing... anyone with access to this session will see your changes instantly."
          className="w-full h-full resize-none p-6 md:p-8 bg-transparent border-none focus:ring-0 text-sm font-medium leading-relaxed font-mono placeholder:text-muted-foreground/30 focus-visible:outline-none"
        />
      </CardContent>
    </Card>
  );
};
