# Admin Kurs Kontentini MCP + AI Orqali To'ldirish — Reja (v1.0)

**Maqsad:** Admin (va ruxsat berilsa o'qituvchi) Claude Desktop'dagi **o'z AI obunasi** (Claude Pro/Max) yordamida kurs, modul, dars va dars kontentini (Kotoba, Bunpou, Kanji, Renshuu) to'g'ridan-to'g'ri MinnaUz bazasiga yozishi.

**Muhim arxitektura qarori:** MCP server hech qanday LLM'ni o'zi chaqirmaydi. Kontentni **Claude** (foydalanuvchining shaxsiy AI obunasi) yaratadi, MCP esa faqat **sxema + validatsiya + saqlash** qiladi. Shu sababli:

- Platforma uchun qo'shimcha AI API kaliti yoki to'lov kerak emas.
- `api/src/ai/*` (translate, kaiwa, generate-dokkai) ishlatilmaydi.
- MCP tool'lari sof CRUD bo'lib qoladi.

---

## 1. Hozirgi holat (kod bo'yicha tekshirilgan)

| Qism | Holat | Izoh |
|---|---|---|
| `api` admin kurs endpointlari | ✅ Tayyor | `api/src/admin/admin-courses.controller.ts` — kurs/modul/dars CRUD + kontent POST/DELETE |
| `api` OAuth scope | ✅ Tayyor | Controller `@McpScopes('admin:courses')`, `@Roles(ADMIN, SUPER_ADMIN)` |
| `mcp-server` admin tool'lari | ❌ Yo'q | `admin.tools.ts` faqat analytics, audit, user, voucher, coin, subscription |
| `mcp-server` course kontent tool'lari | ❌ Yo'q | Faqat o'qish uchun `get_courses`, `get_course_details`, `get_lesson_details` |
| Kontent yozish DTO'lari | ⚠️ Qisman | `saveKotobaItem` va boshqalar `data: { ...data }` bilan **mass-assignment** qiladi |
| Batch / tranzaksiya | ❌ Yo'q | Har bir element alohida HTTP so'rov; yarim yozilib qolish xavfi bor |

**Xulosa:** API tomoni deyarli tayyor; asosiy ish — xavfsiz DTO, batch endpoint va MCP tool'lari.

---

## 2. Rejalashtirilgan MCP tool'lari

Barchasi **Tier 4**, scope: `admin:courses`.

### Rol qoidasi (yakuniy)

| Amal | ADMIN | SUPER_ADMIN |
|---|:---:|:---:|
| Kurs / modul / dars **yaratish** | ❌ | ✅ |
| Kurs / modul / dars **tahrirlash**, publish | ✅ | ✅ |
| Kontent (Kotoba, Bunpou, Kanji, Renshuu) **yozish / yangilash** | ✅ | ✅ |
| Kontent va tuzilmani **o'chirish** | ✅ | ✅ |

Ya'ni **yaratish — Super Admin ishi**, qolgan barcha ishni Admin ham qiladi.
Yozuv amallarining barchasida `requiresConfirmation: true` saqlanadi.
Quyidagi jadvallarda `ADMIN+` = `ADMIN` va `SUPER_ADMIN`.

### 2.1 O'qish (read-only)

| Tool | Vazifa | Asosiy parametrlar |
|---|---|---|
| `admin_list_courses` | Barcha kurslar ro'yxati (modul/dars soni bilan) | `search?`, `published?` |
| `admin_get_course_outline` | Kurs + modullar + darslar tuzilishi (kontentsiz) | `courseId` |
| `admin_get_lesson_content` | Bitta darsning to'liq kontenti | `lessonId` |
| `admin_validate_lesson_content` | Kontentni **yozmasdan** tekshirish, xatolar ro'yxati | `lessonId`, `content` |

### 2.2 Kurs / modul / dars tuzilishi

| Tool | Vazifa | Rol | Tasdiqlash |
|---|---|---|---|
| `admin_create_course` | Yangi kurs | SUPER_ADMIN | ✅ |
| `admin_update_course` | Kursni tahrirlash (shu jumladan `isPublished`) | ADMIN+ | ✅ |
| `admin_delete_course` | Kursni o'chirish | ADMIN+ | ✅ |
| `admin_create_module` | Modul qo'shish | SUPER_ADMIN | ✅ |
| `admin_update_module` | Modulni tahrirlash | ADMIN+ | ✅ |
| `admin_delete_module` | Modulni o'chirish | ADMIN+ | ✅ |
| `admin_create_lesson` | Dars qo'shish | SUPER_ADMIN | ✅ |
| `admin_update_lesson` | Darsni tahrirlash | ADMIN+ | ✅ |
| `admin_delete_lesson` | Darsni o'chirish | ADMIN+ | ✅ |

### 2.3 Kontent (asosiy qism)

| Tool | Vazifa | Rol | Tasdiqlash |
|---|---|---|---|
| `admin_import_lesson_content` | **Bitta chaqiruvda** to'liq dars kontentini yozish: `kotoba[]`, `bunpou[]`, `kanji[]`, `renshuu[]`. `dryRun` va atomar tranzaksiya bilan | ADMIN+ | ✅ |
| `admin_save_content_item` | Bitta elementni upsert qilish (`type` + `data.id` bo'lsa update) | ADMIN+ | ✅ |
| `admin_delete_content_item` | Bitta elementni o'chirish (`type` + `id`) | ADMIN+ | ✅ |

> **Nega batch muhim:** bitta darsda ~20 kotoba + 3 bunpou + 8 kanji + 10 renshuu = ~41 element. Har birini alohida tool bilan yozish Claude uchun 41 ta tool-call va 41 ta HTTP so'rov degani. Batch bilan bu **1 ta tool-call** bo'ladi — tezroq, arzonroq (token), xatosizroq.

### 2.4 Qo'shimcha: Prompt va Resource

| Tur | Nomi | Vazifa |
|---|---|---|
| Prompt | `course_content_author` | Claude'ga qat'iy JSON sxema + uslub qo'llanmasi (o'zbekcha ma'no, furigana, romaji) beradi |
| Resource | `minnauz://schemas/lesson-content` | Kontent JSON sxemasi (Claude o'qib oladi) |
| Resource | `minnauz://guides/content-style` | Kontent sifati qo'llanmasi (N5–N1 darajalari, misollar) |

---

## 3. Ma'lumot kontrakti (Prisma sxemasidan)

### `Course`
| Maydon | Majburiy | Izoh |
|---|---|---|
| `title` | ✅ | Kurs nomi |
| `slug` | ✅ | Unikal, URL uchun |
| `description` | — | Tavsif |
| `level` | — | `N5 \| N4 \| N3 \| N2 \| N1 \| OTHER` (default `N5`) |
| `coverImage` | — | URL |
| `order` | — | Tartib (default `1`) |
| `authorId` | — | O'qituvchi ID (faqat ADMIN/SUPER_ADMIN bera oladi) |
| `isPublished` | — | default `true` |

### `CourseModule`
`title` ✅, `description?`, `order?`

### `Lesson`
`title` ✅, `japaneseTitle?`, `slug?`, `videoUrl?`, `summary?`, `kaiwaScenario?` (JSON), `order?`, `isFree?`, `isPublished?`

### `KotobaItem`
| Maydon | Majburiy |
|---|---|
| `word` | ✅ |
| `meaningUz` | ✅ |
| `furigana`, `romaji`, `meaningRu`, `meaningEn`, `partOfSpeech`, `audioUrl`, `sampleSentence`, `sampleSentenceUz`, `order` | — |

### `BunpouItem`
| Maydon | Majburiy |
|---|---|
| `title` | ✅ |
| `explanationUz` | ✅ |
| `structure`, `explanationRu`, `examples` (`[{japanese, romaji, uzbek}]`), `order` | — |

### `KanjiItem`
| Maydon | Majburiy |
|---|---|
| `character` | ✅ |
| `meaningUz` | ✅ |
| `onyomi`, `kunyomi`, `meaningRu`, `strokeCount`, `strokeOrderData`, `radical`, `examples` (`[{word, reading, meaning}]`), `order` | — |

### `RenshuuItem`
| Maydon | Majburiy |
|---|---|
| `question` | ✅ |
| `correctAnswer` | ✅ |
| `type` | — `QUIZ \| AUDIO_LISTENING \| FILL_BLANK \| MATCHING` (default `QUIZ`) |
| `options` (`string[]`), `audioUrl`, `explanation`, `order` | — |

---

## 4. API tomonidagi zarur o'zgarishlar

### 4.1 Kontent DTO'lari (xavfsizlik)
Hozir `admin-courses.service.ts` da:
```ts
data: { ...data, lessonId }   // mass-assignment
```
**Muammo:** Claude xato yoki zararli maydon yuborsa (masalan `id`, `createdAt`, boshqa jadval maydoni) Prisma xato beradi yoki ma'lumot buziladi.

**Yechim:** `api/src/admin/dto/lesson-content.dto.ts`:
- `KotobaItemDto`, `BunpouItemDto`, `KanjiItemDto`, `RenshuuItemDto`
- `class-validator` + `class-transformer` (`whitelist: true, forbidNonWhitelisted: true`)
- Service faqat DTO maydonlarini yozadi.

### 4.2 Batch endpoint (atomar)
```
POST /api/admin/courses/:courseId/lessons/:lessonId/content/bulk
Body: {
  dryRun?: boolean,
  mode?: "merge" | "replace",
  kotoba?: KotobaItemDto[],
  bunpou?: BunpouItemDto[],
  kanji?: KanjiItemDto[],
  renshuu?: RenshuuItemDto[]
}
```
- `mode: "merge"` → `id` bo'lsa update, bo'lmasa create (default).
- `mode: "replace"` → dars kontenti to'liq almashtiriladi (avval eski yozuvlar o'chiriladi).
- `dryRun: true` → hech narsa yozilmaydi, faqat validatsiya natijasi.
- Barchasi `prisma.$transaction` ichida — yarim yozilish yo'q.
- Limitlar: har bir bo'limda max 200 element, matn maydonlari max 2000 belgi.

### 4.3 Idempotentlik
- `merge` rejimida tabiiy kalit bo'yicha upsert tavsiya etiladi:
  - Kotoba: `(lessonId, word)`
  - Kanji: `(lessonId, character)`
  - Bunpou: `(lessonId, title)`
  - Renshuu: `(lessonId, question)`
- Buning uchun Prisma'da `@@unique` qo'shish yoki servisda `findFirst` + update/create. **Qaror:** birinchi versiyada `findFirst` (migratsiyasiz), keyin `@@unique`ga o'tish.

### 4.4 Audit
- Har bir yozuv `AuditLogger` orqali (Tier ≥ 2 allaqachon log qiladi).
- Qo'shimcha: `admin_import_lesson_content` natijasida `created/updated/skipped` sonlari qaytadi.

---

## 5. "O'z AI obunasi bilan" ish oqimi

```
Admin (Claude Desktop)                 MCP Server                  API / DB
──────────────────────────────────────────────────────────────────────────
"5-dars kontentini yoz"
        │
        ├─ admin_get_course_outline ──────────────► GET /admin/courses/:id
        │◄──────────── modul/dars ID'lari ─────────
        │
        ├─ (Claude o'zi generatsiya qiladi: kotoba, bunpou, kanji, renshuu)
        │
        ├─ admin_validate_lesson_content ─────────► validatsiya (yozmaydi)
        │◄──────────── xatolar / ogohlantirishlar ──
        │
        ├─ admin_import_lesson_content
        │     dryRun: true ──────────────────────► tekshirish
        │◄──────────── preview ────────────────────
        │
        ├─ admin_import_lesson_content
        │     confirm: true ─────────────────────► POST /content/bulk
        │◄──────────── {created, updated} ─────────► Prisma transaction
        │
        └─ admin_update_lesson { isPublished: true }
```

**Token tejamkorligi:**
- Har bir dars alohida yoziladi (butun kurs bir safarda emas).
- `get_lesson_content` faqat kerak bo'lganda (mavjud kontentni yangilash uchun).
- Claude'ga qisqa, aniq tool description'lar (uzun matn context'ni yeb qo'ymasin).

---

## 6. Xavfsizlik talablari

| Talab | Amalga oshirish |
|---|---|
| Ruxsat | `tier: 4`, `requiredScopes: ['admin:courses']` |
| Yaratish | `allowedRoles: ['SUPER_ADMIN']` (yaratish tool'lari) |
| Boshqa yozuvlar | `allowedRoles: ['ADMIN','SUPER_ADMIN']` |
| Tasdiqlash | `requiresConfirmation: true` (barcha yozuv/o'chirish amallari) |
| Mass-assignment | API DTO whitelist |
| Hajm | Batch limit 200 element, matn 2000 belgi |
| Atomarlik | `prisma.$transaction` |
| Audit | `AuditLogger` + `created/updated/skipped` natijasi |
| Draft | Yangi kontent default `isPublished: false` (admin tekshirib publish qiladi) |

---

## 7. Bosqichlar va muddatlar

### Phase 0 — Kelishuv (0.5 kun)
- Rol qoidasi tasdiqlandi: **yaratish — SUPER_ADMIN**, qolgan barcha ish — ADMIN+.
- Draft rejimi va `replace` bo'yicha qaror (tavsiya: draft yoqiladi, `replace` tasdiqlash bilan).

### Phase 1 — API hardening (1–1.5 kun)
1. `api/src/admin/admin-courses.controller.ts` da **yaratish** endpointlariga (`POST /`, `POST :courseId/modules`, `POST :courseId/modules/:moduleId/lessons`) method darajasida `@Roles(Role.SUPER_ADMIN)` qo'shish.
2. `api/src/admin/dto/lesson-content.dto.ts` yaratish.
3. `saveKotobaItem` / `saveBunpouItem` / `saveKanjiItem` / `saveRenshuuItem` ni DTO bilan qayta yozish.
4. `POST .../content/bulk` endpoint + servis metodi (`dryRun`, `merge/replace`, tranzaksiya).
5. Limitlar va xato xabarlari (o'zbekcha).
6. Unit/e2e testlar (yangi `admin-courses.service.spec.ts`).

### Phase 2 — API client (1 kun)
`mcp-server/src/services/api-client.ts` ga metodlar:
- `adminListCourses`, `adminGetCourseOutline`, `adminGetLessonContent`
- `adminCreateCourse`, `adminUpdateCourse`, `adminDeleteCourse`
- `adminCreateModule`, `adminUpdateModule`, `adminDeleteModule`
- `adminCreateLesson`, `adminUpdateLesson`, `adminDeleteLesson`
- `adminBulkSaveLessonContent`, `adminSaveContentItem`, `adminDeleteContentItem`

### Phase 3 — MCP tool'lari (1.5 kun)
1. `mcp-server/src/tools/admin/admin-courses.tools.ts` (yangi fayl).
2. `tools/index.ts` ga ro'yxatdan o'tkazish.
3. `prompts/index.ts` ga `course_content_author` prompt.
4. `resources/index.ts` ga sxema va uslub qo'llanmasi.
5. Tool description'larni qisqa va aniq yozish (Claude to'g'ri tanlashi uchun).

### Phase 4 — Test va ulash (0.5–1 kun)
1. `npm run build` (mcp-server).
2. stdio probe skripti bilan `tools/list` va bitta import testi.
3. Claude Desktop'da real test: kichik dars yaratish → validate → import → publish.
4. Claude'ni restart qilib, tool'lar ko'rinishini tasdiqlash.

### Phase 5 — Hujjatlashtirish (0.5 kun)
- `mcp-server/README.md` — yangi tool'lar jadvali.
- `docs/admin.md` — AI bilan kontent yozish bo'limi.
- `docs/changelog.md` — yozuv.

**Jami:** ~5 ish kuni.

---

## 8. Test rejasi

| Test | Tur | Kutilgan natija |
|---|---|---|
| DTO whitelist | unit | Notanish maydon rad etiladi |
| `dryRun` | unit | DB o'zgarmaydi, xatolar qaytadi |
| `merge` upsert | unit | Takroriy import dublikat yaratmaydi |
| `replace` | unit | Eski kontent o'chib, yangisi yoziladi |
| Tranzaksiya | unit | Xato bo'lsa hech narsa yozilmaydi |
| Ruxsat | unit | `USER` roli 403 oladi |
| Confirmation | unit | `confirm` bo'lmasa `-32004` |
| MCP stdio | integration | 46 + N tool ko'rinadi |
| Claude Desktop | manual | Dars kontenti bazaga tushadi |

**Buyruqlar:**
```powershell
cd api && npm run test
cd mcp-server && npm run build
node C:\Users\macbook-pro\AppData\Local\Temp\opencode\mcp-probe.cjs
```

---

## 9. Risklar va yechimlar

| Risk | Ta'sir | Yechim |
|---|---|---|
| Claude noto'g'ri JSON qaytaradi | Import xato | `validate` + `dryRun` + aniq sxema prompt |
| Yarim yozilish | Buzilgan dars | Tranzaksiya |
| Dublikatlar | Kontent takrorlanadi | Tabiiy kalit bo'yicha upsert |
| Mass-assignment | Xavfsizlik | DTO whitelist |
| Context/token ko'p | Sekin, qimmat | Dars bo'yicha batch, qisqa description |
| Rate limit (300/60s) | 429 | Batch (1 so'rov = 41 element) |
| Sifatsiz kontent | O'quvchi zarar ko'radi | `isPublished: false` default + admin review |
| 46+ tool Claude'da chalkash | Noto'g'ri tool tanlash | Aniq nomlash (`admin_*`), qisqa description |

---

## 10. Qabul mezonlari (Definition of Done)

**Holat (2026-12-09):** Barcha fazalar bajarildi. Real yozuv sikli MCP orqali tekshirildi: vaqtinchalik kurs → modul → dars → import → qayta import (idempotent) → kontent o'qish → publish → kursni o'chirish (tozalash). API 38 test, MCP 32 test o'tdi.

- [x] `admin_*` kurs tool'lari MCP'da ko'rinadi va `tools/list` da qaytadi (62 tool, 16 tasi yangi).
- [x] Admin MCP orqali bitta dars kontentini to'liq yozadi (real write e2e o'tdi; Claude Desktop'da qo'lda ham takrorlanadi).
- [x] `dryRun` DB'ni o'zgartirmaydi (unit + stdio e2e).
- [x] Takroriy import dublikat yaratmaydi (merge upsert unit testi).
- [x] Tasdiqsiz yozuv tool'i bloklanadi (stdio e2e: `-32004`).
- [x] Kurs/modul/dars **yaratish** faqat `SUPER_ADMIN` da ishlaydi (controller + MCP policy).
- [x] `ADMIN` tahrirlash, kontent yozish va o'chirishni qila oladi (MCP policy).
- [x] `api` build + 38 test, `mcp-server` build o'tdi.
- [x] Hujjatlar yangilangan.

---

## 11. Ochiq savollar

1. ~~Rollar taqsimoti~~ → **Tasdiqlandi:** yaratish — `SUPER_ADMIN`, qolgan barcha ish — `ADMIN`+.
2. Yangi kontent **avtomatik draft** (`isPublished: false`) bo'lsinmi? (tavsiya: ha)
3. `replace` rejimi kerakmi yoki faqat `merge` yetarlimi? (tavsiya: ikkalasi, lekin `replace` tasdiqlash bilan)
4. Renshuu `MATCHING` turi uchun `options` formati qanday bo'lishi kerak? (hozircha `string[]`)
