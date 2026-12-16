# خطة توصيل الداشبورد بالـAPI

الحالة: الـAPI شغّال ومتجرّب (commit `68ebbc6`). الواجهة لسه بتكلّم Supabase client مباشرة.

## الفجوة الحقيقية (اتأكدت من `supabase/migrations/20260711160000_reconcile_app_schema.sql`)

1. **جدول `projects` في Supabase فيه ~٥٠ عمود**، وسكيمتي فيها ٢٠. الداشبورد بيكتب حقول
   زي `short_description_ar/en`, `challenge_ar/en`, `solution_ar/en`, `industry`,
   `technologies`, `completion_date`, `thumbnail`, `gradient`, `year`, `duration`,
   `website`, `behance`, `links`, `videos`, `process`, `results`, `metadata`,
   `seo_keywords`, `og_image`, `canonical`, `sort_order`, `published_at`.
   مع الـwhitelist اللي في `pick()` الحقول دي بتتشال بصمت — لازم السكيما تبقى نسخة طبق الأصل.
2. **جداول مش موجودة في سكيمتي وبيستخدمها الكود**: `post_gallery`, `project_gallery`
   (موجودين في Supabase)، و`project_categories`, `media_folders`, `media_usage`
   (بيستخدمهم `ProjectsRepository` و`MediaRepository` — محتاج أتأكد إذا كانوا موجودين
   في Supabase أصلًا ولا كود ميت، لأن لو مش موجودين فالداشبورد بيقع في المسارات دي).
3. `TeamRepository` بيستعلم على عمود `status` في `team_members`، والسكيما فيها `published`.
   لازم أتأكد أي واحد الصح قبل ما أعمل الميرور.
4. `MediaRepository` بيستخدم `supabase.storage.from(BUCKET).upload/list/remove` +
   `getPublicUrl` → بتتحول لـ`POST /api/media` و`GET /media/...` و`DELETE /api/media/:id`.

## الطبقة الوسيطة

ملف واحد `src/lib/api/client.js` بواجهة قريبة من الـclient الحالي
(`from().select().eq().order().range().single()`, `insert/update/delete`, `auth.*`, `rpc`)
بيترجم للـendpoints بتاعتنا. الهدف: **صفر تعديل** في الـrepositories والـmodules،
وأي نداء مش مدعوم يرمي خطأ واضح بدل ما يرجّع فاضي.

## خطوات التنفيذ

1. `api/schema/002_mirror.sql` — نسخة طبق الأصل من أعمدة/جداول Supabase (بدون RLS).
2. توسيع `WRITABLE` + الـroutes عشان تقبل الحقول دي.
3. `src/lib/api/client.js` + تحويل `supabase.js` يستخدمه لما `VITE_API_BASE` موجود.
4. اختبار في براوزر حقيقي: دخول → إضافة مشروع → يظهر على الموقع (سكرين شوت).
5. قياس: نفس صفحة الهوم قبل/بعد على الـAPI.

## حالة لحظية (آخر تحديث)

- `api/schema/001_schema.sql` بقى فيه users + sessions + contact_messages بس.
- `api/schema/002_mirror.sql` فيه نسخة طبق الأصل من content tables (projects 47 عمود،
  posts، post_gallery، project_gallery، team_members، media، site_settings) +
  `project_categories`, `media_folders`, `media_usage` + `team_members.status` +
  ترigger الـupdated_at. **متجرّب**: migrate على داتابيز فاضية = 13 جدول، 47 عمود في projects.
- **الخطوة الجاية فورًا**: `seed.js` لسه بيكتب أعمدة مش موجودة في posts
  (`featured`, `gallery`, `deleted_at`) → لازم إما أضيفهم في 002 بـ
  `ALTER TABLE posts ADD COLUMN IF NOT EXISTS` أو أعدّل الـseed. وكمان أزوّد
  seed للتصنيفات + فولدر وسائط + جاليري مشروع زي ما الأب طلب.
- بعدها: توسيع `WRITABLE` و`CONTENT` في `api/src/policies.js` و`routes.js` لكل الأعمدة.
