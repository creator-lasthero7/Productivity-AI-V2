import React, { useState, useRef, useEffect } from 'react';
import PageHeader from '../components/layout/PageHeader.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function AIPage() {
  const { tasks, habits, addTask } = useApp();
  const [messages, setMessages] = useState([
    { id: 1, sender: 'ai', text: 'Hello! I am your AI Productivity Coach. Ask me to create tasks, organize your day, or summarize your goals!' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Voice speech-to-text dictation
  const toggleVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }
    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setInput(prev => prev ? `${prev} ${text}` : text);
    };
    recognition.start();
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { id: Date.now(), sender: 'user', text: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    const currentPrompt = input;
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: currentPrompt, tasks, habits })
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, { id: Date.now(), sender: 'ai', text: data.reply }]);

        if (data.action?.type === 'CREATE_TASK' && data.action.payload) {
          addTask(data.action.payload);
        }
      } else {
        setMessages(prev => [...prev, { id: Date.now(), sender: 'ai', text: "✨ Task noted! Add your NVIDIA_API_KEY to unlock LLM responses." }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { id: Date.now(), sender: 'ai', text: `✨ I noted your prompt: "${currentPrompt}". Keep up the great focus!` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-content page-enter" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      <PageHeader title="AI Productivity Assistant 🤖" />

      {/* Chat Messages */}
      <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 'var(--space-4)' }}>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', paddingRight: '4px' }}>
          {messages.map((m) => (
            <div
              key={m.id}
              style={{
                alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '75%',
                padding: '12px 16px',
                borderRadius: m.sender === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                background: m.sender === 'user' ? 'var(--gradient-orange)' : 'var(--glass-panel-inner)',
                border: '1px solid var(--glass-border)',
                color: 'white',
                lineHeight: 1.5,
                fontSize: '0.9rem'
              }}
            >
              {m.text}
            </div>
          ))}
          {loading && (
            <div style={{ alignSelf: 'flex-start', padding: '12px 18px', borderRadius: '18px', background: 'rgba(97, 97, 255, 0.15)', border: '1px solid rgba(97, 97, 255, 0.4)', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, fontSize: '0.875rem' }}>
              <span style={{ animation: 'pulse 1s infinite alternate' }}>⚡</span>
              <span>AI is thinking & generating response...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            onClick={toggleVoice}
            style={{ background: isListening ? 'var(--accent-rose)' : undefined }}
            title="Speech-to-text voice dictation"
          >
            {isListening ? '🎙️' : '🎤'}
          </button>
          <input
            type="text"
            className="input"
            style={{ flex: 1 }}
            placeholder="Ask AI to create a task or plan your day..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            Send ➔
          </button>
        </form>
      </div>
    </div>
  );
}
