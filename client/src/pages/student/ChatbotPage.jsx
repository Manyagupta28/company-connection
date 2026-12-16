import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Bot, Plus, Send, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout';
import api from '../../services/api';

const QUICK_PROMPTS = [
  'Give me a 2-week DSA & SQL placement revision plan.',
  'How should I answer "Tell me about yourself" in an HR round?',
  'What are the key concepts interviewers ask in DBMS & OOP?',
];

export default function ChatbotPage() {
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [jobContextId, setJobContextId] = useState('');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const loadConversations = async () => {
    const [cRes, jRes] = await Promise.all([api.get('/chat/conversations'), api.get('/jobs')]);
    const list = cRes.data.conversations || [];
    setConversations(list);
    setJobs(jRes.data.jobs || []);
    if (list[0] && !activeId) setActiveId(list[0]._id);
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      return;
    }
    api.get(`/chat/conversations/${activeId}`).then((res) => setMessages(res.data.messages || []));
  }, [activeId]);

  const startNewChat = async () => {
    const res = await api.post('/chat/conversations', { jobContextId: jobContextId || null });
    const conv = res.data.conversation;
    setConversations((prev) => [conv, ...prev]);
    setActiveId(conv._id);
    setMessages([]);
  };

  const deleteChat = async (id) => {
    await api.delete(`/chat/conversations/${id}`);
    const next = conversations.filter((c) => c._id !== id);
    setConversations(next);
    if (activeId === id) setActiveId(next[0]?._id || null);
    toast.success('Conversation deleted');
  };

  const sendMessage = async (textToSend) => {
    const text = (textToSend ?? input).trim();
    if (!text) return;

    let convId = activeId;
    if (!convId) {
      const res = await api.post('/chat/conversations', { jobContextId: jobContextId || null });
      convId = res.data.conversation._id;
      setConversations((prev) => [res.data.conversation, ...prev]);
      setActiveId(convId);
    }

    setSending(true);
    setInput('');
    try {
      const res = await api.post(`/chat/conversations/${convId}/messages`, { message: text });
      setMessages((prev) => [...prev, res.data.userMessage, res.data.assistantMessage]);
      loadConversations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <DashboardLayout title="AI Placement Chatbot" subtitle="Powered by Google Gemini — ask placement, DSA, HR, or job-specific doubts">
      <div className="grid lg:grid-cols-4 gap-5 h-[calc(100vh-11rem)]">
        {/* Sidebar History */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col gap-3 overflow-hidden">
          <select
            value={jobContextId}
            onChange={(e) => setJobContextId(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs"
          >
            <option value="">No specific job context</option>
            {jobs.map((j) => (
              <option key={j._id} value={j._id}>Context: {j.title}</option>
            ))}
          </select>

          <button
            onClick={startNewChat}
            className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <Plus className="h-4 w-4" /> New Chat
          </button>

          <div className="flex-1 overflow-y-auto space-y-1.5">
            {conversations.map((c) => (
              <div
                key={c._id}
                onClick={() => setActiveId(c._id)}
                className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between gap-2 ${
                  activeId === c._id
                    ? 'border-indigo-500/50 bg-indigo-500/15 text-white'
                    : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700'
                }`}
              >
                <span className="truncate">{c.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteChat(c._id);
                  }}
                  className="text-slate-500 hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-800 bg-slate-900/50 flex flex-col overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-950/60 text-[11px] text-amber-300/90">
            Disclaimer: AI responses are for preparation guidance only, may occasionally be inaccurate, and never guarantee placement.
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-4">
                <Bot className="h-10 w-10 text-indigo-400" />
                <h3 className="font-semibold">Ask your placement preparation question</h3>
                <div className="flex flex-wrap justify-center gap-2">
                  {QUICK_PROMPTS.map((qp) => (
                    <button
                      key={qp}
                      onClick={() => sendMessage(qp)}
                      className="px-3 py-2 rounded-xl border border-slate-700 bg-slate-950 hover:border-indigo-500/50 text-xs text-slate-300 text-left"
                    >
                      {qp}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div key={m._id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
                      m.sender === 'user'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-950 border border-slate-800 text-slate-200'
                    }`}
                  >
                    {m.message}
                  </div>
                </div>
              ))
            )}
            {sending && <p className="text-xs text-slate-400 animate-pulse">Gemini AI is thinking...</p>}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-slate-800 flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about DSA, HR answers, SQL, or a job description..."
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={sending}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm font-medium inline-flex items-center gap-1.5"
            >
              <Send className="h-4 w-4" /> Send
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

