'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRole } from '@/context/role-context';
import { 
  Bot, 
  Send, 
  Database, 
  Code2, 
  Table as TableIcon, 
  BarChart3, 
  Sparkles, 
  ShieldAlert, 
  Copy, 
  Check, 
  RefreshCw,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  sql?: string;
  rows?: any[];
  chartData?: any[];
  source?: string;
  queryTimeMs?: number;
  timestamp: string;
}

const sampleQuestions = [
  "Which companies are below their EPR target?",
  "Which company generated the most plastic?",
  "Show pending collection requests",
  "What is the recycling rate of each company?",
  "Which products generate the most plastic?",
  "Give me a summary of Apex Consumer Care",
  "Compare EPR performance between companies",
  "What is the total plastic generated?",
  "Which companies need attention?"
];

function formatLineText(text: string) {
  // Strip raw HTML tags
  const clean = text.replace(/<[^>]*>/g, '');
  
  // Parse **bold** syntax
  const parts = clean.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx} className="font-extrabold text-slate-950 dark:text-white">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

export default function AiAnalystPage() {
  const { role, roleInfo } = useRole();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: `Hello! I am your **GreenLoop AI Data Analyst Bot**.\n\nConnected live to your **Snowflake Data Warehouse** (\`CIRCULARIQ.ML\` schema). Every query is dynamically executed on Snowflake using current data.\n\nHow can I assist your sustainability analytics today?`,
      timestamp: '12:00 PM'
    }
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [expandedSqlIds, setExpandedSqlIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isRoleAuthorized = ['SUPER_ADMIN', 'COMPANY_ADMIN', 'COMPLIANCE_OFFICER'].includes(role);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const toggleSql = (id: string) => {
    setExpandedSqlIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSendPrompt = async (promptToSend?: string) => {
    const text = promptToSend || inputPrompt;
    if (!text || !text.trim() || loading) return;

    const userMsgId = `user-${Date.now()}`;
    const userMessage: Message = {
      id: userMsgId,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputPrompt('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai-analyst', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: text.trim() })
      });

      if (res.ok) {
        const data = await res.json();
        const botMsgId = `bot-${Date.now()}`;
        const botMessage: Message = {
          id: botMsgId,
          sender: 'bot',
          text: data.answer || 'Query executed successfully on Snowflake.',
          sql: data.sql,
          rows: data.rows,
          chartData: data.chartData,
          source: data.source,
          queryTimeMs: data.queryTimeMs,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages((prev) => [...prev, botMessage]);
      } else {
        const errData = await res.json();
        const botMsgId = `bot-err-${Date.now()}`;
        const errMessage: Message = {
          id: botMsgId,
          sender: 'bot',
          text: `⚠️ **Execution Notice:** ${errData.error || 'Failed to process request.'}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages((prev) => [...prev, errMessage]);
      }
    } catch (e: any) {
      const botMsgId = `bot-err-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: botMsgId,
          sender: 'bot',
          text: `⚠️ **Network Error:** Could not reach AI service. (${e.message})`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isRoleAuthorized) {
    return (
      <div className="enterprise-panel p-8 rounded-2xl max-w-xl mx-auto my-12 text-center space-y-4">
        <div className="w-12 h-12 bg-rose-500/10 text-rose-500 rounded-2xl flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">AI Data Analyst Access Restricted</h2>
        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
          The Snowflake AI Analyst chatbot is reserved for **Super Admins**, **Company Admins**, and **Compliance Officers**.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-6.5rem)] space-y-4">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 shrink-0">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Bot className="w-6 h-6 text-blue-500" /> AI Data Analyst Bot
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
            Natural language analytics engine querying live **Snowflake Data Warehouse** (\`CIRCULARIQ.ML\` schema).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5">
            <Database className="w-4 h-4 text-blue-500" /> Snowflake ML: Live Connected
          </span>
        </div>
      </div>

      {/* Main Chat Body */}
      <div className="flex-1 enterprise-panel p-4 rounded-2xl flex flex-col justify-between overflow-hidden">
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'bot' && (
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[85%] space-y-3 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                {/* Text Bubble */}
                <div
                  className={`p-4 rounded-2xl text-xs space-y-2 leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white font-medium rounded-tr-none shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-900/90 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-tl-none'
                  }`}
                >
                  <div className="whitespace-pre-wrap font-sans space-y-1.5">
                    {msg.text.split('\n').filter(line => line.trim().length > 0).map((line, lIdx) => {
                      const trimmed = line.trim();
                      const isBullet = trimmed.startsWith('•') || trimmed.startsWith('*') || trimmed.startsWith('-');
                      const lineContent = isBullet ? trimmed.replace(/^[•*-]\s*/, '') : line;

                      if (isBullet) {
                        return (
                          <div key={lIdx} className="flex items-start gap-2 ml-1 my-0.5">
                            <span className="text-blue-500 font-bold shrink-0 mt-0.5">•</span>
                            <div className="leading-snug">{formatLineText(lineContent)}</div>
                          </div>
                        );
                      }
                      return <p key={lIdx} className="leading-relaxed">{formatLineText(line)}</p>;
                    })}
                  </div>

                  <div className="flex items-center justify-between text-[10px] opacity-75 pt-1">
                    <span suppressHydrationWarning>{msg.timestamp}</span>
                    {msg.queryTimeMs !== undefined && (
                      <span className="font-mono text-[9px] bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-700 dark:text-slate-300">
                        Snowflake Live • {msg.queryTimeMs} ms
                      </span>
                    )}
                  </div>
                </div>

                {/* Optional "View SQL" Toggle */}
                {msg.sql && (
                  <div className="space-y-2 text-xs">
                    <button
                      onClick={() => toggleSql(msg.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-mono font-bold text-[11px] border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors"
                    >
                      <Code2 className="w-3.5 h-3.5 text-blue-500" />
                      {expandedSqlIds[msg.id] ? 'Hide Generated SQL' : 'View Generated SQL'}
                      {expandedSqlIds[msg.id] ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    {expandedSqlIds[msg.id] && (
                      <div className="bg-slate-950 text-emerald-400 p-3 rounded-xl font-mono text-[11px] border border-slate-800 space-y-2 relative animate-in fade-in duration-150">
                        <div className="flex items-center justify-between text-[10px] text-slate-400 border-b border-slate-800 pb-1.5">
                          <span className="flex items-center gap-1 font-bold text-slate-300">
                            <Sparkles className="w-3 h-3 text-amber-400" /> Groq Executed SQL (Snowflake Target)
                          </span>
                          <button
                            onClick={() => copyToClipboard(msg.sql!, msg.id)}
                            className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                          >
                            {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            {copiedId === msg.id ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                        <pre className="overflow-x-auto whitespace-pre-wrap">{msg.sql}</pre>
                      </div>
                    )}
                  </div>
                )}

                {/* Optional Chart Preview */}
                {msg.chartData && msg.chartData.length > 0 && (
                  <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                    <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 text-[11px]">
                      <BarChart3 className="w-3.5 h-3.5 text-blue-500" /> Visualizer Preview
                    </span>
                    <div className="h-40 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={msg.chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                          <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} fontWeight={600} />
                          <YAxis stroke="#94a3b8" fontSize={9} fontWeight={600} />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', borderRadius: '8px', color: '#f8fafc', fontSize: '11px' }}
                            itemStyle={{ color: '#f8fafc', fontWeight: 600 }}
                          />
                          <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                            {msg.chartData.map((_, idx) => (
                              <Cell key={`cell-${idx}`} fill={['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'][idx % 5]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Optional Data Table Preview */}
                {msg.rows && msg.rows.length > 0 && (
                  <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                    <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 text-[11px]">
                      <TableIcon className="w-3.5 h-3.5 text-emerald-500" /> Snowflake Result Table ({msg.rows.length} rows)
                    </span>
                    <div className="overflow-x-auto max-h-48 border border-slate-200 dark:border-slate-800 rounded-lg">
                      <table className="w-full text-left text-[11px]">
                        <thead className="bg-slate-200 dark:bg-slate-950 text-slate-700 dark:text-slate-300 font-bold uppercase text-[9px] sticky top-0">
                          <tr>
                            {Object.keys(msg.rows[0]).map((col) => (
                              <th key={col} className="py-2 px-3">{col}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                          {msg.rows.slice(0, 10).map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors font-mono">
                              {Object.values(row).map((val: any, cIdx) => (
                                <td key={cIdx} className="py-1.5 px-3 whitespace-nowrap">{String(val ?? '')}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-slate-100 dark:bg-slate-900/90 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl rounded-tl-none text-xs flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
                <span className="font-semibold text-slate-600 dark:text-slate-400">Querying live Snowflake Data Warehouse...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Sample Prompt Chips */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
            Suggested Snowflake Queries
          </p>
          <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
            {sampleQuestions.map((q) => (
              <button
                key={q}
                onClick={() => handleSendPrompt(q)}
                disabled={loading}
                className="text-[11px] bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer text-left font-medium disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendPrompt();
            }}
            className="flex items-center gap-2 pt-2"
          >
            <input
              type="text"
              placeholder="Ask a question about your live Snowflake EPR database..."
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              disabled={loading}
              className="flex-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-500 font-medium"
            />
            <button
              type="submit"
              disabled={loading || !inputPrompt.trim()}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Send className="w-3.5 h-3.5" /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
