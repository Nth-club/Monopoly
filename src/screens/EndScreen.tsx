/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { GameRoom, Player } from '../types';
import { BOARD_SPACES } from '../constants';
import { Trophy, Home, AlertCircle, ArrowLeft } from 'lucide-react';

interface EndScreenProps {
  room: GameRoom;
  onHomeClick: () => void;
}

export const EndScreen: React.FC<EndScreenProps> = ({ room, onHomeClick }) => {
  const players = Object.values(room.players || {}) as Player[];

  // Calculate Net Worth for leaderboard rankings
  const getNetWorth = (p: Player) => {
    let value = p.money;
    p.properties.forEach(id => {
      const space = BOARD_SPACES.find(s => s.id === id);
      const state = room.board.properties[id];
      if (space) {
        if (state?.mortgaged) {
          value += (space.mortgage || 50); // Add mortgage value if mortgaged
        } else {
          value += (space.price || 100); // Add property price
          if (state?.houses) {
            value += state.houses * (space.houseCost || 50); // Add houses costs
          }
        }
      }
    });
    return value;
  };

  // Sort players by networth descending
  const sortedLeaderboard = [...players].sort((a, b) => {
    if (a.isBankrupt && !b.isBankrupt) return 1;
    if (!a.isBankrupt && b.isBankrupt) return -1;
    return getNetWorth(b) - getNetWorth(a);
  });

  const winner = sortedLeaderboard[0];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="min-h-screen bg-[#1a1a2e] text-white flex flex-col justify-center items-center p-6 select-none"
    >
      <div className="w-full max-w-lg bg-[#16213e]/80 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-2xl flex flex-col gap-6 text-center">
        
        {/* GAME OVER LOGO BANNER */}
        <div className="space-y-1">
          <span className="text-xl">🏆</span>
          <h2 className="text-3xl font-black tracking-tight uppercase bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            O‘yin yakunlandi!
          </h2>
          <p className="text-xs text-gray-400">Tafsilotlar va g'oliblar ro'yxati</p>
        </div>

        {/* WINNER CHAMPION HERO SPLASH CARD */}
        {winner && (
          <div className="bg-[#1e293b]/50 p-5 rounded-2xl border border-yellow-500/30 flex flex-col items-center gap-2 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-yellow-500" />
            
            <div 
              className="w-16 h-16 rounded-full border-2 border-yellow-400 flex items-center justify-center text-3xl shadow-xl shadow-yellow-500/10"
              style={{ backgroundColor: winner.color }}
            >
              {winner.tokenEmoji || '🚗'}
            </div>

            <h3 className="text-lg font-black text-white mt-1">
              🎉 Gʻolib: {winner.nickname}
            </h3>
            
            <div className="flex gap-4 text-xs mt-1 text-gray-300">
              <span className="font-mono">Yakuniy Kapital: <span className="font-bold text-yellow-400 font-mono">${getNetWorth(winner).toLocaleString()}</span></span>
              <span>|</span>
              <span>Mulklar: <span className="font-black text-[#2196f3]">{winner.properties.length} ta</span></span>
            </div>
          </div>
        )}

        {/* LEADERBOARD STANDINGS LIST */}
        <div className="flex flex-col gap-2.5">
          <h4 className="text-[10px] font-black uppercase text-gray-500 text-left tracking-widest px-1">Reyting (Kapitallashuv bo'yicha):</h4>
          
          <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
            {sortedLeaderboard.map((p, idx) => {
              const isBankrupt = p.isBankrupt;
              const place = idx + 1;

              return (
                <div 
                  key={p.id} 
                  className={`p-3 rounded-xl border flex items-center justify-between bg-slate-950/30
                    ${idx === 0 ? 'border-yellow-500/15' : 'border-white/5'}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-black text-gray-500 w-4 select-none">
                      #{place}
                    </span>
                    <div 
                      className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-sm"
                      style={{ backgroundColor: p.color }}
                    >
                      {p.tokenEmoji}
                    </div>
                    <div className="text-left">
                      <h5 className="text-sm font-bold text-white leading-none">
                        {p.nickname}
                      </h5>
                      <p className="text-[10px] text-gray-400 mt-1 font-mono">
                        {p.properties.length} ta mulk
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    {isBankrupt ? (
                      <span className="text-[10px] bg-red-600/10 border border-red-500/20 text-red-400 px-2 py-0.5 rounded-full font-bold uppercase font-mono">
                        Bankrot
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-yellow-400 font-mono">
                        ${getNetWorth(p).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RE-ENTRY HOME LINK */}
        <button
          onClick={onHomeClick}
          className="w-full mt-2 bg-white text-slate-950 font-black py-4 px-6 rounded-2xl text-sm hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
        >
          <ArrowLeft size={16} /> BOSHLANG'ICH SAHIFAGA QAYTISH
        </button>

      </div>
    </motion.div>
  );
};
