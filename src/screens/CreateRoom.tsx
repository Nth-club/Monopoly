/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Difficulty } from '../types';
import { Key, ArrowLeft, Gamepad2, Settings } from 'lucide-react';

interface CreateRoomProps {
  onCreateRoom: (
    name: string,
    difficulty: Difficulty,
    maxPlayers: number,
    countryCount: number,
    nickname: string,
    password?: string
  ) => Promise<string>;
  onBack: () => void;
}

export const CreateRoom: React.FC<CreateRoomProps> = ({ onCreateRoom, onBack }) => {
  const [nickname, setNickname] = useState('');
  const [roomName, setRoomName] = useState('');
  const [password, setPassword] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('oʻrta');
  const [maxPlayers, setMaxPlayers] = useState<number>(4);
  const [countryCount, setCountryCount] = useState<number>(28);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Uppercase validation only letting letters and numbers
    const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    setPassword(val);
  };

  const handleCreate = async () => {
    setErrorMsg('');
    if (!nickname.trim()) {
      setErrorMsg('Iltimos, ismingizni kiriting.');
      return;
    }
    if (!roomName.trim()) {
      setErrorMsg('Iltimos, xona nomini kiriting.');
      return;
    }
    if (password && password.length < 6) {
      setErrorMsg('Parol aniq 6 ta belgidan iborat boʻlishi shart.');
      return;
    }

    setLoading(true);
    try {
      await onCreateRoom(roomName, difficulty, maxPlayers, countryCount, nickname, password);
    } catch (e: any) {
      setErrorMsg(e.message || 'Xona yaratishda xatolik yuz berdi.');
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-[#1a1a2e] text-white flex flex-col justify-center items-center p-6 select-none"
    >
      <div className="w-full max-w-md bg-[#16213e]/80 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-2xl flex flex-col gap-6 relative">
        
        {/* BACK BUTTON */}
        <button
          onClick={onBack}
          className="absolute top-6 left-6 cursor-pointer p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
        </button>

        {/* HEADER TITLE */}
        <div className="text-center mt-4">
          <h2 className="text-2xl font-black tracking-tight flex items-center justify-center gap-2">
            <Gamepad2 className="text-yellow-400" /> Yangi Xona Sozlamalari
          </h2>
          <p className="text-xs text-gray-400 mt-1">Multiplayer rejimini va qiyinchilik darajasini sozlang</p>
        </div>

        {errorMsg && (
          <div className="bg-red-600/15 border border-red-500/25 p-3 rounded-xl text-center text-xs text-red-400">
            ⚠ {errorMsg}
          </div>
        )}

        {/* SCROLLING ARSENAL DETAILS */}
        <div className="flex flex-col gap-4">
          {/* NICKNAME FIELD */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Mening Ismim:</label>
            <input
              type="text"
              placeholder="Ismingiz (masalan: Sardor)"
              maxLength={12}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-yellow-500/50"
            />
          </div>

          {/* ROOM NAME FIELD */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Xona Nomi:</label>
            <input
              type="text"
              placeholder="Xona nomi (masalan: Do'stlar)"
              maxLength={20}
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-yellow-500/50"
            />
          </div>

          {/* PASSWORD FIELD (6 CHARS UPPERCASE FORMAT) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Xona Paroli (Parol ixtiyoriy, 6 harf/raqam):</label>
            <input
              type="text"
              placeholder="MASALAN: XZ82A6"
              maxLength={6}
              value={password}
              onChange={handlePasswordChange}
              className="bg-slate-950/60 border border-white/10 rounded-xl px-4 py-3 text-center text-xl font-bold tracking-[0.25em] text-yellow-400 placeholder:text-gray-700 focus:outline-none focus:border-yellow-500/50 font-mono"
            />
          </div>

          {/* DIFFICULTY CONTAINER */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Qiyinchilik Darajasi:</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setDifficulty('oson')}
                className={`py-2 px-3 text-xs font-bold rounded-xl transition-all border cursor-pointer
                  ${difficulty === 'oson' 
                    ? 'bg-green-600/20 border-green-500 text-green-400' 
                    : 'bg-slate-950/40 border-white/5 hover:border-white/10 text-gray-400'
                  }
                `}
              >
                Oson ($2000)
              </button>
              <button
                onClick={() => setDifficulty('oʻrta')}
                className={`py-2 px-3 text-xs font-bold rounded-xl transition-all border cursor-pointer
                  ${difficulty === 'oʻrta' 
                    ? 'bg-yellow-600/20 border-yellow-500 text-yellow-400' 
                    : 'bg-slate-950/40 border-white/5 hover:border-white/10 text-gray-400'
                  }
                `}
              >
                Oʻrta ($1500)
              </button>
              <button
                onClick={() => setDifficulty('qiyin')}
                className={`py-2 px-3 text-xs font-bold rounded-xl transition-all border cursor-pointer
                  ${difficulty === 'qiyin' 
                    ? 'bg-red-600/20 border-red-500 text-red-400' 
                    : 'bg-slate-950/40 border-white/5 hover:border-white/10 text-gray-400'
                  }
                `}
              >
                Qiyin ($1000)
              </button>
            </div>
          </div>

          {/* MAX PLAYERS COUNT */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-black uppercase text-gray-400 tracking-wider">Maksimal Oʻyinchilar soni:</label>
            <div className="grid grid-cols-3 gap-2">
              {[2, 3, 4].map(num => (
                <button
                  key={num}
                  onClick={() => setMaxPlayers(num)}
                  className={`py-2 px-3 text-xs font-bold rounded-xl transition-all border cursor-pointer
                    ${maxPlayers === num 
                      ? 'bg-blue-600/20 border-blue-500 text-blue-400' 
                      : 'bg-slate-950/40 border-white/5 hover:border-white/10 text-gray-400'
                    }
                  `}
                >
                  {num} kishi
                </button>
              ))}
            </div>
          </div>

          {/* TOTAL PROPERTY LAND COUNT (SLIDER) */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[10px] font-black uppercase text-gray-400 tracking-wider">
              <span>Davlatlar Soni:</span>
              <span className="text-yellow-400 text-xs font-mono font-bold">{countryCount} ta mulk</span>
            </div>
            <input
              type="range"
              min={20}
              max={40}
              step={5}
              value={countryCount}
              onChange={(e) => setCountryCount(parseInt(e.target.value) || 28)}
              className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-yellow-500"
            />
          </div>
        </div>

        {/* SUBMIT */}
        <button
          onClick={handleCreate}
          disabled={loading}
          className="w-full mt-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-slate-950 font-black py-3.5 px-6 rounded-2xl text-base hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2"
        >
          {loading ? 'YARATILMOQDA...' : 'XONANI YARATISH'}
        </button>

      </div>
    </motion.div>
  );
};
