import type { MoreJlptLevel } from '../MoreLevelSelector';

export type KanaItem = {
  kana: string;
  romaji: string;
  type: 'hiragana' | 'katakana';
};

export const HIRAGANA_DATA: KanaItem[] = [
  { kana: 'あ', romaji: 'a', type: 'hiragana' },
  { kana: 'い', romaji: 'i', type: 'hiragana' },
  { kana: 'う', romaji: 'u', type: 'hiragana' },
  { kana: 'え', romaji: 'e', type: 'hiragana' },
  { kana: 'お', romaji: 'o', type: 'hiragana' },
  { kana: 'か', romaji: 'ka', type: 'hiragana' },
  { kana: 'き', romaji: 'ki', type: 'hiragana' },
  { kana: 'く', romaji: 'ku', type: 'hiragana' },
  { kana: 'け', romaji: 'ke', type: 'hiragana' },
  { kana: 'こ', romaji: 'ko', type: 'hiragana' },
  { kana: 'さ', romaji: 'sa', type: 'hiragana' },
  { kana: 'し', romaji: 'shi', type: 'hiragana' },
  { kana: 'す', romaji: 'su', type: 'hiragana' },
  { kana: 'せ', romaji: 'se', type: 'hiragana' },
  { kana: 'そ', romaji: 'so', type: 'hiragana' },
  { kana: 'た', romaji: 'ta', type: 'hiragana' },
  { kana: 'ち', romaji: 'chi', type: 'hiragana' },
  { kana: 'つ', romaji: 'tsu', type: 'hiragana' },
  { kana: 'て', romaji: 'te', type: 'hiragana' },
  { kana: 'と', romaji: 'to', type: 'hiragana' },
  { kana: 'な', romaji: 'na', type: 'hiragana' },
  { kana: 'に', romaji: 'ni', type: 'hiragana' },
  { kana: 'ぬ', romaji: 'nu', type: 'hiragana' },
  { kana: 'ね', romaji: 'ne', type: 'hiragana' },
  { kana: 'の', romaji: 'no', type: 'hiragana' },
  { kana: 'は', romaji: 'ha', type: 'hiragana' },
  { kana: 'ひ', romaji: 'hi', type: 'hiragana' },
  { kana: 'ふ', romaji: 'fu', type: 'hiragana' },
  { kana: 'へ', romaji: 'he', type: 'hiragana' },
  { kana: 'ほ', romaji: 'ho', type: 'hiragana' },
  { kana: 'ま', romaji: 'ma', type: 'hiragana' },
  { kana: 'み', romaji: 'mi', type: 'hiragana' },
  { kana: 'む', romaji: 'mu', type: 'hiragana' },
  { kana: 'め', romaji: 'me', type: 'hiragana' },
  { kana: 'も', romaji: 'mo', type: 'hiragana' },
  { kana: 'や', romaji: 'ya', type: 'hiragana' },
  { kana: 'ゆ', romaji: 'yu', type: 'hiragana' },
  { kana: 'よ', romaji: 'yo', type: 'hiragana' },
  { kana: 'ら', romaji: 'ra', type: 'hiragana' },
  { kana: 'り', romaji: 'ri', type: 'hiragana' },
  { kana: 'る', romaji: 'ru', type: 'hiragana' },
  { kana: 'れ', romaji: 're', type: 'hiragana' },
  { kana: 'ろ', romaji: 'ro', type: 'hiragana' },
  { kana: 'わ', romaji: 'wa', type: 'hiragana' },
  { kana: 'を', romaji: 'wo', type: 'hiragana' },
  { kana: 'ん', romaji: 'n', type: 'hiragana' },
  { kana: 'が', romaji: 'ga', type: 'hiragana' },
  { kana: 'ざ', romaji: 'za', type: 'hiragana' },
  { kana: 'だ', romaji: 'da', type: 'hiragana' },
  { kana: 'ば', romaji: 'ba', type: 'hiragana' },
  { kana: 'ぱ', romaji: 'pa', type: 'hiragana' },
];

export const KATAKANA_DATA: KanaItem[] = [
  { kana: 'ア', romaji: 'a', type: 'katakana' },
  { kana: 'イ', romaji: 'i', type: 'katakana' },
  { kana: 'ウ', romaji: 'u', type: 'katakana' },
  { kana: 'エ', romaji: 'e', type: 'katakana' },
  { kana: 'オ', romaji: 'o', type: 'katakana' },
  { kana: 'カ', romaji: 'ka', type: 'katakana' },
  { kana: 'キ', romaji: 'ki', type: 'katakana' },
  { kana: 'ク', romaji: 'ku', type: 'katakana' },
  { kana: 'ケ', romaji: 'ke', type: 'katakana' },
  { kana: 'コ', romaji: 'ko', type: 'katakana' },
  { kana: 'サ', romaji: 'sa', type: 'katakana' },
  { kana: 'シ', romaji: 'shi', type: 'katakana' },
  { kana: 'ス', romaji: 'su', type: 'katakana' },
  { kana: 'セ', romaji: 'se', type: 'katakana' },
  { kana: 'ソ', romaji: 'so', type: 'katakana' },
  { kana: 'タ', romaji: 'ta', type: 'katakana' },
  { kana: 'チ', romaji: 'chi', type: 'katakana' },
  { kana: 'ツ', romaji: 'tsu', type: 'katakana' },
  { kana: 'テ', romaji: 'te', type: 'katakana' },
  { kana: 'ト', romaji: 'to', type: 'katakana' },
  { kana: 'ナ', romaji: 'na', type: 'katakana' },
  { kana: 'ニ', romaji: 'ni', type: 'katakana' },
  { kana: 'ヌ', romaji: 'nu', type: 'katakana' },
  { kana: 'ネ', romaji: 'ne', type: 'katakana' },
  { kana: 'ノ', romaji: 'no', type: 'katakana' },
  { kana: 'ハ', romaji: 'ha', type: 'katakana' },
  { kana: 'ヒ', romaji: 'hi', type: 'katakana' },
  { kana: 'フ', romaji: 'fu', type: 'katakana' },
  { kana: 'ヘ', romaji: 'he', type: 'katakana' },
  { kana: 'ホ', romaji: 'ho', type: 'katakana' },
  { kana: 'マ', romaji: 'ma', type: 'katakana' },
  { kana: 'ミ', romaji: 'mi', type: 'katakana' },
  { kana: 'ム', romaji: 'mu', type: 'katakana' },
  { kana: 'メ', romaji: 'me', type: 'katakana' },
  { kana: 'モ', romaji: 'mo', type: 'katakana' },
  { kana: 'ヤ', romaji: 'ya', type: 'katakana' },
  { kana: 'ユ', romaji: 'yu', type: 'katakana' },
  { kana: 'ヨ', romaji: 'yo', type: 'katakana' },
  { kana: 'ラ', romaji: 'ra', type: 'katakana' },
  { kana: 'リ', romaji: 'ri', type: 'katakana' },
  { kana: 'ル', romaji: 'ru', type: 'katakana' },
  { kana: 'レ', romaji: 're', type: 'katakana' },
  { kana: 'ロ', romaji: 'ro', type: 'katakana' },
  { kana: 'ワ', romaji: 'wa', type: 'katakana' },
  { kana: 'ヲ', romaji: 'wo', type: 'katakana' },
  { kana: 'ン', romaji: 'n', type: 'katakana' },
  { kana: 'ガ', romaji: 'ga', type: 'katakana' },
  { kana: 'ザ', romaji: 'za', type: 'katakana' },
  { kana: 'ダ', romaji: 'da', type: 'katakana' },
  { kana: 'バ', romaji: 'ba', type: 'katakana' },
  { kana: 'パ', romaji: 'pa', type: 'katakana' },
];

export const KANJI_CARDS_BY_LEVEL: Record<
  MoreJlptLevel,
  { id: string; kanji: string; matchId: string; text: string }[]
> = {
  BEGINNER: [
    { id: '1', kanji: 'あ', matchId: 'm1', text: 'a (Hiragana)' },
    { id: '2', kanji: 'か', matchId: 'm2', text: 'ka (Hiragana)' },
    { id: '3', kanji: 'さ', matchId: 'm3', text: 'sa (Hiragana)' },
    { id: '4', kanji: 'ア', matchId: 'm4', text: 'a (Katakana)' },
    { id: '5', kanji: 'カ', matchId: 'm5', text: 'ka (Katakana)' },
    { id: '6', kanji: 'サ', matchId: 'm6', text: 'sa (Katakana)' },
  ],
  N5: [
    { id: '1', kanji: '日', matchId: 'm1', text: 'Kun / Quyosh' },
    { id: '2', kanji: '月', matchId: 'm2', text: 'Oy / Dushanba' },
    { id: '3', kanji: '木', matchId: 'm3', text: 'Daraxt' },
    { id: '4', kanji: '水', matchId: 'm4', text: 'Suv' },
    { id: '5', kanji: '火', matchId: 'm5', text: 'Olov' },
    { id: '6', kanji: '山', matchId: 'm6', text: 'Togʻ' },
  ],
  N4: [
    { id: '1', kanji: '旅', matchId: 'm1', text: 'Sayohat' },
    { id: '2', kanji: '駅', matchId: 'm2', text: 'Bekat' },
    { id: '3', kanji: '春', matchId: 'm3', text: 'Bahor' },
    { id: '4', kanji: '心', matchId: 'm4', text: 'Qalb / Yurak' },
    { id: '5', kanji: '音', matchId: 'm5', text: 'Ovoz / Tovush' },
    { id: '6', kanji: '海', matchId: 'm6', text: 'Dengiz' },
  ],
  N3: [
    { id: '1', kanji: '夢', matchId: 'm1', text: 'Orzu' },
    { id: '2', kanji: '景', matchId: 'm2', text: 'Manzara' },
    { id: '3', kanji: '信', matchId: 'm3', text: 'Ishonch' },
    { id: '4', kanji: '努', matchId: 'm4', text: 'Harakat' },
    { id: '5', kanji: '幸', matchId: 'm5', text: 'Baxt' },
    { id: '6', kanji: '橋', matchId: 'm6', text: 'Koʻprik' },
  ],
  N2: [
    { id: '1', kanji: '挑', matchId: 'm1', text: 'Sinov' },
    { id: '2', kanji: '経', matchId: 'm2', text: 'Tajriba' },
    { id: '3', kanji: '済', matchId: 'm3', text: 'Iqtisod' },
    { id: '4', kanji: '責', matchId: 'm4', text: 'Masʼuliyat' },
    { id: '5', kanji: '港', matchId: 'm5', text: 'Port' },
    { id: '6', kanji: '論', matchId: 'm6', text: 'Bahs / Nazariya' },
  ],
  N1: [
    { id: '1', kanji: '頂', matchId: 'm1', text: 'Choʻqqi' },
    { id: '2', kanji: '知', matchId: 'm2', text: 'Bilim' },
    { id: '3', kanji: '哲', matchId: 'm3', text: 'Falsafa' },
    { id: '4', kanji: '響', matchId: 'm4', text: 'Aks-sado' },
    { id: '5', kanji: '厳', matchId: 'm5', text: 'Qatʼiy' },
    { id: '6', kanji: '雅', matchId: 'm6', text: 'Nafis' },
  ],
};

export const KOTOBA_RUSH_BY_LEVEL: Record<
  MoreJlptLevel,
  { ja: string; uz: string; wrong: string[] }[]
> = {
  BEGINNER: [
    { ja: 'あさ (asa)', uz: 'Ertalab', wrong: ['Kechqurun', 'Dengiz', 'Kitob'] },
    { ja: 'いぬ (inu)', uz: 'It', wrong: ['Mushuk', 'Qush', 'Baliq'] },
    { ja: 'さくら (sakura)', uz: 'Sakura guli', wrong: ['Togʻ', 'Osmon', 'Qor'] },
    { ja: 'パン (pan)', uz: 'Non', wrong: ['Choy', 'Suv', 'Olma'] },
    { ja: 'ねこ (neko)', uz: 'Mushuk', wrong: ['It', 'Ot', 'Quyon'] },
  ],
  N5: [
    { ja: '先生 (せんせい)', uz: 'Oʻqituvchi', wrong: ['Talaba', 'Shifokor', 'Muhandis'] },
    { ja: '学生 (がくせい)', uz: 'Talaba', wrong: ['Oʻqituvchi', 'Haydovchi', 'Direktor'] },
    { ja: '本 (ほん)', uz: 'Kitob', wrong: ['Daftar', 'Qalam', 'Sumka'] },
    { ja: '友達 (ともだち)', uz: 'Doʻst', wrong: ['Oila', 'Qoʻshni', 'Hamkasb'] },
    { ja: '車 (くるま)', uz: 'Mashina', wrong: ['Poyezd', 'Samolyot', 'Velosiped'] },
    { ja: '水 (みず)', uz: 'Suv', wrong: ['Choy', 'Sharbat', 'Sut'] },
  ],
  N4: [
    { ja: '経験 (けいけん)', uz: 'Tajriba', wrong: ['Reja', 'Qaror', 'Natija'] },
    { ja: '約束 (やくそく)', uz: 'Vaʼda', wrong: ['Taklif', 'Uzr', 'Tabrik'] },
    { ja: '準備 (じゅんび)', uz: 'Tayyorgarlik', wrong: ['Dam olish', 'Sayohat', 'Tanaffus'] },
    { ja: '神社 (じんじゃ)', uz: 'Ibodatxona', wrong: ['Kutubxona', 'Bekat', 'Bozor'] },
    { ja: '交通 (こうつう)', uz: 'Transport / Qatnov', wrong: ['Ob-havo', 'Savdo', 'Sport'] },
  ],
  N3: [
    { ja: '努力 (どりょく)', uz: 'Saʼy-harakat', wrong: ['Omad', 'Orzu', 'Sabr'] },
    { ja: '感謝 (かんしゃ)', uz: 'Minnatdorlik', wrong: ['Xavotir', 'Shubha', 'Gʻazab'] },
    { ja: '景色 (けしき)', uz: 'Manzara', wrong: ['Xarita', 'Hudud', 'Rasm'] },
    { ja: '目的 (もくてき)', uz: 'Maqsad', wrong: ['Sabab', 'Usul', 'Muammo'] },
  ],
  N2: [
    { ja: '経済 (けいざい)', uz: 'Iqtisodiyot', wrong: ['Siyosat', 'Madaniyat', 'Tarix'] },
    { ja: '責任 (せきにん)', uz: 'Masʼuliyat', wrong: ['Huquq', 'Majlis', 'Foyda'] },
    { ja: '影響 (えいきょう)', uz: 'Taʼsir', wrong: ['Qarshilik', 'Oʻsish', 'Xulosa'] },
    { ja: '特徴 (とくちょう)', uz: 'Xususiyat', wrong: ['Kamchilik', 'Talab', 'Tuzilma'] },
  ],
  N1: [
    { ja: '象徴 (しょうちょう)', uz: 'Ramz', wrong: ['Dalil', 'Meros', 'Qoida'] },
    { ja: '調和 (ちょうわ)', uz: 'Uygʻunlik', wrong: ['Ziddiyat', 'Qiyos', 'Tahlil'] },
    { ja: '克服 (こくふく)', uz: 'Yengib oʻtish', wrong: ['Kuzatish', 'Saqlash', 'Takrorlash'] },
    { ja: '革新 (かくしん)', uz: 'Yangilanish / Innovatsiya', wrong: ['Anʼana', 'Turgʻunlik', 'Taʼmir'] },
  ],
};

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
