import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bot, Mic, MicOff, Send, X,
  Sparkles, Volume2, VolumeX,
  Paperclip, Database,
  Copy, Trash2, Timer, Lightbulb, Brain, ListTodo
} from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Badge } from './ui/badge';
import { LocalAIEngine, LocalEngineResponse, processStateless } from '../services/LocalAIEngine';
import { speakText } from '../services/geminiService';
import { cn } from '../lib/utils';
import { toast } from 'sonner';
import Markdown from 'react-markdown';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  image?: string;
  timestamp: Date;
  intent?: string;
  isOnlineResponse?: boolean;
  groundingUrls?: Array<{ uri: string; title: string }>;
}

interface AIAssistantProps {
  onAction: (response: LocalEngineResponse) => void;
  accentColor?: string;
  theme?: 'light' | 'dark';
  isOpen?: boolean;
  setIsOpen?: (open: boolean) => void;
  autoStartVoice?: boolean;
  contextData?: any;
  externalPrompt?: string | null;
  onExternalPromptHandled?: () => void;
}

const MessageBubble = React.memo(({ msg, onSpeak }: { msg: Message; onSpeak: (text: string) => void }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={cn(
        "flex flex-col max-w-[88%]",
        msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
      )}
    >
      {msg.image && (
        <div className="mb-2">
          <img
            src={msg.image}
            alt="User Upload"
            className="max-w-full h-auto rounded-2xl shadow-md border border-border/20 max-h-48 object-cover"
          />
        </div>
      )}
      <div
        className={cn(
          "p-4 rounded-[22px] text-sm leading-relaxed shadow-sm w-full overflow-hidden transition-all",
          msg.role === 'user'
            ? "bg-gradient-to-br from-primary to-primary/85 text-primary-foreground rounded-tr-[6px] font-medium shadow-primary/20"
            : "bg-gradient-to-br from-card to-muted/40 border border-border/50 text-foreground rounded-tl-[6px] font-normal shadow-sm backdrop-blur-md break-words"
        )}
      >
        {msg.role === 'assistant' ? (
          <div className="flex flex-col gap-3">
            <div className="prose prose-sm dark:prose-invert prose-p:leading-relaxed prose-headings:font-bold prose-headings:tracking-tight prose-a:text-primary max-w-none text-[14px] break-words">
              <Markdown>{msg.content}</Markdown>
            </div>
            {msg.groundingUrls && msg.groundingUrls.length > 0 && (
              <div className="mt-2 text-xs border-t border-border/20 pt-2.5 flex flex-col gap-1.5 opacity-90">
                <span className="font-bold text-[10px] tracking-widest uppercase text-muted-foreground flex items-center gap-1.5">
                  <Database size={11} /> Grounded Sources
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {msg.groundingUrls.map((url, idx) => (
                    <a
                      key={idx}
                      href={url.uri}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-medium bg-background/60 border border-border/40 rounded-lg hover:bg-muted px-2.5 py-1 truncate max-w-[180px] inline-flex items-center text-primary transition-all"
                      title={url.title}
                    >
                      {url.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          msg.content
        )}
      </div>
      <div className="flex items-center gap-2 mt-1.5 px-2">
        <span className="text-[10px] font-medium opacity-50 text-muted-foreground">
          {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
        {msg.role === 'assistant' && (
          <Badge
            variant="secondary"
            className={cn(
              "text-[8px] h-4 px-1.5 border-none uppercase tracking-widest font-black",
              msg.isOnlineResponse
                ? "bg-primary/15 text-primary"
                : "bg-indigo-500/15 text-indigo-400"
            )}
          >
            {msg.isOnlineResponse ? "Gemini AI" : "Academic Engine"}
          </Badge>
        )}
        {msg.role === 'assistant' && msg.content && (
          <>
            <button
              onClick={() => {
                navigator.clipboard.writeText(msg.content);
                toast.success("Copied to clipboard");
              }}
              className="text-muted-foreground/50 hover:text-primary transition-colors p-1 hover:bg-primary/10 rounded-md"
              title="Copy response"
            >
              <Copy size={12} />
            </button>
            <button
              onClick={() => onSpeak(msg.content)}
              className="text-muted-foreground/50 hover:text-primary transition-colors p-1 hover:bg-primary/10 rounded-md"
              title="Read aloud"
            >
              <Volume2 size={12} />
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
});

const AIAssistant = React.memo(({
  onAction,
  isOpen: externalIsOpen,
  setIsOpen: setExternalIsOpen,
  autoStartVoice,
  contextData,
  externalPrompt,
  onExternalPromptHandled
}: AIAssistantProps) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const setIsOpen = setExternalIsOpen || setInternalIsOpen;

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const engineRef = useRef(new LocalAIEngine());
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const sendMessageRef = useRef<(text?: string) => Promise<void>>(async () => {});

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "👋 I'm **Focus AI**, your academic tutor and workspace co-pilot.\n\nAsk me to **explain any subject**, **plan your day**, **create flashcards**, **add tasks**, or **start a Pomodoro timer**!",
      timestamp: new Date(),
      isOnlineResponse: true
    }
  ]);

  useEffect(() => {
    if (scrollRef.current) {
      const scrollArea = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollArea) {
        scrollArea.scrollTop = scrollArea.scrollHeight;
      }
    }
  }, [messages, isOpen, isLoading]);

  const speakNaturalText = useCallback(async (text: string) => {
    try {
      const blob = await speakText(text);
      if (blob) {
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.onended = () => URL.revokeObjectURL(url);
        await audio.play();
      }
    } catch {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(text.replace(/[#*_`~>-]/g, '').slice(0, 350)));
      }
    }
  }, []);

  const handleSendMessage = useCallback(async (overrideText?: string) => {
    const textToSend = (overrideText !== undefined ? overrideText : inputValue).trim();
    if (!textToSend && !attachedImage) return;

    const currentImage = attachedImage;
    setAttachedImage(null);
    if (overrideText === undefined) {
      setInputValue('');
    }

    const userMsg: Message = {
      role: 'user',
      content: textToSend || 'Analyze this study image',
      image: currentImage || undefined,
      timestamp: new Date()
    };

    const historySnapshot = messages.slice(-8).map(m => ({
      role: m.role,
      content: m.content
    }));

    setMessages(prev => [
      ...prev,
      userMsg,
      {
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        isOnlineResponse: true
      }
    ]);
    setIsLoading(true);

    let resolvedWithRealAI = false;
    let actionExecuted = false;

    // 1. Try real server-side Gemini 4 Hydrogen (SSE Streaming)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend || 'Analyze this attached image and extract key study takeaways.',
          history: historySnapshot,
          contextData: contextData || null,
          image: currentImage || undefined,
          stream: true
        })
      });

      const contentType = res.headers.get('content-type') || '';

      if (res.ok && contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = '';
        let buffer = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const jsonStr = trimmed.slice(5).trim();
            if (!jsonStr) continue;
            try {
              const event = JSON.parse(jsonStr);
              if (event.text) {
                resolvedWithRealAI = true;
                setIsLoading(false);
                accumulated += event.text;
                setMessages(prev => {
                  const next = [...prev];
                  const last = next[next.length - 1];
                  if (last && last.role === 'assistant') {
                    last.content = accumulated;
                    last.isOnlineResponse = true;
                  }
                  return next;
                });
              }
              if (event.done && event.actionIntent && event.actionIntent !== 'NONE') {
                actionExecuted = true;
                onAction({
                  message: accumulated,
                  actionIntent: event.actionIntent,
                  actionData: event.actionData
                });
              }
            } catch {
              // ignore malformed SSE chunk
            }
          }
        }

        if (resolvedWithRealAI) {
          setIsLoading(false);
          if (isSpeaking && accumulated) {
            speakNaturalText(accumulated);
          }
          if (!actionExecuted) {
            const localCheck = processStateless(textToSend, contextData);
            if (localCheck.actionIntent !== 'NONE') {
              onAction(localCheck);
            }
          }
        }
      } else if (res.ok) {
        const data = await res.json();
        if (data && data.message && !data.error) {
          resolvedWithRealAI = true;
          setIsLoading(false);

          const groundingUrls = Array.isArray(data.groundingUrls)
            ? data.groundingUrls
                .map((g: any) => g?.web)
                .filter((w: any) => w && w.uri)
                .map((w: any) => ({ uri: w.uri, title: w.title || w.uri }))
            : undefined;

          setMessages(prev => {
            const next = [...prev];
            const last = next[next.length - 1];
            if (last && last.role === 'assistant') {
              last.content = data.message;
              last.isOnlineResponse = true;
              last.groundingUrls = groundingUrls;
            }
            return next;
          });

          if (isSpeaking) {
            speakNaturalText(data.message);
          }

          if (data.actionIntent && data.actionIntent !== 'NONE') {
            onAction({
              message: data.message,
              actionIntent: data.actionIntent,
              actionData: data.actionData
            });
          } else {
            const localCheck = processStateless(textToSend, contextData);
            if (localCheck.actionIntent !== 'NONE') {
              onAction(localCheck);
            }
          }
        }
      }
    } catch (apiErr) {
      console.warn('Online AI route unavailable, using context-aware local engine:', apiErr);
    }

    // 2. Context-Aware Local Academic Engine Fallback
    if (!resolvedWithRealAI) {
      try {
        let streamContent = '';
        let isFirstChunk = true;

        await engineRef.current.processStream(
          textToSend || 'Summarize my workspace tasks',
          (chunk) => {
            setIsLoading(false);
            if (isFirstChunk) {
              streamContent = chunk;
              isFirstChunk = false;
            } else {
              streamContent += chunk;
            }
            setMessages(prev => {
              const next = [...prev];
              const last = next[next.length - 1];
              if (last && last.role === 'assistant') {
                last.content = streamContent;
                last.isOnlineResponse = false;
              }
              return next;
            });
          },
          (res) => {
            setIsLoading(false);
            if (isSpeaking) {
              speakNaturalText(res.message);
            }
            if (res.actionIntent !== 'NONE') {
              onAction(res);
            }
          },
          contextData
        );
      } catch (fallbackErr) {
        console.error('Local academic engine error:', fallbackErr);
        setIsLoading(false);
        setMessages(prev => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last && last.role === 'assistant') {
            last.content = "I encountered an error processing that request. Try asking me to plan your day, add a task, or explain a study topic!";
          }
          return next;
        });
      }
    }
  }, [inputValue, attachedImage, messages, contextData, isSpeaking, onAction, speakNaturalText]);

  useEffect(() => {
    sendMessageRef.current = handleSendMessage;
  }, [handleSendMessage]);

  // Handle prompts dispatched from the top header AI command bar
  useEffect(() => {
    if (externalPrompt && externalPrompt.trim()) {
      const promptToRun = externalPrompt.trim();
      if (onExternalPromptHandled) {
        onExternalPromptHandled();
      }
      sendMessageRef.current(promptToRun);
    }
  }, [externalPrompt, onExternalPromptHandled]);

  // Initialize Web Speech API for voice-to-text commands
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        setIsListening(false);
        if (transcript && transcript.trim()) {
          sendMessageRef.current(transcript.trim());
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };
      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = useCallback(() => {
    if (!recognitionRef.current) {
      toast.info('Voice recognition is not supported in this browser. Type your command below!');
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        toast.info('Listening... Speak your question or workspace command.');
      } catch {
        setIsListening(false);
      }
    }
  }, [isListening]);

  // Auto-start voice when triggered from top bar mic button
  useEffect(() => {
    if (isOpen && autoStartVoice && !isListening && recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch {
        // ignore if already started
      }
    }
  }, [isOpen, autoStartVoice]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 max-sm:left-4 z-[100] font-sans flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 24 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="mb-4 w-full flex justify-end sm:mb-5"
          >
            <Card className="w-full sm:w-[430px] h-[calc(100vh-110px)] sm:h-[640px] max-h-[820px] shadow-2xl border-primary/25 bg-background/95 flex flex-col overflow-hidden rounded-3xl border-2 backdrop-blur-xl">
              {/* Header */}
              <div className="p-4 sm:p-5 border-b border-border/40 bg-muted/30 backdrop-blur-md flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-xl flex items-center justify-center text-primary-foreground border shadow-sm transition-all',
                      isListening
                        ? 'bg-red-500 border-red-400 animate-pulse shadow-red-500/20'
                        : 'bg-primary border-primary/20'
                    )}
                  >
                    {isListening ? <Mic size={20} /> : <Bot size={20} />}
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold flex items-center gap-2">
                      Focus AI
                      <Badge variant="outline" className="text-[9px] h-4 px-1.5 border-primary/40 text-primary uppercase font-black">
                        Co-Pilot
                      </Badge>
                    </h3>
                    <p className="text-xs text-muted-foreground font-medium">
                      {isListening ? 'Listening to your voice...' : 'Academic Tutor & Workspace Actions'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      engineRef.current = new LocalAIEngine();
                      setMessages([
                        {
                          role: 'assistant',
                          content: 'Conversation reset! Ask me any study question or tell me what task, flashcard deck, or timer to set up.',
                          timestamp: new Date(),
                          isOnlineResponse: true
                        }
                      ]);
                      toast.success('AI conversation cleared');
                    }}
                    className="h-8 w-8 rounded-lg hover:bg-red-500/10 hover:text-red-500 text-muted-foreground"
                    title="Clear Conversation"
                  >
                    <Trash2 size={15} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      const next = !isSpeaking;
                      setIsSpeaking(next);
                      if (!next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                        window.speechSynthesis.cancel();
                      }
                      toast.info(next ? 'Auto voice read-aloud enabled' : 'Auto voice read-aloud muted');
                    }}
                    className={cn('h-8 w-8 rounded-lg', isSpeaking && 'text-primary bg-primary/10')}
                    title={isSpeaking ? 'Mute voice output' : 'Enable voice output'}
                  >
                    {isSpeaking ? <Volume2 size={15} /> : <VolumeX size={15} />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsOpen(false)}
                    className="h-8 w-8 rounded-lg hover:bg-muted"
                  >
                    <X size={17} />
                  </Button>
                </div>
              </div>

              {/* Chat Area */}
              <ScrollArea className="flex-1 p-5 overflow-x-hidden" ref={scrollRef}>
                <div className="space-y-5">
                  {messages.map((msg, idx) => (
                    msg.content ? (
                      <MessageBubble key={idx} msg={msg} onSpeak={speakNaturalText} />
                    ) : null
                  ))}
                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: -10 }}
                      className="flex flex-col max-w-[85%] mr-auto items-start"
                    >
                      <div className="px-4 py-3.5 rounded-2xl rounded-tl-[6px] bg-card border border-border/50 text-foreground shadow-sm flex items-center gap-3">
                        <div className="flex gap-1.5 items-center justify-center h-4">
                          <motion.span
                            animate={{ scale: [1, 1.25, 1], opacity: [0.4, 1, 0.4] }}
                            transition={{ repeat: Infinity, duration: 1, delay: 0 }}
                            className="w-1.5 h-1.5 rounded-full bg-primary"
                          />
                          <motion.span
                            animate={{ scale: [1, 1.25, 1], opacity: [0.4, 1, 0.4] }}
                            transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                            className="w-1.5 h-1.5 rounded-full bg-primary"
                          />
                          <motion.span
                            animate={{ scale: [1, 1.25, 1], opacity: [0.4, 1, 0.4] }}
                            transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                            className="w-1.5 h-1.5 rounded-full bg-primary"
                          />
                        </div>
                        <span className="text-xs text-muted-foreground font-medium">Focus AI is thinking...</span>
                      </div>
                    </motion.div>
                  )}
                  {isListening && (
                    <div className="flex gap-2 items-center text-red-500 animate-pulse px-2">
                      <Mic size={13} className="animate-bounce" />
                      <span className="text-[11px] font-bold uppercase tracking-wider">Listening... speak now</span>
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Input Area */}
              <div className="p-4 bg-background border-t border-border/40 space-y-3 relative z-10">
                {/* Quick Action Chips */}
                <div
                  className="flex items-center gap-1.5 overflow-x-auto pb-1 scroll-smooth"
                  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                  {[
                    { icon: <ListTodo size={13} />, label: 'Plan My Day', q: 'Plan my day based on my pending tasks and exams' },
                    { icon: <Brain size={13} />, label: 'Make Flashcards', q: 'Create flashcards on Calculus' },
                    { icon: <Timer size={13} />, label: '25m Timer', q: 'Start a 25 minute timer' },
                    { icon: <Lightbulb size={13} />, label: 'Teach Concept', q: 'Explain Dynamic Programming with a step-by-step example' }
                  ].map((chip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSendMessage(chip.q)}
                      disabled={isLoading}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted/60 hover:bg-primary/10 hover:text-primary border border-border/40 text-[11px] font-semibold text-muted-foreground transition-all cursor-pointer whitespace-nowrap"
                    >
                      {chip.icon}
                      <span>{chip.label}</span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 relative flex flex-col">
                    {attachedImage && (
                      <div className="absolute -top-14 left-0 bg-muted/90 backdrop-blur-sm border border-border p-1 rounded-xl shadow-lg flex items-start gap-2 z-10 w-fit">
                        <img src={attachedImage} alt="Attached" className="h-10 w-10 object-cover rounded-lg" />
                        <button
                          type="button"
                          onClick={() => setAttachedImage(null)}
                          className="text-muted-foreground hover:text-foreground absolute -top-1.5 -right-1.5 bg-background rounded-full shadow border border-border p-0.5"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    )}
                    <div className="relative w-full">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute left-1.5 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors z-10 rounded-full hover:bg-muted"
                        title="Attach study notes or diagram image"
                      >
                        <Paperclip size={16} />
                      </button>
                      <input
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        placeholder={isListening ? 'Listening...' : 'Ask anything or type a command...'}
                        className={cn(
                          'w-full bg-muted/40 hover:bg-muted/60 focus:bg-background border border-border/50 focus:border-primary/40 rounded-full h-11 pl-11 pr-20 text-sm transition-all outline-none placeholder:text-muted-foreground',
                          isListening && 'border-red-500/40 bg-red-500/5 text-red-500',
                          attachedImage && 'border-primary/40'
                        )}
                      />
                      <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={toggleListening}
                          className={cn(
                            'h-8 w-8 rounded-full transition-all',
                            isListening
                              ? 'text-red-500 bg-red-500/15 hover:bg-red-500/25'
                              : 'text-muted-foreground hover:text-foreground'
                          )}
                          title={isListening ? 'Stop voice input' : 'Speak to Focus AI'}
                        >
                          {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                        </Button>
                        <Button
                          type="button"
                          onClick={() => handleSendMessage()}
                          size="icon"
                          disabled={isLoading || (!inputValue.trim() && !attachedImage)}
                          className="h-8 w-8 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition-all"
                        >
                          <Send size={14} />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all relative overflow-hidden group',
          isOpen
            ? 'bg-red-500 shadow-red-500/20 text-white'
            : 'bg-primary text-primary-foreground shadow-primary/40'
        )}
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-50" />
        {isOpen ? (
          <X className="stroke-[2.5] relative z-10 w-6 h-6" />
        ) : (
          <motion.div
            className="relative z-10 flex items-center justify-center"
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Sparkles className="w-6 h-6" />
          </motion.div>
        )}
      </motion.button>
    </div>
  );
});

export default AIAssistant;
