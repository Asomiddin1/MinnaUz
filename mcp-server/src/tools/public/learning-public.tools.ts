import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { MinnaUzApiClient } from '../../services/api-client.js';
import { ContextAccessor, registerProtectedTool } from '../../core/tool-registry.js';

const translationCache = new Map<string, { result: string; timestamp: number }>();
const CACHE_TTL_MS = 60 * 60 * 1000;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkTranslationRateLimit(key: string, limit = 15): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + 60000 });
    return true;
  }
  if (entry.count >= limit) {
    return false;
  }
  entry.count += 1;
  return true;
}

export function registerPublicLearningTools(
  server: McpServer,
  apiClient: MinnaUzApiClient,
  getContext: ContextAccessor
) {
  registerProtectedTool(
    server,
    getContext,
    'get_vocabulary',
    'Get vocabulary words (Kotoba) across MinnaUz courses with Japanese kanji/kana, furigana, romaji, Uzbek translations, parts of speech, and sample sentences.',
    { tier: 0 },
    {},
    async (_args, context) => apiClient.getAllVocab(context.rawBearerToken)
  );

  registerProtectedTool(
    server,
    getContext,
    'get_kanji_list',
    'Get Japanese Kanji characters taught in MinnaUz courses with onyomi readings, kunyomi readings, stroke counts, and Uzbek meanings.',
    { tier: 0 },
    {},
    async (_args, context) => apiClient.getAllKanji(context.rawBearerToken)
  );

  registerProtectedTool(
    server,
    getContext,
    'get_grammar_list',
    'Get Japanese grammar patterns (Bunpou) across MinnaUz courses with structure, Uzbek/Russian explanations, and example sentences.',
    { tier: 0 },
    {},
    async (_args, context) => apiClient.getAllGrammar(context.rawBearerToken)
  );

  registerProtectedTool(
    server,
    getContext,
    'search_learning_materials',
    'Search across all published MinnaUz learning materials (courses, lessons, vocabulary words, kanji characters, grammar, and JLPT mock tests) by keyword in Uzbek, Japanese (kanji/kana), or romaji.',
    { tier: 0 },
    {
      query: z.string().min(1).describe('The search query keyword (e.g. "nihon", "talaba", "日")'),
    },
    async ({ query }) => apiClient.search(query)
  );

  registerProtectedTool(
    server,
    getContext,
    'translate_japanese_uzbek',
    'Translate text between Japanese and Uzbek using MinnaUz educational AI. Maximum 500 characters per request.',
    { tier: 0 },
    {
      text: z.string().min(1).max(500).describe('The text to translate (maximum 500 characters)'),
      direction: z.enum(['ja-uz', 'uz-ja']).describe('Translation direction: "ja-uz" or "uz-ja"'),
    },
    async ({ text, direction }, context) => {
      const rateLimitKey = context.user?.id || context.requestId || 'anon';
      const allowedLimit = context.isAuthenticated ? 15 : 5;
      if (!checkTranslationRateLimit(rateLimitKey, allowedLimit)) {
        throw new Error(
          `Translation rate limit exceeded. Max ${allowedLimit} requests per minute. Please wait before translating again.`
        );
      }

      const cacheKey = `${direction}:${text.trim()}`;
      const cached = translationCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
        return {
          translatedText: cached.result,
          originalText: text,
          direction,
          fromCache: true,
        };
      }

      const result = await apiClient.translate(text, direction);
      translationCache.set(cacheKey, {
        result: result.translatedText,
        timestamp: Date.now(),
      });
      return result;
    }
  );
}
