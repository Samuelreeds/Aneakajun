-- Restructures journeys into the site's main sections, in menu order:
-- Return, Work, Business, Invest, Live, Explore. Only rows still at their
-- original defaults are changed, so admin edits are kept.

-- "Visit" becomes "Return": its guides (entry, local laws, getting around) belong there.
UPDATE "Journey"
SET "key" = 'return',
    "title" = 'Return to Cambodia',
    "titleKm" = 'ត្រឡប់មកកម្ពុជាវិញ',
    "verb" = 'Return',
    "verbKm" = 'ត្រឡប់មកវិញ',
    "description" = 'Prepare, arrive and settle in: documents, money, healthcare, getting around and your first weeks back.',
    "descriptionKm" = 'រៀបចំ មកដល់ និងតាំងលំនៅ៖ ឯកសារ ប្រាក់ សុខាភិបាល ការធ្វើដំណើរ និងសប្តាហ៍ដំបូងរបស់អ្នក។',
    "icon" = 'tourism',
    "updatedAt" = now()
WHERE "key" = 'visit' AND NOT EXISTS (SELECT 1 FROM "Journey" WHERE "key" = 'return');

-- Journey "verb" is now the short menu label.
UPDATE "Journey" SET "verb" = 'Business', "verbKm" = 'អាជីវកម្ម', "updatedAt" = now()
WHERE "key" = 'business' AND "verb" = 'Do business';

INSERT INTO "Journey" ("id", "key", "title", "titleKm", "verb", "verbKm", "description", "descriptionKm", "icon", "accentColor", "sortOrder", "updatedAt")
VALUES
  ('jrn_work', 'work', 'Work in Cambodia', 'ការងារនៅកម្ពុជា', 'Work', 'ការងារ',
   'Jobs, remote work, volunteering, career resources and the rules for working in Cambodia when you come back.',
   'ការងារ ការងារពីចម្ងាយ ការស្ម័គ្រចិត្ត ធនធានអាជីព និងច្បាប់ការងារនៅកម្ពុជា នៅពេលអ្នកត្រឡប់មកវិញ។',
   'briefcase', '#0a0a0a', 1, now()),
  ('jrn_invest', 'invest', 'Invest in Cambodia', 'វិនិយោគនៅកម្ពុជា', 'Invest', 'វិនិយោគ',
   'Property, sectors and business investment, with the rules, risks and due diligence to know before you invest.',
   'អចលនទ្រព្យ វិស័យ និងការវិនិយោគអាជីវកម្ម ព្រមទាំងច្បាប់ ហានិភ័យ និងការត្រួតពិនិត្យ ដែលត្រូវដឹងមុនពេលវិនិយោគ។',
   'finance', '#0a0a0a', 3, now()),
  ('jrn_explore', 'explore', 'Explore Cambodia', 'ស្វែងយល់ពីកម្ពុជា', 'Explore', 'ស្វែងយល់',
   'Reconnect with Cambodia: places, food, culture, communities and stories from people who came back.',
   'ភ្ជាប់ទំនាក់ទំនងឡើងវិញជាមួយកម្ពុជា៖ ទីកន្លែង ម្ហូបអាហារ វប្បធម៌ សហគមន៍ និងរឿងរ៉ាវរបស់អ្នកដែលបានត្រឡប់មកវិញ។',
   'compass', '#0a0a0a', 5, now())
ON CONFLICT ("key") DO NOTHING;

UPDATE "Journey" SET "sortOrder" = CASE "key"
  WHEN 'return' THEN 0 WHEN 'work' THEN 1 WHEN 'business' THEN 2
  WHEN 'invest' THEN 3 WHEN 'live' THEN 4 WHEN 'explore' THEN 5 ELSE "sortOrder" END
WHERE "key" IN ('return', 'work', 'business', 'invest', 'live', 'explore');

-- New positioning, if the tagline is still the original default.
UPDATE "SiteSettings"
SET "tagline" = 'Helping the Cambodian diaspora find their way home',
    "taglineKm" = 'ជួយជនជាតិខ្មែរនៅបរទេស រកផ្លូវត្រឡប់មកផ្ទះវិញ',
    "description" = 'Practical guidance, trusted resources and real opportunities for Cambodians abroad returning to Cambodia.',
    "descriptionKm" = 'មគ្គុទ្ទេសក៍ជាក់ស្តែង ធនធានគួរឱ្យទុកចិត្ត និងឱកាសពិតប្រាកដ សម្រាប់ជនជាតិខ្មែរនៅបរទេស ដែលត្រឡប់មកកម្ពុជាវិញ។'
WHERE "tagline" = 'Cambodian People & Organization Information Hub';
