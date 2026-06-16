/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BOARD_SPACES } from '../../constants';

interface OtherPlayerCardProps {
  nickname: string;
  color: string;
  position: number;
  propertyCount: number;
  isBankrupt: boolean;
  isCurrentTurn: boolean;
  isReady?: boolean;
  tokenEmoji?: string;
}

export const OtherPlayerCard: React.FC<OtherPlayerCardProps> = ({
  nickname,
  color,
  position,
  propertyCount,
  isBankrupt,
  isCurrentTurn,
  isReady = false,
  tokenEmoji = '🚗'
}) => {
  const currentSpace = BOARD_SPACES[position];

  return (
    <div 
      className={`relative rounded-xl p-3 border transition-all duration-300 select-none bg-[#16213e]/40
        ${isCurrentTurn ? 'border-yellow-400/80 bg-[#16213e]/90 shadow-md shadow-yellow-500/10' : 'border-white/5'}
        ${isBankrupt ? 'opacity-40 grayscale' : ''}
      `}
    >
      <div className="flex items-center gap-2.5">
        <div 
          className="w-8 h-8 rounded-full flex items-center justify-center text-base border border-white/20 relative"
          style={{ backgroundColor: color }}
        >
          {tokenEmoji}
          {isReady && !isCurrentTurn && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-500 rounded-full border border-[#0f172a]" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1.5 min-w-0">
            <h4 className="text-xs font-bold text-white truncate flex items-center gap-1 min-w-0">
              <span className="truncate">{nickname}</span>
              {isCurrentTurn && (
                <span className="text-[9px] bg-yellow-400 text-slate-900 font-bold px-1 rounded-sm flex-shrink-0">
                  Navbat
                </span>
              )}
            </h4>
            {isBankrupt && (
              <span className="text-[9px] bg-red-600 text-white font-extrabold px-1 rounded-sm uppercase tracking-wide flex-shrink-0">
                Bankrot
              </span>
            )}
          </div>

          <div className="flex items-center justify-between text-[10px] text-gray-400 mt-1">
            <span>Joylashuv:</span>
            <span className="font-semibold text-emerald-400 max-w-[120px] truncate">
              {currentSpace?.name || 'START'} ({position})
            </span>
          </div>
        </div>
      </div>

      {/* PRIVACY ENFORCERS CARD VALUE ROW */}
      <div className="grid grid-cols-2 gap-1.5 mt-2.5 pt-2 border-t border-white/5">
        <div className="bg-slate-950/40 p-1.5 rounded-lg flex flex-col items-center justify-center border border-white/5">
          <span className="text-[8px] text-gray-500 uppercase tracking-wider font-mono">Balans</span>
          <span className="text-xs font-bold text-yellow-400 tracking-wide mt-0.5">
            💰 ???
          </span>
        </div>
        <div className="bg-slate-950/40 p-1.5 rounded-lg flex flex-col items-center justify-center border border-white/5">
          <span className="text-[8px] text-gray-500 uppercase tracking-wider font-mono">Xususiyatlar</span>
          <span className="text-xs font-bold text-sky-400 tracking-wide mt-0.5">
            🌍 {propertyCount} ta mulk
          </span>
        </div>
      </div>
    </div>
  );
};
