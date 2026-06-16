/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Player, BoardPropertyState, GamePhase } from '../../types';
import { BOARD_SPACES } from '../../constants';
import { Coins, ChevronDown, ChevronUp, Construction, Landmark, RotateCw, Skull, Users } from 'lucide-react';
import { checkBuildHouseEligibility, checkSellHouseEligibility, checkMortgageEligibility } from '../../gameLogic';

interface MyPanelProps {
  player: Player;
  isMyTurn: boolean;
  phase: GamePhase;
  onRollDice: () => void;
  onBuyProperty: () => void;
  onSkipProperty: () => void;
  onBuildHouse: (id: number) => void;
  onSellHouse: (id: number) => void;
  onMortgage: (id: number) => void;
  onUnmortgage: (id: number) => void;
  onEndTurn: () => void;
  onBankruptcy: () => void;
  onInitiateTrade: () => void;
  boardProperties: Record<number, BoardPropertyState>;
}

export const MyPanel: React.FC<MyPanelProps> = ({
  player,
  isMyTurn,
  phase,
  onRollDice,
  onBuyProperty,
  onSkipProperty,
  onBuildHouse,
  onSellHouse,
  onMortgage,
  onUnmortgage,
  onEndTurn,
  onBankruptcy,
  onInitiateTrade,
  boardProperties,
}) => {
  const [propertiesExpanded, setPropertiesExpanded] = useState(false);

  // Get current space info
  const currentSpace = BOARD_SPACES[player.position];

  // Group owned properties
  const myProperties = player.properties.map(id => {
    const space = BOARD_SPACES.find(s => s.id === id);
    const state = boardProperties[id];
    return { ...space, state, id };
  }).filter(Boolean);

  // Check if player has buyable options
  const isBuyable = isMyTurn && phase === 'rolled' && currentSpace && 
    (currentSpace.type === 'property' || currentSpace.type === 'railroad' || currentSpace.type === 'utility') &&
    currentSpace.price && player.money >= currentSpace.price;

  return (
    <div className="bg-[#16213e]/90 text-white rounded-2xl p-4 border border-white/10 shadow-xl flex flex-col gap-4 select-none">
      {/* BRAND HEADER & MONEY SECTION */}
      <div className="bg-[#0f3460] rounded-2xl p-4 border border-white/5 shadow-inner">
        <div className="flex items-center gap-3 mb-3">
          <div 
            className="w-12 h-12 rounded-full border-2 border-white/25 flex items-center justify-center text-2xl relative shadow-lg ring-4 ring-white/10"
            style={{ backgroundColor: player.color }}
          >
            {player.tokenEmoji || '🚗'}
            {player.isReady && (
              <span className="absolute -bottom-1 -right-1 bg-green-500 text-[9px] px-1.5 py-0.5 text-black font-bold uppercase rounded-full leading-none scale-90">
                LOBBY
              </span>
            )}
          </div>
          <div className="text-left min-w-0 flex-1">
            <h3 className="font-extrabold text-sm text-white tracking-tight leading-none truncate">
              {player.nickname} <span className="text-xs text-gray-300 font-normal">(Siz)</span>
            </h3>
            <div className="mt-1">
              {isMyTurn ? (
                <span className="text-[9px] bg-green-500/20 text-green-400 px-2 py-0.5 font-bold uppercase rounded-full inline-block">
                  SIZNING NAVBATINGIZ
                </span>
              ) : (
                <span className="text-[9px] bg-white/5 text-gray-400 px-2 py-0.5 font-bold uppercase rounded-full inline-block">
                  KUTILMOQDA
                </span>
              )}
            </div>
          </div>
        </div>
        
        <div className="h-[1px] bg-white/10 my-2" />

        <div className="text-left">
          <div className="text-[10px] text-gray-400 uppercase tracking-widest font-mono">Mablag' / Balans</div>
          <div className="text-3xl font-black text-yellow-400 font-mono tracking-tight mt-0.5">
            ${player.money.toLocaleString()}
          </div>
        </div>
      </div>

      {/* POSITIONAL INFO */}
      <div className="text-xs border border-white/5 bg-[#1f2d4d] py-2 px-3 rounded-xl flex items-center justify-between">
        <span className="text-gray-400 font-mono">Hozirgi joylashuv:</span>
        <span className="font-bold text-emerald-400">
          {currentSpace?.name || 'Vagon / Katak'} (Katak {player.position})
        </span>
      </div>

      {/* PROPERTIES SECTION */}
      <div className="border border-white/5 rounded-xl overflow-hidden bg-slate-900/30">
        <button
          onClick={() => setPropertiesExpanded(!propertiesExpanded)}
          className="w-full flex items-center justify-between p-3 text-xs font-semibold uppercase tracking-wider text-gray-300 hover:bg-[#1a2c54]/50 transition-colors"
        >
          <span>Mening mulklarim ({myProperties.length} ta)</span>
          {propertiesExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {propertiesExpanded && (
          <div className="p-2 flex flex-col gap-1 max-h-48 overflow-y-auto border-t border-white/5 divide-y divide-white/5">
            {myProperties.length === 0 ? (
              <p className="text-[11px] text-gray-500 py-2 text-center italic">
                Sizda hali sotib olingan davlatlar yoʻq.
              </p>
            ) : (
              myProperties.map((prop) => (
                <div key={prop.id} className="py-2 px-1 text-xs flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      {prop.type === 'property' ? (
                        <div 
                          className="w-3 h-3 rounded-full flex-shrink-0" 
                          style={{ backgroundColor: prop.color }} 
                        />
                      ) : (
                        <span className="text-gray-400">{prop.type === 'railroad' ? '🚂' : '💧'}</span>
                      )}
                      <span className="font-medium text-white truncate">{prop.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-gray-400">
                      {prop.state?.mortgaged ? (
                        <span className="text-red-400">Garovga qoʻyilgan</span>
                      ) : (
                        <span>Rent: ${prop.state?.houses ? prop.rent?.[prop.state.houses] : prop.rent?.[0]}</span>
                      )}
                    </div>
                  </div>

                  {/* Actions for this specific property */}
                  {isMyTurn && !player.isBankrupt && (
                    <div className="flex flex-wrap gap-1 mt-1 justify-end">
                      {prop.type === 'property' && !prop.state?.mortgaged && (
                        <>
                          <button
                            onClick={() => onBuildHouse(prop.id)}
                            disabled={player.money < (prop.houseCost || 50)}
                            className="bg-emerald-600/90 hover:bg-emerald-500 cursor-pointer text-[9px] font-bold text-white px-2 py-0.5 rounded flex items-center gap-0.5 disabled:opacity-40"
                            title={`Uy qurish ($${prop.houseCost})`}
                          >
                            <Construction size={10} /> +Uy
                          </button>
                          
                          {prop.state && prop.state.houses > 0 && (
                            <button
                              onClick={() => onSellHouse(prop.id)}
                              className="bg-orange-600 hover:bg-orange-500 cursor-pointer text-[9px] font-bold text-white px-2 py-0.5 rounded flex items-center gap-0.5"
                              title="Uy sotish"
                            >
                              -Uy
                            </button>
                          )}
                        </>
                      )}

                      {prop.state && !prop.state.mortgaged && (
                        <button
                          onClick={() => onMortgage(prop.id)}
                          className="bg-red-900/80 hover:bg-red-800 cursor-pointer text-[9px] text-white font-bold px-2 py-0.5 rounded flex items-center gap-0.5"
                          title={`Mulkni garovga qo'yish (Olish: $${prop.mortgage})`}
                        >
                          <Landmark size={10} /> Ipoteka
                        </button>
                      )}

                      {prop.state && prop.state.mortgaged && (
                        <button
                          onClick={() => onUnmortgage(prop.id)}
                          disabled={player.money < Math.floor((prop.mortgage || 50) * 1.1)}
                          className="bg-blue-600 hover:bg-blue-500 cursor-pointer text-[9px] text-white font-bold px-2 py-0.5 rounded disabled:opacity-40"
                          title={`Garovdan chiqarish (Qaytarish: $${Math.floor((prop.mortgage || 50) * 1.1)})`}
                        >
                          Qaytarish
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* CORE CONTROL HUB BUTTONS */}
      {isMyTurn && !player.isBankrupt && (
        <div className="flex flex-col gap-2 border-t border-white/10 pt-4 mt-1">
          {/* Waiting phase: Roll Dice */}
          {phase === 'waiting' && (
            <button
              onClick={onRollDice}
              className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:scale-[1.02] active:scale-[0.98] cursor-pointer text-[#1a1a2e] font-black py-3.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-transform shadow-lg shadow-orange-500/20 animate-bounce"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="8" cy="8" r="1.5"/><circle cx="16" cy="16" r="1.5"/></svg>
              ZAR TASHLASH
            </button>
          )}

          {/* Rolled/Purchase phase options */}
          {phase === 'rolled' && (
            <div className="flex flex-col gap-2">
              <button
                onClick={onBuyProperty}
                disabled={!isBuyable}
                className={`text-slate-950 font-black py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-transform cursor-pointer
                  ${isBuyable 
                    ? 'bg-gradient-to-r from-emerald-500 to-green-400 hover:scale-[1.02] active:scale-[0.98] shadow-emerald-500/20 shadow-md' 
                    : 'bg-white/20 text-white/50 cursor-not-allowed'
                  }
                `}
              >
                💰 SOTIB OLISH (${currentSpace?.price || 0})
              </button>
              
              <button
                onClick={onSkipProperty}
                className="bg-white/10 border border-white/25 hover:bg-white/20 active:scale-[0.98] cursor-pointer text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2"
              >
                ⏭ KIH OSHDI SAVDOSI (SKIP)
              </button>
            </div>
          )}

          {/* Trade Offer button */}
          <button
            onClick={onInitiateTrade}
            className="bg-blue-600/90 border border-blue-500/30 hover:bg-blue-500 text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Users size={14} /> 🤝 SAVDO SHARTNOMASI
          </button>

          {/* General complete turn option after rolling */}
          {phase !== 'waiting' && phase !== 'rolled' && (
            <button
              onClick={onEndTurn}
              className="bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] hover:scale-[1.01] cursor-pointer text-white font-black py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/30"
            >
              <RotateCw size={16} /> ✅ NAVBATNI TUGATISH
            </button>
          )}
        </div>
      )}

      {/* BANKRUPTCY EMERGENCY AT BOTTOM */}
      {!player.isBankrupt && (
        <button
          onClick={onBankruptcy}
          className="w-full mt-2 bg-red-700/30 border border-red-500/20 text-red-400 text-[10px] font-bold py-1.5 px-3 rounded-lg hover:bg-red-700/50 hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Skull size={12} /> 💀 BANKROT BO'LISH
        </button>
      )}

      {player.isBankrupt && (
        <div className="mt-2 bg-gray-900 border border-gray-700/20 text-gray-500 text-xs py-3 px-4 rounded-xl text-center font-bold flex items-center justify-center gap-1.5 uppercase tracking-wider">
          💀 Bankrot (Kuzatuvchi)
        </div>
      )}
    </div>
  );
};
