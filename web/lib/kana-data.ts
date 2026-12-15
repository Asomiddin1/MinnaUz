import type { KanaScript } from '@/lib/api';

export type KanaGroup = 'GOJUON' | 'DAKUTEN' | 'YOON';

export interface KanaEntry {
  kana: string;
  pair: string; // Hiragana -> Katakana equivalent and vice versa
  romaji: string;
  group: KanaGroup;
  rowLabel: string;
  colIndex?: number; // 0..4 for Gojuon grid alignment (a, i, u, e, o)
  uzTip: string;
  exampleWord: string;
  exampleReading: string;
  exampleUz: string;
}

interface RawKanaSpec {
  h: string;
  k: string;
  r: string;
  g: KanaGroup;
  row: string;
  col?: number;
  tip: string;
  ex: string;
  exR: string;
  exUz: string;
}

const RAW_KANA_DATA: RawKanaSpec[] = [
  // === GOJUON (46) ===
  { h: 'あ', k: 'ア', r: 'a', g: 'GOJUON', row: 'a', col: 0, tip: 'Oddiy «a» tovushi (ana)', ex: 'あさ', exR: 'asa', exUz: 'ertalab' },
  { h: 'い', k: 'イ', r: 'i', g: 'GOJUON', row: 'a', col: 1, tip: 'Qisqa va tiniq «i» (ilm)', ex: 'いぬ', exR: 'inu', exUz: 'it' },
  { h: 'う', k: 'ウ', r: 'u', g: 'GOJUON', row: 'a', col: 2, tip: 'Lablarni choʻchaytirmasdan yumshoq «u»', ex: 'うみ', exR: 'umi', exUz: 'dengiz' },
  { h: 'え', k: 'エ', r: 'e', g: 'GOJUON', row: 'a', col: 3, tip: 'Ochiq «e» (erkak)', ex: 'えき', exR: 'eki', exUz: 'vokzal' },
  { h: 'お', k: 'オ', r: 'o', g: 'GOJUON', row: 'a', col: 4, tip: 'Aniq «o» tovushi (olma)', ex: 'おちゃ', exR: 'ocha', exUz: 'choy' },

  { h: 'か', k: 'カ', r: 'ka', g: 'GOJUON', row: 'ka', col: 0, tip: '«k» + «a»', ex: 'かさ', exR: 'kasa', exUz: 'soyabon' },
  { h: 'き', k: 'キ', r: 'ki', g: 'GOJUON', row: 'ka', col: 1, tip: '«k» + «i»', ex: 'きって', exR: 'kitte', exUz: 'marka' },
  { h: 'く', k: 'ク', r: 'ku', g: 'GOJUON', row: 'ka', col: 2, tip: '«k» + «u»', ex: 'くつ', exR: 'kutsu', exUz: 'oyoq kiyim' },
  { h: 'け', k: 'ケ', r: 'ke', g: 'GOJUON', row: 'ka', col: 3, tip: '«k» + «e»', ex: 'けさ', exR: 'kesa', exUz: 'bugun ertalab' },
  { h: 'こ', k: 'コ', r: 'ko', g: 'GOJUON', row: 'ka', col: 4, tip: '«k» + «o»', ex: 'こども', exR: 'kodomo', exUz: 'bola' },

  { h: 'さ', k: 'サ', r: 'sa', g: 'GOJUON', row: 'sa', col: 0, tip: '«s» + «a»', ex: 'さくら', exR: 'sakura', exUz: 'sakura' },
  { h: 'し', k: 'シ', r: 'shi', g: 'GOJUON', row: 'sa', col: 1, tip: 'Yumshoq «shi» («si» emas!)', ex: 'しごと', exR: 'shigoto', exUz: 'ish' },
  { h: 'す', k: 'ス', r: 'su', g: 'GOJUON', row: 'sa', col: 2, tip: '«s» + «u» (soʻz oxirida qisqa)', ex: 'すし', exR: 'sushi', exUz: 'sushi' },
  { h: 'せ', k: 'セ', r: 'se', g: 'GOJUON', row: 'sa', col: 3, tip: '«s» + «e»', ex: 'せんせい', exR: 'sensei', exUz: 'oʻqituvchi' },
  { h: 'そ', k: 'ソ', r: 'so', g: 'GOJUON', row: 'sa', col: 4, tip: '«s» + «o»', ex: 'そら', exR: 'sora', exUz: 'osmon' },

  { h: 'た', k: 'タ', r: 'ta', g: 'GOJUON', row: 'ta', col: 0, tip: '«t» + «a»', ex: 'たまご', exR: 'tamago', exUz: 'tuxum' },
  { h: 'ち', k: 'チ', r: 'chi', g: 'GOJUON', row: 'ta', col: 1, tip: 'Yumshoq «chi» («ti» emas!)', ex: 'ちず', exR: 'chizu', exUz: 'xarita' },
  { h: 'つ', k: 'ツ', r: 'tsu', g: 'GOJUON', row: 'ta', col: 2, tip: '«ts» + «u» bir tovushda', ex: 'つき', exR: 'tsuki', exUz: 'oy' },
  { h: 'て', k: 'テ', r: 'te', g: 'GOJUON', row: 'ta', col: 3, tip: '«t» + «e»', ex: 'てがみ', exR: 'tegami', exUz: 'xat' },
  { h: 'と', k: 'ト', r: 'to', g: 'GOJUON', row: 'ta', col: 4, tip: '«t» + «o»', ex: 'ともだち', exR: 'tomodachi', exUz: 'doʻst' },

  { h: 'な', k: 'ナ', r: 'na', g: 'GOJUON', row: 'na', col: 0, tip: '«n» + «a»', ex: 'なまえ', exR: 'namae', exUz: 'ism' },
  { h: 'に', k: 'ニ', r: 'ni', g: 'GOJUON', row: 'na', col: 1, tip: '«n» + «i»', ex: 'にほん', exR: 'nihon', exUz: 'Yaponiya' },
  { h: 'ぬ', k: 'ヌ', r: 'nu', g: 'GOJUON', row: 'na', col: 2, tip: '«n» + «u»', ex: 'ぬの', exR: 'nuno', exUz: 'mato' },
  { h: 'ね', k: 'ネ', r: 'ne', g: 'GOJUON', row: 'na', col: 3, tip: '«n» + «e»', ex: 'ねこ', exR: 'neko', exUz: 'mushuk' },
  { h: 'の', k: 'ノ', r: 'no', g: 'GOJUON', row: 'na', col: 4, tip: '«n» + «o»', ex: 'のみもの', exR: 'nomimono', exUz: 'ichimlik' },

  { h: 'は', k: 'ハ', r: 'ha', g: 'GOJUON', row: 'ha', col: 0, tip: '«h» + «a» (yuklama sifatida «wa»)', ex: 'はな', exR: 'hana', exUz: 'gul' },
  { h: 'ひ', k: 'ヒ', r: 'hi', g: 'GOJUON', row: 'ha', col: 1, tip: '«h» + «i»', ex: 'ひと', exR: 'hito', exUz: 'odam' },
  { h: 'ふ', k: 'フ', r: 'fu', g: 'GOJUON', row: 'ha', col: 2, tip: 'Yengil puflab «fu» (lablar tegmaydi)', ex: 'ふゆ', exR: 'fuyu', exUz: 'qish' },
  { h: 'へ', k: 'ヘ', r: 'he', g: 'GOJUON', row: 'ha', col: 3, tip: '«h» + «e» (yoʻnalish yuklamasi «e»)', ex: 'へや', exR: 'heya', exUz: 'xona' },
  { h: 'ほ', k: 'ホ', r: 'ho', g: 'GOJUON', row: 'ha', col: 4, tip: '«h» + «o»', ex: 'ほん', exR: 'hon', exUz: 'kitob' },

  { h: 'ま', k: 'マ', r: 'ma', g: 'GOJUON', row: 'ma', col: 0, tip: '«m» + «a»', ex: 'まど', exR: 'mado', exUz: 'deraza' },
  { h: 'み', k: 'ミ', r: 'mi', g: 'GOJUON', row: 'ma', col: 1, tip: '«m» + «i»', ex: 'みず', exR: 'mizu', exUz: 'suv' },
  { h: 'む', k: 'ム', r: 'mu', g: 'GOJUON', row: 'ma', col: 2, tip: '«m» + «u»', ex: 'むし', exR: 'mushi', exUz: 'hasharot' },
  { h: 'め', k: 'メ', r: 'me', g: 'GOJUON', row: 'ma', col: 3, tip: '«m» + «e»', ex: 'めがね', exR: 'megane', exUz: 'koʻzoynak' },
  { h: 'も', k: 'モ', r: 'mo', g: 'GOJUON', row: 'ma', col: 4, tip: '«m» + «o»', ex: 'もも', exR: 'momo', exUz: 'shaftoli' },

  { h: 'や', k: 'ヤ', r: 'ya', g: 'GOJUON', row: 'ya', col: 0, tip: '«ya» tovushi', ex: 'やま', exR: 'yama', exUz: 'togʻ' },
  { h: 'ゆ', k: 'ユ', r: 'yu', g: 'GOJUON', row: 'ya', col: 2, tip: '«yu» tovushi', ex: 'ゆき', exR: 'yuki', exUz: 'qor' },
  { h: 'よ', k: 'ヨ', r: 'yo', g: 'GOJUON', row: 'ya', col: 4, tip: '«yo» tovushi', ex: 'よる', exR: 'yoru', exUz: 'tun' },

  { h: 'ら', k: 'ラ', r: 'ra', g: 'GOJUON', row: 'ra', col: 0, tip: 'Yengil til uchi bilan «ra» (l va r oraligʻi)', ex: 'らいねん', exR: 'rainen', exUz: 'kelasi yil' },
  { h: 'り', k: 'リ', r: 'ri', g: 'GOJUON', row: 'ra', col: 1, tip: 'Yengil «ri»', ex: 'りんご', exR: 'ringo', exUz: 'olma' },
  { h: 'る', k: 'ル', r: 'ru', g: 'GOJUON', row: 'ra', col: 2, tip: 'Yengil «ru»', ex: 'るす', exR: 'rusu', exUz: 'uyda yoʻqlik' },
  { h: 'れ', k: 'レ', r: 're', g: 'GOJUON', row: 'ra', col: 3, tip: 'Yengil «re»', ex: 'れきし', exR: 'rekishi', exUz: 'tarix' },
  { h: 'ろ', k: 'ロ', r: 'ro', g: 'GOJUON', row: 'ra', col: 4, tip: 'Yengil «ro»', ex: 'ろく', exR: 'roku', exUz: 'olti (6)' },

  { h: 'わ', k: 'ワ', r: 'wa', g: 'GOJUON', row: 'wa', col: 0, tip: 'Lablarni yumshoq tutib «wa»', ex: 'わたし', exR: 'watashi', exUz: 'men' },
  { h: 'を', k: 'ヲ', r: 'o (wo)', g: 'GOJUON', row: 'wa', col: 3, tip: 'Faqat obʼekt yuklamasi («o» deb oʻqiladi)', ex: 'ほんを よむ', exR: 'hon o yomu', exUz: 'kitob oʻqimoq' },
  { h: 'ん', k: 'ン', r: 'n', g: 'GOJUON', row: 'wa', col: 4, tip: 'Alohida yopiq «n» boʻgʻini (b/p/m oldidan «m»)', ex: 'にほん', exR: 'nihon', exUz: 'Yaponiya' },

  // === DAKUTEN & HANDAKUTEN (25) ===
  { h: 'が', k: 'ガ', r: 'ga', g: 'DAKUTEN', row: 'ga', tip: 'か + ゛ (jarangli g)', ex: 'がくせい', exR: 'gakusei', exUz: 'talaba' },
  { h: 'ぎ', k: 'ギ', r: 'gi', g: 'DAKUTEN', row: 'ga', tip: 'き + ゛', ex: 'ぎんこう', exR: 'ginkō', exUz: 'bank' },
  { h: 'ぐ', k: 'グ', r: 'gu', g: 'DAKUTEN', row: 'ga', tip: 'く + ゛', ex: 'ぐあい', exR: 'guai', exUz: 'ahvol / holat' },
  { h: 'げ', k: 'ゲ', r: 'ge', g: 'DAKUTEN', row: 'ga', tip: 'け + ゛', ex: 'げんき', exR: 'genki', exUz: 'tetik / sogʻlom' },
  { h: 'ご', k: 'ゴ', r: 'go', g: 'DAKUTEN', row: 'ga', tip: 'こ + ゛', ex: 'ごはん', exR: 'gohan', exUz: 'guruch / taom' },

  { h: 'ざ', k: 'ザ', r: 'za', g: 'DAKUTEN', row: 'za', tip: 'さ + ゛', ex: 'ざっし', exR: 'zasshi', exUz: 'jurnal' },
  { h: 'じ', k: 'ジ', r: 'ji', g: 'DAKUTEN', row: 'za', tip: 'し + ゛ («ji»)', ex: 'じかん', exR: 'jikan', exUz: 'vaqt' },
  { h: 'ず', k: 'ズ', r: 'zu', g: 'DAKUTEN', row: 'za', tip: 'す + ゛', ex: 'ちず', exR: 'chizu', exUz: 'xarita' },
  { h: 'ぜ', k: 'ゼ', r: 'ze', g: 'DAKUTEN', row: 'za', tip: 'せ + ゛', ex: 'ぜんぶ', exR: 'zenbu', exUz: 'hammasi' },
  { h: 'ぞ', k: 'ゾ', r: 'zo', g: 'DAKUTEN', row: 'za', tip: 'そ + ゛', ex: 'かぞく', exR: 'kazoku', exUz: 'oila' },

  { h: 'だ', k: 'ダ', r: 'da', g: 'DAKUTEN', row: 'da', tip: 'た + ゛', ex: 'だれ', exR: 'dare', exUz: 'kim' },
  { h: 'ぢ', k: 'ヂ', r: 'ji (di)', g: 'DAKUTEN', row: 'da', tip: 'ち + ゛ (kam uchraydi, «ji»)', ex: 'はなぢ', exR: 'hanaji', exUz: 'burun qonashi' },
  { h: 'づ', k: 'ヅ', r: 'zu (du)', g: 'DAKUTEN', row: 'da', tip: 'つ + ゛ (kam uchraydi, «zu»)', ex: 'つづく', exR: 'tsuzuku', exUz: 'davom etmoq' },
  { h: 'で', k: 'デ', r: 'de', g: 'DAKUTEN', row: 'da', tip: 'て + ゛', ex: 'でんわ', exR: 'denwa', exUz: 'telefon' },
  { h: 'ど', k: 'ド', r: 'do', g: 'DAKUTEN', row: 'da', tip: 'と + ゛', ex: 'どこ', exR: 'doko', exUz: 'qayerda' },

  { h: 'ば', k: 'バ', r: 'ba', g: 'DAKUTEN', row: 'ba', tip: 'は + ゛', ex: 'ばしょ', exR: 'basho', exUz: 'joy' },
  { h: 'び', k: 'ビ', r: 'bi', g: 'DAKUTEN', row: 'ba', tip: 'ひ + ゛', ex: 'びょういん', exR: 'byōin', exUz: 'kasalxona' },
  { h: 'ぶ', k: 'ブ', r: 'bu', g: 'DAKUTEN', row: 'ba', tip: 'ふ + ゛', ex: 'ぶんぽう', exR: 'bunpō', exUz: 'grammatika' },
  { h: 'べ', k: 'ベ', r: 'be', g: 'DAKUTEN', row: 'ba', tip: 'へ + ゛', ex: 'べんきょう', exR: 'benkyō', exUz: 'oʻqish' },
  { h: 'ぼ', k: 'ボ', r: 'bo', g: 'DAKUTEN', row: 'ba', tip: 'ほ + ゛', ex: 'ぼうし', exR: 'bōshi', exUz: 'shlyapa' },

  { h: 'ぱ', k: 'パ', r: 'pa', g: 'DAKUTEN', row: 'pa', tip: 'は + ゜ (handakuten)', ex: 'パン', exR: 'pan', exUz: 'non' },
  { h: 'ぴ', k: 'ピ', r: 'pi', g: 'DAKUTEN', row: 'pa', tip: 'ひ + ゜', ex: 'えんぴつ', exR: 'enpitsu', exUz: 'qalam' },
  { h: 'ぷ', k: 'プ', r: 'pu', g: 'DAKUTEN', row: 'pa', tip: 'ふ + ゜', ex: 'きっぷ', exR: 'kippu', exUz: 'chipta' },
  { h: 'ぺ', k: 'ペ', r: 'pe', g: 'DAKUTEN', row: 'pa', tip: 'へ + ゜', ex: 'ペン', exR: 'pen', exUz: 'ruchka' },
  { h: 'ぽ', k: 'ポ', r: 'po', g: 'DAKUTEN', row: 'pa', tip: 'ほ + ゜', ex: 'さんぽ', exR: 'sanpo', exUz: 'sayr' },

  // === YOON (33) ===
  { h: 'きゃ', k: 'キャ', r: 'kya', g: 'YOON', row: 'kya', tip: 'き + kichik や bir boʻgʻinda', ex: 'きゃく', exR: 'kyaku', exUz: 'mehmon' },
  { h: 'きゅ', k: 'キュ', r: 'kyu', g: 'YOON', row: 'kya', tip: 'き + kichik ゆ', ex: 'きゅう', exR: 'kyū', exUz: 'toʻqqiz (9)' },
  { h: 'きょ', k: 'キョ', r: 'kyo', g: 'YOON', row: 'kya', tip: 'き + kichik よ', ex: 'きょう', exR: 'kyō', exUz: 'bugun' },

  { h: 'しゃ', k: 'シャ', r: 'sha', g: 'YOON', row: 'sha', tip: 'し + kichik や', ex: 'しゃしん', exR: 'shashin', exUz: 'fotosurat' },
  { h: 'しゅ', k: 'シュ', r: 'shu', g: 'YOON', row: 'sha', tip: 'し + kichik ゆ', ex: 'しゅくだい', exR: 'shukudai', exUz: 'uy vazifasi' },
  { h: 'しょ', k: 'ショ', r: 'sho', g: 'YOON', row: 'sha', tip: 'し + kichik よ', ex: 'としょかん', exR: 'toshokan', exUz: 'kutubxona' },

  { h: 'ちゃ', k: 'チャ', r: 'cha', g: 'YOON', row: 'cha', tip: 'ち + kichik や', ex: 'おちゃ', exR: 'ocha', exUz: 'choy' },
  { h: 'ちゅ', k: 'チュ', r: 'chu', g: 'YOON', row: 'cha', tip: 'ち + kichik ゆ', ex: 'ちゅうごく', exR: 'chūgoku', exUz: 'Xitoy' },
  { h: 'ちょ', k: 'チョ', r: 'cho', g: 'YOON', row: 'cha', tip: 'ち + kichik よ', ex: 'ちょっと', exR: 'chotto', exUz: 'biroz' },

  { h: 'にゃ', k: 'ニャ', r: 'nya', g: 'YOON', row: 'nya', tip: 'に + kichik や', ex: 'にゃん', exR: 'nyan', exUz: 'miyov' },
  { h: 'にゅ', k: 'ニュ', r: 'nyu', g: 'YOON', row: 'nya', tip: 'に + kichik ゆ', ex: 'ぎゅうにゅう', exR: 'gyūnyū', exUz: 'sut' },
  { h: 'にょ', k: 'ニョ', r: 'nyo', g: 'YOON', row: 'nya', tip: 'に + kichik よ', ex: 'にんぎょう', exR: 'ningyō', exUz: 'qoʻgʻirchoq' },

  { h: 'ひゃ', k: 'ヒャ', r: 'hya', g: 'YOON', row: 'hya', tip: 'ひ + kichik や', ex: 'ひゃく', exR: 'hyaku', exUz: 'yuz (100)' },
  { h: 'ひゅ', k: 'ヒュ', r: 'hyu', g: 'YOON', row: 'hya', tip: 'ひ + kichik ゆ', ex: 'ひゅうが', exR: 'hyūga', exUz: 'Hyūga' },
  { h: 'ひょ', k: 'ヒョ', r: 'hyo', g: 'YOON', row: 'hya', tip: 'ひ + kichik よ', ex: 'ひょう', exR: 'hyō', exUz: 'jadval' },

  { h: 'みゃ', k: 'ミャ', r: 'mya', g: 'YOON', row: 'mya', tip: 'み + kichik や', ex: 'みゃく', exR: 'myaku', exUz: 'tomir urishi' },
  { h: 'みゅ', k: 'ミュ', r: 'myu', g: 'YOON', row: 'mya', tip: 'み + kichik ゆ', ex: 'ミュージック', exR: 'myūjikku', exUz: 'musiqa' },
  { h: 'みょ', k: 'ミョ', r: 'myo', g: 'YOON', row: 'mya', tip: 'み + kichik よ', ex: 'みょうじ', exR: 'myōji', exUz: 'familiya' },

  { h: 'りゃ', k: 'リャ', r: 'rya', g: 'YOON', row: 'rya', tip: 'り + kichik や', ex: 'りゃくご', exR: 'ryakugo', exUz: 'qisqartma' },
  { h: 'りゅ', k: 'リュ', r: 'ryu', g: 'YOON', row: 'rya', tip: 'り + kichik ゆ', ex: 'りゅうがく', exR: 'ryūgaku', exUz: 'chet elda oʻqish' },
  { h: 'りょ', k: 'リョ', r: 'ryo', g: 'YOON', row: 'rya', tip: 'り + kichik よ', ex: 'りょこう', exR: 'ryokō', exUz: 'sayohat' },

  { h: 'ぎゃ', k: 'ギャ', r: 'gya', g: 'YOON', row: 'gya', tip: 'ぎ + kichik や', ex: 'ぎゃく', exR: 'gyaku', exUz: 'teskari' },
  { h: 'ぎゅ', k: 'ギュ', r: 'gyu', g: 'YOON', row: 'gya', tip: 'ぎ + kichik ゆ', ex: 'ぎゅうにく', exR: 'gyūniku', exUz: 'mol goʻshti' },
  { h: 'ぎょ', k: 'ギョ', r: 'gyo', g: 'YOON', row: 'gya', tip: 'ぎ + kichik よ', ex: 'ぎょうざ', exR: 'gyōza', exUz: 'chuchvara (gyōza)' },

  { h: 'じゃ', k: 'ジャ', r: 'ja', g: 'YOON', row: 'ja', tip: 'じ + kichik や', ex: 'じゃあね', exR: 'jaa ne', exUz: 'xayr' },
  { h: 'じゅ', k: 'ジュ', r: 'ju', g: 'YOON', row: 'ja', tip: 'じ + kichik ゆ', ex: 'じゅぎょう', exR: 'jugyō', exUz: 'dars / mashgʻulot' },
  { h: 'じょ', k: 'ジョ', r: 'jo', g: 'YOON', row: 'ja', tip: 'じ + kichik よ', ex: 'じょうず', exR: 'jōzu', exUz: 'mohir / usta' },

  { h: 'びゃ', k: 'ビャ', r: 'bya', g: 'YOON', row: 'bya', tip: 'び + kichik や', ex: 'さんびゃく', exR: 'sanbyaku', exUz: 'uch yuz (300)' },
  { h: 'びゅ', k: 'ビュ', r: 'byu', g: 'YOON', row: 'bya', tip: 'び + kichik ゆ', ex: 'インタビュー', exR: 'intabyū', exUz: 'intervyu' },
  { h: 'びょ', k: 'ビョ', r: 'byo', g: 'YOON', row: 'bya', tip: 'び + kichik よ', ex: 'びょうき', exR: 'byōki', exUz: 'kasallik' },

  { h: 'ぴゃ', k: 'ピャ', r: 'pya', g: 'YOON', row: 'pya', tip: 'ぴ + kichik や', ex: 'ろっぴゃく', exR: 'roppyaku', exUz: 'olti yuz (600)' },
  { h: 'ぴゅ', k: 'ピュ', r: 'pyu', g: 'YOON', row: 'pya', tip: 'ぴ + kichik ゆ', ex: 'コンピュータ', exR: 'konpyūta', exUz: 'kompyuter' },
  { h: 'ぴょ', k: 'ピョ', r: 'pyo', g: 'YOON', row: 'pya', tip: 'ぴ + kichik よ', ex: 'はっぴょう', exR: 'happyō', exUz: 'taqdimot' },
];

export const GOJUON_ROWS = ['a', 'ka', 'sa', 'ta', 'na', 'ha', 'ma', 'ya', 'ra', 'wa'] as const;
export const GOJUON_HEADERS = ['a', 'i', 'u', 'e', 'o'] as const;

export function getKanaList(script: KanaScript): KanaEntry[] {
  return RAW_KANA_DATA.map((item) => ({
    kana: script === 'HIRAGANA' ? item.h : item.k,
    pair: script === 'HIRAGANA' ? item.k : item.h,
    romaji: item.r,
    group: item.g,
    rowLabel: item.row,
    colIndex: item.col,
    uzTip: item.tip,
    exampleWord: item.ex,
    exampleReading: item.exR,
    exampleUz: item.exUz,
  }));
}
