/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameRoom, Player, BoardPropertyState, GamePhase, ChanceCard } from '../types';
import { BOARD_SPACES } from '../constants';
import { useGameActions } from '../hooks/useGameActions';
import { useCheatCodes } from '../hooks/useCheatCodes';

// Components
import { PropertyCard } from '../components/Board/PropertyCard';
import { MyPanel } from '../components/panels/MyPanel';
import { OtherPlayerCard } from '../components/panels/OtherPlayerCard';
import { Chat } from '../components/Chat';
import { DiceRoll } from '../components/DiceRoll';
import { CardModal } from '../components/CardModal';
import { TradeModal } from '../components/TradeModal';
import { AuctionModal } from '../components/AuctionModal';

import { Shield, VolumeX, Menu, LogOut, Info, AlertTriangle } from 'lucide-react';

interface GameScreenProps {
  room: GameRoom;
  myPlayerId: string;
  updateRoomState: (updater: (prev: GameRoom) => GameRoom) => Promise<void>;
  onLeaveRoom: () => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  localTrades: any[];
  setLocalTrades: React.Dispatch<React.SetStateAction<any[]>>;
  activeAuction: any | null;
  setActiveAuction: (auction: any) => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  room,
  myPlayerId,
  updateRoomState,
  onLeaveRoom,
  showToast,
  localTrades,
  setLocalTrades,
  activeAuction,
  setActiveAuction
}) => {
  const myPlayer = room.players[myPlayerId];
  const isMyTurn = room.gameState.currentTurn === myPlayerId;

  // Actions custom hook bindings
  const {
    rollDice,
    buyProperty,
    skipProperty,
    buildHouse,
    sellHouse,
    mortgageProperty,
    unmortgageProperty,
    endTurn,
    declareBankruptcy,
    initiateTrade,
    acceptTrade,
    rejectTrade,
  } = useGameActions(
    room,
    myPlayerId,
    updateRoomState,
    showToast,
    setActiveAuction,
    setLocalTrades
  );

  // Cheat code hooks
  const { handleCheatCode } = useCheatCodes(
    room.meta.difficulty,
    updateRoomState,
    showToast
  );

  // Local dialog UI toggles
  const [isTradeOpen, setIsTradeOpen] = useState(false);
  const [showDiceAnimation, setShowDiceAnimation] = useState(false);
  const [activeDrewCard, setActiveDrewCard] = useState<ChanceCard | null>(null);
  const [activeDrewCardType, setActiveDrewCardType] = useState<'chance' | 'treasury' | null>(null);

  // Monitor dice rolling for graphic overlays
  useEffect(() => {
    if (room.gameState.diceResult && room.gameState.diceResult[0] > 0) {
      setShowDiceAnimation(true);
      const timer = setTimeout(() => {
        setShowDiceAnimation(false);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [room.gameState.diceResult]);

  // Monitor drawn cards for game engine triggers
  useEffect(() => {
    if (isMyTurn && room.gameState.phase === 'done') {
      // Check if last event drawn a card so we can show it locally!
      const logs = room.gameState.gameLog;
      const lastLog = logs[logs.length - 1];
      if (lastLog && lastLog.includes('tortdi:')) {
        // Find which card
        const cardIdMatch = lastLog.match(/KARTOCHKA #([A-Z0-9]+)/);
        if (cardIdMatch) {
          const cardId = cardIdMatch[1];
          const isChance = lastLog.includes('Shans');
          const pool = isChance ? require('../constants').CHANCE_CARDS : require('../constants').TREASURY_CARDS;
          const card = pool.find((c: any) => c.id === cardId);
          if (card) {
            setActiveDrewCard(card);
            setActiveDrewCardType(isChance ? 'chance' : 'treasury');
          }
        }
      }
    }
  }, [room.gameState.gameLog]);

  // Handle chat inputs & parse cheats
  const handleSendMessage = async (text: string, toId: string | null, isPrivate: boolean) => {
    const msgId = Math.random().toString(36).substring(2, 10).toUpperCase();
    const newMsgObj = {
      from: myPlayerId,
      fromName: myPlayer?.nickname || 'Oʻyinchi',
      to: toId,
      text,
      timestamp: Date.now(),
      isPrivate
    };

    // Firebase write or local state modification
    await updateRoomState((prev) => {
      const next = { ...prev };
      if (!next.chat) next.chat = { messages: {} };
      next.chat.messages[msgId] = newMsgObj;
      return next;
    });
  };

  const handleInterceptCheat = async (inputText: string): Promise<boolean> => {
    return handleCheatCode(inputText, myPlayerId, room.players);
  };

  // Other players list filtering out empty / bankrupt spots cleanly with privacy
  const otherPlayers = (Object.values(room.players || {}) as Player[]).filter(p => p.id !== myPlayerId);

  // Auction trigger handling
  const handlePlaceAuctionBid = async (amount: number) => {
    if (!activeAuction) return;
    setActiveAuction({
      ...activeAuction,
      currentBid: amount,
      highestBidderId: myPlayerId,
      timer: 10 // Reset timer
    });
  };

  const handleAuctionEnd = async (winnerId: string | null, bidAmount: number) => {
    if (!activeAuction) return;

    if (winnerId && bidAmount) {
      const winner = room.players[winnerId];
      const space = BOARD_SPACES[activeAuction.propertyId];

      if (winner && space) {
        await updateRoomState((prev) => {
          const next = { ...prev };
          const pWinner = { ...next.players[winnerId] };
          pWinner.money -= bidAmount;
          pWinner.properties = [...pWinner.properties, activeAuction.propertyId];

          next.board.properties[activeAuction.propertyId] = {
            ownerId: winnerId,
            houses: 0,
            mortgaged: false
          };
          next.players[winnerId] = pWinner;
          next.gameState.phase = 'done';
          next.gameState.gameLog.push(
            `🏛️ O'yinchi ${pWinner.nickname} kim oshdi savdosida g'olib chiqdi va "${space.name}" mulkini $${bidAmount} ga sotib oldi!`
          );

          return next;
        });
        showToast(`Kim oshdi savdosi muvaffaqiyatli yakunlandi!`, 'success');
      }
    } else {
      await updateRoomState((prev) => {
        const next = { ...prev };
        next.gameState.phase = 'done';
        next.gameState.gameLog.push(`🏳️ Kim oshdi savdosida ishtirokchilar boʻlmadi, yakunlandi.`);
        return next;
      });
    }

    setActiveAuction(null);
  };

  return (
    <div className="h-screen bg-[#1a1a2e] text-white flex flex-col overflow-hidden font-sans select-none">
      
      {/* HUD HEADER PANEL BAR */}
      <header className="h-14 bg-[#16213e] border-b border-white/10 flex items-center justify-between px-6 shrink-0 z-10 w-full">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-yellow-400 to-orange-500 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20 flex-shrink-0 font-sans">
            <span className="text-2xl font-black text-[#1a1a2e]">M</span>
          </div>
          <div className="flex flex-col text-left">
            <h1 className="text-sm md:text-base font-black tracking-tighter leading-none bg-gradient-to-r from-yellow-400 via-orange-400 to-red-500 bg-clip-text text-transparent uppercase">
              {room.meta.name}
            </h1>
            <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest leading-none mt-1">
              O'zbek Versiyasi
            </p>
          </div>
        </div>

        {/* MOBILE DEVICE WARNING BAR */}
        <div className="hidden lg:flex items-center gap-1.5 bg-[#0f3460] border border-white/10 px-3 py-1 rounded-full text-[10px] text-blue-300 font-bold">
          <Info size={12} className="text-blue-400" /> Oʻyin kompyuterda yaxshi ishlaydi (Landscape)
        </div>

        <div className="flex items-center gap-4 animate-fade-in">
          <div className="flex flex-col items-end text-right">
            <span className="text-xs text-gray-400 font-bold font-mono">ID: {room.roomId}</span>
            {room.meta.password && (
              <span className="text-[9px] font-mono text-yellow-500 font-extrabold uppercase tracking-wide leading-none mt-1">
                PAROL: {room.meta.password}
              </span>
            )}
          </div>
          
          <div className="h-8 w-[1px] bg-white/10 hidden sm:block"></div>
          
          {/* Player active list inline circles */}
          <div className="flex gap-1.5 hidden md:flex items-center">
            {Object.values(room.players || {}).map((p: any) => (
              <div 
                key={p.id} 
                className={`w-7 h-7 rounded-full border flex items-center justify-center bg-white/5 text-xs relative
                  ${room.gameState.currentTurn === p.id ? 'border-yellow-400 shadow-md ring-2 ring-yellow-400/20' : 'border-white/10'}
                  ${p.isBankrupt ? 'opacity-40 grayscale' : ''}
                `}
                style={{ borderColor: p.color }}
                title={p.nickname}
              >
                {p.tokenEmoji || '🚗'}
              </div>
            ))}
          </div>

          <div className="h-8 w-[1px] bg-white/10 hidden md:block"></div>

          <button
            onClick={onLeaveRoom}
            className="cursor-pointer font-black text-[10px] tracking-wider uppercase bg-red-600/10 hover:bg-red-600 border border-red-500/20 text-red-400 hover:text-white px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all"
          >
            <LogOut size={12} /> chiqish
          </button>
        </div>
      </header>

      {/* CORE DESKTOP VIEW SCREEN LAYOUT */}
      <div className="flex-1 flex overflow-hidden p-4 gap-4">
        
        {/* PANEL LEFT: MY PLAYER CARD WITH TRIGGERS */}
        <div className="w-[280px] flex flex-col gap-4 overflow-y-auto flex-shrink-0">
          {myPlayer && (
            <MyPanel
              player={myPlayer}
              isMyTurn={isMyTurn}
              phase={room.gameState.phase}
              onRollDice={rollDice}
              onBuyProperty={buyProperty}
              onSkipProperty={skipProperty}
              onBuildHouse={buildHouse}
              onSellHouse={sellHouse}
              onMortgage={mortgageProperty}
              onUnmortgage={unmortgageProperty}
              onEndTurn={endTurn}
              onBankruptcy={declareBankruptcy}
              onInitiateTrade={() => setIsTradeOpen(true)}
              boardProperties={room.board.properties}
            />
          )}

          {/* OTHERS READABLE STATS LIST (PRIVACY-COMPLIANT) */}
          <div className="flex flex-col gap-2 border-t border-white/5 pt-3">
            <span className="text-[10px] uppercase font-black text-gray-500 tracking-wider px-1">Raqiblar:</span>
            {otherPlayers.map(p => (
              <OtherPlayerCard
                key={p.id}
                nickname={p.nickname}
                color={p.color}
                position={p.position}
                propertyCount={p.properties?.length || 0}
                isBankrupt={p.isBankrupt}
                isCurrentTurn={room.gameState.currentTurn === p.id}
                tokenEmoji={p.tokenEmoji}
              />
            ))}
          </div>
        </div>

        {/* CENTER COLUMN: GAME BOARD SCENIC GRID */}
        <div className="flex-1 flex flex-col overflow-y-auto bg-[#0a0a16] border border-white/5 rounded-2xl p-3 shadow-inner relative justify-center bg-gradient-to-b from-[#0b0c16] to-[#04050a]">
          {/* 8 columns x 5 rows grid layout of all 40 slots sequentially */}
          <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-1.5 w-full max-w-5xl mx-auto auto-rows-max p-2">
            {BOARD_SPACES.map((space) => {
              const state = room.board.properties[space.id];
              const owner = state?.ownerId ? room.players[state.ownerId] : undefined;
              
              // Find all active solvent players on this space
              const playersOnSpace = (Object.values(room.players || {}) as Player[]).filter(
                p => !p.isBankrupt && p.position === space.id
              );

              return (
                <PropertyCard
                  key={space.id}
                  space={space}
                  state={state}
                  playersOnSpace={playersOnSpace}
                  owner={owner}
                  isActivePosition={myPlayer?.position === space.id}
                  isMyTurn={isMyTurn}
                />
              );
            })}
          </div>
        </div>

        {/* PANEL RIGHT: LIVE CHAT AND EVENTS RECORDER */}
        <div className="w-[300px] flex-shrink-0 h-full">
          <Chat
            messages={room.chat?.messages || {}}
            players={room.players}
            myPlayerId={myPlayerId}
            onSendMessage={handleSendMessage}
            gameLog={room.gameState.gameLog || []}
            onInterceptCheat={handleInterceptCheat}
          />
        </div>

      </div>

      {/* OVERLAY DIALOGS GATEWAY */}
      <AnimatePresence>
        {/* Dice Animation Modal overlay */}
        {showDiceAnimation && (
          <DiceRoll
            dice={room.gameState.diceResult}
            visible={showDiceAnimation}
          />
        )}

        {/* Drawn Card display */}
        {activeDrewCard && activeDrewCardType && (
          <CardModal
            card={activeDrewCard}
            type={activeDrewCardType}
            onClose={() => {
              setActiveDrewCard(null);
              setActiveDrewCardType(null);
            }}
          />
        )}

        {/* Trade System builder modal */}
        {isTradeOpen && (
          <TradeModal
            players={room.players}
            myPlayerId={myPlayerId}
            boardProperties={room.board.properties}
            incomingTrades={localTrades}
            onInitiateTrade={initiateTrade}
            onAcceptTrade={acceptTrade}
            onRejectTrade={rejectTrade}
            onClose={() => setIsTradeOpen(false)}
          />
        )}

        {/* Bidding Auction interface */}
        {activeAuction && (
          <AuctionModal
            propertyId={activeAuction.propertyId}
            players={room.players}
            myPlayerId={myPlayerId}
            onPlaceBid={handlePlaceAuctionBid}
            onAuctionEnd={handleAuctionEnd}
          />
        )}
      </AnimatePresence>

      {/* Footer Status */}
      <footer className="h-8 bg-[#16213e] px-4 flex items-center justify-between text-[10px] text-gray-500 shrink-0 border-t border-white/10 z-10 w-full">
        <div className="flex gap-4">
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> Ping: 24ms
          </span>
          <span>Server: Tashkent-01</span>
        </div>
        <div className="flex gap-4 font-mono">
          <span>QIYINCHILIK: {room.meta.difficulty.toUpperCase()}</span>
          <span className="text-yellow-500/80 font-bold tracking-widest uppercase">V1.0.4-STABLE</span>
        </div>
      </footer>

    </div>
  );
};
