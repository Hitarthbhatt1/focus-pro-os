import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Bot, Mic, MicOff } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { cn } from '../lib/utils';
import { processAICommandStream } from '../services/geminiService';
import Markdown from 'react-markdown';

interface AiMentorWidgetProps {
  contextData: any;
}

export const AiMentorWidget = ({ contextData }: AiMentorWidgetProps) => {
  const [aiMentorInput, setAiMentorInput] = useState('');
  const [aiMentorChat, setAiMentorChat] = useState<{role: 'user' | 'ai', msg: string}[]>([]);
  const [isAiMentorThinking, setIsAiMentorThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  
  // Using explicit any to avoid TS errors for SpeechRecognition
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [aiMentorChat, isAiMentorThinking]);

  useEffect(() => {
    // Initialize speech recognition
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = true;

        recognitionRef.current.onresult = (event: any) => {
          let finalTranscript = '';
          let interimTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }
          
          if (finalTranscript) {
            setAiMentorInput(prev => prev + (prev ? ' ' : '') + finalTranscript);
          } else if (interimTranscript) {
            // Optional: You could show interim results somewhere
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          setIsListening(false);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const toggleListening = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setAiMentorInput('');
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleAiMentorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiMentorInput.trim() || isAiMentorThinking) return;
    
    const userMsg = aiMentorInput.trim();
    setAiMentorChat(prev => [...prev, { role: 'user', msg: userMsg }]);
    setAiMentorInput('');
    setIsAiMentorThinking(true);
    
    // Create an empty AI message initially to stream into
    setAiMentorChat(prev => [...prev, { role: 'ai', msg: '' }]);
    
    try {
      await processAICommandStream(
        userMsg,
        null, // no image
        aiMentorChat.map(c => ({ role: c.role === 'ai' ? 'assistant' : 'user', content: c.msg })),
        contextData,
        (textChunk) => {
          setAiMentorChat(prev => {
            const updated = [...prev];
            updated[updated.length - 1].msg += textChunk;
            return updated;
          });
        },
        (fullText, calls, grounding) => {
          setIsAiMentorThinking(false);
        },
        (err) => {
           console.error(err);
           setAiMentorChat(prev => {
             const updated = [...prev];
             if (!updated[updated.length - 1].msg) {
                updated[updated.length - 1].msg = "Sorry, I'm offline or encountered an error.";
             }
             return updated;
           });
           setIsAiMentorThinking(false);
        }
      );
    } catch (e) {
        setIsAiMentorThinking(false);
    }
  };

  return (
    <div className="p-6 pt-0 relative z-10 flex flex-col h-[350px]">
      <div 
        ref={chatContainerRef}
        className="bg-background/20 rounded-2xl p-4 border border-border/30 flex-1 overflow-y-auto mb-3 space-y-4 shadow-inner scrollbar-thin scrollbar-thumb-white/20"
      >
        {aiMentorChat.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-xs opacity-60 italic text-white/70">
            <Bot size={32} className="mb-2 opacity-50" />
            <p>I am your AI Mentor.</p>
            <p>Ask me about your progress, schedule, or need motivation to focus.</p>
          </div>
        ) : (
          aiMentorChat.map((chat, idx) => (
            <div key={idx} className={cn("flex", chat.role === 'user' ? 'justify-end' : 'justify-start')}>
              <div className={cn(
                "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm", 
                chat.role === 'user' 
                  ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                  : 'bg-white/10 backdrop-blur-md text-foreground rounded-tl-sm border border-white/10'
              )}>
                {chat.role === 'ai' ? (
                  <div className="markdown-body prose prose-invert prose-sm max-w-none text-white/90">
                    <Markdown>{chat.msg}</Markdown>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{chat.msg}</p>
                )}
              </div>
            </div>
          ))
        )}
        {isAiMentorThinking && (
          <div className="flex justify-start">
             <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl rounded-tl-sm px-4 py-3 text-sm flex gap-1.5 items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-white/60 animate-bounce"></span>
                <span className="w-1.5 h-1.5 rounded-full bg-white/60 animate-bounce" style={{animationDelay: '0.15s'}}></span>
                <span className="w-1.5 h-1.5 rounded-full bg-white/60 animate-bounce" style={{animationDelay: '0.3s'}}></span>
             </div>
          </div>
        )}
      </div>
      <form onSubmit={handleAiMentorSubmit} className="relative mt-auto">
        <Input 
           placeholder="Ask your AI Mentor..." 
           className="bg-background/40 border-border/50 text-white placeholder:text-white/40 h-14 pl-4 pr-24 rounded-xl focus-visible:ring-primary/50 text-base"
           value={aiMentorInput}
           onChange={e => setAiMentorInput(e.target.value)}
        />
        <div className="absolute right-1.5 top-1.5 flex gap-1">
          {recognitionRef.current && (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={cn("h-11 w-11 rounded-lg transition-colors", isListening ? "text-red-400 bg-red-500/10 hover:text-red-300 hover:bg-red-500/20" : "text-white/50 hover:text-white/80 hover:bg-white/10")}
              onClick={toggleListening}
              title="Voice Input"
            >
              {isListening ? <Mic size={20} className="animate-pulse" /> : <MicOff size={20} />}
            </Button>
          )}
          <Button 
             type="submit" 
             size="icon" 
             variant="ghost" 
             className="h-11 w-11 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded-lg transition-colors"
             disabled={isAiMentorThinking || !aiMentorInput.trim()}
          >
            <Sparkles size={20} />
          </Button>
        </div>
      </form>
    </div>
  );
};
