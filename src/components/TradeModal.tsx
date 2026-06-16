/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Player, BoardPropertyState, TradeOffer } from '../types';
import { BOARD_SPACES } from '../constants';
import { Landmark, ArrowLeftRight, Check, X, Users, Coins } from 'lucide-react';

interface TradeModalProps {
  players: Record<string, Player>;
  myPlayerId: string;
  boardProperties: Record<number, BoardPropertyState>;
  incomingTrades: any[];
  onInitiateTrade: (trade: any) => void;
  onAcceptTrade: (trade: any) => void;
  onRejectTrade: (tradeId: string) => void;
  onClose: () => void;
}

export const TradeModal: React.FC<TradeModalProps> = ({
  players,
  myPlayerId,
  boardProperties,
  incomingTrades,
  onInitiateTrade,
  onAcceptTrade,
  onRejectTrade,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'create' | 'incoming'>('create');
  
  // Trades builder state
  const [targetId, setTargetId] = useState('');
  const [offeredCash, setOfferedCash] = useState(0);
  const [requestedCash, setRequestedCash] = useState(0);
  const [offeredProperties, setOfferedProperties] = useState<number[]>([]);
  const [requestedProperties, setRequestedProperties] = useState<number[]>([]);

  const myPlayer = players[myPlayerId];
  if (!myPlayer) return null;

  // Filter possible trade targets
  const optionsTargets = (Object.values(players) as Player[]).filter(p => p.id !== myPlayerId && !p.isBankrupt);

  const targetPlayer = players[targetId];

  // Properties owned list
  const myPropsList = myPlayer.properties.map(id => {
    const space = BOARD_SPACES.find(s => s.id === id);
    const state = boardProperties[id];
    return { ...space, state, id };
  }).filter(Boolean);

  const targetPropsList = targetPlayer
    ? targetPlayer.properties.map(id => {
        const space = BOARD_SPACES.find(s => s.id === id);
        const state = boardProperties[id];
        return { ...space, state, id };
      }).filter(Boolean)
    : [];

  const handleToggleMyProp = (id: number) => {
    setOfferedProperties(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const handleToggleTargetProp = (id: number) => {
    setRequestedProperties(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const handleSendTrade = () => {
    if (!targetId) return;

    if (offeredCash > myPlayer.money) {
      alert(`Sizda taklif qilish uchun pul yetarli emas ($${offeredCash} kiritildi).`);
      return;
    }

    if (targetPlayer && requestedCash > targetPlayer.money) {
      alert(`Raqibda talab qilish uchun yetarli pul yoʻq ($${requestedCash} kiritildi).`);
      return;
    }

    const trade = {
      id: Math.random().toString(36).substring(2, 10).toUpperCase(),
      from: myPlayerId,
      to: targetId,
      status: 'pending',
      offeredCash,
      offeredProperties,
      requestedCash,
      requestedProperties,
    };

    onInitiateTrade(trade);
    onClose();
  };

  // Get trades addressed directly to me
  const myIncomingTrades = incomingTrades.filter(t => t.to === myPlayerId && t.status === 'pending');

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm z-50 select-none">
      <div className="bg-[#16213e] border border-white/10 rounded-2xl w-[500px] max-w-full overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        
        {/* MODAL HEADER */}
        <div className="flex border-b border-white/5 bg-slate-950 p-2 text-white">
          <button
            onClick={() => setActiveTab('create')}
            className={`flex-1 py-2 text-xs uppercase tracking-wider font-extrabold rounded-xl transition-all cursor-pointer
              ${activeTab === 'create' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}
            `}
          >
            🤝 YANGI SAVDO
          </button>
          <button
            onClick={() => setActiveTab('incoming')}
            className={`flex-1 py-2 text-xs uppercase tracking-wider font-extrabold rounded-xl transition-all relative cursor-pointer
              ${activeTab === 'incoming' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}
            `}
          >
            📥 INCOMING ({myIncomingTrades.length})
            {myIncomingTrades.length > 0 && (
              <span className="absolute top-1.5 right-6 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
            )}
          </button>
        </div>

        {/* DIALOG SCENE: CREATE NEW TRADE */}
        {activeTab === 'create' && (
          <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-4">
            
            {/* TARGET SELECTION */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-bold text-gray-400">Raqibni tanlang:</label>
              <select
                value={targetId}
                onChange={(e) => {
                  setTargetId(e.target.value);
                  setRequestedProperties([]);
                  setRequestedCash(0);
                }}
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none"
              >
                <option value="">-- O'yinchi tanlash --</option>
                {optionsTargets.map(p => (
                  <option key={p.id} value={p.id}>{p.nickname}</option>
                ))}
              </select>
            </div>

            {targetPlayer ? (
              <div className="grid grid-cols-2 gap-4">
                
                {/* MY SIDE (WHAT I OFFER) */}
                <div className="bg-slate-950/40 p-3.5 rounded-xl border border-white/5 flex flex-col gap-3 min-w-0">
                  <h4 className="text-[10px] font-black uppercase text-indigo-400 tracking-wide">
                    Mening taklifim:
                  </h4>

                  {/* Cash input */}
                  <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1.5 rounded-lg border border-white/10">
                    <Coins size={14} className="text-yellow-400" />
                    <input
                      type="number"
                      placeholder="Pul taklifi"
                      value={offeredCash || ''}
                      onChange={(e) => setOfferedCash(Math.max(0, parseInt(e.target.value) || 0))}
                      className="bg-transparent text-xs text-white border-none outline-none w-full font-mono placeholder:text-gray-600"
                    />
                  </div>

                  {/* Properties checkbox list */}
                  <div className="flex flex-col gap-1 max-h-40 overflow-y-auto">
                    <span className="text-[9px] text-gray-400 font-mono">Xususiyatlarni tanlang:</span>
                    {myPropsList.length === 0 ? (
                      <span className="text-[10px] italic text-gray-600">Mulk yoʻq</span>
                    ) : (
                      myPropsList.map(p => (
                        <button
                          key={p.id}
                          onClick={() => handleToggleMyProp(p.id)}
                          className={`w-full py-1.5 px-2 text-[10px] font-bold rounded-lg text-left flex items-center justify-between border cursor-pointer
                            ${offeredProperties.includes(p.id) 
                              ? 'bg-indigo-600 border-indigo-500 text-white' 
                              : 'bg-slate-900 border-white/5 text-gray-300'
                            }
                          `}
                        >
                          <span className="truncate">{p.name}</span>
                          {p.state?.mortgaged && <span className="text-[8px] text-red-400">Garov</span>}
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {/* THEIR SIDE (WHAT I REQUEST) */}
                <div className="bg-slate-950/40 p-3.5 rounded-xl border border-white/5 flex flex-col gap-3 min-w-0">
                  <h4 className="text-[10px] font-black uppercase text-emerald-400 tracking-wide">
                    Raqibdan soʻrovim:
                  </h4>

                  {/* Cash input */}
                  <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1.5 rounded-lg border border-white/10">
                    <Coins size={14} className="text-yellow-400" />
                    <input
                      type="number"
                      placeholder="Pul so'rovi"
                      value={requestedCash || ''}
                      onChange={(e) => setRequestedCash(Math.max(0, parseInt(e.target.value) || 0))}
                      className="bg-transparent text-xs text-white border-none outline-none w-full font-mono placeholder:text-gray-600"
                    />
                  </div>

                  {/* Properties checkbox list */}
                  <div className="flex flex-col gap-1 max-h-40 overflow-y-auto">
                    <span className="text-[9px] text-gray-400 font-mono">Mulklar roʻyxati:</span>
                    {targetPropsList.length === 0 ? (
                      <span className="text-[10px] italic text-gray-600">Mulk yoʻq</span>
                    ) : (
                      targetPropsList.map(p => (
                        <button
                          key={p.id}
                          onClick={() => handleToggleTargetProp(p.id)}
                          className={`w-full py-1.5 px-2 text-[10px] font-bold rounded-lg text-left flex items-center justify-between border cursor-pointer
                            ${requestedProperties.includes(p.id) 
                              ? 'bg-emerald-600 border-emerald-500 text-white' 
                              : 'bg-slate-900 border-white/5 text-gray-300'
                            }
                          `}
                        >
                          <span className="truncate">{p.name}</span>
                          {p.state?.mortgaged && <span className="text-[8px] text-red-500">Garov</span>}
                        </button>
                      ))
                    )}
                  </div>
                </div>

              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-900/20 border border-dashed border-white/5 rounded-2xl">
                <Users size={32} className="text-gray-600 mb-2" />
                <p className="text-xs text-gray-500 italic max-w-xs">
                  Kim bilan savdo bitimi tuzmoqchisiz? Yuqoridan oʻyinchini tanlang.
                </p>
              </div>
            )}

            <div className="flex gap-2.5 border-t border-white/5 pt-4 mt-2">
              <button
                onClick={onClose}
                className="flex-1 cursor-pointer bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-bold py-2.5 px-4 rounded-xl"
              >
                YOPISH
              </button>
              <button
                onClick={handleSendTrade}
                disabled={!targetId}
                className={`flex-1 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1 cursor-pointer
                  ${targetId 
                    ? 'bg-blue-600 text-white hover:bg-blue-500' 
                    : 'bg-white/10 text-white/30 cursor-not-allowed'
                  }
                `}
              >
                <ArrowLeftRight size={14} /> TAKLIF YUBORISH
              </button>
            </div>

          </div>
        )}

        {/* DIALOG SCENE: INCOMING TRADES */}
        {activeTab === 'incoming' && (
          <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-3 min-h-0">
            {myIncomingTrades.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center italic text-gray-500 text-xs">
                Sizga yuborilgan yangi takliflar mavjud emas.
              </div>
            ) : (
              myIncomingTrades.map((t: any) => {
                const sender = players[t.from];
                return (
                  <div key={t.id} className="bg-slate-950/60 p-4 rounded-xl border border-white/5 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-gray-400">Taklif yuboruvchi:</span>
                      <span className="text-xs font-black text-indigo-400 uppercase tracking-wider">{sender?.nickname}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs border bg-[#1c2a47] p-2.5 rounded-lg border-white/5">
                      <div>
                        <span className="text-[9px] text-gray-400 uppercase font-black">Siz olasiz:</span>
                        <div className="font-semibold text-yellow-400 font-mono mt-0.5">${t.offeredCash}</div>
                        <div className="text-[10px] text-gray-300 mt-1 space-y-0.5">
                          {t.offeredProperties.map((id: number) => (
                            <div key={id} className="truncate">• {BOARD_SPACES.find(s => s.id === id)?.name}</div>
                          ))}
                          {t.offeredProperties.length === 0 && <div className="text-gray-500 italic">Mulklar yoʻq</div>}
                        </div>
                      </div>

                      <div>
                        <span className="text-[9px] text-gray-400 uppercase font-black">Sizdan soʻramoqda:</span>
                        <div className="font-semibold text-yellow-400 font-mono mt-0.5">${t.requestedCash}</div>
                        <div className="text-[10px] text-gray-300 mt-1 space-y-0.5">
                          {t.requestedProperties.map((id: number) => (
                            <div key={id} className="truncate">• {BOARD_SPACES.find(s => s.id === id)?.name}</div>
                          ))}
                          {t.requestedProperties.length === 0 && <div className="text-gray-500 italic">Mulklar yoʻq</div>}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2.5 mt-1 justify-end">
                      <button
                        onClick={() => onRejectTrade(t.id)}
                        className="bg-red-950/50 hover:bg-red-900 border border-red-500/20 text-red-400 text-xs py-1.5 px-3.5 rounded-lg flex items-center gap-1 cursor-pointer font-bold"
                      >
                        <X size={12} /> Rad Etish
                      </button>
                      <button
                        onClick={() => onAcceptTrade(t)}
                        className="bg-green-600 hover:bg-green-500 text-white text-xs py-1.5 px-3.5 rounded-lg flex items-center gap-1 cursor-pointer font-black"
                      >
                        <Check size={12} /> Qabul Qilish
                      </button>
                    </div>
                  </div>
                );
              })
            )}

            <button
              onClick={onClose}
              className="mt-4 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-xs font-bold py-2 px-4 rounded-xl cursor-pointer"
            >
              YOPISH
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
