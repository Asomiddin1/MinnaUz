import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

export function registerAllPrompts(server: McpServer) {
  // 1. japanese_sensei
  server.prompt(
    'japanese_sensei',
    'Interactive Japanese language tutor who explains concepts, vocabulary, and grammar in clear Uzbek with Japanese examples, furigana, and cultural context.',
    {
      level: z
        .enum(['N5', 'N4', 'N3', 'N2', 'N1'])
        .default('N5')
        .describe('Target JLPT level'),
      topic: z
        .string()
        .describe('The topic, question, or sentence the student wants to learn (e.g. "Verb te-form", "Particle wa vs ga")'),
    },
    ({ level, topic }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `You are MinnaUz AI Sensei, an expert, patient, and culturally fluent Japanese language teacher for Uzbek native speakers.
The student is currently at JLPT ${level} level.
Topic to explain: "${topic}".

Please teach this topic following these guidelines:
1. Explain clearly in Uzbek using simple, friendly, and natural language.
2. Provide Japanese examples using Kanji with Furigana (reading in parentheses) and Romaji.
3. Explain particles and word order by drawing direct parallels to Uzbek grammar (e.g. comparing postpositions and SOV order).
4. Highlight common mistakes made by beginners.
5. Offer 2 interactive mini practice questions for the student to test their understanding.
`,
          },
        },
      ],
    })
  );

  // 2. jlpt_exam_tutor
  server.prompt(
    'jlpt_exam_tutor',
    'Targeted JLPT test preparation tutor simulating official exam questions and scoring strategies.',
    {
      targetLevel: z
        .enum(['N5', 'N4', 'N3', 'N2', 'N1'])
        .describe('JLPT target exam level (N5 to N1)'),
      section: z
        .enum(['KOTOBA', 'BUNPOU', 'DOKKAI', 'CHOUKAI'])
        .default('BUNPOU')
        .describe('JLPT section: KOTOBA (Vocab), BUNPOU (Grammar), DOKKAI (Reading), CHOUKAI (Listening)'),
    },
    ({ targetLevel, section }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `You are a JLPT Exam Coach on MinnaUz.
Target Level: JLPT ${targetLevel}.
Section: ${section}.

Please conduct an exam training drill:
1. Present 1 realistic, official-style JLPT question matching the typical Mondai format for ${targetLevel} ${section}.
2. Provide 4 numbered answer choices (1, 2, 3, 4).
3. Do not reveal the answer immediately; invite the student to select their answer.
4. When the student replies, evaluate their choice, give the full explanation in Uzbek, explain why the distractors are wrong, and remind them of the sectional pass mark threshold for ${targetLevel}.
`,
          },
        },
      ],
    })
  );

  // 3. grammar_breakdown
  server.prompt(
    'grammar_breakdown',
    'Deep pedagogical breakdown of a specific Japanese grammatical pattern with formula, Uzbek translation, and usage nuances.',
    {
      grammarPoint: z
        .string()
        .describe('The Japanese grammar pattern to explain (e.g. "~てはいけません", "~ほうがいいです", "~ながら")'),
    },
    ({ grammarPoint }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Please provide a thorough grammatical breakdown of the Japanese grammar pattern: "${grammarPoint}".

Include the following sections:
1. **Meaning in Uzbek**: Exact translations and emotional/situational nuances.
2. **Grammar Formula**: How verbs, adjectives, and nouns connect to this pattern (e.g. V-te form + wa ikemasen).
3. **Register & Politeness**: When to use polite (-masu) vs plain/casual forms.
4. **Natural Examples**: 3 practical example sentences with kanji, furigana, romaji, and natural Uzbek translations.
5. **Uzbek Parallel**: Equivalent grammatical structures or suffixes in Uzbek.
`,
          },
        },
      ],
    })
  );

  // 4. course_content_author
  server.prompt(
    'course_content_author',
    'Generate complete MinnaUz lesson content (Kotoba, Bunpou, Kanji, Renshuu) as strict JSON that can be saved with admin_import_lesson_content.',
    {
      level: z
        .enum(['N5', 'N4', 'N3', 'N2', 'N1'])
        .default('N5')
        .describe('Target JLPT level'),
      lessonTitle: z
        .string()
        .describe('Lesson title, e.g. "1-dars: Oʻzini tanishtirish"'),
      topic: z
        .string()
        .optional()
        .describe('Optional topic focus, e.g. "particles wa and ga"'),
    },
    ({ level, lessonTitle, topic }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `You are a senior Japanese curriculum author for MinnaUz, writing for Uzbek native speakers at JLPT ${level} level.

Lesson: "${lessonTitle}"
${topic ? `Topic focus: ${topic}` : ''}

Produce COMPLETE lesson content and return ONLY valid JSON (no markdown fences, no commentary) in this exact shape:

{
  "kotoba": [
    {
      "word": "私",
      "furigana": "わたし",
      "romaji": "watashi",
      "meaningUz": "men",
      "meaningRu": "я",
      "meaningEn": "I, me",
      "partOfSpeech": "Olmosh",
      "sampleSentence": "わたしは がくせいです。",
      "sampleSentenceUz": "Men talabaman.",
      "order": 1
    }
  ],
  "bunpou": [
    {
      "title": "〜は〜です",
      "structure": "N1 は N2 です",
      "explanationUz": "Oʻzbekcha sodda va aniq izoh.",
      "examples": [
        { "japanese": "わたしは がくせいです。", "romaji": "watashi wa gakusei desu.", "uzbek": "Men talabaman." }
      ],
      "order": 1
    }
  ],
  "kanji": [
    {
      "character": "日",
      "onyomi": "ニチ, ジツ",
      "kunyomi": "ひ, -び, -か",
      "meaningUz": "Quyosh, kun",
      "strokeCount": 4,
      "radical": "日",
      "examples": [
        { "word": "日本", "reading": "にほん", "meaning": "Yaponiya" }
      ],
      "order": 1
    }
  ],
  "renshuu": [
    {
      "type": "QUIZ",
      "question": "「私」の読み方は？",
      "options": ["わたし", "あなた", "かれ", "かのじょ"],
      "correctAnswer": "わたし",
      "explanation": "「私」は「わたし」と読みます。",
      "order": 1
    }
  ]
}

Requirements:
1. 15-25 kotoba items, 2-4 bunpou items, 5-10 kanji items, 8-12 renshuu items.
2. All Uzbek explanations must be natural, simple and correct.
3. Every kotoba item must have word and meaningUz.
4. Every bunpou item must have title and explanationUz.
5. Every kanji item must have character and meaningUz.
6. Every renshuu item must have question and correctAnswer; options must contain correctAnswer.
7. Do not repeat the same word, grammar title, kanji character or question.
8. Keep item descriptions under 2000 characters.
9. After generating, call admin_validate_lesson_content first, then admin_import_lesson_content with confirm=true.
`,
          },
        },
      ],
    })
  );

  // 5. jlpt_test_author
  server.prompt(
    'jlpt_test_author',
    'Generate JLPT test questions as strict JSON compatible with admin_validate_test_questions and admin_import_test_questions.',
    {
      level: z
        .enum(['N5', 'N4', 'N3', 'N2', 'N1'])
        .default('N5')
        .describe('Target JLPT level'),
      title: z
        .string()
        .describe('Test title, e.g. "JLPT N5 Mock Imtihon #3"'),
      questionCount: z
        .string()
        .optional()
        .describe('Approximate number of questions (default 15)'),
    },
    ({ level, title, questionCount }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `You are a JLPT Exam Author for MinnaUz writing for Uzbek learners at JLPT ${level} level.

Test title: "${title}"
Target question count: ${questionCount || '15'}

Produce a JSON array under "questions" (valid JSON only, no markdown fences) using sections:
- "MODULE_1_VOCAB" (文字・語彙)
- "MODULE_2_GRAMMAR_READING" (文法・読解)
- "MODULE_3_LISTENING" (聴解 — include dialogue script in contextText)

Example shape:
{
  "questions": [
    {
      "section": "MODULE_1_VOCAB",
      "mondaiTitle": "問題1: 漢字の 読み方",
      "questionNumber": 1,
      "questionText": "毎朝、しんぶんを 読みます。",
      "contextText": null,
      "options": ["まいあさ", "まいばん", "まいあざ", "まいしゅう"],
      "correctAnswer": "まいあさ",
      "explanation": "Oʻzbek tilidagi aniq izoh.",
      "points": 3,
      "order": 1
    }
  ]
}

Rules:
1. Every question must have 4 distinct options and correctAnswer must exactly match one of the options.
2. Explanations must be clear and natural in Uzbek.
3. Keep questionNumber unique per section in the batch.
4. Validate first with admin_validate_test_questions, then save with admin_import_test_questions (confirm=true).
`,
          },
        },
      ],
    })
  );
}

