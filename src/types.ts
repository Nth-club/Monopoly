/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Screen = 'home' | 'create' | 'join' | 'lobby' | 'game' | 'end';
export type Difficulty = 'oson' | 'oʻrta' | 'qiyin';
export type SpaceType = 'go' | 'jail' | 'free' | 'go-jail' | 'property' | 'railroad' | 'utility' | 'tax' | 'chance' | 'treasury';
export type GamePhase = 'waiting' | 'rolled' | 'action' | 'done';

export interface Space {
  id: number;
  type: SpaceType;
  name?: string;
  desc?: string;
  color?: string;
  price?: number;
  rent?: number[]; // [base, 1 house, 2 houses, 3 houses, 4 houses, hotel]
  houseCost?: number;
  mortgage?: number;
  group?: string;
  amount?: number; // for tax
}

export interface ChanceCard {
  id: string;
  text: string;
  action: 'move' | 'nearest-railroad' | 'nearest-utility' | 'collect' | 'back' | 'go-jail' | 'repairs' | 'pay' | 'jail-free' | 'pay-all' | 'collect-all';
  value?: number;
  collect?: number;
  house?: number;
  hotel?: number;
}

export interface Player {
  id: string;
  nickname: string;
  color: string; // Hex color code
  money: number;
  position: number;
  properties: number[]; // Array of property ids owned
  inJail: boolean;
  jailTurns: number;
  isBankrupt: boolean;
  isReady: boolean;
  lastSeen: number; // For heartbeat connection checks
  tokenEmoji?: string; // 🚗, 🚢, ✈️, 🏆
}

export interface RoomMeta {
  name: string;
  password?: string;
  difficulty: Difficulty;
  maxPlayers: number;
  countryCount: number;
  status: 'waiting' | 'playing' | 'finished';
  createdAt: number;
  hostId: string;
}

export interface BoardPropertyState {
  ownerId: string | null;
  houses: number; // 0-4, 5 is hotel
  mortgaged: boolean;
}

export interface BoardState {
  properties: Record<number, BoardPropertyState>;
}

export interface GameState {
  currentTurn: string; // playerId
  phase: GamePhase;
  diceResult: [number, number];
  doubleCount: number;
  gameLog: string[];
}

export interface ChatMessage {
  id?: string;
  from: string; // playerId (or 'system')
  fromName: string; // nickname (or 'Tizim')
  to: string | null; // playerId or null
  text: string;
  timestamp: number;
  isPrivate: boolean;
  color?: string;
}

export interface GameRoom {
  roomId: string;
  meta: RoomMeta;
  players: Record<string, Player>;
  gameState: GameState;
  board: BoardState;
  chat: {
    messages: Record<string, ChatMessage>;
  };
  chanceCards: {
    deck: string[];
    discardPile: string[];
  };
  treasuryCards: {
    deck: string[];
    discardPile: string[];
  };
}

export interface TradeOffer {
  id: string;
  from: string; // playerId
  to: string; // playerId
  status: 'pending' | 'accepted' | 'rejected';
  offeredCash: number;
  offeredProperties: number[];
  requestedCash: number;
  requestedProperties: number[];
}

export interface AuctionState {
  propertyId: number;
  currentBid: number;
  highestBidderId: string | null;
  timer: number; // seconds left
  bids: Record<string, number>; // playerId -> bidAmount
}
