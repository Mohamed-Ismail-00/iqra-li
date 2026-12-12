# خطة تنفيذ «اقرأ لي»

> **هذه النسخة العربية للفريق.** نسخة التنفيذ المعتمدة لـ`Claude Code` هي `PLAN.en.md`، وأرقام المهام (`P<phase>-<nn>`) واحدة في الملفين.
> أي تعديل في ملف يُنقل للملف الآخر في نفس الخطوة.
> آخر تحديث: 2026-12-12 (`P6-11` إلى `P6-13` اتجرّبت على `Preview` بمتصفحين؛ و`P6-14` إلى `P6-16` تمت واترفعت عند `f8fb1b6`، واتوافق عليها من غير تجربة `Preview`؛ و`P6-17` اتبنت واتجرّبت محليًا ومستنية موافقتك).

## المحتويات

1. لوحة الحالة
2. قواعد العمل (التواصل، البساطة، أهداف السرعة، الفحص، `Git`)
3. القرارات التقنية النهائية
4. هيكل مجلدات المشروع
5. العقود الثابتة بين الأجزاء
6. المراحل من 0 إلى 9
7. خريطة الربط بين المراحل
8. تتبع متطلبات المواصفة
9. ربط المحاضرات بالكود (للمناقشة)
10. المخاطر وحلولها
11. توزيع الفريق

---

## 1. لوحة الحالة

| المرحلة | الاسم | التسليم | الحالة |
|---|---|---|---|
| 0 | التجهيز والحسابات وإثبات الاستضافة | — | جارية: `P0-01` إلى `P0-05` و`P0-07` و`P0-08` منتهية، و`P0-06` ينتظر `Gemini` و`Brevo` و`Hugging Face` |
| 1 | التوثيق والتصميم | M1 | جارية: `P1-01` إلى `P1-09` مكتوبة ومفحوصة، وتنتظر موافقتك على `design.md` و`copy-guide.md` |
| 2 | أساس السيرفر وقاعدة البيانات والدخول | M2 | منتهية: `P2-01` إلى `P2-23` مفحوصة (24 اختبارًا، ونسخة `staging` شغالة، و`ci` إلزامي على `main`) |
| 3 | الداتا والتصنيف وتدريب النموذجين | M3 (مسار موازٍ) | خلصت: من `P3-01` لـ`P3-15`، والنموذج ب شغال على `Preview` من `Hugging Face` (القسم 6.2 من `decisions.md`). النموذج أ: `macro-F1` على الاختبار 0.992. النموذج ب (`AraBERT` المضغوط): `macro-F1` على الذهبي 0.67، وفرق التطابق مع `JS` قيمته 5e-7. التصنيف والصور اتعملوا بطريقة مختلفة (القسم 6 من `decisions.md`) |
| 4 | خط تحليل المستند (السيرفر) | M3 | تمت: من `P4-01` إلى `P4-19` (78 اختبار سيرفر، و`CLAUSE_MODEL=off`، و6 مستندات اتحللت على `Preview`، والمستند المصور من 3 صفحات أخد 25 ثانية) |
| 5 | أساس الواجهة (التصميم واللغتين) | M3 | منتهية: من `P5-01` إلى `P5-11` (37 اختبار للواجهة، وعلى `Preview` الدخول والخروج ورجوع الجلسة شغالين باللغتين والوضعين، ومفيش أخطاء في الـ`console`) |
| 6 | شاشات المستخدم والمراجع والأدمن | M3 | جارية: `P6-01` إلى `P6-03` تمت (50 اختبار للواجهة؛ وعلى `Preview`: الرفع، والتقدم المباشر بـ`Ably`، والربط بين المربع والكارت، ومقاسات 375 و768 و1440 باللغتين والثيمين، وصفر أخطاء في الـ`console`)؛ و`P6-04` إلى `P6-10` تمت (62 اختبار للواجهة و89 للخادم، واتجرّبت محليًا على `staging`؛ وعلى `Preview` عند `174484e`: السؤال مع «ورّيني البند»، وإضافة ميعاد وملف `.ics` بتاعه، والمشاركة لإيميل مش موجود بترجع `USER_NOT_FOUND`، وطلب المراجعة وتوكن المحادثة، و7 صفحات بمقاسات 375 و768 و1440 باللغتين والثيمين، وصفر أخطاء في الـ`console`)؛ و`P6-11` إلى `P6-13` تمت (65 اختبار للواجهة و93 للخادم؛ وعلى `Preview` عند `7abf927` بمتصفحين: الاستلام، وتصحيح بند، وإضافة بند، والإنهاء بـ2 بند مصحح، والرسايل اللحظية في الاتجاهين، وصفحات المراجع والمالك بمقاسات 375 و768 و1440 باللغتين والثيمين من غير ما حاجة تطلع برّه الشاشة). فيه 3 إصلاحات من التجربة دي محلية لحد الـ`push` الجاي: صفحة طلب المالك بتتحدّث مع `notification:new`، وخانات النص في المحرر تحت عناوينها، والعناوين والأسماء اللي كاتبها المستخدم عليها `dir="auto"` أو `<bdi>`. و`P6-14` إلى `P6-16` اتبنت (69 اختبار للواجهة و96 للخادم؛ و`/stats/*` ليها 3 اختبارات جديدة؛ واتجرّبت محليًا على `staging` بحساب أدمن مؤقت: اللوحة، وتغيير الدور والتخصصات، وإضافة نوع ورق وتعديله وإيقافه ومسحه، و4 صفحات بمقاسات 375 و768 و1440 باللغتين والثيمين من غير ما حاجة تطلع برّه الشاشة)؛ واترفعت عند `f8fb1b6`، واتوافق عليها من غير تجربة `Preview`. و`P6-17` اتبنت (72 اختبار للواجهة؛ الرئيسية فيها ورقة العينة من الـ`seed` متعلّم عليها كأهم حاجة في الصفحة، والـ3 خطوات، ووعد الخصوصية؛ وصفحة `/privacy` ورابط ليها في الفوتر؛ واتجرّبت محليًا بمقاسات 375 و768 و1440 بالعربي في الوضع الغامق وبالإنجليزي في الوضع الفاتح من غير ما حاجة تطلع برّه الشاشة)؛ واترفعت عند `9248561`، ومستنية موافقتك |
| 7 | المهام المجدولة والإشعارات والبريد | M3 | اتشالت بقرار صاحب المشروع (D-19، 2026-12-12) |
| 8 | الأمان والاختبارات وإتاحة الوصول ومراجعة التصميم | M4 | اتشالت بقرار صاحب المشروع (D-19)؛ و`P8-06` و`P8-07` اتنقلوا لـ`R-08` |
| R | إعادة تصميم الواجهة (الاتجاه أ، ورق الدمغة) | M4 | من R-00 لـ R-07 تمت (2026-12-12)، والجزء المحلي من R-08 اتعمل، وفاضل Lighthouse وPreview |
| 9 | النشر النهائي و`CI/CD` والتقرير والمناقشة | M4 | لم تبدأ |

طريقة التحديث: علامة `[x]` على كل مهمة تنتهي داخل مرحلتها، ثم تُغيّر حالة المرحلة هنا إلى «جارية» أو «منتهية». ينفذ نفس التعديل في `PLAN.en.md`.

---

## 2. قواعد العمل

### 2.1 التواصل مع المستخدم (إلزامي)

1. **كل رسالة للمستخدم بالعربي** حسب مهارة `arabic-english-formatting`، وتُحمّل في بداية كل جلسة. الكود وأسماء الملفات والأوامر ورسائل الـ`commit` تبقى بالإنجليزي.
2. **أثناء الشغل** تحديثات عربية قصيرة: بنعمل إيه دلوقتي.
3. **بعد كل مجموعة مهام وفي نهاية كل مرحلة** تقرير عربي مقسم إلى: ما تم، ما تم فحصه (بالمخرجات الحقيقية للأمر)، ما تم إصلاحه، ما تبقى، ما يلزم منك.
4. لا يُقال إن شيئًا يعمل قبل تشغيل الفحص الخاص به.
5. يُسأل المستخدم قبل: الـ`commit`، والـ`push`، وإنشاء الحسابات، وأي شيء بفلوس، وتغيير عقد ثابت من القسم 5.
6. لو مهمة كشفت مشكلة في الخطة، نتوقف ونتناقش مع المستخدم قبل تغيير الاتجاه.

### 2.2 قواعد الجلسة لـ`Claude Code`

1. في بداية كل جلسة يقرأ: `PLAN.en.md` (الأقسام 2 و3 و5 والمرحلة الحالية)، ثم `IDEA.md`.
2. المهام تُنفذ بترتيب أرقامها. لا تبدأ مهمة قبل وجود بنود «يعتمد على» ونجاح فحصها.
3. لا يتغير القسم 5 إلا بتحديث الملفين وإبلاغ المستخدم.
4. محتوى `.env` لا يُقرأ ولا يُطبع. الأسرار في `.env` ومتغيرات `Vercel` وأسرار `GitHub` فقط، و`.env.example` فيه الأسماء بلا قيم.
5. قبل أي `push`: الأمر `gitleaks git --redact` والأمر `npm audit` داخل `server/` و`client/`.
6. الداتا المحملة في `dataset/` غير موثوقة: لا يُشغّل منها شيء، و`Python` يعمل بالخيار `-I`.
7. قبل أي شغل في الواجهة: تحميل مهارة `frontend-design`، واتباع `docs/design.md` و`docs/copy-guide.md`.

### 2.3 قواعد البساطة (الأهم للمناقشة)

الفريق يُسأل عن كل سطر، وممكن يُطلب منه تعديل مباشر. المنهج (المحاضرات في `Lec/`) يغطي `HTML` و`CSS` و`JavaScript/DOM` و`fetch/JSON` و`Node/Express` و`REST/middleware` و`MongoDB/Mongoose`. الكود في هذه الأجزاء لازم يكون نسخة نظيفة من أفكار المحاضرات، وليس نسخًا حرفيًا لكودها.

| القاعدة | طريقة التطبيق |
|---|---|
| لغة واحدة بسيطة | `JavaScript` فقط في السيرفر والواجهة، بدون `TypeScript` |
| السيرفر زي المحاضرات | `Express` مع `require`. ترتيب `app.js`: الاستيراد، ثم الوسائط، ثم المسارات، ثم `notFound`، ثم معالج الأخطاء. ملف `server.js` (محليًا): اتصال القاعدة أولًا ثم التشغيل |
| القاعدة زي المحاضرات | التحقق داخل مخطط `Mongoose`: `required` و`enum` و`minlength` و`trim` و`default` و`timestamps` |
| التحقق من الطلب زي محاضرة 8 | دالة تحقق صغيرة مكتوبة يدويًا لكل مورد في `validators/`، بدون مكتبة تحقق |
| `React` بسيط | مكونات دوال مع `useState` و`useEffect` و`useContext` و`useRef` فقط. بدون `Redux` أو `React Query` |
| التنسيق زي محاضرة 4 | `CSS` عادي بمتغيرات و`Flexbox/Grid` واستعلامات تبدأ بالموبايل ووحدة `rem`. بدون `Tailwind` أو مكتبة واجهات. ملف تنسيق لكل مكون، وأسماء الكلاسات تبدأ باسم المكون |
| `HTML` دلالي | `header/nav/main/section/article/footer`، وعنوان `h1` واحد في الصفحة، و`label` لكل حقل، ونص `alt` حقيقي |
| طلبات الشبكة زي محاضرة 6 | `async/await` مع فحص `response.ok` و`try/catch/finally`، وأربع حالات للواجهة: تحميل، نجاح، فارغ، خطأ |
| نص المستخدم والمستند | يُعرض كنص فقط. ممنوع `dangerouslySetInnerHTML` (نفس فكرة `textContent`) |
| نصوص الواجهة | لا تُكتب داخل المكونات أبدًا: دائمًا `t("key")` من `i18n/ar.json` و`i18n/en.json` |
| حجم الدالة | حوالي 40 سطرًا كحد أقصى، والأطول يُقسّم |
| التسمية | `camelCase` للمتغيرات والدوال، و`PascalCase` للمكونات والموديلات |
| المكتبات | فقط الموجودة في 3.3. أي إضافة تحتاج سببًا في `docs/decisions.md` وموافقة المستخدم |
| التعليقات | قليلة، وتشرح السبب وليس الوصف |
| لا كود احتياطي | لا طبقات تجريد ولا مصانع ولا مستودعات عامة ولا إعدادات «للمستقبل». يُبنى فقط ما تحتاجه المهمة |

**القاعدة الذهبية:** لو فيه طريقة أبسط تحقق نفس المطلوب، نستخدمها. التعقيد فقط لما يكون المطلوب محتاجه فعلًا.

### 2.4 أهداف السرعة والاعتمادية (تُقاس ولا تُفترض)

| الهدف | القيمة | مكان القياس |
|---|---|---|
| قراءة من الـ`API` (والدالة شغالة)، 95% من الطلبات | أقل من 300 مللي ثانية | `P4-19` و`P8-08` |
| أول تشغيل لدالة الـ`API` | أقل من 3 ثوانٍ، وبدون أي عطل | `P0-08` و`P8-08` |
| تحليل مستند مصور من 3 صفحات | أقل من 90 ثانية | `P0-08` و`P4-19` |
| الحد الأقصى للتحليل | لازم يخلص داخل حد الدالة 300 ثانية (5 صفحات كحد أقصى) | `P4-17` |
| ظهور التقدم للمستخدم | خلال ثانية من كل مرحلة (`Ably`) | `P4-16` |
| تحميل الصفحة (`LCP`) على موبايل `4G` | أقل من 2.5 ثانية | `P8-08` |
| درجات `Lighthouse` على الموبايل: الأداء وإتاحة الوصول | 85 أو أكثر، و90 أو أكثر | `P8-08` |
| النشر للإنتاج | فقط بعد نجاح كل الاختبارات، ثم `/api/health` يرجع 200 | `P9-02` |

طريقة الحفاظ على السرعة: منطقة الدالة `fra1` (فرانكفورت) وقاعدة `Atlas` في فرانكفورت (الأقرب لمصر)، واتصال واحد بالقاعدة يُعاد استخدامه، و`.lean()` وفهارس في استعلامات القوائم، واستدعاء `Gemini` واحد لكل مستند وليس لكل بند، وملف اللغة العربية لـ`Tesseract` مرفق مع الكود بدل تحميله وقت التشغيل، و`React.lazy` لصفحة رسوم الأدمن فقط.

### 2.5 أوامر الفحص في هذا المشروع

كل أوامر `Node` تعمل على الإصدار 22:

```
fnm exec --using=22 -- cmd /c "cd server && npm run lint && npm test"
fnm exec --using=22 -- cmd /c "cd client && npm run lint && npm test && npm run build"
```

فحص الداتا:

```
%USERPROFILE%\dev\envs\lecture\Scripts\python.exe -I dataset/scripts/verify_manifest.py dataset
```

دفاتر التدريب (على نسخة):

```
%USERPROFILE%\dev\envs\data-science\Scripts\python.exe -m pytest --nbmake <notebook copy>
```

### 2.6 طريقة العمل على `Git`

- الفرع `main` محمي: لا `push` مباشر، وكل تغيير عبر `Pull Request` يراجعه عضو آخر، ولازم فحص `ci` ينجح قبل الدمج.
- أسماء الفروع: `feat/<area>-<short>` أو `fix/...` أو `docs/...`، مثل `feat/auth-session`.
- رسائل الـ`commit`: مثل `feat(auth): add session login (P2-12)` مع رقم المهمة.
- طلبات الدمج صغيرة (مهمة أو اثنتين) حتى تبقى المساهمات متوازنة، وهذا عليه درجات.
- الـ`commit` والـ`push` فقط لما المستخدم يطلب.

---

## 3. القرارات التقنية النهائية

### 3.1 ما تغير عن `IDEA.md` ولماذا

| البند | كان | أصبح | السبب |
|---|---|---|---|
| السيرفر | `NestJS` | `Express 5` | مشروح في المحاضرات 7 و8، والأسهل في الشرح |
| القاعدة | `PostgreSQL` + `Prisma` | `MongoDB Atlas` + `Mongoose` | محاضرة 9، و`Atlas` مذكور بالاسم في المواصفة |
| اللغة | `TypeScript` | `JavaScript` | مناقشة أبسط ومطابق للمحاضرات |
| الدخول | `JWT` مع تدوير التجديد | كوكي جلسة `httpOnly` والجلسات في `MongoDB` | المواصفة تسمح صراحة بـ«كوكيز جلسة آمنة `HTTP-only`»، ويختفي منطق التجديد وموديل كامل |
| التحقق | `zod` | تحقق `Mongoose` + دوال تحقق صغيرة | نمط محاضرة 8، ومكتبة أقل |
| الاستضافة | `Vercel` + `Render` | مشروع `Vercel` واحد: الواجهة على شبكة التوزيع، و`Express` كدالة واحدة، على نفس الدومين | مجاني بدون بطاقة، و`Vercel` مذكور بالاسم في المواصفة، ونفس الأصل يعني لا مشاكل `CORS` ولا كوكيز طرف ثالث |
| الوقت الحقيقي | `Socket.IO` | `Ably` (خدمة `WebSockets` مُدارة) | الدوال لا تمسك اتصالات مفتوحة، و`Ably` مجاني بدون بطاقة ويحافظ على `WebSockets` حقيقية |
| المهام الخلفية | `BullMQ` + `Redis` | `waitUntil` للتحليل، و`Vercel Cron` للمهام اليومية | لا يوجد سيرفر شغال طول الوقت على `Vercel`، ولا خدمة إضافية |
| قراءة النص | برنامج `Tesseract` داخل `Docker` | مكتبة `tesseract.js` (نفس المحرك بـ`JavaScript`) | لا `Docker` على `Vercel`، ولا تثبيت على أجهزة الفريق |
| الرفع | عبر السيرفر بـ`multer` | المتصفح يرفع مباشرة لـ`Cloudinary` بتوقيع من السيرفر | حد حجم الطلب على `Vercel` حوالي 4.5 ميجا، وصور الموبايل أكبر |
| البريد | `Resend` | `Nodemailer` عبر `Brevo SMTP` | الخطة المجانية لـ`Resend` تحتاج دومين، و`Brevo` يكفيه مرسل موثق |
| تشغيل النموذج أ | `ONNX` | أوزان `JSON` + دالة `JS` قصيرة | بدون مكتبة تشغيل، وخفيف، وسهل الشرح |
| `CI/CD` | — | `GitHub Actions`: الفحص ثم النشر ثم فحص الصحة | المواصفة تطلب نشرًا تلقائيًا عند الدفع إلى `main`، والنشر اليدوي يخسر درجات |

قسم «الربط» في `IDEA.md` يُحدّث ليطابق هذا الجدول (`P0-04`).

**ملاحظة عن `Express 5` (الفرق الأول عن المحاضرة):** الأخطاء داخل دوال المسارات من نوع `async` تذهب تلقائيًا لمعالج الأخطاء، فلا تحتاج المسارات `try/catch`.

**ملاحظة عن `Vercel` (الفرق الثاني):** على `Vercel` لا يوجد `listen()`. ملف `api/index.js` يصدّر تطبيق `Express`، ووسيط صغير اسمه `connectDb` يتأكد أن الاتصال المحفوظ بالقاعدة مفتوح قبل المسارات. محليًا، ملف `server.js` يتصل ثم يشغّل تمامًا زي محاضرة 9. كل عضو لازم يقدر يشرح الملاحظتين.

### 3.2 التقنيات كاملة

| الطبقة | التقنية |
|---|---|
| الواجهة | `React` + `Vite` + `React Router`، و`CSS` عادي بوضعين فاتح وغامق، و`Recharts` |
| السيرفر | `Node.js 22` + `Express 5`، منشور كدالة `Vercel` واحدة في منطقة `fra1` |
| القاعدة | `MongoDB Atlas M0` في فرانكفورت + `Mongoose` + `migrate-mongo` |
| الجلسات | `express-session` + `connect-mongo` |
| الوقت الحقيقي | `Ably`: تقدم التحليل، والإشعارات، ومحادثة المراجعة. المكتبات: `@ably/pubsub-server` (`createHttpClient`) في السيرفر، و`@ably/pubsub-device` (`createClient`) في المتصفح، لأن حسابات `Ably` الجديدة بترفض مكتبة `ably` القديمة (اكتشفناها في `P0-08`) |
| الشغل في الخلفية | `waitUntil` (التحليل بعد رد 202)، و`Vercel Cron` (تذكيرات يومية وحذف يومي) |
| تخزين الملفات | `Cloudinary` بنوع `authenticated`، ورفع مباشر موقّع، والصفحات لا تُعرض إلا عن طريق الـ`API` بتاعنا بعد التأكد من الملكية، وتحويلات للتصغير والرمادي وصور صفحات الـ`PDF` |
| قراءة النص | `tesseract.js` مع ملف العربي مرفق، و`Gemini` احتياطي تحت ثقة 70% |
| نص الـ`PDF` | `unpdf` (طبقة النص لكل صفحة) |
| النموذج أ (نوع المستند) | `TF-IDF` + `Logistic Regression`، مُصدّر إلى `JSON` |
| النموذج ب (خطورة البند) | `AraBERT v02` مدرّب، بصيغة `ONNX int8`، ويعمل بـ`@huggingface/transformers` (ممكن إيقافه) |
| الشرح | `Gemini` بمخرجات `JSON` ثابتة (`responseSchema`)، بلغة المستخدم |
| اللغات | العربي (مصري احترافي) والإنجليزي، مع اتجاه اليمين واليسار |
| تشفير كلمة المرور | `bcryptjs` (خوارزمية `bcrypt` بدون بناء أصلي) |
| الاختبارات | `Jest` + `Supertest` + `mongodb-memory-server` للسيرفر، و`Vitest` + `Testing Library` للواجهة، و`Playwright` لثلاثة مسارات |
| `CI/CD` | `GitHub Actions`: الملفات `ci.yml` و`deploy.yml` (بأداة `Vercel CLI`) و`health.yml` |

### 3.3 المكتبات المسموحة (قائمة مغلقة)

| المكان | المكتبات |
|---|---|
| السيرفر | `express` `mongoose` `dotenv` `bcryptjs` `express-session` `connect-mongo` `cors` `helmet` `cloudinary` `@ably/pubsub-server` `@vercel/functions` `tesseract.js` `unpdf` `@google/genai` `@huggingface/transformers` `nodemailer` `swagger-ui-express` `yaml` |
| أدوات تطوير السيرفر | `nodemon` `jest` `supertest` `mongodb-memory-server` `migrate-mongo` `eslint` `prettier` |
| الواجهة | `react` `react-dom` `react-router-dom` `@ably/pubsub-device` `recharts` |
| أدوات تطوير الواجهة | `vite` `@vitejs/plugin-react` `vitest` `@testing-library/react` `@testing-library/user-event` `jsdom` `@playwright/test` `eslint` `prettier` |
| داخل `CI` فقط | أداة `vercel` (إصدار مثبت، تُشغّل بـ`npx` داخل الملفات) |
| التدريب (`Python` في `Colab` أو بيئة محلية) | `scikit-learn` `transformers` `datasets` `optimum[onnxruntime]` `pandas` |

حد الطلبات وسيط صغير مكتوب يدويًا بعدّاد في `MongoDB` (`P2-15`)، لأن العدّاد في الذاكرة لا يعمل بين نسخ الدوال المختلفة.

---

## 4. هيكل مجلدات المشروع

```
Web project/
├── PLAN.en.md  PLAN.md  IDEA.md  CLAUDE.md
├── README.md                    live URL, architecture diagram, demo accounts for 3 roles
├── vercel.json                  build, rewrites, region fra1, crons, maxDuration, git deploys off for main
├── api/index.js                 Vercel entry: exports the Express app from server/src/app.js
├── .gitignore  .nvmrc  .editorconfig
├── .github/workflows/
│   ├── ci.yml                   lint + tests + gitleaks + npm audit on every PR and push
│   ├── deploy.yml               PR: preview deploy. main: checks → migrate → deploy → health check
│   └── health.yml               every 30 minutes: GET /api/health on production
├── docs/
│   ├── srs.md  erd.md (Mermaid)  architecture.md  decisions.md  security.md
│   ├── design.md                visual direction, tokens, components, what to avoid
│   ├── copy-guide.md            Egyptian Arabic + English tone, glossary, button rules
│   ├── labeling-guide.md        the 12 risks with examples
│   ├── api/openapi.yaml
│   ├── wireframes/  design/     wireframes; final screenshots (both themes, both languages)
│   └── report/                  final PDF report
├── server/
│   ├── package.json  .env.example  migrate-mongo-config.js  eslint.config.js
│   ├── migrations/              001-indexes.js  002-document-types.js  003-risk-categories.js
│   ├── scripts/                 seed.js  export-clauses.js
│   ├── seed-data/               analyzed-documents.json (fixture for demo + e2e)
│   ├── ml-models/               type-classifier.json  thresholds.json  tessdata/ara.traineddata
│   ├── src/
│   │   ├── server.js            local only: connect DB, then listen
│   │   ├── app.js               Express app: middleware, routes, errors (exported)
│   │   ├── config/              env.js  db.js (cached connection)  session.js
│   │   ├── models/              User DocumentType RiskCategory Document Clause Deadline
│   │   │                        Share ReviewRequest Message Notification RateLimit
│   │   ├── routes/              one file per resource, plus cron.routes.js
│   │   ├── controllers/         one file per resource
│   │   ├── validators/          plain functions + middleware per resource
│   │   ├── middleware/          connectDb.js requireAuth.js requireRole.js rateLimit.js
│   │   │                        requireCronSecret.js notFound.js errorHandler.js
│   │   ├── services/
│   │   │   ├── analysis/        pipeline.js pdfText.js ocr.js redact.js typeClassifier.js
│   │   │   │                    clauseSplitter.js clauseModel.js gemini.js verify.js deadlines.js
│   │   │   ├── storage.js  realtime.js  mailer.js  notifier.js  ics.js
│   │   ├── jobs/                analyzeDocument.js sendReminders.js purgeExpired.js
│   │   └── utils/               ApiError.js pagination.js runInBackground.js
│   └── tests/                   setup.js  integration/  unit/  fixtures/
├── client/
│   ├── package.json  vite.config.js  index.html  eslint.config.js
│   ├── public/                  fonts/ (self-hosted)  favicon
│   ├── src/
│   │   ├── main.jsx  App.jsx  routes.jsx
│   │   ├── api/                 client.js auth.js documents.js reviews.js admin.js
│   │   ├── context/             AuthContext.jsx RealtimeContext.jsx SettingsContext.jsx
│   │   ├── i18n/                ar.json en.json index.js (t function)
│   │   ├── hooks/               useFetch.js
│   │   ├── components/
│   │   │   ├── layout/          Header Footer Sidebar ProtectedRoute
│   │   │   ├── ui/              Button Field Modal Spinner EmptyState ErrorState Pagination
│   │   │   ├── document/        UploadForm ProgressBar PageViewer ClauseCard RiskBadge AskBox
│   │   │   └── charts/          ChartCard
│   │   ├── pages/
│   │   │   ├── public/          Home Login Register Privacy NotFound
│   │   │   ├── user/            MyDocuments DocumentView Deadlines SharedWithMe Settings
│   │   │   ├── reviewer/        Queue ReviewEditor
│   │   │   └── admin/           Dashboard Users DocumentTypes RiskCategories
│   │   ├── utils/               validators.js dates.js speech.js
│   │   └── styles/              variables.css (light + dark) base.css layout.css
│   └── tests/                   unit/  e2e/
├── ml/
│   ├── README.md  requirements.txt
│   ├── notebooks/               01_type_classifier.ipynb 02_clause_model.ipynb 03_evaluation.ipynb
│   ├── src/                     fill_templates.py prelabel_gemini.py build_splits.py
│   ├── data/                    clauses.jsonl labels.csv splits.json (not committed)
│   └── reports/
└── dataset/                     existing, verified (commit only manifest.csv, sources.csv, scripts/)
```

**قاعدة الأماكن:** المسار يستدعي المتحكم، والمتحكم يستدعي الموديل أو الخدمة. لا منطق عمل داخل ملفات المسارات. لا يوجد ملف بدون مهمة تحتاجه.

---

## 5. العقود الثابتة بين الأجزاء

تُكتب في المرحلة 1 ثم تُثبّت. تغيير أي منها يعني تحديث هذا القسم و`PLAN.en.md` وكل ما يعتمد عليه.

### 5.1 الأدوار

`user` · `reviewer` · `admin`

### 5.2 شكل الـ`API`

- كل المسارات تحت `/api/v1/...`، ما عدا `/api/health` و`/api/docs`.
- نجاح مورد واحد: المورد نفسه.
- نجاح قائمة: `{ "items": [...], "page": 1, "limit": 20, "total": 134 }`.
- الخطأ دائمًا: `{ "error": "English message for logs", "code": "EMAIL_TAKEN", "details": [...] }`. الواجهة تعرض `t("errors.<code>")`، والكود غير المعروف يظهر برسالة عامة. الحقل `details` اختياري للتحقق.
- معاملات القوائم: `page` من 1، و`limit` حده 50، و`sort` مثل `-createdAt`، ثم الفلاتر.

| الكود | متى |
|---|---|
| 200 | قراءة أو تعديل أو حذف ناجح |
| 201 | إنشاء |
| 202 | المستند اتقبل والتحليل بدأ في الخلفية |
| 400 | مدخل غير صالح، أو معرّف غير صالح (`CastError`) |
| 401 | غير مسجل دخول أو الجلسة انتهت |
| 403 | مسجل دخول لكن الدور غير مسموح |
| 404 | غير موجود، أو ليس ملكك (لا نكشف وجوده) |
| 409 | قيمة فريدة مكررة (`11000`)، أو تحليل شغال بالفعل لنفس المستخدم |
| 413 | الملف أو عدد الصفحات أكبر من المسموح |
| 429 | تجاوز حد الطلبات |
| 500 | خطأ في السيرفر (رسالة عامة، والتفاصيل في السجلات فقط) |

### 5.3 حالة المستند ومرحلة التحليل

- الحالة `status`: `queued` ثم `processing` ثم `done` أو `failed`.
- المرحلة `stage`: `ocr` ثم `classify` ثم `split` ثم `score` ثم `explain` ثم `verify` ثم `save`.
- النسبة `percent` من 0 إلى 100 تُحفظ في المستند، فلو المستخدم عمل تحديث للصفحة يشوف نفس التقدم اللي في الحدث المباشر.

### 5.4 أحداث الوقت الحقيقي (`Ably`)

| الحدث | القناة | المحتوى |
|---|---|---|
| `analysis:progress` | `user:<userId>` | `{ documentId, stage, page, totalPages, percent }` |
| `analysis:done` | `user:<userId>` | `{ documentId }` |
| `analysis:failed` | `user:<userId>` | `{ documentId, code }` |
| `notification:new` | `user:<userId>` | الإشعار كاملًا |
| `review:message` | `review:<reviewRequestId>` | الرسالة كاملة |

- السيرفر وحده هو اللي ينشر، والمتصفح يستقبل فقط.
- إرسال رسالة في المحادثة طلب `REST` عادي (`POST /review-requests/:id/messages`): السيرفر يتحقق ويحفظ ثم ينشر.
- المسار `GET /api/v1/realtime/token` يرجع تصريح `Ably` يسمح بالاستقبال فقط من قناة المستخدم نفسه، ومن قنوات المراجعة اللي هو صاحبها أو المراجع المعيّن لها.

### 5.5 شكل مخرجات `Gemini` (تُطلب بـ`responseSchema`، ويفحصها `verify.js` قبل الحفظ)

```json
{
  "summary": "string",
  "obligations": ["string"],
  "deadlines": [{ "title": "string", "date": "YYYY-MM-DD | null", "relativeText": "string | null", "clauseId": "c3" }],
  "clauses": [{
    "clauseId": "c3",
    "plain": "explanation in the document's language (Egyptian Arabic or English)",
    "whyRisky": "string",
    "whatToDo": "string",
    "categories": ["penalty_clause"],
    "severity": "high | medium | info | none"
  }]
}
```

لغة الشرح هي لغة المستخدم وقت الرفع، وتُحفظ في `Document.language` بقيمة `ar` أو `en`.

### 5.6 أكواد المخاطر الـ12 (نفسها في الكود والتدريب والواجهة)

| الكود | بالعربي | بالإنجليزي |
|---|---|---|
| `penalty_clause` | شرط جزائي | Penalty clause |
| `auto_renewal` | تجديد تلقائي | Automatic renewal |
| `annual_increase` | زيادة سنوية | Annual increase |
| `late_fee` | غرامة تأخير | Late fee |
| `variable_interest` | فوائد متغيرة | Variable interest |
| `waiver_of_right` | تنازل عن حق | Waiver of a right |
| `notice_period` | مدة إخطار | Notice period |
| `termination_eviction` | فسخ أو إخلاء | Termination or eviction |
| `guarantor` | كفيل أو ضامن | Guarantor |
| `jurisdiction` | اختصاص محكمة | Court jurisdiction |
| `non_compete` | عدم منافسة | Non-compete |
| `legal_deadline` | ميعاد قانوني (طعن أو جلسة) | Legal deadline (appeal or hearing) |

درجة الخطورة في الواجهة: `high` أحمر «خطير»، و`medium` برتقالي «انتبه»، و`info` أزرق «للعلم». كل لون معه أيقونة وكلمة دائمًا، وبتباين `AA` في الوضعين. البند غير المؤكد (`uncertain`) يظهر رماديًا «غير مؤكد»، ولا يظهر أحمر أبدًا. **هذه الألوان الثلاثة هي الألوان الوحيدة في واجهة باقيها أبيض وأسود.**

أنواع المستندات: `rental` `employment` `ownership` `court` `bank` `other`.

### 5.7 متغيرات البيئة (الأسماء فقط، في `.env.example`)

```
NODE_ENV PORT APP_URL MONGO_URI
SESSION_SECRET SESSION_TTL_DAYS
CLOUDINARY_CLOUD_NAME CLOUDINARY_API_KEY CLOUDINARY_API_SECRET
GEMINI_API_KEY GEMINI_MODEL_EXPLAIN GEMINI_MODEL_OCR
ABLY_API_KEY  CRON_SECRET
CLAUSE_MODEL (onnx | off)  CLAUSE_MODEL_REPO
SMTP_HOST SMTP_PORT SMTP_USER SMTP_PASS MAIL_FROM
SEED_ADMIN_EMAIL SEED_REVIEWER_EMAIL SEED_USER_EMAIL SEED_PASSWORD
```

أسرار `GitHub` (لـ`CI` فقط، ولا تُكتب في الكود): `VERCEL_TOKEN` `VERCEL_ORG_ID` `VERCEL_PROJECT_ID` `MONGO_URI_STAGING` `MONGO_URI_PROD` `PROD_URL`.

---

## 6. المراحل

كل مرحلة فيها: الهدف، وما تعتمد عليه، والمهام مرقمة، وما تسلمه، والفحص، وشرط الانتهاء.

---

### المرحلة 0 — التجهيز والحسابات وإثبات الاستضافة

**الهدف:** بيئة واحدة شغالة لكل الفريق، ومستودع نظيف، وإثبات أن كل جزء فيه خطورة في الاستضافة يعمل على `Vercel` قبل ما نبني عليه.
**يعتمد على:** لا شيء.

- [x] `P0-01` تنفيذ `git init`، وملف `.gitignore` يستبعد `node_modules` و`.env` و`.env.*` (ما عدا `.env.example`) و`.vercel` و`dataset/raw` و`dataset/text` و`dataset/filled` و`dataset/photos` و`dataset/manifests` و`dataset/annotations` و`ml/data` و`server/.cache` و`client/dist` و`spike/samples` و`Lec/` وملفات الـ`PDF` (مادة الكورس والمواصفة ليست لنا لننشرها، ويُسمح بـ`docs/report/*.pdf`).
- [x] `P0-02` ملف `.nvmrc` قيمته `22`، ومعه `.editorconfig`، وحقل `"engines": { "node": ">=22 <23" }` في كل `package.json` (موجود في `spike/`، والمهمتان `P2-01` و`P5-01` تضيفانه في `server/` و`client/`).
- [x] `P0-03` ملف `CLAUDE.md` يشير إلى `PLAN.en.md`، وفيه قواعد التواصل والبساطة.
- [x] `P0-04` تحديث قسم «الربط» في `IDEA.md` حسب 3.1، بالعربي وبنفس أسلوب الملف.
- [x] `P0-05` كل عضو: `Node 22` عن طريق `fnm`، و`Git`، ومحرر كود. الفحص: الأمر `node -v` يطبع 22. (جهاز المستخدم جاهز: `Node 22.23.5` عن طريق `fnm`، و`Git 2.56`، و`gh` مسجل دخول. باقي الأعضاء مش بنتابعهم هنا، باختيار المستخدم.)
- [ ] `P0-06` حسابات مجانية بدون بطاقة: `MongoDB Atlas` (مجموعة `M0` واحدة في فرانكفورت فيها قاعدتان `staging` و`prod`)، و`Cloudinary`، ومفتاح `Gemini`، و`Brevo`، و`Vercel`، و`Ably`، و`Hugging Face`. **المستخدم ينشئ الحسابات ويضع المفاتيح في `.env` ومتغيرات `Vercel` وأسرار `GitHub` فقط.**
- [x] `P0-07` مستودع على `GitHub`، وحماية الفرع `main` (طلب دمج + نجاح فحص `ci`)، وإضافة الدكتور كمتعاون قبل التسليم النهائي. الحالة: مستودع عام https://github.com/Mohamed-Ismail-00/iqra-li (العام كان اختيار المستخدم، لأن الخاص محتاج `GitHub Pro` عشان حماية الفروع). الفرع `main` محمي: طلب دمج بمراجعة واحدة موافقة، والمراجعات القديمة تسقط بعد أي تعديل جديد، ومفيش `push --force` ولا حذف. فحص `ci` بيتضاف للقاعدة في `P2-23`. الدكتور بيتضاف كمتعاون قبل التسليم النهائي.
- [x] `P0-08` **إثبات الاستضافة (نكمل أو لا)** على فرع تجريبي `spike/hosting` منشور كنسخة معاينة على `Vercel`. نثبت كل بند ونقيس وقته، ونكتب الأرقام في `docs/decisions.md`:
  1. دالة `Express` ترد وتتصل بـ`Atlas`، وزمن أول تشغيل.
  2. كوكي الجلسة يفضل بين الطلبات (`httpOnly` و`secure`).
  3. `waitUntil` يكمّل مهمة مدتها 60 ثانية بعد رد 202.
  4. `Ably`: تصريح من المسار بتاعنا، ونشر من السيرفر، واستقبال في المتصفح خلال ثانية.
  5. `Cloudinary`: رفع مباشر موقّع من المتصفح، وصفحة `PDF` تُسلّم كصورة `JPG` بـ`pg_2`.
  6. `tesseract.js` يقرأ صفحة عربية مصورة بملف اللغة المرفق، وعدد الثواني لكل صفحة.
  7. `Vercel Cron` ينادي مسارًا محميًا.
  8. النموذج ب: هل الدالة تفضل تحت 250 ميجا، وكام وقت أول تشغيل؟ (يحدد قيمة `CLAUSE_MODEL` في الإنتاج)

  **لو بند فشل:** نتوقف ونتناقش مع المستخدم. البدائل المعروفة: قراءة النص بـ`Gemini` فقط (بدون تظليل على الصورة)، أو `CLAUSE_MODEL=off`، أو قراءة الـ`PDF` بـ`Gemini` مباشرة.

**تُسلّم:** مستودع منظم، وأسماء متغيرات البيئة، وأرقام استضافة مقاسة.
**شرط الانتهاء:** البنود من 1 إلى 7 ناجحة وأرقامها تحقق القسم 2.4، وقرار البند 8 مكتوب.

---

### المرحلة 1 — التوثيق والتصميم (M1، 10 درجات)

**الهدف:** التصميم كله مكتوب قبل الكود، ومنه تطلع العقود الثابتة.
**يعتمد على:** المرحلة 0.

- [x] `P1-01` ملف `docs/srs.md`: المشكلة، والأدوار الثلاثة وصلاحياتها، والمتطلبات الوظيفية `FR-xx`، وغير الوظيفية `NFR-xx` (أهداف القسم 2.4، وإتاحة الوصول، والأمان، والخصوصية، واللغتين)، وجملة الحدود: «أداة فهم مبدئي، مش استشارة قانونية ملزمة».
- [x] `P1-02` ملف `docs/erd.md` بمخطط `Mermaid` للكيانات العشرة:

| الكيان | أهم الحقول | العلاقات |
|---|---|---|
| `User` | `name` `email` (فريد) `passwordHash` `role` `isActive` `language` `specialties[]` `retentionDays` | تخصصات المراجع مع `DocumentType`: **كثير إلى كثير** |
| `DocumentType` | `key` `nameAr` `nameEn` `promptHints` `isActive` | — |
| `RiskCategory` | `key` `nameAr` `nameEn` `defaultSeverity` `description` | — |
| `Document` | `owner` `type` `typeConfidence` `title` `language` `pages[]` (`publicId` و`width` و`height` و`lines[]` بصندوقها) `status` `stage` `percent` `summary` `obligations[]` `deleteAt` `processingMs` | المستخدم له مستندات كثيرة: **واحد إلى كثير** |
| `Clause` | `document` `order` `text` `page` `lineStart` `lineEnd` `plain` `whyRisky` `whatToDo` `categories[]` `severity` `modelScores` `uncertain` `source` (`ai` أو `reviewer`) `editedBy` | البند مع فئات الخطر: **كثير إلى كثير** |
| `Deadline` | `document` `user` `title` `date` `clause` `needsConfirmation` `remind7Sent` `remind1Sent` | — |
| `Share` | `document` `owner` `viewer` | المستند مع المشاهدين: **كثير إلى كثير** عبر هذا الكيان |
| `ReviewRequest` | `document` `user` `reviewer` `status` (`open` أو `claimed` أو `done`) `note` `correctedCount` | — |
| `Message` | `reviewRequest` `sender` `text` `readAt` | — |
| `Notification` | `user` `type` `params` `link` `isRead` | — |

مجموعات تقنية وليست كيانات عمل: `sessions` (يديرها `connect-mongo`)، و`ratelimits` (موديل `RateLimit`، ويُحذف تلقائيًا بفهرس `TTL`). الإشعار يحفظ `type` و`params`، والواجهة تبني النص بـ`t()`، فيظهر الإشعار بلغة القارئ.

- [x] `P1-03` ملف `docs/api/openapi.yaml` بكل المسارات التالية، مع أمثلة الطلب والرد وأكواد الحالة من 5.2:

| المورد | المسارات | لمن |
|---|---|---|
| الدخول | `POST /auth/register` `POST /auth/login` `POST /auth/logout` `GET /auth/me` `PATCH /auth/me` (الاسم واللغة ومدة الحفظ) `DELETE /auth/me` | الكل |
| الرفع | `POST /uploads/sign` | المسجل دخول |
| المستندات | `POST /documents` `GET /documents` `GET /documents/:id` `PATCH /documents/:id` `DELETE /documents/:id` `POST /documents/:id/retry` `GET /documents/:id/pages/:n` | المالك (والمشاهد قراءة فقط) |
| الأسئلة | `POST /documents/:id/questions` | المالك |
| البنود | `PATCH /clauses/:id` `POST /documents/:id/clauses` | المراجع المعيّن |
| المواعيد | `GET /deadlines` `POST /deadlines` `PATCH /deadlines/:id` `DELETE /deadlines/:id` `GET /deadlines/:id/ics` | المالك |
| المشاركة | `POST /documents/:id/shares` `GET /documents/:id/shares` `DELETE /shares/:id` `GET /shares/with-me` | المالك والمشاهد |
| المراجعات | `POST /documents/:id/review-requests` `GET /review-requests` `GET /review-requests/:id` `PATCH /review-requests/:id` `GET /review-requests/:id/messages` `POST /review-requests/:id/messages` | المستخدم والمراجع |
| الإشعارات | `GET /notifications` `PATCH /notifications/:id/read` `PATCH /notifications/read-all` | الكل |
| الوقت الحقيقي | `GET /realtime/token` | المسجل دخول |
| الإدارة | `GET /users` `PATCH /users/:id`، وإدارة كاملة لـ`/document-types` و`/risk-categories` | الأدمن (والقراءة عامة للأنواع والفئات) |
| الإحصائيات | `GET /stats/overview` `/stats/documents-by-type` `/stats/risk-distribution` `/stats/ai-accuracy` `/stats/processing-time` | الأدمن |
| المهام المجدولة | `GET /cron/reminders` `GET /cron/purge` | `Vercel Cron` فقط (`CRON_SECRET`) |

- [x] `P1-04` جدول الصلاحيات في `srs.md`: لكل مسار الدور المسموح وشرط الملكية. **الأدمن لا يقرأ محتوى المستندات أبدًا**، فقط الأرقام المجمعة.
- [x] `P1-05` رسومات أولية للشاشات (موبايل وكمبيوتر) في `docs/wireframes/`: الرئيسية، والدخول، والرفع مع التقدم، وعرض المستند (التظليل وكروت البنود)، والمواعيد، وطابور المراجع، ومحرر المراجعة مع المحادثة، ولوحة الأدمن. كلها بالعربي من اليمين، والرئيسية وعرض المستند بالإنجليزي من اليسار كمان.
- [x] `P1-06` ملف `docs/architecture.md` (مخطط النظام: المتصفح، وشبكة `Vercel`، ودالة `Vercel`، و`Atlas`، و`Cloudinary`، و`Ably`، و`Gemini`، و`Brevo`، و`GitHub Actions`، ومخطط خط التحليل، بـ`Mermaid`)، وملف `docs/decisions.md` (قرارات القسم 3 بأسبابها، وأرقام `P0-08`).
- [x] `P1-07` ملف `docs/labeling-guide.md`: تعريف كل خطر من الـ12، ومثالان موجبان ومثال سالب من الداتا، وقواعد الحالات الحدية.
- [x] `P1-08` ملف `docs/design.md`، بشكل بشري ومدروس وليس قالبًا جاهزًا:
  - **الألوان:** أبيض `#FFFFFF` وأسطح أبيض دافئ، ونص أسود داكن `#0E0E0E`، ورمادي للخطوط. الوضع الغامق هو العكس. ألوان الخطورة الثلاثة (5.6) هي الألوان الوحيدة.
  - **الخطوط:** خط عربي له شخصية للعناوين، وخط هادئ للنصوص، والاثنين يدعموا العربي واللاتيني، ومستضافين عندنا. الاختيار وسببه يُكتب هنا، مع مقياس أحجام واضح.
  - **التخطيط:** شبكة قوية، ومساحات بيضاء واسعة، وخطوط فاصلة رفيعة بدل الصناديق والظلال. أعلى الصفحة الرئيسية غير متماثل، ويعرض صفحة محللة حقيقية من الـ`seed` بدل رسمة جاهزة.
  - **ممنوع (يبان متعمل بالذكاء الاصطناعي):** التدرجات، والتوهج، والزجاج الشفاف، واللون البنفسجي، والإيموجي مكان الأيقونات، وثلاثة كروت متساوية تحت عنوان في النص، والنص الوهمي، والزوايا المدورة الكبيرة في كل مكان.
  - **المكونات:** حالات الأزرار والحقول والكروت والشارات (عادي، ومرور الماوس، والتركيز، والمعطل، والخطأ) في الوضعين.
  - **الحركة:** قصيرة ولها وظيفة فقط (التقدم، وفتح كارت البند)، وتحترم `prefers-reduced-motion`.
- [x] `P1-09` ملف `docs/copy-guide.md`:
  - **العربي:** مصري ودود واحترافي، زي «ارفع ورقتك» و«دوس وارفع ورقتك» و«مش لاقي إجابة في ورقتك». بدون عامية ثقيلة، والمصطلحات القانونية تفضل صحيحة.
  - **الإنجليزي:** بسيط وقصير.
  - **الأزرار والروابط تقول الفعل:** ممنوع «دوس هنا» لوحدها، أو "click here" لوحدها (قاعدة `WCAG` لوضوح هدف الرابط).
  - **قاموس ثابت:** كلمة واحدة لكل مفهوم في كل لغة (أسماء المخاطر من 5.6، والحالات، والأدوار).

**تُسلّم:** القسم 5 مكتوبًا رسميًا، وأسماء الحقول والمسارات، وقواعد التصميم والكتابة للمرحلتين 5 و6.
**الفحص:** مراجعة بقائمة: كل `FR` له مسار، وكل مسار له دور في جدول الصلاحيات، وكل كيان له مهمة موديل في المرحلة 2. ملف `openapi.yaml` يفتح بدون أخطاء في محرر `Swagger`. المستخدم يوافق على `design.md` و`copy-guide.md`.
**شرط الانتهاء:** القائمة ناجحة، و6 كيانات أو أكثر بعلاقات واحد إلى كثير وكثير إلى كثير.

---

### المرحلة 2 — أساس السيرفر وقاعدة البيانات والدخول (M2، 15 درجة)

**الهدف:** `API` حقيقي منشور على `Vercel`، فيه الدخول والأدوار والمسارات الأساسية.
**يعتمد على:** المرحلة 1 (المخطط والعقود)، ونجاح `P0-08`.

#### 2.1 الهيكل

- [x] `P2-01` مجلد `server/` بـ`npm init`، والأوامر: `dev` بـ`nodemon`، و`start`، و`test`، و`lint`، و`migrate`، و`seed`.
- [x] `P2-02` ملف `config/env.js`: يقرأ المتغيرات المطلوبة، ويقفل برسالة واضحة لو واحد ناقص.
- [x] `P2-03` ملف `app.js` بترتيب المحاضرة، ويُصدَّر (بدون `listen` هنا): أولًا `app.set("trust proxy", 1)` لأن `Vercel` يعمل خلف وسيط، وهذا لازم لعناوين المستخدمين وللكوكي `Secure`. بعده `helmet`، ثم `cors` لـ`APP_URL` فقط (ومعه `http://localhost:5173` في التطوير)، ثم `express.json({ limit: "1mb" })`، ثم `connectDb`، ثم وسيط الجلسة، ثم حد الطلبات العام، ثم المسارات تحت `/api/v1` و`/api/health` و`/api/docs`، ثم `notFound`، ثم `errorHandler`.
- [x] `P2-04` ملف `config/db.js` يحفظ اتصال `Mongoose` واحدًا يُعاد استخدامه طول ما الدالة شغالة، والوسيط `middleware/connectDb.js` ينتظره. ملف `server.js` محليًا: اتصال ثم تشغيل، زي محاضرة 9.
- [x] `P2-05` المسار `GET /api/health` يرجع `{ status: "ok", db: "up", version }`، ويرجع 503 لو القاعدة غير متصلة.
- [x] `P2-06` معالج أخطاء مركزي بأربعة معاملات: `ValidationError` يرجع 400 بكود `VALIDATION` مع `details` للحقول، و`CastError` يرجع 400 بكود `INVALID_ID`، والكود `11000` يرجع 409 بكود `DUPLICATE`، و`ApiError` يرجع حالته وكوده، وأي شيء آخر يرجع 500 بكود `SERVER_ERROR` ورسالة عامة (الـ`stack` في السجلات فقط).

#### 2.2 قاعدة البيانات

- [x] `P2-07` الموديلات العشرة من `docs/erd.md` ومعها `RateLimit`، والتحقق داخل المخططات، و`timestamps`. الإعداد `mongoose.set("sanitizeFilter", true)` ضد حقن `NoSQL`.
- [x] `P2-08` ملفات `migrate-mongo`: الملف `001` للفهارس (`User.email` فريد، و`Document {owner, createdAt}`، و`Clause {document, order}`، و`Deadline {user, date}`، و`Notification {user, isRead}`، و`ReviewRequest {status, reviewer}`، و`Share {viewer}`، و`RateLimit.expiresAt` بحذف تلقائي). الملف `002` لأنواع المستندات الستة بالاسمين العربي والإنجليزي. الملف `003` لفئات الخطر الـ12.
- [x] `P2-09` ملف `seed.js`: حساب لكل دور (من متغيرات `SEED_*`)، و20 مستخدمًا وهميًا، ومستندات عرض **محللة جاهزة** من `seed-data/analyzed-documents.json` (داتا وهمية من القوالب المعبأة، أغلبها بالعربي وواحد شرحه بالإنجليزي)، حتى تعمل لوحة الأدمن والصفحة الرئيسية واختبارات `e2e` بدون استدعاء `Gemini`.
- [x] `P2-10` سلامة المراجع (`MongoDB` لا يفرض المفاتيح الأجنبية): المتحكمات تتأكد من وجود المستندات المشار إليها قبل الحفظ، وحذف المستند يحذف بنوده ومواعيده ومشاركاته وطلبات مراجعته ورسائلها وصوره على `Cloudinary`.

#### 2.3 الدخول والأدوار

- [x] `P2-11` التسجيل: ملف `validators/auth.js` (الاسم، وصيغة البريد، وكلمة مرور 8 أحرف على الأقل فيها حرف ورقم، واللغة `ar` أو `en`)، و`bcryptjs` بـ12 جولة، والدور دائمًا `user` ولا يُؤخذ من الطلب.
- [x] `P2-12` الدخول: مقارنة الـ`hash`، ثم `req.session.regenerate()` لمنع تثبيت الجلسة، ثم حفظ `userId` و`role` في الجلسة. الكوكي: `httpOnly`، و`secure` في الإنتاج، و`sameSite: "strict"`، و`maxAge` من `SESSION_TTL_DAYS`. مخزن الجلسات: `connect-mongo`.
- [x] `P2-13` الخروج يمسح الجلسة والكوكي. المسار `GET /auth/me` يرجع المستخدم الحالي أو 401، و`PATCH /auth/me` يغير الاسم واللغة ومدة الحفظ `retentionDays` (30 أو 90 أو 365 يوم)، و`DELETE /auth/me` يمسح الحساب وكل ما يملكه بعد إعادة إدخال كلمة السر (ولا يمسح آخر أدمن نشط أبدًا).
- [x] `P2-14` الوسيط `requireAuth` يحمّل المستخدم في كل طلب، والمستخدم الموقوف يأخذ 401. الوسيط `requireRole(...roles)` للأدوار. فحص الملكية داخل المتحكمات. كل الحماية على السيرفر.
- [x] `P2-15` ملف `middleware/rateLimit.js`: دالة واحدة `rateLimit({ name, max, windowMinutes, by })` تزود عدّاد `RateLimit` بـ`findOneAndUpdate` و`$inc` (وتنشئه لو مش موجود)، وترجع 429 بكود `RATE_LIMIT` لو عدّى الحد. الحدود: الدخول 10 كل 15 دقيقة لكل `IP`، والعام 100 في الدقيقة لكل `IP`، والرفع 5 في الساعة لكل مستخدم، والأسئلة 20 في الساعة لكل مستخدم.

#### 2.4 المسارات الأساسية

- [x] `P2-16` أنواع المستندات وفئات الخطر: إدارة كاملة للأدمن، وقراءة للجميع.
- [x] `P2-17` المستخدمون (للأدمن): قائمة بصفحات وفلاتر (`role` و`isActive` وبحث بالاسم أو البريد)، وتغيير الدور والتخصصات وحالة التفعيل. *(تمت: اتجرّبت محليًا، واترفعت عند `f8fb1b6`، واتوافق عليها من غير تجربة `Preview`.)*
- [x] `P2-18` المستندات بدون الرفع: القائمة بصفحات وفلاتر (`type` و`status` و`severity` ومدى التاريخ، مع `.lean()`)، والتفاصيل مع البنود، و`PATCH` للعنوان ومدة الحفظ، والحذف. الرفع في المرحلة 4.
- [x] `P2-19` عرض `openapi.yaml` على `/api/docs`.

#### 2.5 الاختبارات والنشر التجريبي

- [x] `P2-20` اختبارات تكامل (15 في هذه المرحلة): التسجيل 201، والبريد المكرر 409، وكلمة المرور الغلط 401، والدخول يضع كوكي `httpOnly`، و`me` بجلسة 200 وبدونها 401، والخروج ثم `me` يرجع 401، والمستخدم على مسار الأدمن 403، ومستند مستخدم آخر 404، والمعرّف غير الصالح 400 بكود `INVALID_ID`، و`health` يرجع 200، وشكل القائمة بصفحات، والفلترة بالنوع، وإنشاء نوع بدون اسم 400، وحذف المستند يحذف بنوده، وحد الدخول 429.
- [x] `P2-21` الحالة: منتهية. المهمة `P5-01` غيّرت البناء: `installCommand` بيثبّت `server/` و`client/`، و`buildCommand` بقى `npm run build --prefix client`. الملاحظة القديمة: منفذة للسيرفر. لحد ما `P5-01` تنشئ `client/`، أمر البناء بيكتب صفحة مؤقتة من سطر واحد في `client/dist/index.html` (لأن `Vercel` بيرفض مجلد نتيجة فاضي)، و`P5-01` تغيّره لبناء الواجهة. مسارات `tesseract.js` و`onnxruntime` تتضاف في المرحلة 4 مع الحزم نفسها. الإعداد `includeFiles` فيه دلوقتي `docs/api/openapi.yaml` و`swagger-ui-dist`. المهمة: ملف `vercel.json` وملف `api/index.js`: بناء الواجهة في `client/dist`، وتوجيه `/api/*` للدالة وأي شيء آخر لـ`index.html`، و`regions: ["fra1"]`، و`maxDuration: 300`، و`includeFiles` لملف العربي و`tesseract.js-core` ونسخة `Linux x64` بس من `onnxruntime-node`، و`excludeFiles` لـ`onnxruntime-web` وباقي الأنظمة (نسخة `Node` مش بتحمّلهم أصلًا. قسنا في `P0-08` الدالة المنشورة مع النموذج ب: 270 ميجا، واتبنت واشتغلت. لو بناء بعد كده اترفض بسبب الحجم نحط `CLAUSE_MODEL=off`، بموافقة المستخدم)، و`git.deploymentEnabled: { "main": false }` (نشر الإنتاج فقط عن طريق `GitHub Actions`، ونسخ `Preview` للفروع التانية بتتنشر من ربط `Vercel` بـ`Git`، القرار `D-17`).
- [x] `P2-22` الحالة: منتهية. قاعدة `staging` على `Atlas` اتعمل لها `migrate` (3 ملفات) و`seed` (23 حساب و3 مستندات)، واتفحصت محليًا (`health` 200، ودخول الحساب التجريبي 200، و3 مستندات). نسخة `Preview` على https://iqra-li-git-feat-phase-2-server-huawei2.vercel.app بترجّع `/api/health` بـ200 و`db: "up"`، وأنواع الورق الستة (متغيرات `Preview` متظبطة في مشروع `iqra-li`، والفروع بتتنشر من `Vercel`، القرار `D-17`). المهمة: بيئة `staging` هي بيئة المعاينة في `Vercel` مع قاعدة `staging` في `Atlas` (المستخدم يضبط المتغيرات لكل بيئة)، وتشغيل الـ`migrations` والـ`seed` عليها.
- [x] `P2-23` الحالة: منتهية. المرحلة 5 ضافت خطوات الواجهة (التثبيت، والـ`lint`، والاختبارات، والبناء، و`audit`) جوه نفس وظيفة `ci`، فاسم الفحص الإلزامي فضل `ci`. الملف `.github/workflows/ci.yml` مكتوب (الوظيفة `ci`، للسيرفر بس لحد ما `P5-01` تضيف الواجهة)، وأول تشغيل نجح على `PR` رقم 3، و`ci` بقى فحص إلزامي على `main` (اتأكدت منه بـ`GitHub API`). المهمة: ملف `ci.yml`: التثبيت، والـ`lint`، والاختبارات، و`gitleaks`، و`npm audit --audit-level=high` على كل `PR` و`push`، وفحص إلزامي على `main`.

**تُسلّم:** للمرحلة 4 موديلات `Document` و`Clause` و`Deadline` ومسارات المستند. للمرحلة 5 عقد الدخول النهائي وحسابات العرض.
**الفحص:** أمر فحص السيرفر، ثم `curl https://<preview-url>/api/health`.
**شرط الانتهاء:** كل الاختبارات ناجحة، و`health` يرجع 200 من رابط معاينة، و`gitleaks` نظيف.

---

### المرحلة 3 — الداتا والتصنيف وتدريب النموذجين (مسار موازٍ يبدأ مع المرحلة 2)

**الهدف:** نموذجان مدربان ومقاسان بأرقام حقيقية، وجاهزان للتشغيل في السيرفر.
**يعتمد على:** الداتا الحالية (1139 مستندًا صالحًا في `dataset/manifest.csv`)، و`P1-07`، و`P2-01` (حزمة السيرفر موجودة للمقسّم).

#### 3.1 البنود

- [x] `P3-01` الحالة: تم. عدد 157 نسخة مملوءة (العمل 68، والإيجار 55، والبنوك 34)، فوصل كل نوع من الثلاثة إلى 100 مستند. الملء من 117 قالبًا فيه 3 فراغات أو أكثر، وببذرة عشوائية ثابتة، والقائمة في `dataset/filled/filled.csv`. المهمة: ملف `ml/src/fill_templates.py`: يملأ فراغات القوالب بأسماء وتواريخ ومبالغ مصرية وهمية. الأولوية للعمل والإيجار والبنوك حتى يصل كل نوع إلى 100 مستند أو أكثر. المخرجات في `dataset/filled/`.
- [x] `P3-02` الحالة: تم، مع 6 اختبارات وحدة. يرجع أيضًا `clauseId` بالشكل `c1`، والنص قبل أول عنوان بند مستقل. المهمة: **مقسّم البنود يُكتب مرة واحدة بـ`JS`** في `server/src/services/analysis/clauseSplitter.js` مع اختبارات وحدة. يقسم عند «البند» و«أولاً/ثانياً…» والأرقام العربية والغربية والنقاط. المدخل مصفوفة أسطر، والمخرج بنود فيها `lineStart` و`lineEnd` و`text`.
- [x] `P3-03` الحالة: تم. عدد 1336 نصًا و11723 بندًا (الوسيط 214 حرفًا). كل سطر فيه `docId` و`type` و`source` و`templateId` و`clauseId` و`lineStart` و`lineEnd` و`text`. المهمة: ملف `server/scripts/export-clauses.js` يشغل نفس المقسّم على `dataset/text` و`dataset/filled` ويكتب `ml/data/clauses.jsonl`. **التدريب والإنتاج يقسمان النص بنفس الطريقة بالضبط.**
- [x] `P3-04` الحالة: تم. كتبنا الآن `pdfText.js` (الدالة `checkPageText` بقاعدة الخطوة 1 في 4.2) و`ocr.js` (مع `ara.traineddata.gz` المضمّن)، ويُعاد استخدامهما في المرحلة 4. عدد 138 ملف `PDF` فيها 458 صفحة: فشلت 255 صفحة في 87 ملفًا (177 بسبب قلب اللام ألف، و76 أقل من 30 حرفًا عربيًا، و2 حروف مشوهة)، ومنها الحالات الثلاث المعروفة. رسمنا الصفحات الفاشلة بدقة 200 بـ`PyMuPDF` وقرأها `tesseract.js`، وأعدنا بناء نص الـ87 ملفًا صفحة صفحة (الصفحات السليمة من `unpdf` والباقي من `OCR`)، والنص القديم محفوظ في `dataset/manifests/text-before-p3-04/`. وسيط الثقة 80، و**88 صفحة تحت 70** (صفحات بنوك كثيفة بلغتين مثل `bank_04` و`hsbc_insurance`)، وهذه سيرسلها خط التحليل إلى `Gemini`؛ نعيد قراءتها بـ`Gemini` بعد `P0-06`. تم تحديث `pages` و`notes` لكل صفوف `PDF` الـ138، و`verify_manifest.py` ينجح. المهمة: نشغّل نفس فحص «طبقة النص سليمة» من الخطوة 1 في 4.2 على كل ملفات `PDF` في الداتا (مش بس اللي في عمود `notes` بسبب اللام ألف). الصفحات اللي تفشل نستبدل نصها في `dataset/text` بنص `OCR` من `tesseract.js`، ونسجل عدد الصفحات لكل مستند في عمود `notes` بملف `manifest.csv`. حالات فشل معروفة من `P0-08`: `hsbc_balance_transfer` (مفيش عربي في الطبقة)، و`court_07` صفحتي 2 و3، و`hsbc_insurance` (حروف مشوهة).

#### 3.2 التصنيف

- [x] `P3-05` الحالة: تم بـ`Node` في `server/scripts/prelabel-gemini.js` (القسم 6 من `decisions.md`). عدد 8732 بندًا مختلفًا (11723 قبل حذف المكرر)، صنّفها كلها `gemini-3.1-flash-lite`، وصنّف `gemini-3.5-flash-lite` منها 7173، والدليل كله في الطلب. النتائج محفوظة في `ml/data/prelabels/`. المهمة: ملف `ml/src/prelabel_gemini.py`: تصنيف مبدئي بـ`Gemini Flash-Lite`، مع حفظ النتائج على القرص واحترام حدود الخطة المجانية.
- [x] `P3-06` الحالة: تم بطريقة مختلفة لأن المستخدم بيشتغل لوحده (القسم 6 من `decisions.md`). مصنِّفان من `Gemini` بدل الفريق. الاتفاق بينهما على 7073 بندًا: 83% اتفاق كامل، و`kappa` من 0.70 فأكثر في 8 أخطار من 12 (أقلها `waiver_of_right` بـ0.57). الخطر اللي يقوله مصنِّف واحد بيتقبل لو كلمته الدالة موجودة في النص. ملف `ml/src/build_labels.py` يكتب `labels.csv`: عدد 11712 بندًا، منها 1437 غير مؤكدة. المهمة: مراجعة بشرية لكل بند في `labels.csv` على `Google Sheets`، موزعة على الفريق. عدد 200 بند يصنفها شخصان لقياس الاتفاق.
- [x] `P3-07` الحالة: تم، وجزء منه ببنود مكتوبة. عدد 8732 بندًا حقيقيًا مختلفًا. سبعة أخطار نادرة قليلة في الداتا، فاتكتب 532 بندًا (و120 بندًا شبيهًا من غير خطر)، كل واحد اتراجع بالدليل، وكلها **للتدريب فقط** (`server/scripts/synth-clauses.js`). التدريب فيه دلوقتي من 92 إلى 428 مثالًا لكل خطر. الأقل من 150: `non_compete` بـ92، و`annual_increase` بـ119، و`guarantor` بـ142، لأن الحصة المجانية خلصت. المهمة: الهدف من 4000 إلى 6000 بند، و150 على الأقل لكل خطر. الفئات القليلة: بحث بالكلمات في الداتا لإيجاد المزيد.
- [x] `P3-08` الحالة: تم بطريقة مختلفة. عدد 568 بندًا من المستندات الأصلية (548 مختلفًا): 263 اتفق عليها المصنِّفان، و285 حسمها `Claude` يدويًا بالدليل (`ml/data/review.jsonl`). مفيش فريق ولا صور حقيقية، فصفوف `Gemini` في `P3-15` منحازة. المهمة: **مجموعة الاختبار الذهبية:** المستندات الأصلية الـ43 وصور الموبايل، تُصنف يدويًا **بدون** تصنيف `Gemini` المبدئي لتجنب التحيز.

#### 3.3 التقسيم والتدريب

- [x] `P3-09` الحالة: تم بملف `ml/src/build_splits.py`. عدد 1331 مستندًا في 1139 مجموعة، وكل نوع 70/15/15 بفرق مستند واحد على الأكثر. التكرارات التامة مستبعدة. المستندات الذهبية الأصلية ذات النص (42؛ لأن `employment_04` ممسوح ضوئيًا) ونسخها المملوءة تذهب دائمًا للاختبار، فلا يتدرب النموذج على المجموعة الذهبية أبدًا. المهمة: ملف `splits.json`: التقسيم حسب القالب المصدر، والمستندات `near_duplicate` تذهب مع أصلها. النسب 70 / 15 / 15.
- [x] `P3-10` الحالة: تم. اخترنا `C = 16` على `val`، ودرّبنا النموذج النهائي على `train` و`val`. **قيمة `macro-F1` على الاختبار 0.992** (198 مستندًا؛ خطأ واحد: `other` توقعه `ownership`). عدد السمات 20000، والحجم 2.26 ميجا، والنص هو أول 4000 حرف بعد خطوات `prepareText` المشتركة، والتقرير في `ml/reports/01_type_classifier.md`، و`nbmake` ينجح على نسخة. حدود النتيجة: نصوص الاختبار مكتوبة ونظيفة، والمستندات الإنجليزية قليلة في الداتا (النصوص الإنجليزية في الاختبار تميل إلى `bank`). المهمة: النموذج أ في `01_type_classifier.ipynb`: `TF-IDF` على حروف من 2 إلى 5، وأوزان للفئات، وهدف `macro-F1` من 0.90 أو أكثر. التصدير إلى `type-classifier.json` (20000 سمة كحد أقصى، وأقل من 5 ميجا).
- [x] `P3-11` الحالة: تم. أكبر فرق على نصوص التطابق الـ20 هو 5e-11 (نصوص كتبناها للاختبار، وليست من الداتا). المهمة: ملف `typeClassifier.js` يقرأ نفس الـ`JSON`. **اختبار التطابق:** 20 نصًا، والفرق بين احتمالات `Python` و`JS` أقل من `1e-6`.
- [x] `P3-12` الحالة: تم على كارت شاشة الجهاز (القسمان 6 و6.1 من `decisions.md`). اتختار `AraBERT v02` على `val` (0.672 مقابل 0.652 لـ`ARBERTv2`). التشغيل الأخير: `macro-F1` على الاختبار 0.665، وعلى الذهبي 0.663. المدخل `[<type>] <clause>`، و`lr` قيمته 5e-5، وعشر دورات، وعتبات `F1` من `val` (و0.5 للعلامة اللي أمثلتها في `val` أقل من 10). تشغيلان بنفس الإعدادات أعطوا 0.663 و0.705 على الذهبي. التقرير `ml/reports/02_clause_model.md`. المهمة: النموذج ب في `02_clause_model.ipynb` على `Colab GPU`: `AraBERT v02` متعدد العلامات (13 مخرجًا: 12 خطرًا و`none`)، وخسارة `BCE` موزونة، ومن 3 إلى 5 دورات، وعتبة لكل علامة مضبوطة لصالح الاستدعاء. مقارنة مع `ARBERTv2`.
- [x] `P3-13` الحالة: تم. النموذج اترفع على `MohamedddIsmailll/iqra-li-clause-risk`، وبيتحمّل منه بنفس فرق التطابق (5e-7)، وشغال على `Preview` بـ`CLAUSE_MODEL=onnx` (أول طلب بارد 5.5 ثانية لتحميل النموذج، وبعدها أقل من ثانية؛ `vercel.json` بيضم ملفات `ONNX` بتاعة `linux/x64`، القسم 6.2 من `decisions.md`). قبل كده: ملف `ONNX int8` حجمه 136 ميجا (ضغط لكل قناة، لأن الضغط الافتراضي ضيّع نص الدقة)، و`macro-F1` للملف المضغوط على الذهبي 0.666. ملف `thresholds.json` في `server/ml-models/`، و`clauseModel.js` بيشغّله بـ`Transformers.js`، و**فرق التطابق على 20 بند قيمته 5e-7** (`tests/unit/clauseModel.test.js`، بيشتغل لما مجلد النموذج يكون موجود). المستودع `MohamedddIsmailll/iqra-li-clause-risk` اتعمل (عام)، والرفع بـ`server/scripts/push-clause-model.js` مستني `HF_TOKEN` في `server/.env`. المهمة: التصدير إلى `ONNX int8` ورفعه لمستودع نموذج على `Hugging Face`، ووضع `thresholds.json` في `server/ml-models/`. **اختبار التطابق:** 20 بندًا بين `Python` و`Transformers.js`.
- [x] `P3-14` الحالة: تم بصور محاكاة (القسم 6 من `decisions.md`). عدد 50 صفحة سليمة من ملفات `PDF` اتحولت لصور شبه الموبايل (`ml/src/simulate_photos.py`: ميل، ومنظور، وظل، وتشويش، و`JPEG`). وسيط `CER` في الصفحات الموثوقة: 0.20 للمسح النظيف، و0.35 للصورة. وسيط الثقة 79 مقابل 67، يعني الصور الحقيقية غالبًا هتروح لاحتياطي `Gemini` (أقل من 70). التقرير `ml/reports/04_photo_ocr.md`. المهمة: صور الموبايل: 50 صورة على الأقل لقوالب معبأة مطبوعة (إضاءة وزوايا مختلفة) مع النص الصحيح، لقياس نسبة خطأ الحروف (`CER`) في `tesseract.js`.

#### 3.4 القياس

- [x] `P3-15` الحالة: تم (`ml/reports/03_method_comparison.md`). `macro-F1` على الذهبي: قواعد الكلمات 0.512، والنموذج ب المضغوط 0.666، و`Gemini` وحده 0.767 (`3.5-flash-lite`) و0.860 (`3.1-flash-lite`) على 356 بند، مع ملاحظة التحيز (علامات الذهبي جزء منها من `Gemini`). النموذج ب حوالي 60 ملي ثانية للبند في `Node`. المهمة: مقارنة على المجموعة الذهبية في `ml/reports/`: قواعد الكلمات، و`AraBERT`، و`ARBERTv2`، و`Gemini` وحده. الدقة والاستدعاء و`F1` لكل خطر، وزمن التحليل.

**تُسلّم:** الملف `type-classifier.json`، والنموذج ب على `Hugging Face`، والملف `thresholds.json`، والمقسّم مختبرًا.
**الفحص:** تشغيل الدفتر بـ`nbmake` على نسخة، والأمر `npm test -- typeClassifier clauseSplitter` داخل `server/`.
**شرط الانتهاء:** اختبارا التطابق ناجحان، وجدول المقارنة مكتوب بأرقام حقيقية.

---

### المرحلة 4 — خط تحليل المستند (M3)

**الهدف:** صفحة تُرفع وتُقرأ وتُصنف وتُحلل في الخلفية، مع تقدم مباشر.
**يعتمد على:** المرحلة 2 (الموديلات والمسارات)، والمرحلة 3 (النموذجان والمقسّم)، وأرقام `P0-08`. **لو النموذج ب غير جاهز أو لا يناسب الدالة:** `CLAUSE_MODEL=off` بدون تغيير أي عقد.

#### 4.1 الرفع والتخزين

- [x] `P4-01` الحالة: تم، وتم فحصه فعليًا على `Cloudinary` (رفع موقّع لملف `court_07.pdf`، والمعرّف يبدأ بـ`docs/<userId>/`، وملف الاختبار اتمسح). المهمة: المسار `POST /uploads/sign` في `services/storage.js`: يرجع توقيع `Cloudinary` للمجلد `docs/<userId>/` بنوع `authenticated` و`allowed_formats: jpg,png,pdf`. الحدود: 5 صفحات كحد أقصى للمستند، و8 ميجا للصورة، و10 ميجا للـ`PDF` (حد `Cloudinary` المجاني).
- [x] `P4-02` تجهيز الصور بروابط تحويل `Cloudinary` (بدون مكتبة صور على السيرفر): عرض أقصى 2000 بكسل، ونسخة رمادية للقراءة، وصفحة `PDF` رقم `n` تُسلّم كصورة `JPG` بـ`pg_n`.
- [x] `P4-03` المسار `GET /documents/:id/pages/:n`: يتأكد من الملكية (المالك أو المشاهد)، ثم يجيب صورة الصفحة من `Cloudinary` برابط موقّع على السيرفر (`pg_n` و`w_2000`)، ويبعت البايتات مع `Cache-Control: private, no-store`. رابط `Cloudinary` لا يصل للمتصفح أبدًا. (الروابط اللي بتنتهي في الخطة المجانية لا تقبل التحويلات، اكتشفناها في `P0-08`.)
- [x] `P4-04` موافقة صريحة عند الرفع: «النص بعد إخفاء الأرقام الشخصية بيتبعت لخدمة Google، والصفحة اللي صورتها مش واضحة بتتبعت صورتها كاملة» (اتغيرت في المرحلة 4، القرار M-11: الخطوة 2 بتبعت صورة الصفحة، والصورة مش بيتخفى منها حاجة). بدونها يرجع 400 بكود `CONSENT_REQUIRED`.
- [x] `P4-05` المسار `POST /documents` بالمحتوى `{ title, files: [publicId...], consent }`: يتأكد أن كل `publicId` داخل مجلد المستخدم وموجود، ويفحص أول بايتات من الملف (`FF D8` لـ`JPEG`، و`89 50 4E 47` لـ`PNG`، و`%PDF`)، ويرجع 202 مع رقم المستند، ويبدأ `jobs/analyzeDocument.js` عن طريق `utils/runInBackground.js` (يستخدم `waitUntil` على `Vercel`). تحليل واحد شغال لكل مستخدم، والثاني يرجع 409 بكود `ANALYSIS_RUNNING`.

#### 4.2 مهمة التحليل (`jobs/analyzeDocument.js` تستدعي `services/analysis/pipeline.js`)

| الخطوة | الملف | ماذا يحدث | عند الفشل |
|---|---|---|---|
| 1 القراءة | `pdfText.js` و`ocr.js` | صفحة `PDF` طبقة النص فيها سليمة: نص `unpdf`. الصفحة سليمة لما يكون فيها بعد `normalize("NFKC")` على الأقل 30 حرف عربي، وأقل من 5% حروف مشوهة (خارج العربي واللاتيني والأرقام وعلامات الترقيم والمسافات)، ومفيش لام ألف مقلوبة مثل «األ». اكتشفنا في `P0-08` إن ملفات رسمية كتير بتفشل في الفحص ده. أي صفحة غير كده: صورة الصفحة من `Cloudinary` ثم `tesseract.js` (ملف العربي مرفق، والعامل يُعاد استخدامه طول ما الدالة شغالة) يعطي أسطرًا بصناديقها ودرجة الثقة | إعادة مرة واحدة |
| 2 الاحتياطي | `gemini.js` | صفحة متوسط ثقتها أقل من 70%: `Gemini` يقرأها، وهذه الصفحة بدون تظليل على الصورة | نص `Tesseract` مع تحذير |
| 3 الإخفاء | `redact.js` | إخفاء الرقم القومي (14 رقمًا) والموبايل وأرقام الحسابات و`IBAN` والبريد قبل إرسال أي شيء | لا يُرسل شيء |
| 4 النوع | `typeClassifier.js` | النموذج أ. تحت ثقة 0.6 نطلب من المستخدم تأكيد النوع | `other` |
| 5 التقسيم | `clauseSplitter.js` | بنود `c1, c2...` بمدى أسطرها | الصفحة كلها بند واحد |
| 6 التقييم | `clauseModel.js` | النموذج ب لكل بند مع `thresholds.json` (لو `CLAUSE_MODEL=onnx`) | يُتخطى و`Gemini` يقرر |
| 7 الشرح | `gemini.js` | **استدعاء واحد لكل مستند**، وتعليمات حسب النوع، والرد بلغة `Document.language`، ونص المستند بين فواصل واضحة كبيانات فقط، والمخرج حسب 5.5 | إعادة مرة ثم `failed` |
| 8 التحقق | `verify.js` | فحص شكل 5.5، وكل `clauseId` موجود، والنص المقتبس موجود في المستند. **اختلاف النموذج ب و`Gemini` على الخطر يجعل البند `uncertain`** | البند `uncertain` |
| 9 المواعيد | `deadlines.js` | قراءة التواريخ، والمواعيد النسبية بدون تاريخ بداية تأخذ `needsConfirmation` | تُحفظ بدون تاريخ |
| 10 الحفظ | `pipeline.js` | البنود والمواعيد و`processingMs`، والحالة `done`، وإشعار | `failed` مع كود |

- [x] `P4-06` إلى `P4-15` الحالة: تم. الملفات: `readPages.js` (الخطوتان 1 و2)، و`redact.js`، و`typeClassifier.js`، و`clauseSplitter.js` (لكل صفحة، والأرقام `c1`… متتالية في المستند كله)، و`clauseModel.js` (مقفول لحد `P3-13`)، و`gemini.js` (النموذج الافتراضي `gemini-3.5-flash` لأن `gemini-2.5-flash` مقفول للمفاتيح الجديدة)، و`verify.js`، و`deadlines.js`، و`saveResults.js` (الخطوة 10)، و`pipeline.js`. اختبارات الوحدة والتكامل تحاكي `Gemini` و`Cloudinary` و`Ably` و`Tesseract`. المهمة: تنفيذ الخطوات من 1 إلى 10 بالترتيب. كل ملف له اختبارات وحدة، و`Gemini` و`Cloudinary` و`Ably` و`Tesseract` مُحاكاة في الاختبارات.
- [x] `P4-16` بعد كل صفحة ومرحلة: حفظ `stage` و`percent` في المستند ونشر `analysis:progress`، ونص الواجهة مثل «بقرا صفحة 2 من 3».
- [x] `P4-17` حارس الوقت: المهمة تراقب الوقت، ولو عدّى 240 ثانية تقف بشكل نظيف بحالة `failed` وكود `TIMEOUT` (والمستخدم يقدر يعيد). الطلبات الخارجية تعيد المحاولة بتأخير قصير متزايد عند 429 أو 503.
- [x] `P4-18` ميزة «اسأل عن ورقتك»: السؤال والنص بعد الإخفاء إلى `Gemini`. الإجابة بلغة المستخدم، ولازم تذكر رقم بند موجود، وإلا تظهر «مش لاقي إجابة في ورقتك».
- [x] `P4-19` الحالة: تم. 6 مستندات (صور و`PDF` من 1 و3 و5 صفحات) وصلت `done` على `Preview`. الصور من 3 صفحات 25 ثانية، والأبطأ (5 صور) 82 ثانية، وأول طلب للدالة 2.6 ثانية مقابل 0.33 وهي شغالة، ومفيش حاجة محتاجة بديل. الجدول في `docs/decisions.md` القسم 5. المهمة: **القياس على نسخة معاينة:** مستندات من 1 و3 و5 صفحات (صور و`PDF`): الوقت الكلي، ووقت كل مرحلة، وأول تشغيل مقابل الدالة الشغالة. التسجيل في `docs/decisions.md`. **لو مستند مصور من 3 صفحات أخذ أكثر من 90 ثانية:** نطبق بالترتيب: قراءة الصور بـ`Gemini`، ثم `CLAUSE_MODEL=off`، ثم 3 صفحات كحد أقصى، ونبلغ المستخدم قبل كل تغيير.

**طريقة التظليل (بسيطة):** الـ`OCR` يبني النص سطرًا سطرًا ويحفظ صندوق كل سطر. المقسّم يرجع مدى الأسطر، فتظليل البند هو اتحاد صناديق أسطره في تلك الصفحة. لا مطابقة على مستوى الكلمات.

**تُسلّم:** للمرحلة 6 شكل المستند المحلل النهائي وأحداث التقدم. للمرحلة 7 سجلات `Deadline`.
**الفحص:** اختبارات الوحدة، واختبار تكامل لـ`POST /documents` مع خدمات مُحاكاة، وتحليل حقيقي لخمسة مستندات ذهبية على نسخة معاينة.
**شرط الانتهاء:** خمسة مستندات تصل إلى `done`، والتقدم المباشر يظهر، والأوقات تحقق القسم 2.4 ومكتوبة.

---

### المرحلة 5 — أساس الواجهة (M3)

**الهدف:** أساس `React` نظيف بالعربي من اليمين وبالإنجليزي من اليسار، بوضعين فاتح وغامق، مع الدخول وحماية المسارات.
**يعتمد على:** المرحلة 2 (عقد الدخول)، و`P1-08`، و`P1-09`.

- [x] `P5-01` الحالة: منتهية. الملف `public/boot.js` بيضبط `lang` و`dir` و`data-theme` والتباين وحجم الخط من `localStorage` قبل أول رسم (سكريبت صغير عادي، فسياسة `CSP` بعدين مش محتاجة `hash`). المهمة: مجلد `client/` بـ`Vite`. ملف `index.html` يضبط `lang` و`dir` و`data-theme` قبل أول رسم للصفحة (بدون وميض)، ووسم `viewport`. وسيط التطوير يوجّه `/api` للسيرفر المحلي.
- [x] `P5-02` الحالة: منتهية. الخطوط هي ملفات `woff2` للعربي واللاتيني من `Google Fonts` (رخصة `OFL`) في `client/public/fonts/`، و`Reem Kufi` ملف واحد متغير للأوزان من 500 لـ 700. المهمة: التنسيق من `docs/design.md`: متغيرات للوضع الفاتح و`[data-theme="dark"]`، والافتراضي من `prefers-color-scheme`، وخطوط مستضافة عندنا مع `font-display: swap`، و`box-sizing` موحد، و`img { max-width: 100%; height: auto }`، والبداية بالموبايل مع نقاط 768 و1440، والخصائص المنطقية مثل `margin-inline-start` حتى يعمل الاتجاهان بدون تنسيق إضافي.
- [x] `P5-03` الحالة: منتهية. الكود `UNAUTHENTICATED` بس هو اللي بيمسح المستخدم (كلمة السر الغلط في الدخول برضه 401 بس ما ينفعش تمسحه). انقطاع الاتصال بيبقى الكود `NETWORK`، و`5xx` من غير `JSON` بيبقى `SERVER_ERROR`. المهمة: ملف `api/client.js`: دالة `fetch` واحدة، ترسل الكوكيز من نفس الأصل، وترويسات `JSON`، وتفحص `response.ok`، وترمي خطأ فيه `code` من السيرفر. عند 401 تمسح المستخدم وتذهب لصفحة الدخول.
- [x] `P5-04` الحالة: منتهية. علامة `signedIn` في `localStorage` (مش سر، والكوكي فاضل `httpOnly`) معناها إن الزائر لأول مرة ما بيطلبش `GET /auth/me`، فالـ`console` ما يظهرش فيه 401. المهمة: سياق `AuthContext`: المستخدم الحالي من `GET /auth/me` عند التحميل، ودوال `login` و`logout` و`register`.
- [x] `P5-05` الحالة: منتهية، والاختبارات بتعمل `mock` لـ`@ably/pubsub-device`. الصفحات بتستخدم `useRealtime().userChannel`. المهمة: سياق `RealtimeContext`: بعد الدخول يتصل بـ`Ably` باستخدام `authUrl: "/api/v1/realtime/token"`، ويستقبل من `user:<id>`، ويقفل عند الخروج. الصفحات تشترك في قنوات المراجعة وقت فتحها.
- [x] `P5-06` الحالة: منتهية. بعد الدخول لغة الحساب هي اللي بتمشي، وأي تغيير وانت داخل بيتحفظ بـ`PATCH /auth/me`. صفحة الإعدادات بأزرار حجم الخط والتباين هي `P6-10`. المهمة: سياق `SettingsContext`: اللغة (`ar` أو `en`)، والوضع (فاتح أو غامق أو حسب النظام)، وحجم الخط (3 مستويات)، والتباين العالي. يُحفظ في `localStorage`، واللغة تُحفظ في الحساب كمان بـ`PATCH /auth/me`. تغيير اللغة يغير `<html lang dir>`.
- [x] `P5-07` الحالة: منتهية. المسارات دلوقتي: `/` و`/login` و`/register` و`/documents` (أول قائمة «مستنداتي» بالحالات الأربعة والتنقل بين الصفحات، و`P6-07` بتضيف الفلاتر والروابط). المهمة: المسارات و`ProtectedRoute` حسب الدور. **الحماية الحقيقية على السيرفر، وهذا لتجربة المستخدم فقط.**
- [x] `P5-08` الحالة: منتهية. الحقل بيظهر رسالته بعد ما تسيبه أو تبعت النموذج، وبعدها بتتحدث وانت بتكتب. المهمة: الدخول والتسجيل مع تحقق مباشر أثناء الكتابة (`utils/validators.js`، فكرة محاضرة 6)، و`label` لكل حقل، والأخطاء مربوطة بـ`aria-describedby`.
- [x] `P5-09` الحالة: منتهية: `Button` و`Field` و`Icon` و`Spinner` و`Skeleton` و`EmptyState` و`ErrorState` و`Pagination` و`document/RiskBadge`. المكوّن `Modal` ورسالة التأكيد بييجوا مع أول استخدام ليهم في المرحلة 6 (تأكيد المسح، ورسائل الحفظ). المهمة: مكونات `ui/` المشتركة حسب `design.md`، ومنها حالات التحميل والفارغ والخطأ و`Pagination`.
- [x] `P5-10` الحالة: منتهية (`ErrorState` بزرار «حاول تاني»، وكمان لو `GET /auth/me` فشل وقت التحميل). المهمة: شاشة خطأ عند فشل الشبكة أو أخطاء `5xx` مع زر إعادة المحاولة.
- [x] `P5-11` الحالة: منتهية. المهمة: مجلد `i18n/`: ملفا `ar.json` و`en.json`، وملف `index.js` فيه `t(key, params)` (حوالي 20 سطرًا بدون مكتبة). التواريخ والأرقام بـ`Intl.DateTimeFormat` و`Intl.NumberFormat` حسب اللغة الحالية. اختبار وحدة: الملفان فيهما نفس المفاتيح بالضبط.

**تُسلّم:** الأساس، والمكونات المشتركة، والسياقات، والترجمات.
**الفحص:** أمر فحص الواجهة.
**شرط الانتهاء:** الدخول والخروج واسترجاع الجلسة بعد إعادة التحميل تعمل مع نسخة معاينة، باللغتين وفي الوضعين، وصفر أخطاء في الـ`console`.
**الحالة:** منتهية على https://iqra-li-git-feat-phase-5-frontend-huawei2.vercel.app بحساب مؤقت اتمسح بعدها: إنشاء حساب، ورسالة كلمة السر الغلط، والدخول، ورجوع الجلسة بعد التحديث، والخروج، والعربي مع الفاتح والإنجليزي مع الغامق. اللغة بتتحفظ على الحساب، و`/realtime/token` رجّع 200 و`Ably` اتصل، ومفيش أخطاء في الـ`console`. ملاحظة لـ`P8-08`: شريط `Vercel` سجّل `INP` من 263 لـ 418 ملّي ثانية على حقل الإيميل وقت الكتابة الآلية.

---

### المرحلة 6 — شاشات المستخدم والمراجع والأدمن (M3)

**الهدف:** الفكرة كلها ظاهرة ومربوطة بالـ`API` الحقيقي، باللغتين.
**يعتمد على:** المرحلة 4 (شكل المستند المحلل) والمرحلة 5.

#### 6.1 المستخدم

- [x] `P6-01` الحالة: تمت. الملف `pages/user/Upload.jsx`؛ المتصفح يفحص النوع والحجم وعدد الصفحات وشرط «ملف PDF لوحده» قبل الرفع (`utils/uploadRules.js`، بنفس حدود الخادم). بعد رد `202` ينتقل المستخدم لصفحة المستند، وهي التي تعرض التقدم (`components/document/AnalysisProgress.jsx`)؛ وفحص كل 15 ثانية يغطي أي حدث `Ably` ضائع. المهمة: الرفع: صور من الكاميرا أو `PDF`، ومعاينة، وموافقة، ورفع لـ`Cloudinary` بحالة لكل ملف، ثم تقدم التحليل المباشر مع منطقة `aria-live`.
- [x] `P6-02` الحالة: تمت. الملفان `pages/user/DocumentView.jsx` و`components/document/PageViewer.jsx`؛ صندوق البند هو اتحاد صناديق سطوره (`utils/clauses.js`). الكروت بجانب الصفحة من عرض 1024 (عند 768 يصبح عمود الكروت أقل من 300 بكسل)، وتحتها في الأقل. المهمة: عرض المستند: صورة الصفحة مع صناديق ملونة فوق البنود (ألوان 5.6، ومعها أيقونة وكلمة دائمًا). كروت البنود بجانبها على الكمبيوتر وتحتها على الموبايل. الضغط على صندوق يفتح كارته والعكس. الصفحات بدون صناديق تظهر كنص.
- [x] `P6-03` الحالة: تمت. الملف `components/document/ClauseCard.jsx`؛ العناوين من قاموس `copy-guide.md` 5.1 («ليه ده مهم» / "Why it matters"). المهمة: كارت البند: النص الأصلي، و«يعني إيه»، و«ليه خطير»، و«تعمل إيه» (والعناوين الإنجليزية من `en.json`). البند `uncertain` يظهر رماديًا «غير مؤكد».
- [x] `P6-04` الحالة: منتهية. `components/document/ListenButton.jsx` في الخلاصة وفي كل كارت مفتوح؛ بيستنى قائمة الأصوات لحد ثانية، ولو مفيش صوت بلغة الورقة بيعرض `speech.noVoice` (اتجرّب محليًا بصوت `ar-EG`). المهمة: زر «اسمع» بـ`Web Speech API` بلغة المستند، ورسالة واضحة لو مفيش صوت مناسب.
- [x] `P6-05` الحالة: منتهية. `components/document/AskQuestion.jsx`؛ زر «ورّيني البند n» بيفتح كارت البند، والبند اللي مالوش كارت بيتعرض نصه. اتكشف أثناء التجربة إن المشاهد في المشاركة كان يقدر يسأل؛ `questions.controller.js` بقى للمالك بس (FR-30)، ومعاه اختبار. المهمة: ميزة «اسأل عن ورقتك» مع رابط للبند الذي بُنيت عليه الإجابة.
- [x] `P6-06` الحالة: منتهية. مسارات الخادم اللي في 5.2 ما كانتش موجودة واتضافت: `routes/deadlines.routes.js` و`utils/ics.js` (حدث يوم كامل). الصفحات: «مواعيدي» (`pages/user/Deadlines.jsx`: اللي محتاج تأكيد الأول، وبعده الجاي)، وقائمة مواعيد الورقة مع نموذج إضافة (`components/deadlines/`). المهمة: المواعيد: قائمة القادم، والتعديل، وتأكيد المواعيد النسبية، وزر «أضف لتقويمي» يحمّل ملف `.ics`.
- [x] `P6-07` الحالة: منتهية. `components/document/DocumentFilters.jsx`؛ كل تغيير بيروح لرابط الصفحة ويرجّع لأول صفحة، ولو مفيش نتيجة بيظهر «امسح الفلاتر». المهمة: صفحة «مستنداتي»: صفحات من السيرفر، وفلاتر متعددة (النوع، والحالة، وأعلى خطورة، والتاريخ) محفوظة في رابط الصفحة.
- [x] `P6-08` الحالة: منتهية. الخادم: `routes/shares.routes.js` و`POST/GET /documents/:id/shares` (المشاهد بيوصله إشعار `document_shared`). الواجهة: `SharePanel.jsx` في الورقة و`pages/user/SharedWithMe.jsx`؛ المشاهد بيشوف «الورقة دي متشاركة معاك للقراءة بس.» ومن غير أدوات المالك. المهمة: المشاركة بالبريد (قراءة فقط)، وصفحة «مشارَك معي».
- [x] `P6-09` الحالة: منتهية من ناحية المستخدم. الخادم: الإنشاء والقائمة والقراءة ورسائل المحادثة (`routes/reviews.routes.js`)؛ طابور المراجع والاستلام والإنهاء في `P6-11` و`P6-13`. الواجهة: `ReviewPanel.jsx` وصفحة «طلبات المراجعة» و`components/review/ReviewChat.jsx` (بيطلب توكن `Ably` جديد وبعدين يشترك في `review:<id>`). وصول الرسايل المباشر بين شخصين هيتجرّب في المجموعة 4، لما المراجع يقدر يستلم. المهمة: طلب مراجعة، ومتابعة حالته، ومحادثة مباشرة مع المراجع.
- [x] `P6-10` الحالة: منتهية. `pages/user/Settings.jsx`؛ الحذف بيطلب كلمة السر وتأكيد من المتصفح، وبعدين يخرج (اتجرّب محليًا: الورقة ومشاركتها وملفاتها اتمسحوا مع الحساب). كمان من المجموعة دي: تحت 1024 بكسل روابط الرأس بقت ورا زر «القائمة» (السبع روابط كانت بتخرج برّه الشاشة عند 375 و768)، والتأكيدات بقت بـ`window.confirm` وسطور `role="status"` بدل `Modal` ورسالة التأكيد اللي كانت مخططة في `P5-09`. المهمة: الإعدادات: اللغة، والوضع، ومدة الحفظ (30 أو 90 أو 365 يومًا)، وحجم الخط، والتباين، وحذف الحساب.

#### 6.2 المراجع

- [x] `P6-11` الحالة: تمت (اتجرّبت على `Preview` عند `7abf927`: الطابور بيعرض النوع وعدد الصفحات والتاريخ بس، والاستلام بيفتح المحرر). الخادم: `GET /review-requests` بياخد `view=queue|mine` و`status` و`type` و`from` و`to` للمراجع؛ عناصر الطابور من غير عنوان ولا صاحب. `PATCH /review-requests/:id` بـ`{ status: "claimed" }` بيعدّل بس لو الطلب لسه مفتوح، فالاستلام التاني بيرجع 409 `INVALID_STATE`. الواجهة: `pages/reviewer/Queue.jsx` («طلبات مستنية» و«طلباتي»، والفلاتر في الرابط). المراجع بيدخل على `/reviewer` بعد الدخول (`utils/homePath.js`)؛ و«مستنداتي» للمستخدم بس. المراجع التجريبي على `staging` اتضافله تخصص `bank` علشان تجربة `Preview`. المهمة: الطابور: الطلبات المطابقة لتخصصات المراجع، بصفحات وفلاتر (النوع، والحالة، والتاريخ). لا محتوى قبل استلام الطلب.
- [x] `P6-12` الحالة: تمت (على `Preview`: اتصحح بند واتضاف بند فات النموذج). اتلاقى على `Preview`: خانات النص التلاتة كانت جنب عناوينها، ودلوقتي بقت تحتها بتنسيق `field`. `PATCH /clauses/:id` و`POST /documents/:id/clauses` (`controllers/clauses.controller.js`)، للمراجع اللي مستلم الطلب بس؛ كل حفظ بيسجّل `editedBy` و`editedAt` ويحسب `highestSeverity` للورقة من جديد. الواجهة: `pages/reviewer/ReviewEditor.jsx` و`components/review/ClauseEditor.jsx` (فورم لكل بند، وفورم لبند فات النموذج). المهمة: محرر المراجعة: تغيير الخطورة والفئات والشرح لكل بند، وإضافة بند فات النظام. كل تعديل يُحسب تصحيحًا.
- [x] `P6-13` الحالة: تمت (على `Preview` بمتصفحين: الرسايل بتوصل لحظيًا في الاتجاهين من غير تحديث، والإنهاء بيعرض «البنود المصححة: 2»). اتلاقى على `Preview`: صفحة طلب المالك فضلت على «مستني مراجع» بعد الاستلام لحد التحديث؛ ودلوقتي `pages/user/ReviewView.jsx` بتسمع `notification:new` اللي رابطه عليها وبتقرا الطلب تاني (واتضاف اختبار للواجهة). `{ status: "done" }` بيعدّ البنود المصححة في `correctedCount` ويبعت إشعار للمالك (`review_done`)، والاستلام كمان بيبعت إشعار (`review_claimed`). الإنهاء بيسأل بـ`window.confirm` زي `P6-10`. المهمة: محادثة مباشرة مع المستخدم (الإرسال بـ`REST` والاستقبال بـ`Ably`)، وإنهاء المراجعة يرسل إشعارًا.

#### 6.3 الأدمن

- [x] `P6-14` لوحة `Recharts` (تُحمّل بـ`React.lazy`): المستندات حسب النوع، وتوزيع المخاطر، و**نسبة البنود المصححة كمقياس لدقة الذكاء الاصطناعي**، ومتوسط زمن التحليل، مع فلتر مدى التاريخ. *(تمت: اتجرّبت محليًا؛ و`Recharts` موجودة بس في جزء `Dashboard` اللي بيتحمّل لوحده؛ واترفعت عند `f8fb1b6`، وصاحب المشروع وافق عليها من غير تجربة `Preview`.)*
- [x] `P6-15` جدول المستخدمين والمراجعين: صفحات وفلاتر وبحث، وتغيير الدور والتخصصات وحالة التفعيل.
- [x] `P6-16` إدارة أنواع المستندات وفئات الخطر (بالاسمين العربي والإنجليزي). *(تمت: اتجرّبت محليًا، واترفعت عند `f8fb1b6`، واتوافق عليها من غير تجربة `Preview`.)*

#### 6.4 الصفحات العامة

- [ ] `P6-17` الصفحة الرئيسية وصفحة الخصوصية حسب `design.md` و`copy-guide.md`: الخدمة بتعمل إيه، وإزاي بتشتغل في 3 خطوات، وصفحة محللة حقيقية من الـ`seed`، وجملة الخصوصية والحدود، باللغتين. *(اتبنت واتجرّبت محليًا: العينة هي ورقة الإيجار من الـ`seed` بالعربي وورقة القرض بالإنجليزي، ومنسوخين في `client/src/data/sample-pages.json`؛ واترفعت عند `9248561`، ومستنية موافقتك.)*

**تُسلّم:** واجهة كاملة للاختبار والمراجعة.
**الفحص:** أمر فحص الواجهة، وتجربة يدوية لرحلات الأدوار الثلاثة على نسخة معاينة بعرض 375 و768 و1440 بكسل، باللغتين وفي الوضعين.
**شرط الانتهاء:** كل `FR` في `srs.md` له شاشة شغالة، وكل شاشة فيها الحالات الأربع، ولا يوجد نص واجهة مكتوب داخل المكونات.

---

### المرحلة 7 — المهام المجدولة والإشعارات والبريد (M3)

**الهدف:** المنصة تتابع المواعيد وتنظف الداتا بنفسها.
**يعتمد على:** المرحلة 4 (المواعيد) والمرحلة 2 (موديل الإشعارات).

- [ ] `P7-01` ملف `routes/cron.routes.js` محمي بـ`requireCronSecret` (`Vercel` يرسل `Authorization: Bearer <CRON_SECRET>`)، ومهمتان يوميتان في `vercel.json` (حد الخطة المجانية مهمتان، مرة في اليوم).
- [ ] `P7-02` المسار `GET /cron/reminders` الصبح بدري بتوقيت القاهرة: المواعيد بعد 7 أيام وبعد يوم ترسل بريدًا وإشعارًا، والعلامات تمنع التكرار.
- [ ] `P7-03` المسار `GET /cron/purge` يوميًا: حذف المستندات المنتهية مع بنودها ومواعيدها ومشاركاتها ومراجعاتها ورسائلها وصورها على `Cloudinary`، وتحويل المستندات العالقة في `processing` لأكثر من ساعة إلى `failed` (والمستخدم يشوف «حاول تاني»).
- [ ] `P7-04` ملف `services/notifier.js`: يحفظ الإشعار وينشره في قناة المستخدم، وتستخدمه كل الأجزاء.
- [ ] `P7-05` ملف `services/mailer.js`: قالب بريد بسيط بلغة المستخدم. في التطوير يكتب في السجل بدل الإرسال.

**الفحص:** اختبارات بساعة وهمية: موعد بعد 7 أيام يرسل مرة واحدة بالضبط، ومستند منتهي يُحذف مع كل ما يتبعه، ومسار مجدول بدون السر يرجع 401.
**شرط الانتهاء:** الاختبارات ناجحة، وبريد حقيقي يصل من نسخة معاينة.

---

### المرحلة 8 — الأمان والاختبارات وإتاحة الوصول ومراجعة التصميم (M4)

**الهدف:** جودة إنتاج، مراجعة بقوائم.
**يعتمد على:** المراحل من 2 إلى 7.

#### 8.1 مراجعة الأمان (`OWASP Top 10`)

| البند | الفحص |
|---|---|
| التحكم في الوصول | كل مسار له اختبارات للدور والملكية، والأدمن لا يصل لمحتوى المستندات، وتصاريح `Ably` تسمح بقنوات المستخدم فقط |
| التشفير | `hash` بـ`bcrypt`، و`HTTPS`، وكوكي `Secure` و`httpOnly` و`SameSite=Strict` |
| الحقن | `sanitizeFilter`، ودوال تحقق على كل مدخل، ولا استعلام مبني من نص خام |
| `XSS` | `React` يعرض النص كنص، وبدون `dangerouslySetInnerHTML`، و`CSP` من `helmet` |
| التصميم غير الآمن | نص المستند بيانات وليس أوامر لـ`Gemini`، وكل مخرج من النماذج يُتحقق منه |
| سوء الإعداد | `helmet`، و`CORS` لأصل واحد، ولا تفاصيل أخطاء في الإنتاج، والمسارات المجدولة تحتاج `CRON_SECRET` |
| المكونات الضعيفة | `npm audit` بدون نتائج عالية |
| فشل الدخول | حد طلبات الدخول، وتجديد الجلسة عند الدخول، ومسحها عند الخروج |
| سلامة البيانات | رفع `Cloudinary` موقّع ومحصور في مجلد المستخدم، وفحص البايتات الأولى |
| السجلات | الأخطاء تُسجل بدون نص المستند أو الأرقام الشخصية |
| `SSRF` | السيرفر لا يجلب أي رابط يرسله المستخدم (فقط معرّفات `Cloudinary` الخاصة بنا) |
| الوصول للقاعدة | `Atlas` مفتوح لكل العناوين لأن عناوين `Vercel` تتغير، فمستخدم القاعدة له كلمة سر عشوائية طويلة وصلاحية على قاعدته فقط |

- [ ] `P8-01` تطبيق القائمة، وسد الثغرات، وتسجيل النتائج في `docs/security.md`.
- [ ] `P8-02` تشغيل `gitleaks` على التاريخ كاملًا.

#### 8.2 الاختبارات (الهدف 35 أو أكثر، والمطلوب 15)

- [ ] `P8-03` اختبارات السيرفر: التحليل (مُحاكى)، والمراجعات، وصلاحيات المحادثة، وقنوات تصريح الوقت الحقيقي، والمشاركة، والإحصائيات، والمسارات المجدولة.
- [ ] `P8-04` اختبارات الواجهة: تحقق نموذج الدخول، و`ProtectedRoute` حسب الدور، وكارت البند، والحالات الأربع، والصفحات والفلاتر، وتغيير اللغة (الاتجاه يتغير)، وتطابق مفاتيح الترجمة.
- [ ] `P8-05` ثلاثة مسارات `Playwright` على المستندات المحللة من الـ`seed`: المستخدم يفتح مستندًا ويرى التظليل والكروت، والمراجع يعدل بندًا، والأدمن يرى اللوحة. مسار واحد منها يعمل بالإنجليزي كمان.

#### 8.3 إتاحة الوصول والتجاوب والتصميم والسرعة

- [ ] `P8-06` معيار `WCAG 2.1 AA` باللغتين وفي الوضعين: التباين، والتنقل بلوحة المفاتيح فقط، والتركيز الظاهر، وقارئ الشاشة على صفحتين.
- [ ] `P8-07` كل صفحة على 375 و768 و1440 بكسل، وصفر أخطاء في الـ`console`.
- [ ] `P8-08` مراجعة التصميم والسرعة: مقارنة كل صفحة بـ`docs/design.md` (ومنها قائمة الممنوعات)، وصور الوضعين واللغتين في `docs/design/`، ونتائج `Lighthouse` على الموبايل وأوقات الـ`API` مقابل القسم 2.4.

**الفحص:** كل أوامر الفحص، و`npm audit`، و`gitleaks`، و`Lighthouse`.
**شرط الانتهاء:** القوائم مغطاة، وكل الاختبارات ناجحة، وأهداف القسم 2.4 متحققة أو الفرق اتناقش مع المستخدم.

---

### المرحلة R — إعادة تصميم الواجهة (اتضافت مع صاحب المشروع، 2026-12-12)

**الهدف:** واجهة احترافية فيها حركة وليها هوية خاصة بيها، علشان المنتج ما يبانش كأنه نص على خلفية سودا أو قالب معمول بالذكاء الاصطناعي.
**يعتمد على:** المرحلة 6. وبتاخد مكان المرحلتين 7 و8 اللي صاحب المشروع شالهم (D-19).
**الاتجاه (اختيار صاحب المشروع): أ، «ورق الدمغة».** الشكل جاي من الورق الرسمي المصري: خلفية فاتحة فيها نقش «جيلوش» رفيع مرسوم بـ`SVG` زي الشهادات وطوابع الدمغة، وحبر أزرق غامق للهوية، والأحمر للختم وللخطر العالي بس. الحركة المميزة: ختم بينزل لما التحليل يخلص، وقلم بيعلّم على البنود واحد ورا التاني.
**قواعد ثابتة:** `CSS` عادي (`@keyframes` و`transition` و`IntersectionObserver` و`View Transitions`)، ومن غير أي مكتبة جديدة، والرسومات `SVG` جوه `JSX`، وكل نص بـ`t()`، ومفيش `dangerouslySetInnerHTML`، و`prefers-reduced-motion` بيوقف الحركة كلها، وتباين `WCAG 2.1 AA`، وسرعة الموبايل تفضل زي ما هي.

- [x] `R-00` نشيل وعد المسح التلقائي (الرئيسية، وصفحة الخصوصية، واختيار مدة الاحتفاظ في الإعدادات، وسطر ميعاد المسح في صفحة الورقة)، لأن `P7-03` مش هتتعمل. *(اتعملت؛ واتضاف جزء «امسح الورقة» في صفحة الورقة، لأن صفحة الخصوصية بتوعد بيه.)*
- [ ] `R-01` الأساس: ألوان جديدة للوضعين، ومقاسات الخطوط، ونقش الجيلوش، وقواعد الحواف والعمق، وقيم الحركة؛ ونعيد كتابة `docs/design.md`. *(اتعملت: `variables.css` و`guilloche.css`، والتباين متقاس في design.md 2.3.)*
- [x] `R-02` نظام الحركة: `styles/motion.css`، وخطاف `useInView` صغير، وانتقال بين الصفحات بـ`View Transitions`، وقواعد إيقاف الحركة. *(اتبنت بحركة دخول `CSS` مربوطة بالمسار بدل `View Transitions`؛ واتوافق عليها 2026-12-12.)*
- [x] `R-03` إطار التطبيق: الهيدر، والشريط الجانبي على الكمبيوتر، والشريط السفلي على الموبايل، والفوتر، ورأس الصفحة. *(اتبنى كهيدر كحلي زي ترويسة الورق الرسمي (سطر واحد على الموبايل)، وكل صفحة ورقة عليها شريط جيلوش، وفوتر بخط جيلوش؛ من غير شريط جانبي ولا سفلي. واتوافق عليه 2026-12-12.)*
- [x] `R-04` الصفحات العامة: الرئيسية (ورقة العينة بتتعلّم قدامك وبعدين تتختم، وخطوات برسومات)، والخصوصية، والدخول والتسجيل.
- [x] `R-05` شاشات المستخدم: مستنداتي، والرفع (شريط مسح)، وصفحة الورقة (العلامات بتترسم والربط بالكروت)، والمواعيد، والمشاركة، والمراجعات، والإعدادات.
- [x] `R-06` شاشات المراجع والأدمن: طابور المراجعة، ومحرر البنود، واللوحة (الأرقام بتعدّ والرسوم بتترسم)، والحسابات، وأنواع الورق والخطر. *(اتعملت؛ واللوحة اتفحصت باختباراتها بس، مش بالعين.)*
- [x] `R-07` الحالات: التحميل على شكل ورق، والحالات الفاضية برسومات، ورسايل الأخطاء.
- [ ] `R-08` الفحص (بياخد مكان `P8-06` و`P8-07`): كل صفحة بمقاسات 375 و768 و1440 باللغتين والوضعين، والحركة شغالة ومقفولة؛ وتباين `AA`؛ وصفر أخطاء في الـ`console`؛ و`Lighthouse` للموبايل؛ وكل الاختبارات؛ وتجربة على `Preview`؛ وصور في `docs/design/`. *(الجزء المحلي اتعمل 2026-12-12: 71 اختبار للواجهة، و`lint` و`format` و`build`؛ ومفيش حاجة بتطلع برّه الشاشة في 9 صفحات بمقاسات 375 و768 و1440 بالعربي الفاتح والإنجليزي الغامق؛ والـ`console` نضيف ما عدا `500` المعروف بتاع `/realtime/token` محليًا؛ وتباين `AA`؛ و15 صورة. فاضل: `Lighthouse`، و`Preview`، وفحص لوحة الأدمن بالعين.)*

**الفحص:** أمر فحص الواجهة بعد كل خطوة؛ وصور بالمقاسات التلاتة تتعرض على صاحب المشروع بعد كل خطوة.
**تنتهي لما:** كل شاشة تمشي على `docs/design.md` الجديد، و`R-08` يعدّي، وصاحب المشروع يوافق على الشكل.

---

### المرحلة 9 — النشر النهائي و`CI/CD` والتقرير والمناقشة (M4، 60 درجة)

**الهدف:** نسخة إنتاج مستقرة بخط نشر تلقائي، وفريق جاهز للمناقشة الفردية.
**يعتمد على:** المرحلة R (المرحلتين 7 و8 اتشالوا، D-19).

- [ ] `P9-01` بيئة الإنتاج في `Vercel` مع قاعدة `prod` في `Atlas` (المستخدم يضبط المتغيرات)، وتشغيل الـ`migrations` والـ`seed`.
- [ ] `P9-02` ملف `deploy.yml` (نسخ `Preview` بتتنشر من ربط `Vercel` بـ`Git` من `P2-22`، القرار `D-17`): عند `PR` يشغّل الفحص. عند `push` على `main` يشغّل الفحص، ثم `migrate-mongo up` على قاعدة الإنتاج، ثم `vercel build --prod` و`vercel deploy --prebuilt --prod`، ثم `curl` على `/api/health` لازم يرجع 200 وإلا المهمة تفشل. النشر الفاشل يرجع للنسخة السابقة بـ`vercel rollback` (موثق في `README`).
- [ ] `P9-03` ملف `health.yml`: كل 30 دقيقة `GET /api/health` على الإنتاج. لو فشل، المهمة تبقى حمراء و`GitHub` يبعت إيميل للفريق، وده «فحص الصحة النشط» المطلوب في المواصفة.
- [ ] `P9-04` ملف `README.md`: الرابط المباشر، ومخطط المعمارية، وحسابات العرض للأدوار الثلاثة، وخطوات التشغيل المحلي، ووصف خط النشر، وروابط التوثيق، وصور باللغتين.
- [ ] `P9-05` التقرير النهائي `PDF`: المشكلة، والمعمارية، ومخطط الكيانات، والقرارات وأسبابها (مع أرقام `P0-08` و`P4-19`)، والنموذجان مع جدول المقارنة، والأمان، والاختبارات، والتصميم، والحدود.
- [ ] `P9-06` سيناريو عرض مكتوب لمدة 20 دقيقة: من تصوير الورقة إلى تصحيح المراجع ولوحة الأدمن، مع تغيير اللغة مرة.
- [ ] `P9-07` تجهيز المناقشة: كل عضو يشرح ملفاته سطرًا سطرًا، وبنك أسئلة من المحاضرات (القسم 9) بإجاباته.
- [ ] `P9-08` تدريب التعديل المباشر: كل عضو ينفذ تعديلًا صغيرًا يطلبه زميله في أقل من 10 دقائق (إضافة حقل، أو تغيير كود حالة، أو تعديل تنسيق، أو إضافة ترجمة).

**شرط الانتهاء:** الرابط يعمل بـ`HTTPS`، والفحص والنشر وفحص الصحة تلقائية، و`README` كامل، والتقرير جاهز.

---

## 7. خريطة الربط بين المراحل

| الناتج | المرحلة | يستخدمه | خطر التغيير |
|---|---|---|---|
| عقود القسم 5 | 1 | الكل | عالٍ: يكسر الواجهة والاختبارات |
| أرقام الاستضافة من `P0-08` | 0 | 2 و4 و9 | عالٍ: نقرر البدائل بدري |
| `design.md` و`copy-guide.md` | 1 | 5 و6 و8 | متوسط |
| موديلات `Mongoose` | 2 | 4 و6 و7 | عالٍ |
| عقد الدخول بالجلسة | 2 | 5، وتصريح الوقت الحقيقي | عالٍ |
| ملف `vercel.json` (التوجيه والمهام والمنطقة) | 2 | 7 و9 | عالٍ |
| مقسّم البنود بـ`JS` | 3 | 3 (التصدير) و4 (التشغيل) | عالٍ: اختلاف التدريب عن التشغيل |
| `type-classifier.json` | 3 | 4 | متوسط: اختبار التطابق يكشفه |
| النموذج ب و`thresholds.json` | 3 | 4 | متوسط: مفتاح `CLAUSE_MODEL=off` |
| أكواد المخاطر الـ12 | 1 | 2 و3 و4 و6 | عالٍ |
| أحداث وقنوات الوقت الحقيقي | 1 | 4 و6 و7 | متوسط |
| أكواد الأخطاء | 2 | 5 (الترجمات) | متوسط: الكود غير المعروف يظهر برسالة عامة |
| مفاتيح الترجمة | 5 | 6 و8 | منخفض: اختبار التطابق يكشفه |
| شكل المستند المحلل | 4 | 6 | عالٍ |
| مستندات الـ`seed` المحللة | 2 | 6 و8 (`e2e`) و9 (العرض) | متوسط |
| `Deadline` | 4 | 6 و7 | متوسط |

**القاعدة:** كل مرحلة تبدأ بالتأكد أن بنود «يعتمد على» موجودة وناجحة. لو شيء ناقص، نتوقف ونكمله أولًا.

---

## 8. تتبع متطلبات المواصفة

| متطلب المواصفة | مكانه |
|---|---|
| إطار حديث، ومكونات قابلة لإعادة الاستخدام، وتوجيه في الواجهة، ومسارات محمية | `P5-01` `P5-07` `P5-09` |
| تجاوب على 375 و768 و1440، و`WCAG 2.1 AA` | `P5-02` `P8-06` `P8-07` |
| لوحة تحليلات برسوم، وصفحات من السيرفر، وفلاتر متعددة، وتحقق مباشر | `P6-14` `P6-07` `P6-11` `P6-15` `P5-08` |
| `REST` بأكواد صحيحة و`/api/v1` ومعالجة أخطاء مركزية | 5.2، و`P2-06` |
| تشفير بملح (`bcrypt`) وكوكيز جلسة آمنة `HTTP-only` | `P2-11` `P2-12` `P2-13` |
| ثلاثة أدوار تفرضها وسائط السيرفر | `P2-14`، و`P1-04` |
| ثلاث ميزات متقدمة على الأقل | خمس: `WebSockets` لحظية (`Ably`)، ومهام خلفية وإيميلات مجدولة (`waitUntil` و`Vercel Cron`)، ورفع سحابي (`Cloudinary`)، و`API` خارجي (`Gemini`)، وبريد (`Brevo`) |
| من 6 إلى 8 كيانات بعلاقات واحد إلى كثير وكثير إلى كثير | عشرة كيانات، `P1-02` |
| تحقق المخطط، و`migrations`، وسكربتات `seed`، وفهارس | `P2-07` `P2-08` `P2-09` |
| سلامة المفاتيح الأجنبية | `P2-10` |
| `OWASP`، والحقن، و`XSS`، و`CORS` صارم، والأسرار في البيئة، وحد الطلبات | `P2-03` `P2-15` و8.1 |
| 15 اختبارًا آليًا على الأقل (`API` وواجهة) | `P2-20` و`P8-03` إلى `P8-05` (الهدف 35) |
| نظافة `Git`: فروع وطلبات دمج ومساهمات متوازنة | 2.6، والقسم 11 |
| استضافة سحابية (`Vercel`) وقاعدة مُدارة (`MongoDB Atlas`) و`HTTPS` | `P2-21` `P2-22` `P9-01` |
| `CI/CD` تلقائي عند الدفع إلى `main` | `P2-23` `P9-02` |
| المسار `/api/health` وفحص صحة نشط | `P2-05` `P9-03` |
| صفر أعطال عند أول تشغيل | `P0-08` `P2-04` `P8-08` |
| `README`: روابط مباشرة، ومخطط معمارية، وحسابات للأدوار الثلاثة | `P9-04` |
| التسليم M1: `SRS` ومخطط الكيانات و`OpenAPI` والرسومات | المرحلة 1 |
| التسليم M2: المستودع، و`migrations` و`seed`، والدخول بالأدوار، والمسارات الأساسية، ونشر تجريبي | المرحلة 2 |
| التسليم M3: الواجهة كاملة على `API` حي، والميزات المتقدمة (`WebSockets` والتخزين واللوحات)، ونشر مبدئي | المراحل من 4 إلى 7 |
| التسليم M4: نشر مُحكم، واختبارات، وتقرير، وعرض ومناقشة فردية | المرحلتان 8 و9 |

ميزات الفكرة من `IDEA.md` ومهامها:

| الميزة | المهمة |
|---|---|
| التظليل على الصورة | `P6-02` |
| كروت البنود | `P6-03` |
| المخاطر الـ12 | 5.6 |
| الاستماع والخط الكبير والتباين | `P6-04` `P5-06` |
| اسأل عن ورقتك | `P4-18` `P6-05` |
| أضف لتقويمي | `P6-06` |
| تذكير قبل 7 أيام ويوم | `P7-02` |
| الحذف التلقائي بعد 30 أو 90 أو 365 يومًا | `P6-10` `P7-03` |
| إخفاء البيانات الشخصية | الخطوة 3 |
| الأمان من حقن التعليمات | الخطوتان 7 و8 |
| البند غير المؤكد | الخطوة 8 |
| نسبة التصحيح | `P6-14` |
| المشاركة للقراءة فقط | `P6-08` |
| محادثة المراجع | `P6-13` |
| الأدمن لا يقرأ المحتوى | `P1-04` |
| العربي والإنجليزي | `P5-11` `P1-09` |
| تصميم بشري | `P1-08` `P8-08` |

---

## 9. ربط المحاضرات بالكود (للمناقشة)

| المحاضرة | مكانها في المشروع | سؤال متوقع |
|---|---|---|
| 1 الطلب والرد و`DNS` | `api/client.js`، وتبويب `Network` | ماذا يحدث من كتابة الرابط حتى ظهور الصفحة؟ |
| 2 `HTML` الدلالي و`alt` | كل ملفات `pages/` | لماذا `main` وليس `div`؟ ولماذا `lang` و`dir` على `html`؟ |
| 3 النماذج و`label` و`name` | الدخول والتسجيل و`UploadForm` | ما الفرق بين `id` و`name`؟ ولماذا `multipart/form-data` مع `Cloudinary`؟ |
| 4 أولوية `CSS` و`Flexbox` و`Grid` والاستعلامات | `styles/` وملفات تنسيق المكونات | من يكسب بين `#id` و`.class`؟ وإزاي متغيرات الوضع الغامق بتشتغل؟ |
| 5 `JS` والأحداث و`preventDefault` | `validators.js` والنماذج و`i18n/index.js` | ما الفرق بين `==` و`===`؟ وإزاي `t()` بتلاقي المفتاح؟ |
| 6 `HTTP` و`JSON` و`fetch` | `api/client.js` | لماذا لا يرفض `fetch` عند 404؟ |
| 7 `Node` و`Express` والوحدات | `app.js` و`server.js` و`api/index.js` و`routes/` | ما ترتيب `app.js`؟ ولماذا لا يوجد `listen()` على `Vercel`؟ |
| 8 `REST` والوسائط والأخطاء | `middleware/` و`validators/` و`controllers/` | ماذا يحدث لو نسينا `next()`؟ ولماذا 202 للرفع؟ |
| 9 `MongoDB` و`Mongoose` | `models/` و`config/db.js` و`migrations/` | تضمين أم مرجع؟ وماذا عن البريد المكرر؟ ولماذا نحفظ الاتصال؟ |

في `P9-07`: بنك أسئلة مكتوب، وكل عضو يجيب كل سؤال بصوت عالٍ مرة على الأقل.

---

## 10. المخاطر وحلولها

| الخطر | الأثر | الحل |
|---|---|---|
| حد الدالة على `Vercel` 300 ثانية | قطع التحليل الطويل | 5 صفحات كحد أقصى، واستدعاء `Gemini` واحد لكل مستند، وحارس الوقت `P4-17`، والقياس في `P0-08` و`P4-19` |
| حد حجم الطلب حوالي 4.5 ميجا | فشل رفع الصور الكبيرة | رفع مباشر موقّع لـ`Cloudinary` في `P4-01` |
| المهام المجدولة المجانية: مهمتان، مرة في اليوم | لا مهام متكررة | نحتاج مهمتين يوميتين فقط، والتحليل العالق يعالجه الحذف اليومي وزر إعادة المحاولة |
| `tesseract.js` أبطأ من البرنامج الأصلي | تحليل بطيء | ملف اللغة مرفق، وإعادة استخدام العامل، والقياس بدري، والبديل قراءة بـ`Gemini` |
| النموذج ب كبير أو بطيء على الدالة | لا يعمل في الإنتاج | `CLAUSE_MODEL=off`، ونتائجه في التقرير والمقارنة |
| أول تشغيل للدالة | أول طلب بطيء | دالة صغيرة، واتصال محفوظ بالقاعدة، ومنطقة قريبة من `Atlas`، ويُقاس |
| `Atlas` مفتوح لكل العناوين | كشف القاعدة | كلمة سر عشوائية قوية، ومستخدم بأقل صلاحية، ولا رابط قاعدة في الكود |
| الخطة المجانية لـ`Gemini` قد تستخدم البيانات لتحسين خدمات `Google` | الخصوصية | إخفاء إلزامي، وموافقة صريحة، وداتا وهمية فقط في العرض |
| حدود الطلبات المجانية لـ`Gemini` | فشل تحت الضغط | استدعاء واحد لكل مستند، وإعادة محاولة بتأخير، وحد رفع لكل مستخدم |
| حدود `Ably` المجانية (6 مليون رسالة و500 مستخدم شهريًا) | توقف الوقت الحقيقي | أعلى بكثير من استخدامنا، والتقدم محفوظ في المستند فيظهر بعد التحديث |
| جودة قراءة صور الموبايل | بنود خاطئة | احتياطي `Gemini`، و«غير مؤكد»، ومراجع بشري |
| عدم توازن الفئات | نموذج ضعيف في العمل والإيجار | القوالب المعبأة في `P3-01`، وأوزان الفئات |
| النموذج ب أكبر من حد `GitHub` (100 ميجا) | فشل الـ`push` | النموذج على `Hugging Face` |
| مساحة `Atlas M0` (512 ميجا) | امتلاء القاعدة | الصور على `Cloudinary` فقط، والحذف التلقائي |
| التصميم يبان عاديًا | انطباع أضعف | قائمة الممنوعات في `design.md`، والمراجعة في `P8-08` |
| غياب صوت اللغة في بعض المتصفحات | زر «اسمع» لا يعمل | رسالة واضحة، والنص مقروء بخط كبير |
| عدم فهم الأعضاء لكود بعض | خسارة درجات المناقشة | مراجعة متبادلة للطلبات، و`P9-07`، و`P9-08` |

---

## 11. توزيع الفريق

مكتوب لأربعة أعضاء، ولو العدد أقل ندمج الأدوار المتجاورة.

| العضو | المسؤولية الأساسية | يراجع طلبات |
|---|---|---|
| 1 | السيرفر: الهيكل، والدخول، والأدوار، والإدارة، والإحصائيات، وحد الطلبات، والأمان | 2 |
| 2 | خط التحليل، والنموذجان، والتدريب، والمهام المجدولة | 1 |
| 3 | واجهة المستخدم: نظام التصميم، واللغتين، والرفع، وعرض المستند، والمواعيد، والمشاركة، وإتاحة الوصول | 4 |
| 4 | واجهة المراجع والأدمن، والرسوم، والوقت الحقيقي، و`GitHub Actions`، و`Vercel`، واختبارات `e2e` | 3 |

- الكل يشارك في: التصنيف `P3-06`، والصور `P3-14`، وتجهيز المناقشة.
- قاعدة التوازن: كل عضو يفتح طلب دمج واحدًا على الأقل كل أسبوع (تاريخ `Git` قد يغير الدرجة الفردية حتى 20%).
