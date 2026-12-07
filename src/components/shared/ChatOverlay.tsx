import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, Send, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ThemeToggleButton } from './FloatingControls';

export const ChatOverlay: React.FC = () => {
  const { activeChat, setActiveChat, chats, sendChatMessage, portal } = useStore();
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat, chats]);

  if (!activeChat) return null;

  const messages = chats[activeChat] || [];

  const meta = {
    ai: {
      title: 'Big D. AI',
      subtitle: 'Menu, points, stores and orders',
      badge: null as string | null,
      initials: 'BD',
      placeholder: 'Ask about the menu or your order',
      chips: ["What's good today?", 'My points', 'Store hours'],
    },
    hr: {
      title: 'HR Team',
      subtitle:
        portal === 'admin'
          ? 'Online · 3 leave requests pending'
          : 'Online · replies within 15 min',
      badge: 'Company rules & policies',
      initials: 'HR',
      placeholder: portal === 'admin' ? 'Message HR Team' : 'Type your message',
      chips:
        portal === 'admin'
          ? ['Leave requests', 'Overtime flags', 'Policy update']
          : ['Leave policy', 'Overtime rules', 'Uniform & dress code', 'Break times'],
    },
    manager: {
      title: 'Branch Manager',
      subtitle: 'Online · Santa Rosa Hub',
      badge: 'Orders & management',
      initials: 'BM',
      placeholder: 'Type your message',
      chips: ['Change an order', 'Item sold out', 'Customer concern', 'Rider delay'],
    },
    'staff-group': {
      title: 'Staffs group chat',
      subtitle: '27 members · 11 on shift now',
      badge: 'Admin · can pin',
      initials: 'SG',
      placeholder: 'Message the whole team',
      chips: ['Announce to all', 'Pin message', 'Mute 1 hour', 'Add member'],
    },
  }[activeChat];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendChatMessage(activeChat, draft);
    setDraft('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-end justify-center md:justify-end bg-black/55 md:bg-black/35 backdrop-blur-[2px] md:p-6"
      onClick={() => setActiveChat(null)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full h-full md:h-[600px] md:max-h-[85vh] md:w-[420px] md:rounded-3xl bd-card shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        {activeChat === 'ai' ? (
          <div className="px-5 py-4 bg-[#18181f] border-b border-amber-400/25 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveChat(null)}
                className="md:hidden p-1 -ml-1 text-zinc-300 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div>
                <h3 className="font-display text-lg font-extrabold text-amber-400">
                  {meta.title}
                </h3>
                <p className="text-xs text-zinc-300">{meta.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="md:hidden">
                <ThemeToggleButton mobileCircleOnly />
              </div>
              <button
                type="button"
                onClick={() => setActiveChat(null)}
                className="hidden md:flex p-1.5 rounded-full hover:bg-white/10 text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="px-4 sm:px-5 py-3.5 border-b bd-divider flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setActiveChat(null)}
                className="md:hidden p-1 -ml-1 bd-text-muted cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {activeChat === 'staff-group' ? (
                <div className="flex -space-x-2 shrink-0">
                  <span className="w-8 h-8 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-[var(--bd-surface)]">
                    RS
                  </span>
                  <span className="hidden sm:flex w-8 h-8 rounded-full bg-zinc-700 text-white text-[11px] font-bold items-center justify-center ring-2 ring-[var(--bd-surface)]">
                    DP
                  </span>
                  <span className="hidden sm:flex w-8 h-8 rounded-full bg-amber-500 text-zinc-950 text-[11px] font-bold items-center justify-center ring-2 ring-[var(--bd-surface)]">
                    ML
                  </span>
                </div>
              ) : (
                <div className="w-10 h-10 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-400 font-bold text-xs flex items-center justify-center shrink-0">
                  {meta.initials}
                </div>
              )}

              <div className="min-w-0">
                <h3 className="font-display font-bold text-base truncate">{meta.title}</h3>
                <p className="text-xs bd-text-muted flex items-center gap-1.5 truncate">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                  <span className="truncate">{meta.subtitle}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {meta.badge && (
                <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold bd-badge-amber">
                  {meta.badge}
                </span>
              )}
              <div className="md:hidden">
                <ThemeToggleButton mobileCircleOnly />
              </div>
              <button
                type="button"
                onClick={() => setActiveChat(null)}
                className="hidden md:flex p-1.5 rounded-full bd-inset bd-text-muted hover:text-amber-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Pinned Group Banner */}
        {activeChat === 'staff-group' && (
          <div className="mx-4 mt-3 px-3.5 py-2 rounded-xl bd-badge-emerald text-xs font-medium">
            <strong className="mr-1.5">Pinned</strong> Oct 12 · Cash drawer count at 9 PM close, every Big D. hub.
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {activeChat === 'staff-group' && (
            <p className="text-center text-[11px] bd-text-muted py-1">Today · Monday</p>
          )}

          {messages.map((m) => {
            const isMe = m.sender === 'me';
            return (
              <div
                key={m.id}
                className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                {!isMe && m.senderInitials && (
                  <span className="hidden sm:flex w-7 h-7 rounded-full bg-amber-400/20 text-amber-400 text-[10px] font-bold items-center justify-center shrink-0">
                    {m.senderInitials}
                  </span>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    isMe
                      ? 'bg-amber-400 text-zinc-950 font-medium rounded-br-md'
                      : 'bd-inset rounded-bl-md'
                  }`}
                >
                  {!isMe && m.senderName && (
                    <p className="text-xs font-bold mb-1">
                      <span>{m.senderName}</span>{' '}
                      <span className="font-normal bd-text-muted">{m.senderMeta}</span>
                    </p>
                  )}
                  <p>{m.text}</p>
                  {activeChat !== 'ai' && (
                    <p
                      className={`text-[10px] mt-1 ${
                        isMe ? 'text-zinc-800/80 text-right' : 'bd-text-muted'
                      }`}
                    >
                      {m.time}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Quick Reply Chips */}
        <div className="px-4 pb-2.5 flex flex-wrap gap-2">
          {meta.chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => sendChatMessage(activeChat, chip)}
              className="px-3 py-1.5 rounded-full text-xs font-medium bd-pill cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-3.5 border-t bd-divider flex items-center gap-2.5"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={meta.placeholder}
            className="flex-1 bd-input rounded-full px-4 py-2.5 text-sm"
          />
          {activeChat === 'ai' ? (
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bd-btn-primary text-sm cursor-pointer"
            >
              Send
            </button>
          ) : (
            <button
              type="submit"
              className="w-10 h-10 rounded-full bd-btn-primary flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
