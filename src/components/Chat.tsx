/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Player, ChatMessage } from '../types';
import { Send, Lock, Eye, AlertCircle } from 'lucide-react';

interface ChatProps {
  messages: Record<string, ChatMessage>;
  players: Record<string, Player>;
  myPlayerId: string;
  onSendMessage: (text: string, toId: string | null, isPrivate: boolean) => void;
  gameLog: string[];
  onInterceptCheat: (input: string) => Promise<boolean>;
}

export const Chat: React.FC<ChatProps> = ({
  messages,
  players,
  myPlayerId,
  onSendMessage,
  gameLog,
  onInterceptCheat
}) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'log'>('chat');
  const [text, setText] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeTab]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [gameLog, activeTab]);

  const activePlayers = (Object.values(players) as Player[]).filter(p => !p.isBankrupt && p.id !== myPlayerId);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setText(value);

    // Show mention autocomplete dropdown if text ends or contains @
    if (value.endsWith('@')) {
      setShowMentions(true);
    } else if (!value.includes('@')) {
      setShowMentions(false);
    }
  };

  const selectMention = (player: Player) => {
    // Replace trailing @ with `@Nickname `
    const index = text.lastIndexOf('@');
    const newText = text.slice(0, index) + `@${player.nickname} `;
    setText(newText);
    setShowMentions(false);
  };

  const handleSend = async () => {
    if (!text.trim()) return;

    // Check for Cheat Codes first!
    const isCheat = await onInterceptCheat(text);
    if (isCheat) {
      setText('');
      return;
    }

    let isPrivate = false;
    let toId: string | null = null;

    // Parse for @mention
    const mentionMatch = text.match(/^@([^\s]+)\s+(.+)$/);
    if (mentionMatch) {
      const mentionNickname = mentionMatch[1];
      const messageContent = mentionMatch[2];
      
      const targetPlayer = (Object.values(players) as Player[]).find(p => p.nickname.toLowerCase() === mentionNickname.toLowerCase());
      if (targetPlayer) {
        isPrivate = true;
        toId = targetPlayer.id;
        onSendMessage(messageContent, toId, true);
        setText('');
        return;
      }
    }

    // Default: Public message
    onSendMessage(text, null, false);
    setText('');
    setShowMentions(false);
  };

  // Convert messages record to list
  const getFilteredMessages = () => {
    return Object.entries(messages || {})
      .map(([id, msg]) => ({ id, ...(msg as ChatMessage) }))
      .filter(msg => {
        if (!msg.isPrivate) return true;
        return msg.from === myPlayerId || msg.to === myPlayerId;
      })
      .sort((a, b) => a.timestamp - b.timestamp);
  };

  return (
    <div className="bg-[#16213e]/90 text-white rounded-2xl border border-white/10 shadow-xl overflow-hidden h-full flex flex-col select-none">
      {/* TABS HEADER */}
      <div className="flex border-b border-white/10 bg-slate-900/60 p-1">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex-1 py-2 text-xs uppercase tracking-wider font-extrabold rounded-xl transition-all cursor-pointer
            ${activeTab === 'chat' 
              ? 'bg-blue-600 text-white shadow-md' 
              : 'text-gray-400 hover:text-white hover:bg-white/5'
            }
          `}
        >
          💬 XABARLAR
        </button>
        <button
          onClick={() => setActiveTab('log')}
          className={`flex-1 py-2 text-xs uppercase tracking-wider font-extrabold rounded-xl transition-all cursor-pointer
            ${activeTab === 'log' 
              ? 'bg-blue-600 text-white shadow-md' 
              : 'text-gray-400 hover:text-white hover:bg-white/5'
            }
          `}
        >
          📋 O‘YIN TARIXI
        </button>
      </div>

      {/* CHAT TAB CONTENT */}
      {activeTab === 'chat' && (
        <div className="flex-1 flex flex-col justify-between overflow-hidden relative">
          <div className="flex-1 p-3 overflow-y-auto space-y-2 flex flex-col justify-start min-h-0">
            {getFilteredMessages().length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-xs italic flex flex-col items-center justify-center gap-2">
                <AlertCircle size={24} className="text-gray-600" />
                Suhbatni boshlash uchun biror narsa yozing.
              </div>
            ) : (
              getFilteredMessages().map((msg) => {
                const isMe = msg.from === myPlayerId;
                const formattedTime = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                return (
                  <div 
                    key={msg.id} 
                    className={`flex flex-col max-w-[85%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}
                  >
                    <div className="flex items-center gap-1 text-[10px] text-gray-400 mb-0.5 font-mono px-1">
                      <span className="font-bold text-white/80">{msg.fromName}</span>
                      <span>{formattedTime}</span>
                      {msg.isPrivate && (
                        <span className="flex items-center gap-0.5 text-xs text-yellow-500 bg-yellow-500/10 px-1 py-0.5 rounded border border-yellow-500/20 font-bold scale-[0.8] origin-left">
                          <Lock size={8} /> Maxfiy
                        </span>
                      )}
                    </div>
                    
                    <div 
                      className={`text-xs py-2 px-3.5 rounded-2xl leading-relaxed break-all shadow-md
                        ${isMe 
                          ? 'bg-blue-700/90 text-white rounded-tr-none' 
                          : 'bg-white/10 text-gray-100 rounded-tl-none border border-white/5'
                        }
                        ${msg.isPrivate ? 'bg-yellow-800/10 border-yellow-500/20' : ''}
                      `}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* ATMENTION LIST DRADOWN */}
          {showMentions && activePlayers.length > 0 && (
            <div className="absolute bottom-[52px] left-2 right-2 bg-slate-900/95 border border-white/10 rounded-xl max-h-36 overflow-y-auto shadow-2xl z-20 overflow-hidden divide-y divide-white/5">
              <div className="px-3 py-1.5 bg-slate-950 text-[10px] uppercase font-bold text-gray-400">
                Maxfiy xabar joʻnatish uchun oʻyinchini tanlang:
              </div>
              {activePlayers.map(p => (
                <button
                  key={p.id}
                  onClick={() => selectMention(p)}
                  className="w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-blue-600/20 transition-colors"
                >
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
                  <span className="font-bold text-white">{p.nickname}</span>
                </button>
              ))}
            </div>
          )}

          {/* INPUT BAR */}
          <div className="p-3 bg-[#0f3460] shrink-0 border-t border-white/10 relative">
            <div className="relative">
              <input
                type="text"
                placeholder="Xabar yozing... (@nick maxfiy)"
                value={text}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend();
                }}
                className="w-full bg-[#1a1a2e] border border-white/10 rounded-xl py-3 pl-4 pr-12 text-xs focus:outline-none focus:border-yellow-500/50 text-white placeholder:text-gray-500 transition-colors"
              />
              <button 
                onClick={handleSend}
                className="absolute right-1.5 top-1.5 w-9 h-9 bg-yellow-500 hover:bg-yellow-400 text-[#1a1a2e] rounded-lg flex items-center justify-center cursor-pointer shadow-lg shadow-yellow-500/20 active:scale-95 transition-all"
              >
                <Send size={14} className="stroke-[2.5]" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SYSTEM LOG TAB CONTENT */}
      {activeTab === 'log' && (
        <div className="flex-1 p-3 overflow-y-auto flex flex-col gap-2 min-h-0 bg-slate-950/20">
          {gameLog.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-xs italic">
              Oʻyin harakatlari hisoboti boʻsh.
            </div>
          ) : (
            gameLog.map((log, index) => (
              <div 
                key={index} 
                className="text-[11px] py-1 px-2.5 rounded-lg bg-white/5 border border-white/5 leading-relaxed text-gray-300 font-mono flex items-start gap-1"
              >
                <span className="text-gray-400 select-none font-sans font-bold">[{index + 1}]</span>
                <span>{log}</span>
              </div>
            ))
          )}
          <div ref={logEndRef} />
        </div>
      )}
    </div>
  );
};
