import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CourseLevel, MediaCategory, SubtitleLanguage } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SUBTITLE_LANGUAGE_LABELS } from './dto/admin-video.dto';

interface SeedCueRow {
  startTime: number;
  endTime: number;
  ja: string;
  jaFurigana: string;
  romaji: string;
  uz: string;
  en: string;
  ru: string;
  note?: string;
}

interface SeedVideoEntry {
  slug: string;
  category: MediaCategory;
  level: CourseLevel;
  youtubeId: string;
  title: string;
  titleRu: string;
  titleEn: string;
  japaneseTitle: string;
  durationSeconds: number;
  defaultSpeed?: number;
  shadowingPauseSeconds?: number;
  shadowingTip?: string;
  description: string;
  descriptionRu: string;
  descriptionEn: string;
  order: number;
  isFeatured?: boolean;
  cues: SeedCueRow[];
  vocabulary: {
    id: string;
    word: string;
    reading: string;
    romaji: string;
    meaningUz: string;
    meaningEn: string;
    meaningRu: string;
    timestamp: number;
  }[];
}

const STARTER_MEDIA: SeedVideoEntry[] = [
  {
    slug: 'podcast-morning-routine',
    category: MediaCategory.PODCAST,
    level: CourseLevel.N5,
    youtubeId: 'rGrBHiuPlT0',
    title: 'Ertalabki odatlar · Yaponcha podkast',
    titleRu: 'Утренние привычки · Японский подкаст',
    titleEn: 'Morning Routine · Japanese Podcast',
    japaneseTitle: '朝のルーティン',
    durationSeconds: 540,
    defaultSpeed: 0.85,
    shadowingPauseSeconds: 3,
    shadowingTip: 'Avval 0.85x tezlikda tinglang, soʻng 3 soniyalik pauza ichida ohangni takrorlang.',
    description: 'Sekin va tushunarli nutq. Boshlovchilar uchun kundalik iboralar.',
    descriptionRu: 'Медленная и понятная речь. Повседневные фразы для начинающих.',
    descriptionEn: 'Slow, clear speech with everyday morning expressions for beginners.',
    order: 1,
    isFeatured: true,
    cues: [
      {
        startTime: 0,
        endTime: 7,
        ja: 'おはようございます。今日もいい天気ですね。',
        jaFurigana: 'おはようございます。今日[きょう]もいい天気[てんき]ですね。',
        romaji: 'Ohayō gozaimasu. Kyō mo ii tenki desu ne.',
        uz: 'Xayrli tong. Bugun ham havo yaxshi-a.',
        en: 'Good morning. The weather is lovely today too, isn’t it?',
        ru: 'Доброе утро. Сегодня тоже хорошая погода, правда?',
        note: '「ですね」 oxirida ohangni biroz koʻtaring.',
      },
      {
        startTime: 7,
        endTime: 16,
        ja: '毎朝七時に起きて、コーヒーを飲みます。',
        jaFurigana: '毎朝[まいあさ]七時[しちじ]に起[お]きて、コーヒーを飲[の]みます。',
        romaji: 'Maiasa shichiji ni okite, kōhī o nomimasu.',
        uz: 'Har tong soat 7 da turib, qahva ichaman.',
        en: 'Every morning I wake up at seven and drink coffee.',
        ru: 'Каждое утро я просыпаюсь в семь и пью кофе.',
      },
      {
        startTime: 16,
        endTime: 26,
        ja: 'それから、朝ご飯を食べて会社へ行きます。',
        jaFurigana: 'それから、朝[あさ]ご飯[はん]を食[た]べて会社[かいしゃ]へ行[い]きます。',
        romaji: 'Sorekara, asagohan o tabete kaisha e ikimasu.',
        uz: 'Soʻngra nonushta qilib, ishxonaga boraman.',
        en: 'After that, I eat breakfast and head to work.',
        ru: 'Затем я завтракаю и иду на работу.',
      },
      {
        startTime: 26,
        endTime: 38,
        ja: '一緒に日本語を練習しましょう。',
        jaFurigana: '一緒[いっしょ]に日本語[にほんご]を練習[れんしゅう]しましょう。',
        romaji: 'Issho ni Nihongo o renshū shimashō.',
        uz: 'Birga yapon tilini mashq qilaylik.',
        en: 'Let us practice Japanese together.',
        ru: 'Давайте практиковать японский язык вместе.',
      },
    ],
    vocabulary: [
      {
        id: 'v-morning-1',
        word: '天気',
        reading: 'てんき',
        romaji: 'tenki',
        meaningUz: 'Ob-havo',
        meaningEn: 'Weather',
        meaningRu: 'Погода',
        timestamp: 0,
      },
      {
        id: 'v-morning-2',
        word: '毎朝',
        reading: 'まいあさ',
        romaji: 'maiasa',
        meaningUz: 'Har tong',
        meaningEn: 'Every morning',
        meaningRu: 'Каждое утро',
        timestamp: 7,
      },
      {
        id: 'v-morning-3',
        word: '練習',
        reading: 'れんしゅう',
        romaji: 'renshū',
        meaningUz: 'Mashq qilish',
        meaningEn: 'Practice',
        meaningRu: 'Практика',
        timestamp: 26,
      },
    ],
  },
  {
    slug: 'podcast-shadowing-n2',
    category: MediaCategory.PODCAST,
    level: CourseLevel.N2,
    youtubeId: 'lTRiuFIWV54',
    title: 'Tokio hayoti · Shadowing podkast',
    titleRu: 'Жизнь в Токио · Подкаст для шэдоуинга',
    titleEn: 'Life in Tokyo · Shadowing Podcast',
    japaneseTitle: '東京での暮らし',
    durationSeconds: 1560,
    description: 'Tabiiy tezlikdagi suhbat va eshitib tushunish mashqlari.',
    descriptionRu: 'Разговор в естественном темпе и упражнения на аудирование.',
    descriptionEn: 'Natural-pace dialogue and shadowing listening practice.',
    order: 2,
    cues: [
      {
        startTime: 0,
        endTime: 10,
        ja: '全部聞き取ろうとしないでください。',
        jaFurigana: '全部[ぜんぶ]聞[き]き取[と]ろうとしないでください。',
        romaji: 'Zenbu kikitorō to shinaide kudasai.',
        uz: 'Hamma soʻzni tushunishga urinmang.',
        en: 'Please do not try to catch every single word.',
        ru: 'Не пытайтесь разобрать абсолютно каждое слово.',
      },
      {
        startTime: 10,
        endTime: 22,
        ja: '大切なのは話の流れです。',
        jaFurigana: '大切[たいせつ]なのは話[はなし]の流[なが]れです。',
        romaji: 'Taisetsu na no wa hanashi no nagare desu.',
        uz: 'Muhimi — suhbatning umumiy mazmuni.',
        en: 'What truly matters is the overall flow of the conversation.',
        ru: 'Важнее всего — общий ход и смысл разговора.',
      },
      {
        startTime: 22,
        endTime: 35,
        ja: '毎日十分でも聞いてみましょう。',
        jaFurigana: '毎日[まいにち]十分[じゅっぷん]でも聞[き]いてみましょう。',
        romaji: 'Mainichi juppun demo kiite mimashō.',
        uz: 'Har kuni 10 daqiqa boʻlsa ham tinglab koʻring.',
        en: 'Try listening for even ten minutes every day.',
        ru: 'Попробуйте слушать хотя бы по десять минут каждый день.',
      },
    ],
    vocabulary: [
      {
        id: 'v-tokyo-1',
        word: '聞き取る',
        reading: 'ききとる',
        romaji: 'kikitoru',
        meaningUz: 'Eshitib anglamoq',
        meaningEn: 'To catch / make out by listening',
        meaningRu: 'Расслышать, понять на слух',
        timestamp: 0,
      },
      {
        id: 'v-tokyo-2',
        word: '話の流れ',
        reading: 'はなしのながれ',
        romaji: 'hanashi no nagare',
        meaningUz: 'Suhbat oqimi / mazmuni',
        meaningEn: 'Flow of the conversation',
        meaningRu: 'Ход разговора',
        timestamp: 10,
      },
    ],
  },
  {
    slug: 'anime-school-friends',
    category: MediaCategory.ANIME,
    level: CourseLevel.N5,
    youtubeId: '6p9Il_j0zjc',
    title: 'Maktab va doʻstlar · Anime dialoglar',
    titleRu: 'Школа и друзья · Аниме-диалоги',
    titleEn: 'School & Friends · Anime Dialogues',
    japaneseTitle: '学校と友達の会話',
    durationSeconds: 840,
    description: 'Animelarda eng koʻp uchraydigan samimiy iboralar.',
    descriptionRu: 'Самые частые живые выражения из аниме.',
    descriptionEn: 'Friendly everyday expressions frequently heard in anime.',
    order: 3,
    isFeatured: true,
    cues: [
      {
        startTime: 0,
        endTime: 8,
        ja: 'ちょっと待って！一緒に行こう！',
        jaFurigana: 'ちょっと待[ま]って！一緒[いっしょ]に行[い]こう！',
        romaji: 'Chotto matte! Issho ni ikō!',
        uz: 'Biroz kut! Birga ketamiz!',
        en: 'Wait up! Let us go together!',
        ru: 'Подожди немного! Пошли вместе!',
      },
      {
        startTime: 8,
        endTime: 17,
        ja: 'すごい！本当に上手だね。',
        jaFurigana: 'すごい！本当[ほんとう]に上手[じょうず]だね。',
        romaji: 'Sugoi! Hontō ni jōzu da ne.',
        uz: 'Qoyil! Rostdan ham zoʻr ekan.',
        en: 'Amazing! You are really good at this.',
        ru: 'Круто! У тебя правда здорово получается.',
      },
      {
        startTime: 17,
        endTime: 26,
        ja: 'また明日ね、約束だよ。',
        jaFurigana: 'また明日[あした]ね、約束[やくそく]だよ。',
        romaji: 'Mata ashita ne, yakusoku da yo.',
        uz: 'Ertagacha, kelishdik-a!',
        en: 'See you tomorrow, it is a promise!',
        ru: 'Увидимся завтра, договорились!',
      },
    ],
    vocabulary: [
      {
        id: 'v-anime1-1',
        word: '上手',
        reading: 'じょうず',
        romaji: 'jōzu',
        meaningUz: 'Mohir, zoʻr',
        meaningEn: 'Skillful, good at',
        meaningRu: 'Умелый, искусный',
        timestamp: 8,
      },
      {
        id: 'v-anime1-2',
        word: '約束',
        reading: 'やくそく',
        romaji: 'yakusoku',
        meaningUz: 'Vaʼda, kelishuv',
        meaningEn: 'Promise',
        meaningRu: 'Обещание',
        timestamp: 17,
      },
    ],
  },
  {
    slug: 'anime-dream-journey',
    category: MediaCategory.ANIME,
    level: CourseLevel.N4,
    youtubeId: 'z8fJEA4KHrE',
    title: 'Orzular sari · Anime sahnalari',
    titleRu: 'Путь к мечте · Сцены из аниме',
    titleEn: 'Journey to Dreams · Anime Scenes',
    japaneseTitle: '夢への旅',
    durationSeconds: 1080,
    description: 'て-shakl va his-tuygʻuni bildiruvchi jonli anime jumlalari.',
    descriptionRu: 'Форма て и эмоциональные фразы из аниме.',
    descriptionEn: 'Expressive anime lines featuring て-form and encouragement.',
    order: 4,
    cues: [
      {
        startTime: 0,
        endTime: 10,
        ja: 'あきらめないで、最後まで頑張ろう。',
        jaFurigana: 'あきらめないで、最後[さいご]まで頑張[がんば]ろう。',
        romaji: 'Akiramenaide, saigo made ganbarō.',
        uz: 'Taslim boʻlma, oxirigacha harakat qilaylik.',
        en: 'Do not give up—let us do our best until the end.',
        ru: 'Не сдавайся, давай стараться до самого конца.',
      },
      {
        startTime: 10,
        endTime: 21,
        ja: 'きっと大丈夫だよ。信じてる。',
        jaFurigana: 'きっと大丈夫[だいじょうぶ]だよ。信[しん]じてる。',
        romaji: 'Kitto daijōbu da yo. Shinjiteru.',
        uz: 'Albatta hammasi yaxshi boʻladi. Ishonaman.',
        en: 'Everything will surely be alright. I believe in you.',
        ru: 'Всё обязательно будет хорошо. Я верю в тебя.',
      },
      {
        startTime: 21,
        endTime: 32,
        ja: 'いつか日本に行ってみたいです。',
        jaFurigana: 'いつか日本[にほん]に行[い]ってみたいです。',
        romaji: 'Itsuka Nihon ni itte mitai desu.',
        uz: 'Qachondir Yaponiyaga borib koʻrmoqchiman.',
        en: 'Someday I want to visit Japan.',
        ru: 'Когда-нибудь я хочу побывать в Японии.',
      },
    ],
    vocabulary: [
      {
        id: 'v-anime2-1',
        word: '最後',
        reading: 'さいご',
        romaji: 'saigo',
        meaningUz: 'Oxiri, yakun',
        meaningEn: 'The end / last',
        meaningRu: 'Конец, финал',
        timestamp: 0,
      },
      {
        id: 'v-anime2-2',
        word: '信じる',
        reading: 'しんじる',
        romaji: 'shinjiru',
        meaningUz: 'Ishonmoq',
        meaningEn: 'To believe',
        meaningRu: 'Верить',
        timestamp: 10,
      },
    ],
  },
  {
    slug: 'song-sakura-melody',
    category: MediaCategory.SONG,
    level: CourseLevel.N4,
    youtubeId: 'Zop5-lLBFvA',
    title: 'Sakura · Yaponcha lirik qoʻshiq',
    titleRu: 'Сакура · Лирическая японская песня',
    titleEn: 'Sakura · Lyrical Japanese Song',
    japaneseTitle: 'さくら・春の歌',
    durationSeconds: 300,
    description: 'Ohang orqali yangi soʻzlar va toʻgʻri talaffuzni oʻrganing.',
    descriptionRu: 'Изучайте новые слова и произношение через мелодию.',
    descriptionEn: 'Learn seasonal vocabulary and pronunciation through melody.',
    order: 5,
    cues: [
      {
        startTime: 0,
        endTime: 9,
        ja: 'さくら、さくら、いま咲き誇る。',
        jaFurigana: 'さくら、さくら、いま咲[さ]き誇[ほこ]る。',
        romaji: 'Sakura, sakura, ima sakihokoru.',
        uz: 'Sakura, sakura, hozir gullab-yashnamoqda.',
        en: 'Cherry blossoms, cherry blossoms, now in full bloom.',
        ru: 'Сакура, сакура, сейчас пышно цветёт.',
      },
      {
        startTime: 9,
        endTime: 19,
        ja: '春風がそっと頬をなでる。',
        jaFurigana: '春風[はるかぜ]がそっと頬[ほほ]をなでる。',
        romaji: 'Harukaze ga sotto hoho o naderu.',
        uz: 'Bahor shabadasi yonoqni mayin silaydi.',
        en: 'The spring breeze gently brushes my cheek.',
        ru: 'Весенний ветерок нежно касается щеки.',
      },
      {
        startTime: 19,
        endTime: 30,
        ja: '新しい季節が今始まる。',
        jaFurigana: '新[あたら]しい季節[きせつ]が今[いま]始[はじ]まる。',
        romaji: 'Atarashii kisetsu ga ima hajimaru.',
        uz: 'Yangi fasl hozir boshlanmoqda.',
        en: 'A brand new season begins right now.',
        ru: 'Сейчас начинается новое время года.',
      },
    ],
    vocabulary: [
      {
        id: 'v-song1-1',
        word: '春風',
        reading: 'はるかぜ',
        romaji: 'harukaze',
        meaningUz: 'Bahor shabadasi',
        meaningEn: 'Spring breeze',
        meaningRu: 'Весенний ветер',
        timestamp: 9,
      },
      {
        id: 'v-song1-2',
        word: '季節',
        reading: 'きせつ',
        romaji: 'kisetsu',
        meaningUz: 'Fasl',
        meaningEn: 'Season',
        meaningRu: 'Время года',
        timestamp: 19,
      },
    ],
  },
  {
    slug: 'song-acoustic-night',
    category: MediaCategory.SONG,
    level: CourseLevel.N3,
    youtubeId: 'YQHsXMglC9A',
    title: 'Yozgi kecha · Akustik qoʻshiq',
    titleRu: 'Летняя ночь · Акустическая песня',
    titleEn: 'Summer Night · Acoustic Song',
    japaneseTitle: '夏の夜のメロディ',
    durationSeconds: 240,
    description: 'Qoʻshiq matni bilan birga kuylash va talaffuzni charxlash.',
    descriptionRu: 'Пойте вместе с текстом и оттачивайте произношение.',
    descriptionEn: 'Sing along with synced lyrics and refine your pronunciation.',
    order: 6,
    cues: [
      {
        startTime: 0,
        endTime: 10,
        ja: '星がきれいな夜だね。',
        jaFurigana: '星[ほし]がきれいな夜[よる]だね。',
        romaji: 'Hoshi ga kirei na yoru da ne.',
        uz: 'Yulduzlar juda chiroyli tun ekan.',
        en: 'What a starry, beautiful night.',
        ru: 'Какая красивая звёздная ночь.',
      },
      {
        startTime: 10,
        endTime: 20,
        ja: '君の笑顔を忘れない。',
        jaFurigana: '君[きみ]の笑顔[えがお]を忘[わす]れない。',
        romaji: 'Kimi no egao o wasurenai.',
        uz: 'Sening tabassumingni unutmayman.',
        en: 'I will never forget your smile.',
        ru: 'Я никогда не забуду твою улыбку.',
      },
      {
        startTime: 20,
        endTime: 30,
        ja: '明日も笑顔で会えますように。',
        jaFurigana: '明日[あした]も笑顔[えがお]で会[あ]えますように。',
        romaji: 'Ashita mo egao de aemasu yō ni.',
        uz: 'Ertaga ham tabassum bilan koʻrishaylik.',
        en: 'May we meet again tomorrow with a smile.',
        ru: 'Пусть завтра мы снова встретимся с улыбкой.',
      },
    ],
    vocabulary: [
      {
        id: 'v-song2-1',
        word: '笑顔',
        reading: 'えがお',
        romaji: 'egao',
        meaningUz: 'Tabassumli yuz',
        meaningEn: 'Smiling face',
        meaningRu: 'Улыбка',
        timestamp: 10,
      },
      {
        id: 'v-song2-2',
        word: '忘れる',
        reading: 'わすれる',
        romaji: 'wasureru',
        meaningUz: 'Unutmoq',
        meaningEn: 'To forget',
        meaningRu: 'Забывать',
        timestamp: 10,
      },
    ],
  },
];

@Injectable()
export class VideosSeedService implements OnModuleInit {
  private readonly logger = new Logger(VideosSeedService.name);

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.seedMediaVideos();
  }

  async seedMediaVideos() {
    try {
      const existingCount = await this.prisma.mediaVideo.count();
      if (existingCount > 0) {
        return;
      }

      for (const item of STARTER_MEDIA) {
        const videoUrl = `https://www.youtube.com/watch?v=${item.youtubeId}`;
        const created = await this.prisma.mediaVideo.create({
          data: {
            slug: item.slug,
            category: item.category,
            level: item.level,
            title: item.title,
            titleRu: item.titleRu,
            titleEn: item.titleEn,
            japaneseTitle: item.japaneseTitle,
            description: item.description,
            descriptionRu: item.descriptionRu,
            descriptionEn: item.descriptionEn,
            videoUrl,
            youtubeId: item.youtubeId,
            durationSeconds: item.durationSeconds,
            defaultSpeed: item.defaultSpeed ?? 1.0,
            shadowingPauseSeconds: item.shadowingPauseSeconds ?? 3,
            shadowingTip: item.shadowingTip ?? null,
            vocabulary: item.vocabulary as any,
            order: item.order,
            isPublished: true,
            isFeatured: Boolean(item.isFeatured),
          },
        });

        await this.prisma.mediaSubtitleTrack.createMany({
          data: [
            {
              videoId: created.id,
              language: SubtitleLanguage.JA,
              label: SUBTITLE_LANGUAGE_LABELS.JA,
              isDefault: true,
              cues: item.cues.map((c, idx) => ({
                id: `${item.slug}-ja-${idx}`,
                startTime: c.startTime,
                endTime: c.endTime,
                text: c.ja,
                furiganaText: c.jaFurigana,
                romaji: c.romaji,
                ...(c.note ? { note: c.note } : {}),
              })) as any,
            },
            {
              videoId: created.id,
              language: SubtitleLanguage.UZ,
              label: SUBTITLE_LANGUAGE_LABELS.UZ,
              isDefault: false,
              cues: item.cues.map((c, idx) => ({
                id: `${item.slug}-uz-${idx}`,
                startTime: c.startTime,
                endTime: c.endTime,
                text: c.uz,
              })) as any,
            },
            {
              videoId: created.id,
              language: SubtitleLanguage.EN,
              label: SUBTITLE_LANGUAGE_LABELS.EN,
              isDefault: false,
              cues: item.cues.map((c, idx) => ({
                id: `${item.slug}-en-${idx}`,
                startTime: c.startTime,
                endTime: c.endTime,
                text: c.en,
              })) as any,
            },
            {
              videoId: created.id,
              language: SubtitleLanguage.RU,
              label: SUBTITLE_LANGUAGE_LABELS.RU,
              isDefault: false,
              cues: item.cues.map((c, idx) => ({
                id: `${item.slug}-ru-${idx}`,
                startTime: c.startTime,
                endTime: c.endTime,
                text: c.ru,
              })) as any,
            },
          ],
        });
      }

      this.logger.log(`Seeded ${STARTER_MEDIA.length} starter media videos with 4-language subtitles.`);
    } catch (error) {
      this.logger.warn(
        `Skipped media video seeding (schema/table may not be migrated yet): ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
