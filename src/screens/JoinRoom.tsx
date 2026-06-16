/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { db, isFirebaseConfigured } from '../firebase';
import { ref, get as rtdbGet } from 'firebase/database';
import { ArrowLeft, Search, Lock, User, AlertCircle } from 'lucide-react';

interface JoinRoomProps {
  onJoinRoom: (roomId: string, password?: string, myNickname?: string) => Promise<void>;
  onBack: () => void;
  offlineMode: boolean;
}

export const JoinRoom: React.FC<JoinRoomProps> = ({ onJoinRoom, onBack, offlineMode }) => {
  const [nickname, setNickname] = useState('');
  const [roomId, setRoomId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Loaded active rooms list (for demo & online search)
  const [activeRooms, setActiveRooms] = useState<any[]>([]);

  useEffect(() => {
    if (isFirebaseConfigured && db) {
      // Find active waiting rooms
      rtdbGet(ref(db, 'rooms')).then(snapshot => {
        if (snapshot.exists()) {
          const allRooms = snapshot.val();
          const runningWaitingRooms = Object.entries(allRooms)
            .map(([id, r]: [string, any]) => ({ id, ...r }))
            .filter(r => r.meta && r.meta.status === 'waiting');
          setActiveRooms(runningWaitingRooms);
        }
      }).catch(err => {
        console.warn('Could not load active rooms directory:', err);
      });
    } else {
      // Offline mode listing
      const localKeys = Object.keys(localStorage).filter(k => k.startsWith('local_room_'));
      const localRoomsList = localKeys.map(k => {
        try {
          const r = JSON.parse(localStorage.getItem(k) || '');
          return { id: r.roomId, ...r };
        } catch (e) {
          return null;
        }
      }).filter(r => r && r.meta && r.meta.status === 'waiting');
      setActiveRooms(localRoomsList);
    }
  }, []);

  const handleJoin = async (targetId: string, targetPasswordCandidate?: string) => {
    setErrorMsg('');
    if (!nickname.trim()) {
      setErrorMsg('Iltimos, avvalo ismingizni kiriting.');
      return;
    }

    const cleanRoomId = (targetId || roomId).trim().toUpperCase();
    if (!cleanRoomId) {
      setErrorMsg('Iltimos, xona kodini kiriting.');
      return;
    }

    setLoading(true);
    try {
      await onJoinRoom(cleanRoomId, targetPasswordCandidate || password, nickname);
    } catch (err: any) {
      setErrorMsg(err.message || 'Xonaga qoʻshilishda xatolik yuz berdi.');
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-[#1a1a2e] text-white flex flex-col justify-center items-center p-6 select-none"
    >
      <div className="w-full max-w-xl bg-[#16213e]/80 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-2xl flex flex-col gap-6 relative">
        
        {/* BACK BUTTON */}
        <button
          onClick={onBack}
          className="absolute top-6 left-6 cursor-pointer p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
        </button>

        {/* HEADER */}
        <div className="text-center mt-4">
          <h2 className="text-2xl font-black tracking-tight flex items-center justify-center gap-2">
            <Search className="text-yellow-400" /> Xonaga Qoʻshilish
          </h2>
          <p className="text-xs text-gray-400 mt-1">Sizga berilgan kod orqali xonani toping yoki roʻyxatdan tanlang</p>
        </div>

        {errorMsg && (
          <div className="bg-red-600/15 border border-red-500/25 p-3 rounded-xl text-center text-xs text-red-400 flex items-center justify-center gap-2">
            <AlertCircle size={14} /> <span>{errorMsg}</span>
          </div>
        )}

        {/* NICKNAME ROW */}
        <div className="flex flex-col gap-1.5 p-4 rounded-2xl bg-slate-950/40 border border-white/5">
          <label className="text-[10px] font-black uppercase text-yellow-400 tracking-wider flex items-center gap-1">
            <User size={10} /> 1. Oʻyinchi ismingizni kiriting:
          </label>
          <input
            type="text"
            placeholder="Ismingizni yozing (masalan: Sardor)"
            maxLength={12}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className="bg-slate-900 border border-white/10 rounded-xl px-4 py-2 text-xs text-white placeholder:text-gray-600 focus:outline-none focus:border-yellow-500/50"
          />
        </div>

        {/* GRID SPLIT LAYOUT */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          
          {/* SECTION A: DIRECT JOIN (PAROL BILAN) */}
          <div className="flex flex-col gap-3 min-w-0">
            <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider">KOD ORQALI KIRISH</span>
            
            <div className="bg-slate-950/20 border border-white/5 rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <input
                  type="text"
                  placeholder="XONA KODI (masalan: 2B9A1F)"
                  maxLength={6}
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                  className="bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2.5 text-center text-sm font-bold tracking-[0.25em] text-yellow-400 placeholder:text-gray-700 focus:outline-none focus:border-yellow-500/40 font-mono"
                />
              </div>

              <div className="flex flex-col gap-1">
                <input
                  type="password"
                  placeholder="Xona paroli (bo'sh bo'lishi mumkin)"
                  maxLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value.toUpperCase().slice(0, 6))}
                  className="bg-slate-950/60 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white placeholder:text-gray-700 focus:outline-none focus:border-yellow-500/40"
                />
              </div>

              <button
                onClick={() => handleJoin(roomId, password)}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs cursor-pointer disabled:opacity-50"
              >
                {loading ? 'KIRILMOQDA...' : 'XONAGA QO‘SHILISH'}
              </button>
            </div>
          </div>

          {/* SECTION B: AVAILABLE LOBBIES DIRECTORY */}
          <div className="flex flex-col gap-3 min-w-0">
            <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider">FAOL KUTISH XONALARI</span>
            
            <div className="bg-slate-950/20 border border-white/5 rounded-2xl p-3 flex flex-col gap-2 max-h-[175px] overflow-y-auto">
              {activeRooms.length === 0 ? (
                <div className="text-center py-6 text-[10px] text-gray-500 italic">
                  Ayni damda faol kutish xonalari mavjud emas. Yuqorida kod bilan kiring yoki yangi xona yarating.
                </div>
              ) : (
                activeRooms.map((r) => {
                  const playersCount = Object.keys(r.players || {}).length;
                  const isLocked = !!r.meta.password;

                  return (
                    <div 
                      key={r.id} 
                      className="bg-slate-900/60 p-2.5 rounded-xl border border-white/5 flex items-center justify-between gap-1.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-white min-w-0">
                          <span className="truncate">{r.meta.name}</span>
                          {isLocked && <Lock size={10} className="text-yellow-500 flex-shrink-0" />}
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] text-gray-400 mt-1 font-mono">
                          <span>Qiyinchilik: {r.meta.difficulty}</span>
                          <span>|</span>
                          <span>{playersCount}/{r.meta.maxPlayers} oʻyinchi</span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          if (isLocked) {
                            const pwd = prompt('Ushbu xonaning parolini kiriting (6 ta belgi):');
                            if (pwd) handleJoin(r.id, pwd);
                          } else {
                            handleJoin(r.id);
                          }
                        }}
                        className="bg-yellow-500/10 hover:bg-yellow-500 text-yellow-400 hover:text-black font-bold py-1.5 px-3 rounded-lg text-[10px] uppercase border border-yellow-500/30 font-sans transition-colors cursor-pointer"
                      >
                        Qoʻshilish
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

      </div>
    </motion.div>
  );
};
