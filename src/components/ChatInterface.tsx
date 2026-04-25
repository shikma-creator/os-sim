'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Patient } from '@/lib/patients';
import { Message, FeedbackResult } from '@/lib/types';
import { saveSession, getApiKey, getStudentInfo } from '@/lib/storage';
import FeedbackPanel from './FeedbackPanel';

interface Props {
  patient: Patient;
  initialMessages?: Message[];
  onBack: () => void;
}

// Parses **bold** as spoken words and (text) as body-language actions
function parsedMessage(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /\*\*(.*?)\*\*|\(([^)]+)\)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<span key={key++}>{text.slice(lastIndex, match.index)}</span>);
    }
    if (match[1] !== undefined) {
      parts.push(<strong key={key++}>{match[1]}</strong>);
    } else if (match[2] !== undefined) {
      parts.push(
        <span key={key++} className="text-blue-500 italic text-xs">
          ({match[2]})
        </span>
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(<span key={key++}>{text.slice(lastIndex)}</span>);
  }

  return parts.length > 0 ? parts : [<span key={0}>{text}</span>];
}

export default function ChatInterface({ patient, initialMessages = [], onBack }: Props) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [hintLoading, setHintLoading] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackResult | null>(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [sessionStart] = useState(Date.now());
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [listening, setListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  const apiKey = getApiKey();
  const student = getStudentInfo();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, hint]);

  const persistSession = useCallback(
    (msgs: Message[]) => {
      saveSession({ patientId: patient.id, messages: msgs, startedAt: sessionStart });
    },
    [patient.id, sessionStart]
  );

  const sendMessage = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;

    const userMsg: Message = { role: 'user', content, timestamp: Date.now() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setHint(null);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: patient.id,
          messages: newMessages,
          apiKey,
          studentName: student?.name ?? null,
          studentGender: student?.gender ?? null,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const assistantMsg: Message = {
        role: 'assistant',
        content: data.message,
        timestamp: Date.now(),
      };
      const finalMessages = [...newMessages, assistantMsg];
      setMessages(finalMessages);
      persistSession(finalMessages);

      if (voiceEnabled && 'speechSynthesis' in window) {
        const plainText = data.message.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\(([^)]+)\)/g, '');
        const utt = new SpeechSynthesisUtterance(plainText);
        utt.lang = 'he-IL';
        utt.rate = 0.9;
        window.speechSynthesis.speak(utt);
      }
    } catch {
      const errorMsg: Message = {
        role: 'assistant',
        content: '⚠️ שגיאה בקבלת תשובה. אנא בדוק את מפתח ה-API.',
        timestamp: Date.now(),
      };
      setMessages([...newMessages, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const requestHint = async () => {
    if (hintLoading || messages.length < 2) return;
    setHintLoading(true);
    try {
      const res = await fetch('/api/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId: patient.id, messages, apiKey }),
      });
      const data = await res.json();
      setHint(data.hint ?? 'לא נמצאה הדרכה כרגע.');
    } catch {
      setHint('שגיאה בקבלת הדרכה.');
    } finally {
      setHintLoading(false);
    }
  };

  const requestFeedback = async () => {
    if (feedbackLoading || messages.length < 4) return;
    setFeedbackLoading(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId: patient.id, messages, apiKey }),
      });
      const data = await res.json();
      if (data.feedback) setFeedback(data.feedback);
    } catch {
      alert('שגיאה בקבלת משוב. אנא נסה שוב.');
    } finally {
      setFeedbackLoading(false);
    }
  };

  const toggleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('הדפדפן שלך אינו תומך בזיהוי קול. נסה Chrome.');
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) return;
    const recognition = new SR();
    recognition.lang = 'he-IL';
    recognition.continuous = false;
    recognition.interimResults = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setInput((prev) => prev + transcript);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const studentLabel = student
    ? student.gender === 'female' ? student.name : student.name
    : 'סטודנט';

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Feedback Loading Overlay */}
      {feedbackLoading && (
        <div className="fixed inset-0 bg-blue-900/75 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl px-10 py-10 text-center max-w-sm mx-4">
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
              <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center text-2xl">📊</div>
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">מנתח את השיחה</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              מפיק משוב מקצועי ומפורט...
              <br />
              <span className="text-xs text-gray-400 mt-1 block">אנא המתן — תהליך זה עשוי לקחת כמה שניות</span>
            </p>
            <div className="flex justify-center gap-1.5 mt-5">
              {[0, 150, 300].map((delay) => (
                <div
                  key={delay}
                  className="w-2.5 h-2.5 bg-blue-400 rounded-full animate-bounce"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 shadow-sm">
        <button
          onClick={onBack}
          className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100 flex-shrink-0"
        >
          <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className={`${patient.avatarColor} text-white font-bold w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0`}>
          {patient.avatarInitials}
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="font-bold text-gray-800 text-base leading-tight">{patient.name}</h1>
          <p className="text-xs text-gray-400 truncate">{patient.referralReason}</p>
        </div>

        <button
          onClick={() => setVoiceEnabled(!voiceEnabled)}
          title={voiceEnabled ? 'כבה קריאת תשובות' : 'הפעל קריאת תשובות'}
          className={`p-2 rounded-lg transition-colors flex-shrink-0 ${voiceEnabled ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:bg-gray-100'}`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M12 6v12m0 0l-3-3m3 3l3-3M9 12H3m18 0h-6" />
          </svg>
        </button>

        {student && (
          <span className="text-xs text-gray-400 hidden sm:block flex-shrink-0">
            שלום, {studentLabel}
          </span>
        )}
      </div>

      {/* Context Banner */}
      <div className="bg-blue-50 border-b border-blue-100 px-4 py-2 text-xs text-blue-700 text-right">
        <span className="font-semibold">הקשר: </span>{patient.sessionContext}
      </div>

      {/* Action Buttons Bar */}
      <div className="bg-white border-b border-gray-100 px-4 py-3 flex gap-3 justify-end shadow-sm">
        <button
          onClick={requestHint}
          disabled={hintLoading || messages.length < 2}
          className="flex items-center gap-2 bg-amber-400 hover:bg-amber-500 active:bg-amber-600 text-amber-900 px-6 py-3 rounded-xl font-bold text-base shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="text-lg">💡</span>
          {hintLoading ? (
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-amber-800 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 bg-amber-800 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 bg-amber-800 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </span>
          ) : 'בקש הדרכה'}
        </button>

        <button
          onClick={requestFeedback}
          disabled={feedbackLoading || messages.length < 4}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white px-6 py-3 rounded-xl font-bold text-base shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="text-lg">📊</span>
          סיים וקבל משוב
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-12">
            <div className={`${patient.avatarColor} text-white text-3xl font-bold w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg`}>
              {patient.avatarInitials}
            </div>
            <p className="text-lg font-medium text-gray-500">הפגישה עם {patient.name} עומדת להתחיל</p>
            <p className="text-sm text-gray-400 mt-1">שלח/י את ההודעה הראשונה כדי להתחיל</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
            {msg.role !== 'user' && (
              <div className={`${patient.avatarColor} text-white text-sm font-bold w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ml-2 self-end`}>
                {patient.avatarInitials}
              </div>
            )}
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-md'
                  : 'bg-white text-gray-800 border border-gray-100 rounded-bl-md'
              }`}
            >
              {msg.role === 'assistant'
                ? parsedMessage(msg.content)
                : msg.content}
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mr-2 self-end text-xs text-blue-600 font-bold">
                {student?.name?.[0] ?? 'א'}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex justify-end">
            <div className={`${patient.avatarColor} text-white text-sm font-bold w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ml-2 self-end`}>
              {patient.avatarInitials}
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                {[0, 150, 300].map((delay) => (
                  <div
                    key={delay}
                    className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {hint && (
          <div className="bg-amber-50 border-2 border-amber-300 rounded-xl px-4 py-3 text-right text-sm text-amber-800 flex items-start gap-2">
            <span className="flex-shrink-0 text-lg mt-0.5">💡</span>
            <div className="flex-1">
              <span className="font-bold block text-xs text-amber-600 mb-1 uppercase tracking-wide">הדרכת המדריך</span>
              {hint}
            </div>
            <button onClick={() => setHint(null)} className="text-amber-400 hover:text-amber-600 flex-shrink-0 text-lg leading-none">✕</button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-3">
        <div className="flex gap-2 items-end">
          <button
            onClick={toggleVoiceInput}
            className={`p-3 rounded-xl transition-colors flex-shrink-0 ${
              listening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
            title="דיבור לטקסט"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          </button>

          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`כתוב/י מה תאמר/י ל${patient.name}...`}
            rows={1}
            className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-400 resize-none leading-relaxed"
            style={{ maxHeight: '120px' }}
            onInput={(e) => {
              const el = e.currentTarget;
              el.style.height = 'auto';
              el.style.height = `${el.scrollHeight}px`;
            }}
          />

          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white p-3 rounded-xl transition-colors flex-shrink-0"
          >
            <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-1.5 text-right">Enter לשליחה • Shift+Enter לשורה חדשה</p>
      </div>

      {feedback && (
        <FeedbackPanel
          feedback={feedback}
          patientName={patient.name}
          onClose={() => setFeedback(null)}
          onNewSession={onBack}
        />
      )}
    </div>
  );
}
