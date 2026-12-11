import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

const LESSON_CONTENT_SCHEMA = {
  kotoba: [
    {
      id: 'optional uuid (update only)',
      word: '私 (required)',
      furigana: 'わたし',
      romaji: 'watashi',
      meaningUz: 'men (required)',
      meaningRu: 'я',
      meaningEn: 'I, me',
      partOfSpeech: 'Olmosh',
      audioUrl: 'https://...',
      sampleSentence: 'わたしは がくせいです。',
      sampleSentenceUz: 'Men talabaman.',
      order: 1,
    },
  ],
  bunpou: [
    {
      id: 'optional uuid (update only)',
      title: '〜は〜です (required)',
      structure: 'N1 は N2 です',
      explanationUz: 'Oʻzbekcha izoh (required)',
      explanationRu: 'Ruscha izoh',
      examples: [
        { japanese: 'わたしは がくせいです。', romaji: 'watashi wa gakusei desu.', uzbek: 'Men talabaman.' },
      ],
      order: 1,
    },
  ],
  kanji: [
    {
      id: 'optional uuid (update only)',
      character: '日 (required)',
      onyomi: 'ニチ, ジツ',
      kunyomi: 'ひ, -び, -か',
      meaningUz: 'Quyosh, kun (required)',
      meaningRu: 'Солнце, день',
      strokeCount: 4,
      strokeOrderData: 'SVG path yoki URL',
      radical: '日',
      examples: [{ word: '日本', reading: 'にほん', meaning: 'Yaponiya' }],
      order: 1,
    },
  ],
  renshuu: [
    {
      id: 'optional uuid (update only)',
      type: 'QUIZ | AUDIO_LISTENING | FILL_BLANK | MATCHING',
      question: '「私」の読み方は？ (required)',
      audioUrl: 'https://...',
      options: ['わたし', 'あなた', 'かれ', 'かのじょ'],
      correctAnswer: 'わたし (required)',
      explanation: '「私」は「わたし」と読みます。',
      order: 1,
    },
  ],
};

export function registerContentResources(server: McpServer) {
  server.resource(
    'lesson-content-schema',
    'minnauz://schemas/lesson-content',
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(
            {
              description:
                'Strict JSON schema accepted by admin_validate_lesson_content and admin_import_lesson_content. Required fields are marked "(required)". Maximum 200 items per section, 2000 characters per text field.',
              mode: {
                merge: 'Upsert by natural key (kotoba.word, bunpou.title, kanji.character, renshuu.question).',
                replace: 'Delete the whole section for that lesson, then insert the provided items.',
              },
              schema: LESSON_CONTENT_SCHEMA,
            },
            null,
            2
          ),
        },
      ],
    })
  );

  server.resource(
    'course-content-style-guide',
    'minnauz://guides/content-style',
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'text/markdown',
          text: `# MinnaUz kontent yozish qo'llanmasi

## Til va uslub
- Izohlar **o'zbek tilida**, sodda va tabiiy bo'lsin.
- Har bir yaponcha so'z/gap uchun **kanji + furigana + romaji** beriladi.
- Ruscha va inglizcha tarjimalar ixtiyoriy, lekin foydali.

## Daraja bo'yicha hajm (bitta dars uchun)
| Element | N5 | N4 | N3+ |
|---|---|---|---|
| Kotoba | 15–20 | 20–25 | 25–30 |
| Bunpou | 2–3 | 3–4 | 4–5 |
| Kanji | 5–8 | 8–12 | 10–15 |
| Renshuu | 8–10 | 10–15 | 12–20 |

## Kotoba
- \`word\` va \`meaningUz\` majburiy.
- Misol gap dars grammatikasiga mos bo'lsin.
- Bir xil so'zni takrorlamang.

## Bunpou
- \`title\` va \`explanationUz\` majburiy.
- \`structure\` formula ko'rinishida (masalan \`N1 は N2 です\`).
- 2–3 ta misol, har birida yaponcha + romaji + o'zbekcha.

## Kanji
- \`character\` va \`meaningUz\` majburiy.
- \`onyomi\`/\`kunyomi\` katakana/hiragana bilan.
- \`strokeCount\` va \`radical\` imkon qadar to'ldiriladi.

## Renshuu
- \`question\` va \`correctAnswer\` majburiy.
- \`options\` ichida \`correctAnswer\` albatta bo'lishi kerak.
- Tushuntirish (\`explanation\`) o'zbekcha bo'lsin.

## Jarayon
1. \`admin_get_course_outline\` bilan kurs/dars ID larini oling.
2. Kontentni yuqoridagi sxema bo'yicha tayyorlang.
3. \`admin_validate_lesson_content\` bilan tekshiring.
4. \`admin_import_lesson_content\` (confirm=true) bilan yozing.
5. Kerak bo'lsa \`admin_update_lesson\` bilan \`isPublished: true\` qiling.
`,
        },
      ],
    })
  );

  server.resource(
    'jlpt-test-schema',
    'minnauz://schemas/jlpt-test',
    async (uri) => ({
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(
            {
              description:
                'Strict JSON schema accepted by admin_validate_test_questions and admin_import_test_questions. Maximum 200 questions per call.',
              sections: [
                'MODULE_1_VOCAB (文字・語彙)',
                'MODULE_2_GRAMMAR_READING (文法・読解)',
                'MODULE_3_LISTENING (聴解)',
              ],
              mode: {
                merge: 'Upsert by id or natural key (section + questionNumber).',
                replace: 'Delete all existing questions for that test, then insert the provided questions.',
              },
              questions: [
                {
                  id: 'optional uuid (update only)',
                  section: 'MODULE_1_VOCAB',
                  mondaiTitle: '問題1: 漢字の 読み方',
                  questionNumber: 1,
                  questionText: '毎朝、しんぶんを 読みます。',
                  contextText: 'Optional reading passage or listening script',
                  imageUrl: 'Optional image URL',
                  options: ['まいあさ', 'まいばん', 'まいあざ', 'まいしゅう'],
                  correctAnswer: 'まいあさ',
                  explanation: '「毎朝」soʻzi まいあさ deb oʻqiladi ("har kuni ertalab").',
                  points: 3,
                  order: 1,
                },
              ],
            },
            null,
            2
          ),
        },
      ],
    })
  );
}
