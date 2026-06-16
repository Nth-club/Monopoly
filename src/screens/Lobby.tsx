/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { GameRoom, Player } from '../types';
import { Shield, Eye, EyeOff, Check, ArrowRight, UserPlus, Play } from 'lucide-react';

interface LobbyProps {
  room: GameRoom;
  myPlayerId: string;
  onSetReady: (isReady: boolean) => void;
  onStartGame: () => void;
  onLeave: () => void;
}

export const Lobby: React.FC<LobbyProps> = ({
  room,
  myPlayerId,
  onSetReady,
  onStartGame,
  onLeave
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const playersList = Object.values(room.players || {});
  const myPlayer = room.players[myPlayerId];
  const isHost = room.meta.hostId === myPlayerId;

  const canStart = playersList.length >= 2;

  // Generate 4 slots for 2x2 grid
  const slots = Array.from({ length: 4 }).map((_, idx) => {
    return playersList[idx] || null;
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-[#1a1a2e] text-white flex flex-col justify-center items-center p-6 select-none"
    >
      <div className="w-full max-w-2xl bg-[#16213e]/80 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-2xl flex flex-col gap-6 relative">
        
        {/* ROOM TOP HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-4 gap-4">
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-1.5 truncate max-w-[300px]">
              👑 {room.meta.name}
            </h2>
            <div className="flex items-center gap-1.5 mt-1 text-[10px] text-gray-400 font-mono">
              <span className="bg-blue-900/40 text-blue-400 border border-blue-500/20 py-0.5 px-2 rounded-full uppercase font-bold text-[9px]">
                {room.meta.difficulty}
              </span>
              <span>•</span>
              <span>{playersList.length}/{room.meta.maxPlayers} Oʻyinchi</span>
            </div>
          </div>

          {/* PASSWORD TOGGLE EYE BAR */}
          {room.meta.password && (
            <div className="flex items-center gap-2 bg-slate-950/50 py-1.5 px-3 rounded-xl border border-white/5 font-mono text-xs w-fit">
              <span className="text-gray-400 pr-1.5 border-r border-white/5">Parol:</span>
              <span className="font-bold text-yellow-400 tracking-wider">
                {showPassword ? room.meta.password : '••••••'}
              </span>
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="cursor-pointer p-0.5 hover:text-white text-gray-500 transition-colors ml-1"
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          )}
        </div>

        {/* 2X2 PLAYER SLOTS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {slots.map((player: Player | null, idx) => {
            if (player) {
              const playerReady = player.isReady;
              const isMe = player.id === myPlayerId;
              const isPlayerHost = room.meta.hostId === player.id;

              return (
                <div 
                  key={player.id}
                  className="bg-slate-950/40 p-4 rounded-2xl border border-white/5 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-xl relative"
                      style={{ backgroundColor: player.color }}
                    >
                      {player.tokenEmoji || '🚗'}
                      {isPlayerHost && (
                        <span className="absolute -top-1.5 -right-1.5 bg-yellow-500 text-black text-[8px] font-black uppercase p-0.5 rounded-sm line-height-none leading-none shadow">
                          HOST
                        </span>
                      )}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white truncate max-w-[124px]">
                        {player.nickname} {isMe && <span className="text-[10px] text-gray-400 font-normal">(Siz)</span>}
                      </h4>
                      <p className="text-[10px] text-gray-400 font-mono mt-0.5">Balans: ${player.money}</p>
                    </div>
                  </div>

                  <div>
                    {playerReady ? (
                      <span className="text-[10px] font-bold bg-green-500/10 border border-green-500/20 text-green-400 py-1 px-3 rounded-full flex items-center gap-1 uppercase tracking-wide">
                        <Check size={10} className="stroke-[3]" /> Tayyor
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold bg-gray-500/15 border border-white/5 text-gray-400 py-1 px-3 rounded-full uppercase tracking-wide">
                        Kutilmoqda
                      </span>
                    )}
                  </div>
                </div>
              );
            } else {
              if (idx < room.meta.maxPlayers) {
                return (
                  <div 
                    key={`empty-${idx}`}
                    className="border-2 border-dashed border-white/5 bg-slate-950/10 rounded-2xl p-4 flex items-center justify-center gap-2 text-xs text-gray-500 cursor-not-allowed uppercase font-black tracking-wider shadow-inner"
                  >
                    <UserPlus size={14} className="animate-pulse" />
                    <span className="animate-pulse">Oʻyinchi kutilmoqda...</span>
                  </div>
                );
              }
              return null; // Don't show slots exceeding maxPlayers
            }
          })}
        </div>

        {/* ACTION PANEL */}
        <div className="flex flex-col md:flex-row items-center gap-3 border-t border-white/5 pt-5 mt-2">
          <button
            onClick={onLeave}
            className="w-full md:w-fit bg-red-950/20 border border-red-500/20 hover:bg-red-700 hover:text-white text-red-400 font-bold py-3 px-6 rounded-xl text-xs transition-colors cursor-pointer"
          >
            XONADAN CHIQISH
          </button>

          {/* READY CHECK TOGGLE FOR CLIENT PLAYERS */}
          {myPlayer && (
            <button
              onClick={() => onSetReady(!myPlayer.isReady)}
              className={`w-full md:flex-1 py-3 px-6 rounded-xl text-xs uppercase cursor-pointer border font-black transition-all
                ${myPlayer.isReady
                  ? 'bg-green-600/10 border-green-500/40 text-green-400 hover:bg-green-600/20'
                  : 'bg-[#1e2d4d] border-blue-500/20 hover:border-blue-500 text-blue-400 hover:bg-[#1a2c54]'
                }
              `}
            >
              {myPlayer.isReady ? 'TAYYORMAN REJIMIDAN CHIQISH' : 'TAYYORMAN'}
            </button>
          )}

          {/* HOST START TRIGGER BUTTON */}
          {isHost && (
            <button
              onClick={onStartGame}
              disabled={!canStart}
              className={`w-full md:flex-1 py-3 px-6 rounded-xl text-xs font-black uppercase flex items-center justify-center gap-1.5 cursor-pointer transition-transform
                ${canStart 
                  ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-slate-950 hover:scale-[1.02] shadow-lg shadow-orange-500/20' 
                  : 'bg-white/10 text-white/30 cursor-not-allowed'
                }
              `}
            >
              <Play size={10} className="fill-current stroke-none" /> OʻYINNI BOSHLASH
            </button>
          )}
        </div>

        {!canStart && isHost && (
          <p className="text-[10px] text-gray-500 text-center leading-normal">
            ⚙ Oʻyinni boshlash uchun navbatda kamida 2 ta oʻyinchi boʻlishi kutiladi. Normal rejimda xost boshqa oʻyinchilarga qoʻshilish logikasini ruxsat berishga majbur.
          </p>
        )}

      </div>
    </motion.div>
  );
};
