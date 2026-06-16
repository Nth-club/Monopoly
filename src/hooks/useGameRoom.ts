/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { db, isFirebaseConfigured } from '../firebase';
import { 
  GameRoom, Player, GameState, BoardPropertyState, 
  ChatMessage, Difficulty, Screen 
} from '../types';
import { BOARD_SPACES, DIFFICULTY_CONFIG, CHANCE_CARDS, TREASURY_CARDS } from '../constants';
import { calculateRent, checkBuildHouseEligibility } from '../gameLogic';

// Firebase imports
import { 
  ref, set as rtdbSet, update as rtdbUpdate, 
  onValue, get as rtdbGet, remove as rtdbRemove, push as rtdbPush 
} from 'firebase/database';

export function useGameRoom() {
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [offlineMode, setOfflineMode] = useState<boolean>(!isFirebaseConfigured);
  const [myPlayerId, setMyPlayerId] = useState<string | null>(null);
  const [screen, setScreen] = useState<Screen>('home');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Active trades in current memory (for local fallback)
  const [localTrades, setLocalTrades] = useState<any[]>([]);
  // Active auction in current memory
  const [activeAuction, setActiveAuction] = useState<any | null>(null);

  // References for live Firebase listener unsubscribes
  const roomListenerRef = useRef<(() => void) | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(prev => prev?.message === message ? null : prev);
    }, 4000);
  };

  // Keep track of our myPlayerId in local/session storage so we don't lose it on reload
  useEffect(() => {
    const savedMyId = sessionStorage.getItem('monopoly_my_player_id');
    const savedRoomId = sessionStorage.getItem('monopoly_current_room_id');
    const isOffline = sessionStorage.getItem('monopoly_offline_mode') === 'true';

    if (savedMyId && savedRoomId) {
      setMyPlayerId(savedMyId);
      setOfflineMode(isOffline);
      if (isOffline) {
        // Try to load local room
        const savedRoom = localStorage.getItem(`local_room_${savedRoomId}`);
        if (savedRoom) {
          try {
            setRoom(JSON.parse(savedRoom));
            setScreen('lobby'); // or game if playing
          } catch (e) {
            console.error('Failed to parse local room', e);
          }
        }
      } else if (isFirebaseConfigured && db) {
        // Subscribe to Firebase room
        subscribeToRoom(savedRoomId, savedMyId);
      }
    }
  }, []);

  const subscribeToRoom = (roomId: string, playerId: string) => {
    if (!db) return;
    if (roomListenerRef.current) {
      roomListenerRef.current();
    }

    const roomRef = ref(db, `rooms/${roomId}`);
    const unsubscribe = onValue(roomRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const fullRoom: GameRoom = {
          roomId,
          meta: data.meta,
          players: data.players || {},
          gameState: data.gameState || { currentTurn: '', phase: 'waiting', diceResult: [1, 1], doubleCount: 0, gameLog: [] },
          board: data.board || { properties: {} },
          chat: data.chat || { messages: {} },
          chanceCards: data.chanceCards || { deck: [], discardPile: [] },
          treasuryCards: data.treasuryCards || { deck: [], discardPile: [] },
        };
        setRoom(fullRoom);

        // Update screens based on current status
        if (fullRoom.meta.status === 'waiting') {
          setScreen('lobby');
        } else if (fullRoom.meta.status === 'playing') {
          setScreen('game');
        } else if (fullRoom.meta.status === 'finished') {
          setScreen('end');
        }
      } else {
        // Room was deleted
        setRoom(null);
        setScreen('home');
        showToast('Xona oʻchirildi yoki topilmadi.', 'error');
        sessionStorage.clear();
      }
    }, (error) => {
      console.error("Firebase Room sync error:", error);
      showToast("Xona maʼlumotlarini oʻqishda xatolik.", "error");
    });

    roomListenerRef.current = () => unsubscribe();
  };

  const createRoom = async (
    name: string,
    password?: string,
    difficulty: Difficulty = 'oʻrta',
    maxPlayers = 4,
    countryCount = 28,
    myNickname: string = 'Oʻyinchi'
  ): Promise<string> => {
    const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
    const pid = Math.random().toString(36).substring(2, 10).toUpperCase();

    const config = DIFFICULTY_CONFIG[difficulty];
    const newPlayer: Player = {
      id: pid,
      nickname: myNickname,
      color: '#EF4444', // Default host red
      money: config.startMoney,
      position: 0,
      properties: [],
      inJail: false,
      jailTurns: 0,
      isBankrupt: false,
      isReady: true,
      lastSeen: Date.now(),
      tokenEmoji: '🚗'
    };

    const initialBoardProperties: Record<number, BoardPropertyState> = {};
    BOARD_SPACES.forEach(space => {
      if (space.type === 'property' || space.type === 'railroad' || space.type === 'utility') {
        initialBoardProperties[space.id] = {
          ownerId: null,
          houses: 0,
          mortgaged: false,
        };
      }
    });

    // Shuffle cards helper
    const shuffle = (array: string[]) => {
      const copy = [...array];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const chanceDeck = shuffle(CHANCE_CARDS.map(c => c.id));
    const treasuryDeck = shuffle(TREASURY_CARDS.map(c => c.id));

    const initialRoom: GameRoom = {
      roomId,
      meta: {
        name,
        password: password || '',
        difficulty,
        maxPlayers,
        countryCount,
        status: 'waiting',
        createdAt: Date.now(),
        hostId: pid,
      },
      players: {
        [pid]: newPlayer,
      },
      gameState: {
        currentTurn: pid,
        phase: 'waiting',
        diceResult: [1, 1],
        doubleCount: 0,
        gameLog: [`🎯 ${myNickname} xonani yaratdi [KOD: ${roomId}]`],
      },
      board: {
        properties: initialBoardProperties,
      },
      chat: {
        messages: {},
      },
      chanceCards: {
        deck: chanceDeck,
        discardPile: [],
      },
      treasuryCards: {
        deck: treasuryDeck,
        discardPile: [],
      }
    };

    if (offlineMode || !db) {
      setOfflineMode(true);
      setMyPlayerId(pid);
      setRoom(initialRoom);
      setScreen('lobby');
      localStorage.setItem(`local_room_${roomId}`, JSON.stringify(initialRoom));
      sessionStorage.setItem('monopoly_my_player_id', pid);
      sessionStorage.setItem('monopoly_current_room_id', roomId);
      sessionStorage.setItem('monopoly_offline_mode', 'true');
    } else {
      try {
        await rtdbSet(ref(db, `rooms/${roomId}`), initialRoom);
        setMyPlayerId(pid);
        setOfflineMode(false);
        sessionStorage.setItem('monopoly_my_player_id', pid);
        sessionStorage.setItem('monopoly_current_room_id', roomId);
        sessionStorage.setItem('monopoly_offline_mode', 'false');
        subscribeToRoom(roomId, pid);
      } catch (err) {
        console.error('Firebase save failed, falling back to offline mode', err);
        setOfflineMode(true);
        setMyPlayerId(pid);
        setRoom(initialRoom);
        setScreen('lobby');
        localStorage.setItem(`local_room_${roomId}`, JSON.stringify(initialRoom));
        sessionStorage.setItem('monopoly_my_player_id', pid);
        sessionStorage.setItem('monopoly_current_room_id', roomId);
        sessionStorage.setItem('monopoly_offline_mode', 'true');
      }
    }

    showToast('Xona muvaffaqiyatli yaratildi!', 'success');
    return roomId;
  };

  const joinRoom = async (roomIdToJoin: string, passwordCandidate?: string, myNickname: string = 'Mehmon'): Promise<void> => {
    const cleanRoomId = roomIdToJoin.trim().toUpperCase();
    const pid = Math.random().toString(36).substring(2, 10).toUpperCase();

    if (offlineMode || !db) {
      // Offline mode room fetch
      const savedRoomStr = localStorage.getItem(`local_room_${cleanRoomId}`);
      if (!savedRoomStr) {
        throw new Error('Xona topilmadi');
      }
      const localRoom: GameRoom = JSON.parse(savedRoomStr);

      if (localRoom.meta.password && localRoom.meta.password !== passwordCandidate) {
        throw new Error('Xona paroli notoʻgʻri');
      }

      const currentCount = Object.keys(localRoom.players).length;
      if (currentCount >= localRoom.meta.maxPlayers) {
        throw new Error('Xona allaqachon toʻla');
      }

      if (localRoom.meta.status !== 'waiting') {
        throw new Error('Oʻyin allaqachon boshlangan');
      }

      const colors = ['#EF4444', '#3B82F6', '#22C55E', '#F59E0B'];
      const emojis = ['🚗', '✈️', '🚢', '🏆'];
      const usedColors = Object.values(localRoom.players).map(p => p.color);
      const availableColor = colors.find(c => !usedColors.includes(c)) || colors[currentCount % 4];
      const availableEmoji = emojis.find(e => !Object.values(localRoom.players).some(p => p.tokenEmoji === e)) || emojis[currentCount % 4];

      const config = DIFFICULTY_CONFIG[localRoom.meta.difficulty];
      const newPlayer: Player = {
        id: pid,
        nickname: myNickname,
        color: availableColor,
        money: config.startMoney,
        position: 0,
        properties: [],
        inJail: false,
        jailTurns: 0,
        isBankrupt: false,
        isReady: false,
        lastSeen: Date.now(),
        tokenEmoji: availableEmoji
      };

      const updatedRoom: GameRoom = {
        ...localRoom,
        players: {
          ...localRoom.players,
          [pid]: newPlayer,
        },
        gameState: {
          ...localRoom.gameState,
          gameLog: [...localRoom.gameState.gameLog, `👋 ${myNickname} xonaga qoʻshildi`],
        }
      };

      setRoom(updatedRoom);
      setMyPlayerId(pid);
      setOfflineMode(true);
      setScreen('lobby');
      localStorage.setItem(`local_room_${cleanRoomId}`, JSON.stringify(updatedRoom));
      sessionStorage.setItem('monopoly_my_player_id', pid);
      sessionStorage.setItem('monopoly_current_room_id', cleanRoomId);
      sessionStorage.setItem('monopoly_offline_mode', 'true');
      showToast('Xonaga muvaffaqiyatli qoʻshildingiz.', 'success');
      return;
    }

    // Firebase real-time database query
    try {
      const roomSnapshot = await rtdbGet(ref(db, `rooms/${cleanRoomId}`));
      if (!roomSnapshot.exists()) {
        throw new Error('Xona topilmadi');
      }

      const fbRoom = roomSnapshot.val();
      if (fbRoom.meta.password && fbRoom.meta.password !== passwordCandidate) {
        throw new Error('Xona paroli notoʻgʻri');
      }

      const playersCount = Object.keys(fbRoom.players || {}).length;
      if (playersCount >= fbRoom.meta.maxPlayers) {
        throw new Error('Xona toʻliq');
      }

      if (fbRoom.meta.status !== 'waiting') {
        throw new Error('Oʻyin boshlangan');
      }

      const colors = ['#EF4444', '#3B82F6', '#22C55E', '#F59E0B'];
      const emojis = ['🚗', '✈️', '🚢', '🏆'];
      const usedColors = Object.values(fbRoom.players || {}).map((p: any) => p.color);
      const usedEmojis = Object.values(fbRoom.players || {}).map((p: any) => p.tokenEmoji);
      const availableColor = colors.find(c => !usedColors.includes(c)) || colors[playersCount % 4];
      const availableEmoji = emojis.find(e => !usedEmojis.includes(e)) || emojis[playersCount % 4];

      const config = DIFFICULTY_CONFIG[fbRoom.meta.difficulty as Difficulty];
      const newPlayer: Player = {
        id: pid,
        nickname: myNickname,
        color: availableColor,
        money: config.startMoney,
        position: 0,
        properties: [],
        inJail: false,
        jailTurns: 0,
        isBankrupt: false,
        isReady: false,
        lastSeen: Date.now(),
        tokenEmoji: availableEmoji
      };

      await rtdbUpdate(ref(db, `rooms/${cleanRoomId}/players/${pid}`), newPlayer);
      
      // Add chat / log system event
      const logMsgId = Math.random().toString(36).substring(2, 12).toUpperCase();
      await rtdbSet(ref(db, `rooms/${cleanRoomId}/gameState/gameLog/${fbRoom.gameState.gameLog?.length || 0}`), `👋 ${myNickname} xonaga qoʻshildi`);

      setMyPlayerId(pid);
      setOfflineMode(false);
      setScreen('lobby');
      sessionStorage.setItem('monopoly_my_player_id', pid);
      sessionStorage.setItem('monopoly_current_room_id', cleanRoomId);
      sessionStorage.setItem('monopoly_offline_mode', 'false');
      subscribeToRoom(cleanRoomId, pid);
      showToast('Xonaga qoʻshildingiz!', 'success');
    } catch (err: any) {
      throw new Error(err.message || 'Xonaga qoʻshilishda xatolik yuz berdi');
    }
  };

  const leaveRoom = () => {
    if (!room || !myPlayerId) return;

    if (offlineMode) {
      const restPlayers = { ...room.players };
      delete restPlayers[myPlayerId];

      const isHostLeaving = room.meta.hostId === myPlayerId;
      const playerArray = Object.keys(restPlayers);

      if (playerArray.length === 0) {
        localStorage.removeItem(`local_room_${room.roomId}`);
      } else {
        const nextHostId = isHostLeaving ? playerArray[0] : room.meta.hostId;
        const updatedRoom: GameRoom = {
          ...room,
          players: restPlayers,
          meta: {
            ...room.meta,
            hostId: nextHostId,
          }
        };
        localStorage.setItem(`local_room_${room.roomId}`, JSON.stringify(updatedRoom));
      }
    } else if (db) {
      const isHostLeaving = room.meta.hostId === myPlayerId;
      const playerArray = Object.keys(room.players).filter(id => id !== myPlayerId);

      if (playerArray.length === 0) {
        // Delete room when last player leaves
        rtdbRemove(ref(db, `rooms/${room.roomId}`));
      } else {
        rtdbRemove(ref(db, `rooms/${room.roomId}/players/${myPlayerId}`));
        if (isHostLeaving) {
          rtdbUpdate(ref(db, `rooms/${room.roomId}/meta`), { hostId: playerArray[0] });
        }
      }
    }

    setRoom(null);
    setMyPlayerId(null);
    setScreen('home');
    sessionStorage.clear();
    showToast('Xonadan chiqib ketdingiz.', 'info');
  };

  const setReady = async (isReady: boolean) => {
    if (!room || !myPlayerId) return;

    if (offlineMode) {
      const updatedRoom: GameRoom = {
        ...room,
        players: {
          ...room.players,
          [myPlayerId]: {
            ...room.players[myPlayerId],
            isReady,
          }
        }
      };
      setRoom(updatedRoom);
      localStorage.setItem(`local_room_${room.roomId}`, JSON.stringify(updatedRoom));
    } else if (db) {
      rtdbUpdate(ref(db, `rooms/${room.roomId}/players/${myPlayerId}`), { isReady });
    }
  };

  const startGame = async () => {
    if (!room || !myPlayerId) return;

    // Shuffle turn order
    const playerIds = Object.keys(room.players);
    const sortedPlayerIds = [...playerIds].sort(() => Math.random() - 0.5);
    const firstPlayerId = sortedPlayerIds[0];

    const logs = [...room.gameState.gameLog, `🎬 O'yin boshlandi! Navbat: ${room.players[firstPlayerId].nickname}`];

    if (offlineMode) {
      const updatedRoom: GameRoom = {
        ...room,
        meta: {
          ...room.meta,
          status: 'playing',
        },
        gameState: {
          ...room.gameState,
          currentTurn: firstPlayerId,
          phase: 'waiting',
          gameLog: logs,
        }
      };
      setRoom(updatedRoom);
      setScreen('game');
      localStorage.setItem(`local_room_${room.roomId}`, JSON.stringify(updatedRoom));
    } else if (db) {
      await rtdbUpdate(ref(db, `rooms/${room.roomId}/meta`), { status: 'playing' });
      await rtdbUpdate(ref(db, `rooms/${room.roomId}/gameState`), {
        currentTurn: firstPlayerId,
        phase: 'waiting',
        gameLog: logs,
      });
    }
  };

  const updateRoomState = async (updater: (prev: GameRoom) => GameRoom) => {
    if (!room) return;
    const nextRoom = updater(room);

    if (offlineMode) {
      setRoom(nextRoom);
      localStorage.setItem(`local_room_${room.roomId}`, JSON.stringify(nextRoom));
    } else if (db) {
      await rtdbSet(ref(db, `rooms/${room.roomId}`), nextRoom);
    }
  };

  return {
    room,
    offlineMode,
    myPlayerId,
    screen,
    toast,
    toastData: toast,
    setScreen,
    showToast,
    createRoom,
    joinRoom,
    leaveRoom,
    setReady,
    startGame,
    updateRoomState,
    localTrades,
    setLocalTrades,
    activeAuction,
    setActiveAuction
  };
}
