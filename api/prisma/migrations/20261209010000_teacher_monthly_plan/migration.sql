-- Yillik VIP tarifi oʻrniga "Ustoz bilan oʻrganish" tarifi:
-- har oy uchun 1 000 000 soʻm, davomiyligi 30 kun.

UPDATE "subscription_plans"
SET
  "name" = 'Ustoz bilan oʻrganish',
  "nameRu" = 'Обучение с учителем',
  "priceUzs" = 1000000,
  "durationDays" = 30,
  "features" = '["Shaxsiy ustoz bilan jonli onlayn darslar","Ustoz bilan individual oʻquv rejasi","Har hafta ustoz nazorati va tahlili","Barcha oylik Pro imkoniyatlari","Cheksiz AI Speaking (Kaiwa) mashqlari","Barcha audio va video darslar","Yuklab olinadigan PDF qoʻllanmalar","Yaponiyada oʻqish va ishlash konsultatsiyasi","Ustuvor 24/7 qoʻllab-quvvatlash"]'::jsonb,
  "popular" = true,
  "tag" = 'Ustoz bilan',
  "isActive" = true,
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "tier" = 'ANNUAL';
