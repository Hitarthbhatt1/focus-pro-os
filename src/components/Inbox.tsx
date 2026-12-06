import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Search, Trash2, CheckCircle2, AlertCircle, Bookmark, Star, Archive, MoreHorizontal, User } from 'lucide-react';
import { InternalMail } from '../types';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { cn } from '../lib/utils';

interface InboxProps {
  mails: InternalMail[];
  setMails: React.Dispatch<React.SetStateAction<InternalMail[]>>;
  theme?: 'light' | 'dark';
  accentColor?: string;
}

const Inbox = ({ mails, setMails, theme = 'dark', accentColor = 'green' }: InboxProps) => {
  const [selectedMailId, setSelectedMailId] = useState<string | null>(mails[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');

  const selectedMail = mails.find(m => m.id === selectedMailId);

  const filteredMails = mails.filter(m => 
    m.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const markAsRead = (id: string) => {
    setMails(prev => prev.map(m => m.id === id ? { ...m, read: true } : m));
  };

  const deleteMail = (id: string) => {
    setMails(prev => prev.filter(m => m.id !== id));
    if (selectedMailId === id) {
      setSelectedMailId(null);
    }
  };

  return (
    <div className="h-full flex flex-col gap-6 relative z-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black tracking-tight flex items-center gap-3">
            The Mail <Mail className="text-primary" size={24} />
          </h2>
          <p className="text-muted-foreground text-sm font-medium mt-1">Communications from your academic portal</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
          <Input 
            placeholder="Search mail..." 
            className="pl-10 rounded-xl bg-card border-border/50"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-6 pb-6">
        {/* Mail List */}
        <div className={cn(
          "lg:col-span-4 flex flex-col gap-4",
          selectedMailId && "hidden lg:flex"
        )}>
          <Card className="flex-1 overflow-hidden border-border/50 bg-card/30 sm">
            <ScrollArea className="h-full">
              <div className="p-2 space-y-1">
                {filteredMails.length === 0 ? (
                  <div className="py-12 text-center">
                    <Mail className="mx-auto text-muted-foreground/20 mb-3" size={48} />
                    <p className="text-sm font-medium text-muted-foreground">No messages found</p>
                  </div>
                ) : (
                  filteredMails.map((mail) => (
                    <div 
                      key={mail.id}
                      onClick={() => {
                        setSelectedMailId(mail.id);
                        markAsRead(mail.id);
                      }}
                      className={cn(
                        "p-4 rounded-xl cursor-pointer transition-all border border-transparent group relative",
                        selectedMailId === mail.id 
                          ? "bg-primary/10 border-primary/20" 
                          : "hover:bg-muted/50",
                        !mail.read && "after:content-[''] after:absolute after:right-4 after:top-1/2 after:-translate-y-1/2 after:w-2 after:h-2 after:rounded-full after:bg-primary"
                      )}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground truncate max-w-[120px]">
                          {mail.sender}
                        </span>
                        <span className="text-[10px] font-bold text-muted-foreground tabular-nums">
                          {new Date(mail.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <h4 className={cn(
                        "text-sm font-bold truncate mb-1",
                        !mail.read ? "text-foreground" : "text-muted-foreground"
                      )}>
                        {mail.subject}
                      </h4>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {mail.preview}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </Card>
        </div>

        {/* Mail View */}
        <div className={cn(
          "lg:col-span-8 h-full flex flex-col",
          !selectedMailId && "hidden lg:flex"
        )}>
          {selectedMail ? (
            <Card className="flex-1 overflow-hidden border-border/50 bg-card/30 backdrop-blur-sm flex flex-col">
              <div className="p-4 border-b border-border/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="lg:hidden" 
                    onClick={() => setSelectedMailId(null)}
                  >
                    <Search className="rotate-180" size={18} />
                  </Button>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-red-500" onClick={() => deleteMail(selectedMail.id)}>
                      <Trash2 size={16} />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                      <Archive size={16} />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                      <Bookmark size={16} />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                   <Badge variant="outline" className={cn(
                     "text-[9px] font-black uppercase tracking-widest px-2 py-0.5",
                     selectedMail.priority === 'Urgent' ? "border-red-500/50 text-red-500 bg-red-500/10" :
                     selectedMail.priority === 'Academic' ? "border-primary/50 text-primary bg-primary/10" :
                     "border-muted text-muted-foreground"
                   )}>
                     {selectedMail.priority}
                   </Badge>
                   <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                     <MoreHorizontal size={16} />
                   </Button>
                </div>
              </div>
              <ScrollArea className="flex-1 p-6 sm:p-8">
                <div className="max-w-2xl mx-auto space-y-8">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shadow-lg">
                        <User size={24} />
                      </div>
                      <div>
                        <h3 className="text-xl font-black tracking-tight">{selectedMail.sender}</h3>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-0.5">Academic Department</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-muted-foreground tabular-nums">
                        {new Date(selectedMail.timestamp).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </div>

                  <h1 className="text-3xl font-black tracking-tighter leading-none">
                    {selectedMail.subject}
                  </h1>

                  <div className="prose prose-zinc dark:prose-invert max-w-none">
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap text-base">
                      {selectedMail.content}
                    </p>
                  </div>

                  <div className="pt-8 border-t border-border/10">
                    <div className="flex flex-wrap gap-3">
                      <Button className="rounded-xl font-bold px-6">Reply Message</Button>
                      <Button variant="outline" className="rounded-xl font-bold px-6">Forward</Button>
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </Card>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
              <div className="w-24 h-24 rounded-3xl bg-muted/20 flex items-center justify-center text-muted-foreground/30 mb-6">
                <Mail size={48} />
              </div>
              <h3 className="text-xl font-bold text-muted-foreground/50">Select a message to read</h3>
              <p className="text-muted-foreground/30 text-sm mt-2 max-w-xs">
                Your academic communications and notifications will appear here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default React.memo(Inbox);
