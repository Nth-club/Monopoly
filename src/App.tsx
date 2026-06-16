/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useGameRoom } from './hooks/useGameRoom';
import { Difficulty } from './types';

// Screens
import { HomeScreen } from './screens/HomeScreen';
import { CreateRoom } from './screens/CreateRoom';
import { JoinRoom } from './screens/JoinRoom';
import { Lobby } from './screens/Lobby';
import { GameScreen } from './screens/GameScreen';
import { EndScreen } from './screens/EndScreen';

// Icons
import { AlertCircle, CheckCircle, Info } from 'lucide-react';

export default function App() {
  const [screen, setScreen] = useState<'home' | 'create' | 'join' | 'lobby' | 'game' | 'end'>('home');
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);

  // Custom Toast Notifier State
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Auto clear toast timer helper
  const showToast = (msg: string, type: 'success' | 'info' | 'error' = 'info') => {
    setToast({ msg, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Hook instance
  const {
    room,
    myPlayerId,
    offlineMode,
    createRoom,
    joinRoom,
    setReady,
    startGame,
    leaveRoom,
    updateRoomState,
  } = useGameRoom();

  // Real-time remote router synchronizer
  useEffect(() => {
    if (room?.meta?.status) {
      if (room.meta.status === 'playing' && screen !== 'game') {
        setScreen('game');
        showToast('O‘yin boshlandi!', 'success');
      } else if (room.meta.status === 'ended' && screen !== 'end') {
        setScreen('end');
        showToast('O‘yin yakunlandi!', 'info');
      } else if (room.meta.status === 'waiting' && screen !== 'lobby' && screen !== 'home' && screen !== 'create' && screen !== 'join') {
        // If reset to lobby
        setScreen('lobby');
      }
    }
  }, [room?.meta?.status, screen]);

  // Handle Create Room callback
  const handleCreateRoom = async (
    name: string,
    password?: string,
    difficulty: Difficulty = 'oʻrta',
    maxPlayers: number = 4,
    countryCount: number = 28,
    nickname: string = 'Egasi'
  ) => {
    const generatedId = await createRoom(name, password, difficulty, maxPlayers, countryCount, nickname);
    setActiveRoomId(generatedId);
    setScreen('lobby');
    showToast(`Xona yaratildi! ID: ${generatedId}`, 'success');
    return generatedId;
  };

  // Handle Join Room callback
  const handleJoinRoom = async (roomIdToJoin: string, passwordCandidate?: string, nickname: string = 'Oʻyinchi') => {
    await joinRoom(roomIdToJoin, passwordCandidate, nickname);
    setActiveRoomId(roomIdToJoin);
    setScreen('lobby');
    showToast(`Xonaga muvaffaqiyatli qoʻshildingiz!`, 'success');
  };

  // Handle Leave Room callback
  const handleLeaveRoom = () => {
    leaveRoom();
    setActiveRoomId(null);
    setScreen('home');
    showToast('Xonani tark etdingiz.', 'info');
  };

  // Auction sync state
  const [activeAuction, setActiveAuction] = useState<any | null>(null);

  // Local/Firebase Trades database
  const [localTrades, setLocalTrades] = useState<any[]>([]);

  // Render Screens based on state
  const renderCurrentScreen = () => {
    switch (screen) {
      case 'home':
        return (
          <HomeScreen
            onCreateClick={() => setScreen('create')}
            onJoinClick={() => setScreen('join')}
          />
        );
      case 'create':
        return (
          <CreateRoom
            onCreateRoom={handleCreateRoom}
            onBack={() => setScreen('home')}
          />
        );
      case 'join':
        return (
          <JoinRoom
            onJoinRoom={handleJoinRoom}
            onBack={() => setScreen('home')}
            offlineMode={offlineMode}
          />
        );
      case 'lobby':
        if (!room) return <div className="text-white text-center p-8">Xona ma'lumotlari kutilmoqda... (Lobby)</div>;
        return (
          <Lobby
            room={room}
            myPlayerId={myPlayerId}
            onSetReady={setReady}
            onStartGame={startGame}
            onLeave={handleLeaveRoom}
          />
        );
      case 'game':
        if (!room) return <div className="text-white text-center p-8">O'yin ma'lumotlari yuklanmoqda... (Game)</div>;
        return (
          <GameScreen
            room={room}
            myPlayerId={myPlayerId}
            updateRoomState={updateRoomState}
            onLeaveRoom={handleLeaveRoom}
            showToast={showToast}
            localTrades={localTrades}
            setLocalTrades={setLocalTrades}
            activeAuction={activeAuction}
            setActiveAuction={setActiveAuction}
          />
        );
      case 'end':
        if (!room) return <div className="text-white text-center p-8">O'yin yakuni ma'lumotlari topilmadi... (End)</div>;
        return (
          <EndScreen
            room={room}
            onHomeClick={() => {
              setActiveRoomId(null);
              setScreen('home');
            }}
          />
        );
      default:
        return <HomeScreen onCreateClick={() => setScreen('create')} onJoinClick={() => setScreen('join')} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a2e] text-white selection:bg-[#2196f3] selection:text-white antialiased">
      <AnimatePresence mode="wait">
        <div key={screen} className="min-h-screen">
          {renderCurrentScreen()}
        </div>
      </AnimatePresence>

      {/* OFFLINE STATUS PILLED BADGE HEADER */}
      {offlineMode && (
        <div className="fixed bottom-3 left-4 bg-yellow-500/15 border border-yellow-500/25 py-1 px-3 rounded-full text-[10px] text-yellow-400 font-mono font-bold uppercase tracking-wider z-50 flex items-center gap-1.5 shadow-md">
          <Info size={12} /> Local Offline Mode fallback active
        </div>
      )}

      {/* TOAST SYSTEM POPUP */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className={`fixed top-4 right-4 z-[99] max-w-sm rounded-xl p-3.5 shadow-2xl border flex items-center gap-3 select-none backdrop-blur-md
              ${toast.type === 'success' 
                ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-400' 
                : toast.type === 'error' 
                ? 'bg-red-950/90 border-red-500/30 text-red-400' 
                : 'bg-indigo-950/90 border-indigo-500/30 text-indigo-400'
              }
            `}
          >
            {toast.type === 'success' && <CheckCircle size={16} />}
            {toast.type === 'error' && <AlertCircle size={16} />}
            {toast.type === 'info' && <Info size={16} />}
            <span className="text-xs font-semibold leading-relaxed tracking-wide">{toast.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
