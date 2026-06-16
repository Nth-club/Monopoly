/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChanceCard } from '../types';
import { HelpCircle, Sparkles } from 'lucide-react';

interface CardModalProps {
  card: ChanceCard | null;
  type: 'chance' | 'treasury' | null;
  onClose: () => void;
}

export const CardModal: React.FC<CardModalProps> = ({ card, type, onClose }) => {
  if (!card || !type) return null;

  const isChance = type === 'chance';

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm z-50 select-none">
      <div className="flex flex-col items-center">
        {/* PHYSICAL CARD DISPLAY */}
        <div 
          className={`w-72 h-96 rounded-2xl p-6 flex flex-col justify-between shadow-2xl relative border-2 overflow-hidden bg-gradient-to-br
            ${isChance 
              ? 'from-[#3c1d10] via-[#1a0f0d] to-[#120807] border-orange-500/50 shadow-orange-500/10' 
              : 'from-[#0d1f2d] via-[#050f17] to-[#01070c] border-[#2196f3]/50 shadow-[#2196f3]/10'
            }
          `}
        >
          {/* Card Border / Highlights */}
          <div className="absolute inset-0 border border-white/5 rounded-2xl pointer-events-none" />

          {/* Top category label */}
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-black uppercase tracking-widest font-mono
              ${isChance ? 'text-orange-400' : 'text-blue-400'}
            `}>
              {isChance ? '❓ shans' : '💎 gʻazna'}
            </span>
            {isChance ? (
              <HelpCircle size={16} className="text-orange-400" />
            ) : (
              <Sparkles size={16} className="text-blue-400" />
            )}
          </div>

          {/* Symmetrical Middle Text */}
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
            <div className={`p-4 rounded-full bg-white/5 border
              ${isChance ? 'border-orange-500/20 text-orange-400' : 'border-blue-500/20 text-blue-400'}
            `}>
              <span className="text-3xl font-bold">{isChance ? '❓' : '💎'}</span>
            </div>
            
            <p className="text-sm font-bold text-gray-100 leading-relaxed px-2">
              {card.text}
            </p>
          </div>

          {/* Card unique code info at bottom */}
          <div className="flex items-center justify-between border-t border-white/5 pt-4 text-[10px] text-gray-500 font-mono">
            <span>KARTOCHKA #{card.id}</span>
            <span>MONOPOLY.UZ</span>
          </div>
        </div>

        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="mt-6 cursor-pointer bg-white text-slate-950 font-black px-8 py-2.5 rounded-xl text-xs hover:scale-105 active:scale-95 transition-transform shadow-lg"
        >
          TUSHUNDIM
        </button>
      </div>
    </div>
  );
};
