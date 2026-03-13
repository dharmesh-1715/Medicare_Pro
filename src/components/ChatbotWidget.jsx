import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot, User, Minimize2 } from 'lucide-react';

const BOT_RESPONSES = [
  "I understand your concern. Our team of specialists is available to assist you. Would you like to schedule an appointment?",
  "Thank you for reaching out! For urgent medical matters, please contact our emergency line at +1 (800) MED-CARE.",
  "That's a great question. Based on your description, I recommend consulting with one of our specialists. Would you like me to help you find the right doctor?",
  "Our facility offers comprehensive care in cardiology, neurology, dermatology, and orthopedics. How can I direct you?",
  "I've noted your inquiry. A member of our care team will follow up with you shortly. Is there anything else I can help you with?",
  "For prescription refills, please contact your assigned doctor directly or visit our pharmacy department.",
  "Our clinic hours are Monday–Friday: 8am–7pm, Saturday: 9am–4pm. Would you like to book an appointment?",
];

export default function ChatbotWidget({ theme = 'patient' }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hello! I\'m MediBot, your virtual health assistant. How can I help you today? 🩺' }
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const sendMessage = () => {
    if (!input.trim()) return;
    const userMsg = { from: 'user', text: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      const reply = BOT_RESPONSES[Math.floor(Math.random() * BOT_RESPONSES.length)];
      setMessages(prev => [...prev, { from: 'bot', text: reply }]);
      setTyping(false);
    }, 1200 + Math.random() * 800);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const accent = theme === 'doctor' ? 'from-teal-500 to-teal-600' : 'from-primary-500 to-primary-600';
  const accentBtn = theme === 'doctor' ? 'bg-teal-500 hover:bg-teal-600' : 'bg-primary-500 hover:bg-primary-600';

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(!open)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-br ${accent} rounded-2xl shadow-lg hover:scale-110 transition-all duration-200 flex items-center justify-center`}
        title="Chat with MediBot"
      >
        {open ? <X className="w-6 h-6 text-white" /> : <MessageCircle className="w-6 h-6 text-white" />}
        {!open && <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full text-[9px] text-white flex items-center justify-center font-bold">1</span>}
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden animate-slide-up">
          {/* Header */}
          <div className={`bg-gradient-to-r ${accent} px-4 py-3 flex items-center gap-3`}>
            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-white">MediBot Assistant</p>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse-soft"></span>
                <p className="text-[11px] text-white/80">Online • Typically replies instantly</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white transition-colors">
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-72 scrollbar-thin bg-slate-50/50">
            {messages.map((msg, i) => (
              <div key={i} className={`flex items-end gap-2 ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.from === 'bot' && (
                  <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Bot className="w-3.5 h-3.5 text-primary-600" />
                  </div>
                )}
                <div className={msg.from === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'}>
                  {msg.text}
                </div>
                {msg.from === 'user' && (
                  <div className="w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-3.5 h-3.5 text-slate-500" />
                  </div>
                )}
              </div>
            ))}
            {typing && (
              <div className="flex items-end gap-2">
                <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-primary-600" />
                </div>
                <div className="chat-bubble-bot">
                  <span className="flex gap-1 items-center">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-slate-100 bg-white flex gap-2">
            <input
              className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 bg-slate-50"
              placeholder="Type a message..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
            />
            <button
              onClick={sendMessage}
              className={`${accentBtn} text-white w-9 h-9 rounded-xl flex items-center justify-center transition-colors flex-shrink-0`}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
