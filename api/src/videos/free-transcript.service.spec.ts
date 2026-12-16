import {
  BadRequestException,
  HttpException,
  HttpStatus,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { SubtitleLanguage } from '@prisma/client';
import {
  FreeTranscriptService,
  mergeSentenceSegments,
} from './free-transcript.service';

describe('FreeTranscriptService', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  const createService = (apiKey = '') => {
    const config: any = {
      get: jest.fn((key: string) =>
        key === 'FREE_TRANSCRIPT_API_KEY' ? apiKey : '',
      ),
    };
    return new FreeTranscriptService(config);
  };

  it('fetches and normalizes transcript segments from FreeTranscriptAPI', async () => {
    const service = createService('ft-secret-key');
    const fetchMock = jest.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        language: 'ja',
        title: 'Japanese Podcast',
        transcript: [
          { text: 'おはようございます。', start: 0.0, duration: 3.5 },
          { text: '今日も &amp; いい天気ですね。', start: 3.5, duration: 4.0 },
        ],
      }),
    });
    global.fetch = fetchMock as any;

    const res = await service.fetchTranscript(
      'https://www.youtube.com/watch?v=rGrBHiuPlT0',
      { lang: 'ja', mergeShortSegments: false },
    );

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining(
        'https://api.freetranscriptapi.com/v1/transcript?video_url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DrGrBHiuPlT0&lang=ja',
      ),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer ft-secret-key',
        }),
      }),
    );
    expect(res.mappedTrackLanguage).toBe(SubtitleLanguage.JA);
    expect(res.cues).toHaveLength(2);
    expect(res.cues[1].text).toBe('今日も & いい天気ですね。');
  });

  it('merges short fragments into complete Japanese sentences when mergeShortSegments is true', () => {
    const merged = mergeSentenceSegments([
      { id: '1', startTime: 0, endTime: 2, text: '今日は' },
      { id: '2', startTime: 2, endTime: 4.5, text: 'いい天気ですね。' },
      { id: '3', startTime: 4.5, endTime: 7.5, text: '練習しましょう。' },
    ]);

    expect(merged).toHaveLength(2);
    expect(merged[0]).toMatchObject({
      startTime: 0,
      endTime: 4.5,
      text: '今日はいい天気ですね。',
    });
    expect(merged[1].text).toBe('練習しましょう。');
  });

  it('rejects invalid YouTube URLs', async () => {
    const service = createService();
    await expect(service.fetchTranscript('not-a-valid-id')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('handles 429 rate limits and 404 missing transcripts cleanly', async () => {
    const service = createService();

    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: false,
      status: 429,
      json: async () => ({ message: 'Too many requests' }),
    }) as any;

    try {
      await service.fetchTranscript('rGrBHiuPlT0');
      fail('Expected 429 HttpException');
    } catch (err) {
      expect(err).toBeInstanceOf(HttpException);
      expect((err as HttpException).getStatus()).toBe(
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: async () => ({ message: 'Not found' }),
    }) as any;

    await expect(service.fetchTranscript('rGrBHiuPlT0')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('throws ServiceUnavailableException on network timeout/failure', async () => {
    const service = createService();
    global.fetch = jest.fn().mockRejectedValueOnce(new Error('ETIMEDOUT')) as any;

    await expect(service.fetchTranscript('rGrBHiuPlT0')).rejects.toThrow(
      ServiceUnavailableException,
    );
  });
});
