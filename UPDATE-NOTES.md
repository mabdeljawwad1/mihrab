# MIHRAB — سجل التحديثات (Update v1.2.0)

هذا الإصدار يضيف 4 تحسينات رئيسية على تطبيق أندرويد تي‌في:

## 1. اختيار الدولة والمدينة من الإعدادات
- شاشة الإعدادات الآن تحتوي قسم **"الموقع"** جديد.
- اختر الدولة من قائمة منسدلة، ثم ابحث عن مدينتك بالاسم (بحث فوري عبر Open-Meteo Geocoding API، مجاني وبدون مفتاح API).
- عند اختيار مدينة، يتم حفظ إحداثياتها (خط الطول/العرض) تلقائياً وتُستخدم لحساب مواقيت الصلاة والطقس المحلي.
- ملفات جديدة: `src/services/geo.service.ts`
- تعديل: `src/context/SettingsContext.tsx` (حقل `location` جديد)، `src/hooks/usePrayerTimes.ts`، `src/features/settings/SettingsPage.tsx`

## 2. خلفية افتراضية للشاشة الرئيسية
- إذا لم يقم المستخدم برفع أو تفعيل أي صورة خلفية خاصة به، يستخدم التطبيق تلقائياً الصورة الموجودة في `public/backgrounds/mosque.jpg` كخلفية افتراضية بدل الخلفية اللونية الفارغة.
- تعديل: `src/config/mosque.ts`، `src/components/layout/Background/Background.tsx`
- لتغيير الصورة الافتراضية نفسها، استبدل ملف `public/backgrounds/mosque.jpg` بصورتك (بنفس الاسم)، أو غيّر المسار في `src/config/mosque.ts`.

## 3. درجة حرارة الطقس المحلي في الهيدر
- يظهر الآن أيقونة حالة الطقس + درجة الحرارة الحالية بجانب الساعة في أعلى الشاشة الرئيسية.
- يتم تحديث القراءة كل 15 دقيقة تلقائياً بالاعتماد على إحداثيات الموقع المختار في الإعدادات.
- ملفات جديدة: `src/services/weather.service.ts`، `src/hooks/useWeather.ts`
- تعديل: `src/components/layout/Header/Header.tsx`

## 4. توافق الشاشة الرئيسية مع شاشات 65 بوصة
- تمت إضافة نقطة فصل (breakpoint) جديدة `xl` (1920px) مخصصة لشاشات Full HD / 4K الكبيرة، بدلاً من توقف التكبير عند مقاس "lg".
- تم تكبير الخطوط والمسافات في الهيدر، بطاقات الصلاة، وبطاقة "الصلاة القادمة" عند هذا المقاس الجديد.
- تعديل: `src/theme/theme.ts`، `src/components/layout/Header/Header.tsx`، `src/components/ui/PrayerCard/PrayerCard.tsx`، `src/features/dashboard/components/PrayerTimesWidget.tsx`

---

## كيفية البناء (Build)

تم حذف مجلدات البناء القديمة (`dist`, `android/build`) لأنها لم تعد تعكس الكود الجديد. لإعادة البناء:

```bash
npm install
npm run build:android
```

سيقوم هذا الأمر تلقائياً بـ:
1. بناء تطبيق الويب (Vite build) في `dist/`
2. نسخه إلى `android/app/src/main/assets`
3. بناء ملف APK عبر Gradle

ملف الـ APK الناتج سيكون في:
`android/app/build/outputs/apk/debug/app-debug.apk`

> ملاحظة: لم يتم إجراء البناء في هذه البيئة بسبب عدم توفر اتصال بالإنترنت للوصول إلى سجل npm، لذلك يرجى تشغيل الأوامر أعلاه على جهازك.

## ملاحظات إضافية
- لا حاجة لأي مفتاح API إضافي — كل من خدمة الطقس والبحث الجغرافي تستخدم Open-Meteo المجانية.
- صلاحية `INTERNET` موجودة مسبقاً في `AndroidManifest.xml` وتكفي لجميع الطلبات الجديدة (لا حاجة لأي صلاحيات إضافية).
- إعدادات الموقع، اسم المسجد، الخلفيات، وكل الإعدادات الأخرى تُحفظ محلياً على الجهاز كما كانت سابقاً.
