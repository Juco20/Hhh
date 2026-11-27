import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bot, 
  Send, 
  ShieldAlert, 
  Zap, 
  MessageSquare, 
  RefreshCcw, 
  Terminal,
  Cpu,
  BrainCircuit,
  Lock,
  ChevronRight
} from 'lucide-react';
import { cn } from '../lib/utils';
import Markdown from 'react-markdown';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

interface AISecurityAdvisorProps {
  language: string;
  theme: 'dark' | 'light';
  onNotify: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

export const AISecurityAdvisor: React.FC<AISecurityAdvisorProps> = ({ 
  language, 
  theme,
  onNotify 
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: language === 'fr' 
        ? "Bonjour ! Je suis le Moteur JUCO IA. Comment puis-je vous aider dans vos opérations de sécurité aujourd'hui ?" 
        : "Hello! I am the JUCO AI Engine. How can I assist you with your security operations today?",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: input,
          history: messages.map(m => ({ role: m.role, parts: [{ text: m.content }] }))
        }),
      });

      if (!response.ok) throw new Error('API Error');

      const data = await response.json();
      
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.response,
        timestamp: Date.now()
      }]);
    } catch (error) {
      onNotify('Erreur de connexion avec le Moteur IA', 'error');
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: language === 'fr' 
          ? "Désolé, j'ai rencontré un problème technique. Veuillez réessayer." 
          : "Sorry, I encountered a technical issue. Please try again.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = language === 'fr' ? [
    "Analyse des menaces Zero-Day",
    "Meilleures pratiques MFA",
    "Durcissement des serveurs Linux",
    "Audit de conformité SOC2"
  ] : [
    "Zero-Day threat analysis",
    "MFA best practices",
    "Linux server hardening",
    "SOC2 compliance audit"
  ];

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-180px)] flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className={cn("text-3xl font-black uppercase tracking-tighter italic flex items-center gap-3",
            theme === 'dark' ? "text-white" : "text-slate-900")}>
            <div className="p-2 bg-blue-600 rounded-xl shadow-lg shadow-blue-600/20">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            AI Security Advisor
          </h2>
          <p className="text-blue-500 text-[10px] font-black uppercase tracking-[0.3em] mt-1 ml-14">
            JUCO Core Intelligence Engine
          </p>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={() => setMessages(messages.slice(0, 1))}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-black text-slate-400 uppercase tracking-widest transition-all"
          >
            <RefreshCcw className="w-3 h-3" />
            Reset Data
          </button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
        {/* Chat Main Area */}
        <div className={cn(
          "lg:col-span-3 flex flex-col rounded-[2rem] border overflow-hidden relative",
          theme === 'dark' ? "bg-slate-950/50 border-white/5" : "bg-white border-slate-200 shadow-2xl"
        )}>
          {/* Messages Container */}
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar scroll-smooth"
          >
            <AnimatePresence mode="popLayout">
              {messages.map((msg, idx) => (
                <motion.div
                  key={msg.timestamp + idx}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={cn(
                    "flex gap-4 max-w-[85%]",
                    msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-2xl shrink-0 flex items-center justify-center",
                    msg.role === 'assistant' 
                      ? "bg-blue-600 shadow-lg shadow-blue-600/20" 
                      : "bg-slate-800 border border-white/10 shadow-lg"
                  )}>
                    {msg.role === 'assistant' ? <Bot className="w-6 h-6 text-white" /> : <Terminal className="w-5 h-5 text-cyan-500" />}
                  </div>
                  
                  <div className={cn(
                    "p-4 rounded-3xl text-sm leading-relaxed",
                    msg.role === 'assistant' 
                      ? (theme === 'dark' ? "bg-white/5 text-slate-300" : "bg-slate-100 text-slate-700")
                      : "bg-blue-600 text-white shadow-xl shadow-blue-600/20"
                  )}>
                    <div className="prose prose-invert prose-xs max-w-none">
                      <Markdown>{msg.content}</Markdown>
                    </div>
                    <div className={cn(
                      "text-[9px] mt-2 font-mono opacity-40 uppercase tracking-widest",
                      msg.role === 'user' ? "text-right" : ""
                    )}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-4"
                >
                  <div className="w-10 h-10 rounded-2xl bg-blue-600 shrink-0 flex items-center justify-center animate-pulse">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                  <div className={cn(
                    "p-4 rounded-3xl flex gap-1 items-center",
                    theme === 'dark' ? "bg-white/5" : "bg-slate-100"
                  )}>
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Input Area */}
          <div className={cn(
            "p-4 border-t",
            theme === 'dark' ? "bg-slate-900/50 border-white/5" : "bg-slate-50 border-slate-200"
          )}>
            <div className="relative group">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={language === 'fr' ? "Posez une question technique..." : "Ask a technical question..."}
                className={cn(
                  "w-full bg-slate-950 border border-white/5 rounded-2xl py-4 pl-6 pr-16 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-600/50 transition-all",
                  theme === 'light' ? "bg-white border-slate-200 text-slate-900" : ""
                )}
              />
              <button 
                onClick={handleSend}
                disabled={isLoading}
                className="absolute right-3 top-2.5 p-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2 mt-4">
              {suggestions.map(s => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  className="px-3 py-1 bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 rounded-lg text-[9px] font-bold text-slate-400 uppercase tracking-widest transition-all"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Info Sidebar */}
        <div className="hidden lg:flex flex-col gap-6">
          {/* Status Card */}
          <div className={cn(
            "p-6 rounded-[2rem] border relative overflow-hidden",
            theme === 'dark' ? "bg-slate-950/50 border-white/5" : "bg-white border-slate-200 shadow-xl"
          )}>
            <div className="absolute top-0 right-0 p-8 opacity-10 blur-xl scale-150">
              <Cpu className="w-20 h-20 text-blue-500" />
            </div>
            
            <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Engine Logic</h5>
            <div className="space-y-4 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                <span className="text-[11px] font-bold text-white">Quantum Process Active</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                <span className="text-[11px] font-bold text-white">Neural Net v4.2 Stable</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shadow-[0_0_8px_#3b82f6]" />
                <span className="text-[11px] font-bold text-white">Knowledge Syncing...</span>
              </div>
            </div>
          </div>

          {/* Capabilities */}
          <div className={cn(
            "p-6 rounded-[2rem] border flex-1 space-y-6",
            theme === 'dark' ? "bg-slate-950/50 border-white/5" : "bg-white border-slate-200 shadow-xl"
          )}>
            <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Agent Skills</h5>
            
            <div className="space-y-5">
              {[
                { icon: Lock, label: 'Encryption Analysis', color: 'text-blue-500' },
                { icon: ShieldAlert, label: 'Threat Triage', color: 'text-amber-500' },
                { icon: Zap, label: 'Response Strategy', color: 'text-purple-500' },
                { icon: Cpu, label: 'System Hardening', color: 'text-emerald-500' }
              ].map(skill => (
                <div key={skill.label} className="group cursor-default">
                  <div className="flex items-center gap-3 mb-2">
                    <skill.icon className={cn("w-4 h-4", skill.color)} />
                    <span className="text-[11px] font-black text-slate-300 uppercase tracking-tight group-hover:text-white transition-colors">
                      {skill.label}
                    </span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse' }}
                      className={cn("h-full opacity-50", skill.color.replace('text', 'bg'))}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl">
              <p className="text-[9px] text-blue-400 font-bold leading-relaxed italic">
                "JUCO IA utilise l'intelligence collective et des modèles de langage avancés pour fournir des conseils en temps réel basés sur l'état actuel de votre infrastructure."
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
