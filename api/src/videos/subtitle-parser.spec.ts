import {
  extractYouTubeId,
  normalizeSubtitleCues,
  normalizeVocabularyItems,
  parseSrtOrVtt,
  parseTimestampToSeconds,
  parseYouTubeTranscript,
} from './subtitle-parser';

describe('subtitle-parser', () => {
  describe('extractYouTubeId', () => {
    it('extracts 11-char ID from watch, short, embed, and bare IDs', () => {
      expect(extractYouTubeId('https://www.youtube.com/watch?v=rGrBHiuPlT0')).toBe('rGrBHiuPlT0');
      expect(extractYouTubeId('https://youtu.be/6p9Il_j0zjc?t=12')).toBe('6p9Il_j0zjc');
      expect(extractYouTubeId('https://www.youtube.com/shorts/z8fJEA4KHrE')).toBe('z8fJEA4KHrE');
      expect(extractYouTubeId('Zop5-lLBFvA')).toBe('Zop5-lLBFvA');
      expect(extractYouTubeId('videos/uuid/lecture.mp4')).toBeNull();
    });
  });

  describe('parseTimestampToSeconds', () => {
    it('parses hh:mm:ss,mmm and mm:ss.mmm formats', () => {
      expect(parseTimestampToSeconds('00:01:23,450')).toBe(83.45);
      expect(parseTimestampToSeconds('02:05.500')).toBe(125.5);
      expect(parseTimestampToSeconds('42.5')).toBe(42.5);
      expect(parseTimestampToSeconds('bad')).toBeNaN();
    });
  });

  describe('parseSrtOrVtt', () => {
    it('parses SRT cues cleanly and strips HTML tags', () => {
      const srt = `1
00:00:01,000 --> 00:00:04,500
<i>おはようございます。</i>

2
00:00:05,000 --> 00:00:09,250
今日もいい天気ですね。`;

      const cues = parseSrtOrVtt(srt);
      expect(cues).toHaveLength(2);
      expect(cues[0]).toMatchObject({
        startTime: 1,
        endTime: 4.5,
        text: 'おはようございます。',
      });
      expect(cues[1]).toMatchObject({
        startTime: 5,
        endTime: 9.25,
        text: '今日もいい天気ですね。',
      });
    });

    it('parses WebVTT cues and skips header/NOTE blocks', () => {
      const vtt = `WEBVTT

NOTE This is a comment

00:00.500 --> 00:03.000 align:middle
Salom hammaga!

00:04.000 --> 00:08.500
Bugun yapon tili darsi.`;

      const cues = parseSrtOrVtt(vtt);
      expect(cues).toHaveLength(2);
      expect(cues[0].startTime).toBe(0.5);
      expect(cues[0].endTime).toBe(3);
      expect(cues[0].text).toBe('Salom hammaga!');
      expect(cues[1].startTime).toBe(4);
    });
  });

  describe('parseYouTubeTranscript', () => {
    it('parses newline and inline YouTube transcript timestamps', () => {
      const raw = `0:00
おはようございます。
0:06
今日もいい天気ですね。
0:14 毎日練習しましょう。`;

      const cues = parseYouTubeTranscript(raw);
      expect(cues).toHaveLength(3);
      expect(cues[0]).toMatchObject({ startTime: 0, endTime: 6, text: 'おはようございます。' });
      expect(cues[1]).toMatchObject({ startTime: 6, endTime: 14, text: '今日もいい天気ですね。' });
      expect(cues[2]).toMatchObject({ startTime: 14, endTime: 18, text: '毎日練習しましょう。' });
    });
  });

  describe('normalizeSubtitleCues & normalizeVocabularyItems', () => {
    it('sorts cues chronologically and filters empty text', () => {
      const normalized = normalizeSubtitleCues([
        { startTime: 10, endTime: 14, text: 'Second' },
        { startTime: 2, endTime: 6, text: 'First', furiganaText: '最初[さいしょ]' },
        { startTime: 15, endTime: 18, text: '   ' },
      ]);
      expect(normalized).toHaveLength(2);
      expect(normalized[0].text).toBe('First');
      expect(normalized[0].furiganaText).toBe('最初[さいしょ]');
      expect(normalized[1].text).toBe('Second');
    });

    it('normalizes vocabulary items and discards invalid entries', () => {
      const vocab = normalizeVocabularyItems([
        { word: '天気', reading: 'てんき', meaningUz: 'Ob-havo', timestamp: '12' },
        { word: '', meaningUz: 'Invalid' },
      ]);
      expect(vocab).toHaveLength(1);
      expect(vocab[0].timestamp).toBe(12);
    });
  });
});
