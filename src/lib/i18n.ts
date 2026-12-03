import { useSyncExternalStore } from 'react';

export type Lang = 'th' | 'en';

const th = {
  tagline: 'เกมทายเพลงสำหรับแก๊งเพื่อน ร็อกไทยก็มี เพลงสากลก็ได้ ฟังท่อนฮุกแล้วแข่งกันกดให้ไวที่สุด',
  createRoom: 'สร้างห้อง',
  createRoomSub: 'เปิดบนจอใหญ่',
  joinPin: 'เข้าร่วมด้วย PIN',
  joinPinSub: 'บนมือถือ',
  previewCredit: 'เสียงตัวอย่าง 30 วินาทีจาก Apple Music',
  back: 'กลับ',

  setupTitle: 'จัดเซ็ตลิสต์',
  setupLede: 'เลือกวงที่จะเอามาทาย เปิดหน้านี้บนจอใหญ่หรือทีวี แล้วให้เพื่อน ๆ เข้าร่วมจากมือถือ',
  thaiArtists: 'ร็อก/ป็อปไทย',
  intlArtists: 'เพลงสากล',
  selectAll: 'เลือกทั้งหมด',
  clear: 'ล้าง',
  bandsSummary: (b: number, s: number) => `${b} ศิลปิน · ${s} เพลง`,
  songs: (n: number) => `${n} เพลง`,
  rounds: 'จำนวนเพลง',
  timePer: 'เวลาต่อข้อ',
  sec: ' วิ',
  questions: 'คำถาม',
  titlesOnly: 'ชื่อเพลงล้วน',
  mixArtist: 'ผสมทายศิลปิน',
  needThree: 'เลือกอย่างน้อย 3 ศิลปิน',
  soundOn: 'เปิดเพลงที่',
  soundAll: 'ทุกเครื่อง',
  soundHost: 'จอใหญ่อย่างเดียว',
  soundHint: 'ถ้าทุกคนอยู่ห้องเดียวกันและได้ยินจอใหญ่ เลือกจอใหญ่อย่างเดียวจะไม่มีเสียงซ้อน',
  pace: 'เดินเกม',
  paceAuto: 'อัตโนมัติ',
  paceManual: 'กดเอง',
  loadingSongs: 'กำลังโหลดเพลง…',
  openRoom: 'เปิดห้อง',
  loadFail: 'โหลดเพลงจาก Apple Music ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่',
  roomFail: 'เชื่อมต่อเซิร์ฟเวอร์ห้องไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่',

  openOnPhone: (host: string): [string, string, string] => ['เปิด ', host, ' บนมือถือ แล้วใส่ PIN'],
  orScan: 'หรือสแกนเลย',
  moreBands: (n: number) => `และอีก ${n}`,
  lobbyMeta: (r: number, s: number, lib: number) => `${r} เพลง · ข้อละ ${s} วินาที · คลัง ${lib} เพลง`,
  waiting: 'รอเพื่อน ๆ เข้าห้อง',
  crowd: (n: number) => `${n} คนอยู่หน้าเวทีแล้ว`,
  start: 'เริ่มเกม',

  songOf: (q: number, t: number) => `เพลงที่ ${q} จาก ${t}`,
  promptTitle: 'เพลงนี้ชื่ออะไร?',
  promptArtist: 'ใครเล่นเพลงนี้?',
  answered: 'ตอบแล้ว',
  seeRanks: 'ดูอันดับ',
  standings: 'อันดับตอนนี้',
  nextSong: 'เพลงต่อไป',
  seeFinal: 'ดูผลสุดท้าย',
  streakTag: (n: number) => `ติด ${n}`,
  showOver: 'จบโชว์!',
  encore: 'เล่นอีกรอบ',
  newSetup: 'ตั้งค่าใหม่',
  pause: 'หยุดชั่วคราว',
  resume: 'เดินต่อ',

  pinLabel: 'PIN ห้อง',
  nameLabel: 'ชื่อเล่น',
  namePh: 'ชื่อที่จะโชว์บนจอ',
  joining: 'กำลังเข้าห้อง…',
  join: 'เข้าห้อง',
  pinSix: 'PIN มี 6 หลัก',
  needName: 'ใส่ชื่อที่จะโชว์บนจอ',
  noRoom: (pin: string) => `ไม่พบห้อง PIN ${pin} ตรวจตัวเลขบนจอใหญ่อีกครั้ง`,
  nameTaken: (n: string) => `ชื่อ "${n}" มีคนใช้แล้ว ลองชื่ออื่น`,
  reconnecting: 'หลุดจากห้อง กำลังต่อใหม่…',
  songShort: (q: number, t: number) => `เพลง ${q}/${t}`,
  inRoom: 'เข้าห้องแล้ว!',
  inRoomSub: 'เห็นชื่อตัวเองบนจอใหญ่ไหม รอเจ้าภาพกดเริ่มได้เลย',
  inRoomCount: (n: number) => `ตอนนี้มี ${n} คนในห้อง`,
  listenHere: 'เพลงจะเล่นบนมือถือนี้ด้วย',
  listenHost: 'ฟังเสียงจากจอใหญ่',
  locked: 'ล็อกคำตอบแล้ว',
  waitOthers: 'รอคนอื่นตอบ…',
  correct: 'ถูกต้อง!',
  wrong: 'ผิดจ้า',
  timeUp: 'หมดเวลา',
  answerWas: (a: string, b: string | null) => `คำตอบคือ “${a}”${b ? ` ของ ${b}` : ''}`,
  streak: (n: number) => `ตอบถูกติดกัน ${n} ข้อ`,
  rankOf: (r: number, n: number) => `อันดับ ${r} จาก ${n}`,
  yourRank: 'อันดับของคุณ',
  leading: 'นำอยู่! รักษาไว้',
  behind: (who: string, gap: number) => `ตามหลัง ${who} อยู่ ${gap.toLocaleString()} คะแนน`,
  tied: 'คะแนนเท่ากับคนข้างหน้า',
  finalRank: 'อันดับสุดท้าย',
  champ: 'แชมป์คืนนี้!',
  podiumMsg: 'ขึ้นโพเดียม!',
  almost: 'เกือบแล้ว!',
  points: (n: number) => `${n.toLocaleString()} คะแนน`,
  tapSound: 'แตะเพื่อเปิดเสียง',
  mute: 'ปิดเสียง',
  unmute: 'เปิดเสียง',
};

const en: typeof th = {
  tagline: 'A song-guessing party game for you and your friends. Thai rock or international hits: hear the hook, then race to answer first.',
  createRoom: 'Host a game',
  createRoomSub: 'on the big screen',
  joinPin: 'Join with PIN',
  joinPinSub: 'on your phone',
  previewCredit: '30-second previews from Apple Music',
  back: 'Back',

  setupTitle: 'Build the setlist',
  setupLede: 'Pick the artists to play. Open this page on a TV or laptop, and friends join from their phones.',
  thaiArtists: 'Thai rock & pop',
  intlArtists: 'International',
  selectAll: 'Select all',
  clear: 'Clear',
  bandsSummary: (b, s) => `${b} artists · ${s} songs`,
  songs: (n) => `${n} songs`,
  rounds: 'Songs',
  timePer: 'Time per song',
  sec: 's',
  questions: 'Questions',
  titlesOnly: 'Song titles',
  mixArtist: 'Mix in artists',
  needThree: 'Pick at least 3 artists',
  soundOn: 'Play music on',
  soundAll: 'Every device',
  soundHost: 'Big screen only',
  soundHint: 'If everyone is in the same room and can hear the big screen, choose big screen only to avoid echo.',
  pace: 'Pace',
  paceAuto: 'Automatic',
  paceManual: 'Host clicks',
  loadingSongs: 'Loading songs…',
  openRoom: 'Open room',
  loadFail: "Couldn't load songs from Apple Music. Check your internet and try again.",
  roomFail: "Couldn't reach the room server. Check your internet and try again.",

  openOnPhone: (host) => ['Open ', host, ' on your phone and enter the PIN'],
  orScan: 'or scan',
  moreBands: (n) => `+${n} more`,
  lobbyMeta: (r, s, lib) => `${r} songs · ${s}s each · ${lib} in the pool`,
  waiting: 'Waiting for players',
  crowd: (n) => `${n} in the crowd`,
  start: 'Start',

  songOf: (q, t) => `Song ${q} of ${t}`,
  promptTitle: "What's this song?",
  promptArtist: "Who's playing?",
  answered: 'answered',
  seeRanks: 'Standings',
  standings: 'Standings',
  nextSong: 'Next song',
  seeFinal: 'Final results',
  streakTag: (n) => `${n} in a row`,
  showOver: "That's the show!",
  encore: 'Encore',
  newSetup: 'New setup',
  pause: 'Pause',
  resume: 'Resume',

  pinLabel: 'Room PIN',
  nameLabel: 'Nickname',
  namePh: 'Shown on the big screen',
  joining: 'Joining…',
  join: 'Join',
  pinSix: 'The PIN has 6 digits',
  needName: 'Enter a nickname',
  noRoom: (pin) => `No room with PIN ${pin}. Check the number on the big screen.`,
  nameTaken: (n) => `"${n}" is taken. Try another name.`,
  reconnecting: 'Connection lost. Reconnecting…',
  songShort: (q, t) => `Song ${q}/${t}`,
  inRoom: "You're in!",
  inRoomSub: 'See your name on the big screen? Wait for the host to start.',
  inRoomCount: (n) => `${n} in the room`,
  listenHere: 'Music plays on this phone too',
  listenHost: 'Listen to the big screen',
  locked: 'Answer locked in',
  waitOthers: 'Waiting for others…',
  correct: 'Correct!',
  wrong: 'Wrong',
  timeUp: "Time's up",
  answerWas: (a, b) => `It was “${a}”${b ? ` by ${b}` : ''}`,
  streak: (n) => `${n} correct in a row`,
  rankOf: (r, n) => `Rank ${r} of ${n}`,
  yourRank: 'Your rank',
  leading: "You're in the lead!",
  behind: (who, gap) => `${gap.toLocaleString()} points behind ${who}`,
  tied: 'Tied with the player ahead',
  finalRank: 'Final rank',
  champ: "Tonight's champion!",
  podiumMsg: 'On the podium!',
  almost: 'So close!',
  points: (n) => `${n.toLocaleString()} points`,
  tapSound: 'Tap to turn on sound',
  mute: 'Mute',
  unmute: 'Unmute',
};

export const DICT = { th, en };
export type Dict = typeof th;

function initial(): Lang {
  try {
    const saved = localStorage.getItem('encore-lang');
    if (saved === 'th' || saved === 'en') return saved;
  } catch { /* storage blocked */ }
  return navigator.language?.toLowerCase().startsWith('th') ? 'th' : 'en';
}

let lang: Lang = initial();
const subs = new Set<() => void>();
document.documentElement.lang = lang;

export function setLang(l: Lang) {
  lang = l;
  document.documentElement.lang = l;
  try { localStorage.setItem('encore-lang', l); } catch { /* storage blocked */ }
  subs.forEach((f) => f());
}

export function useLang(): [Lang, Dict] {
  const l = useSyncExternalStore(
    (f) => { subs.add(f); return () => subs.delete(f); },
    () => lang,
  );
  return [l, DICT[l]];
}
