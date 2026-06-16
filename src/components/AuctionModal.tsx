/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Player, BoardPropertyState, Space } from '../types';
import { BOARD_SPACES } from '../constants';
import { Timer, AlertCircle, Coins, Trophy } from 'lucide-react';

interface AuctionModalProps {
  propertyId: number;
  players: Record<string, Player>;
  myPlayerId: string;
  onPlaceBid: (amount: number) => void;
  onAuctionEnd: (winnerId: string | null, bidAmount: number) => void;
}

export const AuctionModal: React.FC<AuctionModalProps> = ({
  propertyId,
  players,
  myPlayerId,
  onPlaceBid,
  onAuctionEnd
}) => {
  const space = BOARD_SPACES[propertyId];
  const initialPrice = Math.floor((space?.price || 100) * 0.5);

  const [currentBid, setCurrentBid] = useState(initialPrice);
  const [highestBidderId, setHighestBidderId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(25); // 25 seconds for speedy auction
  const [bidsTable, setBidsTable] = useState<Record<string, number>>({});

  useEffect(() => {
    if (timeLeft <= 0) {
      onAuctionComplete();
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft]);

  const onAuctionComplete = () => {
    onAuctionEnd(highestBidderId, currentBid);
  };

  const handlePlaceBid = (raise: number) => {
    const minBid = highestBidderId ? currentBid + raise : initialPrice;
    const myPlayer = players[myPlayerId];

    if (!myPlayer || myPlayer.isBankrupt) return;

    if (myPlayer.money < minBid) {
      alert("Bu miqdorda pulingiz yoʻq!");
      return;
    }

    setCurrentBid(minBid);
    setHighestBidderId(myPlayerId);
    setBidsTable(prev => ({
      ...prev,
      [myPlayerId]: minBid
    }));
    onPlaceBid(minBid); // Sync outward if needed
    setTimeLeft(10); // Reset timer to 10 seconds to allow counters
  };

  if (!space) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm z-50 select-none">
      <div className="bg-[#16213e] border-2 border-orange-500/30 rounded-2xl p-6 w-[450px] max-w-full shadow-2xl flex flex-col gap-5 text-white">
        
        {/* TIMER & TITLE HEADER */}
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <Trophy className="text-yellow-400" size={20} />
            <span className="font-extrabold uppercase tracking-wider text-xs text-orange-400">KIM OSHDI SAVDOSI</span>
          </div>
          <div className="flex items-center gap-1 bg-red-600/10 border border-red-500/20 py-1 px-2.5 rounded-lg text-red-500 font-mono text-xs font-black animate-pulse">
            <Timer size={14} /> <span>{timeLeft}s qoldi</span>
          </div>
        </div>

        {/* PROPERTY INFORMATION */}
        <div className="bg-slate-950/40 p-4 rounded-xl border border-white/5 text-center flex flex-col items-center gap-1.5 relative overflow-hidden">
          {space.type === 'property' && (
            <div className="absolute top-0 inset-x-0 h-1.5" style={{ backgroundColor: space.color }} />
          )}
          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest font-mono">Xaridor oʻtkazib yuborgan mulk:</span>
          <h2 className="text-xl font-bold text-white flex items-center gap-1.5 justify-center">
            🌍 {space.name}
          </h2>
          <p className="text-xs text-gray-400">Boshlangʻich narx: <span className="font-mono text-yellow-400 font-bold">${initialPrice}</span></p>
        </div>

        {/* CURRENT HIGHEST BID STATUS */}
        <div className="bg-slate-950/60 p-5 rounded-xl border border-white/5 flex flex-col items-center justify-center text-center gap-1.5 py-6">
          <span className="text-[9px] uppercase tracking-widest text-[#2196f3] font-mono font-bold">HOZIRGI ENG YUQORI TAKLIF</span>
          <span className="text-4xl font-black text-yellow-400 font-mono tracking-tight">${currentBid}</span>
          
          <div className="text-xs text-white/80 mt-1">
            {highestBidderId ? (
              <span className="flex items-center gap-1 px-3 py-1 bg-blue-500/10 rounded-full border border-blue-500/20 font-bold">
                👑 Taklif egasi: {players[highestBidderId]?.nickname}
              </span>
            ) : (
              <span className="text-gray-500 italic">Hali birorta taklif berilmadi</span>
            )}
          </div>
        </div>

        {/* ACTION BID CHIP BUTTONS */}
        {!players[myPlayerId]?.isBankrupt && (
          <div className="flex flex-col gap-2 pt-1">
            <span className="text-[9px] text-gray-400 uppercase tracking-wider font-mono text-center">Taklifni koʻtarish:</span>
            
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handlePlaceBid(10)}
                className="bg-slate-900 border border-white/10 hover:border-yellow-400/50 hover:bg-slate-800 text-white font-bold py-2 rounded-xl text-xs font-mono cursor-pointer transition-colors"
              >
                +$10
              </button>
              <button
                onClick={() => handlePlaceBid(50)}
                className="bg-slate-900 border border-white/10 hover:border-yellow-400/50 hover:bg-slate-800 text-white font-bold py-2 rounded-xl text-xs font-mono cursor-pointer transition-colors"
              >
                +$50
              </button>
              <button
                onClick={() => handlePlaceBid(100)}
                className="bg-slate-900 border border-white/10 hover:border-yellow-400/50 hover:bg-slate-800 text-white font-bold py-2 rounded-xl text-xs font-mono cursor-pointer transition-colors"
              >
                +$100
              </button>
            </div>
          </div>
        )}

        {/* AUCTION POLICY FOOTER */}
        <div className="flex items-start gap-1.5 bg-slate-900/60 p-3 rounded-lg border border-white/5 text-[10px] text-gray-400 leading-relaxed">
          <AlertCircle size={14} className="text-orange-500 flex-shrink-0 mt-0.5" />
          <span>Hamma o'yinchilar qatnashishi mumkin. Taklif berilganda vaqt 10 soniyaga qayta tiklanadi. Vaqt tugaganda eng yuqori taklif egasi mulkni sotib oladi.</span>
        </div>

      </div>
    </div>
  );
};
