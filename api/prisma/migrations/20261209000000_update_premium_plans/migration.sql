-- Premium tariflarining yangilangan narxlari va imkoniyatlari.
-- Oylik: 199 000 soʻm roʻyxat narxidan 50% chegirma bilan 99 000 soʻm.
-- Yillik: barchasi + shaxsiy ustoz — 1 000 000 soʻm.

UPDATE "subscription_plans"
SET
  "name" = 'Oylik Pro',
  "nameRu" = 'Месячный Pro',
  "priceUzs" = 99000,
  "durationDays" = 30,
  "features" = '["Barcha JLPT N5, N4, N3 darslari","Barcha audio va video darslar","Cheksiz AI Speaking (Kaiwa) mashgʻulotlari","Barcha mini-oʻyinlar va mashqlar","Mock testlar va reyting tizimi","Yuklab olinadigan PDF qoʻllanmalar","Kunlik yangilanadigan lugʻat bazasi","Reklamalarsiz interfeys"]'::jsonb,
  "popular" = false,
  "tag" = NULL,
  "isActive" = true,
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "tier" = 'MONTHLY';

UPDATE "subscription_plans"
SET
  "name" = 'Yillik VIP + Ustoz',
  "nameRu" = 'Годовой VIP + Учитель',
  "priceUzs" = 1000000,
  "durationDays" = 365,
  "features" = '["Barcha oylik Pro imkoniyatlari","Bir yil davomida barcha yangi darslar","Shaxsiy ustoz bilan jonli onlayn darslar","Ustoz bilan individual oʻquv rejasi","Har hafta ustoz nazorati va tahlili","Yaponiyada oʻqish va ishlash konsultatsiyasi","VIP yapon tili jamoasi aʼzoligi","Ustuvor 24/7 qoʻllab-quvvatlash"]'::jsonb,
  "popular" = true,
  "tag" = 'Hammasi birga + Ustoz',
  "isActive" = true,
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "tier" = 'ANNUAL';

-- Doʻkondagi 10% chegirma vaucheri tavsifidagi eski oylik narxni yangilash.
UPDATE "store_items"
SET "description" = 'Oylik Pro obunasini 99 000 soʻm oʻrniga 10% chegirma bilan xarid qilish vaucheri.'
WHERE "actionKey" = 'PRO_DISCOUNT_10';
