/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Space, ChanceCard, Difficulty } from './types';

export const BOARD_SPACES: Space[] = [
  // 0
  { id: 0, type: 'go', name: "START", desc: "O'tganda $200 oling" },
  // 1
  { id: 1, type: 'property', name: "Afg'oniston", color: '#8B4513', price: 60, rent: [2, 10, 30, 90, 160, 250], houseCost: 50, mortgage: 30, group: 'brown' },
  // 2
  { id: 2, type: 'chance' },
  // 3
  { id: 3, type: 'property', name: "Pokiston", color: '#8B4513', price: 60, rent: [4, 20, 60, 180, 320, 450], houseCost: 50, mortgage: 30, group: 'brown' },
  // 4
  { id: 4, type: 'tax', name: "Daromad Solig'i", amount: 200 },
  // 5
  { id: 5, type: 'railroad', name: "Osiyo Stantsiyasi", price: 200, rent: [25, 50, 100, 200], mortgage: 100 },
  // 6
  { id: 6, type: 'property', name: "Hindiston", color: '#87CEEB', price: 100, rent: [6, 30, 90, 270, 400, 550], houseCost: 50, mortgage: 50, group: 'lightblue' },
  // 7
  { id: 7, type: 'chance' },
  // 8
  { id: 8, type: 'property', name: "Xitoy", color: '#87CEEB', price: 100, rent: [6, 30, 90, 270, 400, 550], houseCost: 50, mortgage: 50, group: 'lightblue' },
  // 9
  { id: 9, type: 'property', name: "Tailand", color: '#87CEEB', price: 120, rent: [8, 40, 100, 300, 450, 600], houseCost: 50, mortgage: 60, group: 'lightblue' },
  // 10
  { id: 10, type: 'jail', name: "ZINDON", desc: "Faqat tashrif" },
  // 11
  { id: 11, type: 'property', name: "Turkiya", color: '#FF69B4', price: 140, rent: [10, 50, 150, 450, 625, 750], houseCost: 100, mortgage: 70, group: 'pink' },
  // 12
  { id: 12, type: 'utility', name: "Elektr Kompaniyasi", price: 150, mortgage: 75 },
  // 13
  { id: 13, type: 'property', name: "Eron", color: '#FF69B4', price: 140, rent: [10, 50, 150, 450, 625, 750], houseCost: 100, mortgage: 70, group: 'pink' },
  // 14
  { id: 14, type: 'property', name: "Arabiston", color: '#FF69B4', price: 160, rent: [12, 60, 180, 500, 700, 900], houseCost: 100, mortgage: 80, group: 'pink' },
  // 15
  { id: 15, type: 'railroad', name: "Afrika Stantsiyasi", price: 200, rent: [25, 50, 100, 200], mortgage: 100 },
  // 16
  { id: 16, type: 'property', name: "Misr", color: '#FFA500', price: 180, rent: [14, 70, 200, 550, 750, 950], houseCost: 100, mortgage: 90, group: 'orange' },
  // 17
  { id: 17, type: 'treasury' },
  // 18
  { id: 18, type: 'property', name: "Nigeriya", color: '#FFA500', price: 180, rent: [14, 70, 200, 550, 750, 950], houseCost: 100, mortgage: 90, group: 'orange' },
  // 19
  { id: 19, type: 'property', name: "Janubiy Afrika", color: '#FFA500', price: 200, rent: [16, 80, 220, 600, 800, 1000], houseCost: 100, mortgage: 100, group: 'orange' },
  // 20
  { id: 20, type: 'free', name: "BEPUL PARKING", desc: "Dam olish joyi" },
  // 21
  { id: 21, type: 'property', name: "Germaniya", color: '#FF0000', price: 220, rent: [18, 90, 250, 700, 875, 1050], houseCost: 150, mortgage: 110, group: 'red' },
  // 22
  { id: 22, type: 'chance' },
  // 23
  { id: 23, type: 'property', name: "Fransiya", color: '#FF0000', price: 220, rent: [18, 90, 250, 700, 875, 1050], houseCost: 150, mortgage: 110, group: 'red' },
  // 24
  { id: 24, type: 'property', name: "Italiya", color: '#FF0000', price: 240, rent: [20, 100, 300, 750, 925, 1100], houseCost: 150, mortgage: 120, group: 'red' },
  // 25
  { id: 25, type: 'railroad', name: "Yevropa Stantsiyasi", price: 200, rent: [25, 50, 100, 200], mortgage: 100 },
  // 26
  { id: 26, type: 'property', name: "Britaniya", color: '#FFD700', price: 260, rent: [22, 110, 330, 800, 975, 1150], houseCost: 150, mortgage: 130, group: 'yellow' },
  // 27
  { id: 27, type: 'property', name: "Ispaniya", color: '#FFD700', price: 260, rent: [22, 110, 330, 800, 975, 1150], houseCost: 150, mortgage: 130, group: 'yellow' },
  // 28
  { id: 28, type: 'utility', name: "Suv Kompaniyasi", price: 150, mortgage: 75 },
  // 29
  { id: 29, type: 'property', name: "Rossiya", color: '#FFD700', price: 280, rent: [24, 120, 360, 850, 1025, 1200], houseCost: 150, mortgage: 140, group: 'yellow' },
  // 30
  { id: 30, type: 'go-jail', name: "ZINDONGA", desc: "To'g'ri zindonga boring!" },
  // 31
  { id: 31, type: 'property', name: "Kanada", color: '#00A550', price: 300, rent: [26, 130, 390, 900, 1100, 1275], houseCost: 200, mortgage: 150, group: 'green' },
  // 32
  { id: 32, type: 'property', name: "Braziliya", color: '#00A550', price: 300, rent: [26, 130, 390, 900, 1100, 1275], houseCost: 200, mortgage: 150, group: 'green' },
  // 33
  { id: 33, type: 'treasury' },
  // 34
  { id: 34, type: 'property', name: "Avstraliya", color: '#00A550', price: 320, rent: [28, 150, 450, 1000, 1200, 1400], houseCost: 200, mortgage: 160, group: 'green' },
  // 35
  { id: 35, type: 'railroad', name: "Amerika Stantsiyasi", price: 200, rent: [25, 50, 100, 200], mortgage: 100 },
  // 36
  { id: 36, type: 'chance' },
  // 37
  { id: 37, type: 'property', name: "Xitoy (Shanxay)", color: '#00008B', price: 350, rent: [35, 175, 500, 1100, 1300, 1500], houseCost: 200, mortgage: 175, group: 'darkblue' },
  // 38
  { id: 38, type: 'tax', name: "Hashamat Solig'i", amount: 100 },
  // 39
  { id: 39, type: 'property', name: "AQSh (Nyu-York)", color: '#00008B', price: 400, rent: [50, 200, 600, 1400, 1700, 2000], houseCost: 200, mortgage: 200, group: 'darkblue' },
];

export const CHANCE_CARDS: ChanceCard[] = [
  { id: 'C1', text: "START ga boring! $200 oling.", action: 'move', value: 0, collect: 200 },
  { id: 'C2', text: "Osiyo Stantsiyasiga boring.", action: 'move', value: 5 },
  { id: 'C3', text: "Yevropa Stantsiyasiga boring.", action: 'move', value: 25 },
  { id: 'C4', text: "AQSh (Nyu-York)ga boring.", action: 'move', value: 39 },
  { id: 'C5', text: "Eng yaqin stantsiyaga boring. Ijarasi 2 baravar.", action: 'nearest-railroad' },
  { id: 'C6', text: "Eng yaqin kommunal kompaniyaga boring.", action: 'nearest-utility' },
  { id: 'C7', text: "Bank sizga $50 dividend to'laydi.", action: 'collect', value: 50 },
  { id: 'C8', text: "Zindonga boring! Uch katak orqaga qayting.", action: 'back', value: 3 },
  { id: 'C9', text: "To'g'ri ZINDONGA! Bordingiz.", action: 'go-jail' },
  { id: 'C10', text: "Uy ta'mirlash: uy uchun $25, mehmonxona $100.", action: 'repairs', house: 25, hotel: 100 },
  { id: 'C11', text: "Tezlik jarima: $15 to'lang.", action: 'pay', value: 15 },
  { id: 'C12', text: "Zindonga bormang kartasi. Saqlang yoki ishlating.", action: 'jail-free' },
  { id: 'C13', text: "Zindonga bormang kartasi. Saqlang yoki ishlating.", action: 'jail-free' },
  { id: 'C14', text: "Hamma o'yinchiga $50 to'lang.", action: 'pay-all', value: 50 },
  { id: 'C15', text: "Bank sizga $150 qarz beradi.", action: 'collect', value: 150 },
  { id: 'C16', text: "Sayohatingiz g'olib! $100 oling.", action: 'collect', value: 100 },
];

export const TREASURY_CARDS: ChanceCard[] = [
  { id: 'T1', text: "START ga boring! $200 oling.", action: 'move', value: 0, collect: 200 },
  { id: 'T2', text: "Bank xatosi sizning foyda: $200 oling.", action: 'collect', value: 200 },
  { id: 'T3', text: "Shifokor haqi: $50 to'lang.", action: 'pay', value: 50 },
  { id: 'T4', text: "Hayot sug'urtasi muddati tugadi: $100 oling.", action: 'collect', value: 100 },
  { id: 'T5', text: "Davolash xarajatlari: $100 to'lang.", action: 'pay', value: 100 },
  { id: 'T6', text: "Maktab to'lovi: $150 to'lang.", action: 'pay', value: 150 },
  { id: 'T7', text: "Xizmatlar uchun: $25 oling.", action: 'collect', value: 25 },
  { id: 'T8', text: "Zindonga bormang kartasi. Saqlang yoki ishlating.", action: 'jail-free' },
  { id: 'T9', text: "To'g'ri ZINDONGA! Bordingiz.", action: 'go-jail' },
  { id: 'T10', text: "Tug'ilgan kuningiz! Har o'yinchidan $10 oling.", action: 'collect-all', value: 10 },
  { id: 'T11', text: "Soliq qaytarildi: $20 oling.", action: 'collect', value: 20 },
  { id: 'T12', text: "Uy ta'mirlash: uy uchun $40, mehmonxona $115.", action: 'repairs', house: 40, hotel: 115 },
  { id: 'T13', text: "Sovg'a: $100 oling.", action: 'collect', value: 100 },
  { id: 'T14', text: "Sug'urta muddati tugadi: $100 oling.", action: 'collect', value: 100 },
  { id: 'T15', text: "Konsert chiptalaridan daromad: $50 oling.", action: 'collect', value: 50 },
  { id: 'T16', text: "Xayriya: $100 to'lang.", action: 'pay', value: 100 },
];

export const DIFFICULTY_CONFIG: Record<Difficulty, { startMoney: number; passGoBonus: number; mortgageRate: number; buildLimit: number }> = {
  oson: { startMoney: 2000, passGoBonus: 200, mortgageRate: 0.5, buildLimit: 5 },
  oʻrta: { startMoney: 1500, passGoBonus: 200, mortgageRate: 0.5, buildLimit: 5 },
  qiyin: { startMoney: 1000, passGoBonus: 100, mortgageRate: 0.4, buildLimit: 4 },
};

export const PLAYER_COLORS = ['#EF4444', '#3B82F6', '#22C55E', '#F59E0B'];
export const PLAYER_EMOJIS = ['🚗', '✈️', '🚢', '🏆'];
