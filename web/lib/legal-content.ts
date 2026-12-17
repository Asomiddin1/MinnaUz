import type { Lang } from '@/lib/i18n';

export type LegalDocKey = 'terms' | 'offer' | 'privacy';

export interface LegalSection {
  id?: string;
  heading: string;
  paragraphs: string[];
}

export interface LegalDocument {
  eyebrow: string;
  title: string;
  updatedAt: string;
  summary: string;
  sections: LegalSection[];
}

type LocaleKey = 'uz' | 'ru' | 'en' | 'ja';

export const LEGAL_DOCUMENTS: Record<LocaleKey, Record<LegalDocKey, LegalDocument>> = {
  uz: {
    terms: {
      eyebrow: 'Huquqiy hujjat',
      title: 'Foydalanish qoidalari',
      updatedAt: 'Yangilangan sana: 2026-yil',
      summary:
        'Minna.uz taʼlim platformasidan foydalanish tartibi, foydalanuvchi majburiyatlari va intellektual mulk huquqlari.',
      sections: [
        {
          heading: '1. Umumiy qoidalar',
          paragraphs: [
            'Minna.uz — yapon tilini (Hiragana, Katakana, JLPT N5–N1) oʻrgatishga moʻljallangan onlayn taʼlim platformasidir. Platformada roʻyxatdan oʻtish yoki undan foydalanish orqali siz ushbu qoidalarga rozilik bildirasiz.',
            'Platforma materiallaridan faqat shaxsiy taʼlim maqsadida foydalanishga ruxsat etiladi.',
          ],
        },
        {
          heading: '2. Akkaunt va xavfsizlik',
          paragraphs: [
            'Foydalanuvchi oʻz hisobiga kirish maʼlumotlari (email, bir martalik OTP kodlar va Google sessiyasi) xavfsizligi uchun shaxsan javobgardir.',
            'Bitta hisobdan ommaviy ravishda boshqa shaxslar bilan tijoriy maqsadda boʻlishish taqiqlanadi.',
          ],
        },
        {
          heading: '3. Kontent va intellektual mulk',
          paragraphs: [
            'Platformadagi barcha darsliklar, lugʻat izohlari, audio-video materiallar, test savollari va dizayn elementlari Minna.uz intellektual mulki hisoblanadi.',
            'Materiallarni ruxsatsiz nusxalash, qayta tarqatish yoki tijoriy maqsadda sotish taqiqlanadi.',
          ],
        },
        {
          heading: '4. AI xizmatlari va masʼuliyat chegarasi',
          paragraphs: [
            'AI Sensei (Kaiwa) va AI Dokkai generatori taʼlim mashgʻulotlari uchun yordamchi vosita sifatida taqdim etiladi. Rasmiy JLPT imtihon natijalari uchun yakuniy tayyorgarlik foydalanuvchining muntazam mashqlariga bogʻliq.',
          ],
        },
      ],
    },
    offer: {
      eyebrow: 'Ommaviy oferta',
      title: 'Ommaviy oferta va toʻlov shartlari',
      updatedAt: 'Yangilangan sana: 2026-yil',
      summary:
        'Minna.uz Pro obunasi va ustoz bilan oʻqish tariflarini rasmiylashtirish, faollashtirish hamda toʻlov shartlari.',
      sections: [
        {
          heading: '1. Oferta predmeti',
          paragraphs: [
            'Ushbu ommaviy oferta Minna.uz platformasi tomonidan taqdim etiladigan pullik obuna xizmatlari (Oylik Pro va Ustoz bilan oʻrganish tariflari) boʻyicha xizmat koʻrsatish shartlarini belgilaydi.',
          ],
        },
        {
          id: 'payment',
          heading: '2. Toʻlov shartlari va obunani faollashtirish',
          paragraphs: [
            'Tarif narxlari platformaning narxlar boʻlimida Oʻzbekiston soʻmida (UZS) koʻrsatiladi. Doʻkon vaucherlari va promokodlar faqat amal qilish muddati ichida qoʻllaniladi.',
            'Hozirgi bosqichda Pro obunalarni rasmiylashtirish va faollashtirish rasmiy Telegram admini (@Mira1_08) orqali amalga oshiriladi. Toʻlov tasdiqlangach, obuna foydalanuvchi hisobiga darhol biriktiriladi.',
            'Onlayn toʻlov tizimlari (Payme, Click, Uzum Bank, Visa/Mastercard) ulanganidan soʻng, toʻlovlar avtomatik tarzda ham amalga oshiriladi.',
          ],
        },
        {
          heading: '3. Bekor qilish va qaytarish tartibi',
          paragraphs: [
            'Foydalanuvchi obuna muddati tugashidan oldin keyingi davr uchun uzaytirishni toʻxtatishi mumkin; joriy toʻlangan davr oxirigacha barcha Pro imkoniyatlari saqlanib qoladi.',
            'Texnik nosozlik tufayli xizmat koʻrsatilmagan holatlarda murojaatlar @Mira1_08 yoki ogabekqodirov2005@gmail.com orqali 3 ish kuni ichida koʻrib chiqiladi.',
          ],
        },
      ],
    },
    privacy: {
      eyebrow: 'Maxfiylik',
      title: 'Maxfiylik siyosati',
      updatedAt: 'Yangilangan sana: 2026-yil',
      summary:
        'Shaxsiy maʼlumotlarni yigʻish, saqlash, himoya qilish va foydalanuvchi huquqlari haqida maʼlumot.',
      sections: [
        {
          heading: '1. Yigʻiladigan maʼlumotlar',
          paragraphs: [
            'Roʻyxatdan oʻtishda email manzilingiz, Google OAuth orqali kirganingizda esa ism va profil rasmingiz saqlanadi.',
            'Taʼlim jarayonida tugallangan darslar, test natijalari, mini-oʻyin rekordlari, Dokkai matnlari va AI Sensei suhbat tarixi oʻquv progressini tiklash uchun saqlanadi.',
          ],
        },
        {
          heading: '2. Maʼlumotlardan foydalanish va saqlash',
          paragraphs: [
            'Maʼlumotlaringiz faqat platforma funksiyalarini taqdim etish, shaxsiy oʻquv rejasini moslashtirish va texnik xavfsizlikni taʼminlash uchun ishlatiladi.',
            'Shaxsiy maʼlumotlar uchinchi shaxslarga sotilmaydi va ruxsatsiz ulashilmaydi.',
          ],
        },
        {
          heading: '3. Brauzer saqlashi va bogʻlanish',
          paragraphs: [
            'Interfeys tili, mavzu (qorongʻi/yorugʻ) va sessiya tokenlari brauzer xotirasida saqlanadi.',
            'Maʼlumotlarni oʻchirish yoki yangilash boʻyicha soʻrovlar uchun ogabekqodirov2005@gmail.com manziliga murojaat qilishingiz mumkin.',
          ],
        },
      ],
    },
  },
  ru: {
    terms: {
      eyebrow: 'Правовой документ',
      title: 'Правила использования',
      updatedAt: 'Обновлено: 2026',
      summary:
        'Условия использования образовательной платформы Minna.uz, права и обязанности пользователей.',
      sections: [
        {
          heading: '1. Общие положения',
          paragraphs: [
            'Minna.uz — онлайн-платформа для изучения японского языка (Хирагана, Катакана, JLPT N5–N1). Регистрируясь или используя сервис, вы соглашаетесь с данными правилами.',
            'Материалы платформы предназначены исключительно для личного обучения.',
          ],
        },
        {
          heading: '2. Аккаунт и безопасность',
          paragraphs: [
            'Пользователь несет ответственность за сохранность доступа к своему аккаунту (email, одноразовые коды OTP и сессия Google).',
            'Передача аккаунта третьим лицам в коммерческих целях запрещена.',
          ],
        },
        {
          heading: '3. Интеллектуальная собственность',
          paragraphs: [
            'Все уроки, словари, аудио- и видеоматериалы, тесты и элементы интерфейса являются интеллектуальной собственностью Minna.uz.',
            'Копирование и распространение материалов без письменного разрешения правообладателя запрещено.',
          ],
        },
      ],
    },
    offer: {
      eyebrow: 'Публичная оферта',
      title: 'Публичная оферта и условия оплаты',
      updatedAt: 'Обновлено: 2026',
      summary:
        'Порядок оформления, активации и оплаты Pro-подписки и тарифов обучения с преподавателем на Minna.uz.',
      sections: [
        {
          heading: '1. Предмет оферты',
          paragraphs: [
            'Настоящая публичная оферта определяет условия предоставления платных образовательных подписок на платформе Minna.uz.',
          ],
        },
        {
          id: 'payment',
          heading: '2. Условия оплаты и активация',
          paragraphs: [
            'Стоимость тарифов указана в разделе цен в узбекских сумах (UZS). Промокоды и ваучеры применяются в пределах срока их действия.',
            'На текущем этапе оформление и активация Pro-подписки выполняются через официальный Telegram-аккаунт администратора (@Mira1_08). После подтверждения оплаты доступ открывается в вашем профиле.',
            'После подключения онлайн-эквайринга (Payme, Click, Uzum Bank, Visa/Mastercard) оплата также будет доступна автоматически.',
          ],
        },
        {
          heading: '3. Отмена и возврат',
          paragraphs: [
            'При отмене автопродления доступ к Pro сохраняется до окончания оплаченного периода. По спорным вопросам обращайтесь в @Mira1_08 или на ogabekqodirov2005@gmail.com.',
          ],
        },
      ],
    },
    privacy: {
      eyebrow: 'Конфиденциальность',
      title: 'Политика конфиденциальности',
      updatedAt: 'Обновлено: 2026',
      summary:
        'Порядок сбора, хранения и защиты персональных данных пользователей Minna.uz.',
      sections: [
        {
          heading: '1. Какие данные мы собираем',
          paragraphs: [
            'При входе сохраняется ваш email, а при использовании Google OAuth — имя и фото профиля.',
            'Также сохраняется ваш учебный прогресс: уроки, результаты тестов, рекорды мини-игр, тексты Dokkai и история диалогов с AI Sensei.',
          ],
        },
        {
          heading: '2. Использование и защита данных',
          paragraphs: [
            'Данные используются исключительно для работы платформы, синхронизации прогресса и защиты аккаунтов. Мы не продаем персональные данные третьим лицам.',
          ],
        },
        {
          heading: '3. Контакты',
          paragraphs: [
            'По вопросам удаления или изменения данных пишите на ogabekqodirov2005@gmail.com.',
          ],
        },
      ],
    },
  },
  en: {
    terms: {
      eyebrow: 'Legal',
      title: 'Terms of Service',
      updatedAt: 'Updated: 2026',
      summary:
        'Terms governing access to Minna.uz, acceptable use, account security, and intellectual property.',
      sections: [
        {
          heading: '1. Acceptance of Terms',
          paragraphs: [
            'Minna.uz is an online Japanese language learning platform covering Hiragana, Katakana, and JLPT N5–N1. By accessing or signing up, you agree to these Terms.',
          ],
        },
        {
          heading: '2. Accounts & Acceptable Use',
          paragraphs: [
            'You are responsible for maintaining the security of your email, one-time codes, and Google login session.',
            'Content is licensed for personal educational use only and may not be resold or redistributed without permission.',
          ],
        },
        {
          heading: '3. AI Learning Tools',
          paragraphs: [
            'AI Sensei and Dokkai generation are learning aids designed to support your Japanese practice.',
          ],
        },
      ],
    },
    offer: {
      eyebrow: 'Public Offer',
      title: 'Public Offer & Payment Terms',
      updatedAt: 'Updated: 2026',
      summary:
        'Terms for purchasing and activating Pro subscriptions and teacher-guided plans on Minna.uz.',
      sections: [
        {
          heading: '1. Scope',
          paragraphs: [
            'This Public Offer outlines the terms under which paid Minna.uz subscriptions (Monthly Pro and Teacher-guided plans) are provided.',
          ],
        },
        {
          id: 'payment',
          heading: '2. Payment & Activation',
          paragraphs: [
            'Plan prices are displayed in UZS on the pricing page. Store vouchers and promo codes apply within their validity window.',
            'Currently, Pro subscription purchases and activations are processed manually via our official Telegram administrator (@Mira1_08). Once confirmed, Pro access is activated on your account.',
          ],
        },
        {
          heading: '3. Cancellation & Support',
          paragraphs: [
            'For billing support or refund inquiries, contact @Mira1_08 on Telegram or email ogabekqodirov2005@gmail.com.',
          ],
        },
      ],
    },
    privacy: {
      eyebrow: 'Privacy',
      title: 'Privacy Policy',
      updatedAt: 'Updated: 2026',
      summary:
        'How Minna.uz collects, stores, and protects your account and learning progress data.',
      sections: [
        {
          heading: '1. Data We Collect',
          paragraphs: [
            'We store your email address (and name/avatar when signing in via Google OAuth), along with your lesson progress, test scores, mini-game records, saved Dokkai stories, and AI Sensei chat history.',
          ],
        },
        {
          heading: '2. How We Use Data',
          paragraphs: [
            'Your data is used solely to deliver personalized learning features and keep your account secure. We never sell personal data to third parties.',
          ],
        },
        {
          heading: '3. Contact',
          paragraphs: [
            'To request data deletion or updates, contact ogabekqodirov2005@gmail.com.',
          ],
        },
      ],
    },
  },
  ja: {
    terms: {
      eyebrow: '利用規約',
      title: '利用規約',
      updatedAt: '更新日: 2026年',
      summary:
        'Minna.uz日本語学習プラットフォームのご利用条件、アカウント管理および知的財産権について定めます。',
      sections: [
        {
          heading: '1. 適用範囲',
          paragraphs: [
            'Minna.uzは、ひらがな・カタカナからJLPT N5〜N1までを学べるオンライン日本語学習プラットフォームです。登録または利用により、本規約に同意したものとみなされます。',
          ],
        },
        {
          heading: '2. アカウントと利用制限',
          paragraphs: [
            'ユーザーは自身のメールアドレスやワンタイムコード、Google認証セッションを適切に管理する責任を負います。教材の無断転載・商用利用は禁止されています。',
          ],
        },
      ],
    },
    offer: {
      eyebrow: '特定商取引法に基づく表記',
      title: '特定商取引法表記・お支払いについて',
      updatedAt: '更新日: 2026年',
      summary:
        'Minna.uzのProプランおよび講師付きプランのお申し込み・お支払い条件について記載します。',
      sections: [
        {
          heading: '1. サービス内容',
          paragraphs: [
            '本ページは、Minna.uzが提供する有料サブスクリプション（月額Proプラン・講師付きプラン）の提供条件を定めるものです。',
          ],
        },
        {
          id: 'payment',
          heading: '2. お支払い方法と有効化',
          paragraphs: [
            '各プランの料金は料金ページにUZS建てで表示されます。現在、Proプランのお申し込みおよび有効化は公式Telegram（@Mira1_08）にてご案内しております。',
          ],
        },
        {
          heading: '3. お問い合わせ',
          paragraphs: [
            'お支払い・解約に関するお問い合わせは Telegram（@Mira1_08）または ogabekqodirov2005@gmail.com までご連絡ください。',
          ],
        },
      ],
    },
    privacy: {
      eyebrow: 'プライバシーポリシー',
      title: 'プライバシーポリシー',
      updatedAt: '更新日: 2026年',
      summary:
        'Minna.uzにおける個人情報の取り扱いおよび学習データの保護方針について説明します。',
      sections: [
        {
          heading: '1. 収集する情報',
          paragraphs: [
            '登録時のメールアドレス、Googleログイン時の氏名・プロフィール画像、ならびにレッスン進捗、テスト結果、ミニゲーム記録、読解・AI会話履歴を保存します。',
          ],
        },
        {
          heading: '2. 利用目的と保護',
          paragraphs: [
            '収集した情報は学習機能の提供およびセキュリティ維持のためにのみ使用し、第三者へ販売・無断提供することはありません。削除のご要望は ogabekqodirov2005@gmail.com までご連絡ください。',
          ],
        },
      ],
    },
  },
};

export function getLegalDocument(lang: Lang, key: LegalDocKey): LegalDocument {
  const normalized: LocaleKey =
    lang === 'ru' ? 'ru' : lang === 'en' ? 'en' : lang === 'ja' || lang === 'jp' ? 'ja' : 'uz';
  return LEGAL_DOCUMENTS[normalized][key];
}
