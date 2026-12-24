import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, Headphones, Send } from 'lucide-react';
import type { ChatMessage } from '../types';

interface SupportChatViewProps {
  messages: ChatMessage[];
  onBack: () => void;
  onSendMessage: (text: string) => void;
}

export function SupportChatView({ messages, onBack, onSendMessage }: SupportChatViewProps) {
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = text.trim();
    if (!cleaned) return;
    onSendMessage(cleaned);
    setText('');
  };

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#F4F7FC] flex flex-col pb-24 md:pb-6">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white border-b border-slate-100 h-14 px-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[15px] font-medium text-slate-800 hover:text-[#246BFD] cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-full bg-[#246BFD] text-white flex items-center justify-center shrink-0">
            <Headphones className="w-4 h-4" />
          </span>
          <span className="text-[16px] font-semibold text-slate-900 truncate">
            Customer Service
          </span>
        </div>

        <span className="w-12" />
      </div>

      {/* Chat Messages */}
      <div className="flex-1 px-4 py-4 max-w-2xl w-full mx-auto space-y-3 overflow-y-auto">
        <div className="bg-white rounded-[16px] p-4 text-center shadow-card-soft text-[13px] text-slate-500">
          Send a message below. Our support team replies directly from the admin panel in real time.
        </div>

        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[82%] rounded-[18px] px-4 py-2.5 text-[14px] leading-relaxed shadow-xs ${
                  isUser
                    ? 'bg-[#246BFD] text-white rounded-br-[6px]'
                    : 'bg-white text-slate-800 rounded-bl-[6px] border border-slate-100'
                }`}
              >
                {msg.text}
              </div>
              <span className="mt-1 px-1 text-[11px] text-slate-400">
                {isUser ? 'You' : 'Customer Service'} · {msg.createdAt}
              </span>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="sticky bottom-16 md:bottom-0 bg-white border-t border-slate-200/80 px-4 py-3"
      >
        <div className="max-w-2xl mx-auto flex items-center gap-2.5">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write your message..."
            className="flex-1 h-11 rounded-[12px] bg-[#F3F6FA] px-4 text-[14px] text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-[#246BFD]/30"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            aria-label="Send message"
            className="w-11 h-11 rounded-[12px] bg-[#246BFD] hover:bg-[#1A58DB] disabled:bg-slate-200 disabled:text-slate-400 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
