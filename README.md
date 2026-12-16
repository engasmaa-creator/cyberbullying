# واعي | CyberAware — منصة التوعية والحماية من التنمر الإلكتروني

موقع توعوي ثنائي اللغة (عربي/إنجليزي) عن التنمر الإلكتروني: الأنواع الستة وإرشادات التعامل معها، دليل الحماية، نموذج بلاغ تجريبي، الحقوق الرقمية، ولوحة تحليلات.

A bilingual (Arabic/English) awareness site about cyberbullying: the six types with guidance for each, a protection guide, a demo report form, digital rights, and an analytics dashboard.

---

## طريقة التشغيل / How to run

الموقع ثابت بالكامل (HTML + CSS + JavaScript) بدون أي أدوات بناء أو إنترنت:

1. افتح ملف `index.html` بالضغط عليه مرتين، أو
2. ارفعه على أي استضافة ثابتة (GitHub Pages / Netlify / أي سيرفر).

No build step, no dependencies, no internet needed. Just open `index.html`.

---

## الملفات / Files

```
index.html            الصفحة الوحيدة (الراوتر داخلها بالـhash)
styles.css            كل التنسيقات، مع دعم RTL كامل
data-types.js         محتوى الأنواع الستة، عربي وإنجليزي
data-pages.js         محتوى الواجهة والصفحات: الرئيسية، الدليل، البلاغ، الحقوق، اللوحة
app.js                الراوتر، الرسم، الرسوم البيانية، الفورم، تبديل اللغة
README.md
```

## الصفحات / Pages

| الصفحة | الرابط |
| --- | --- |
| الرئيسية | `index.html#/home` |
| الأنواع | `index.html#/types` |
| صفحة نوع | `index.html#/type/verbal` · `harassment` · `threats` · `impersonation` · `exclusion` · `doxxing` |
| دليل الحماية | `index.html#/guide` |
| الإبلاغ | `index.html#/report` |
| الحقوق الرقمية | `index.html#/rights` |
| لوحة التحليلات | `index.html#/dashboard` |

## اللغة / Language

- زر «English / العربية» في أعلى الصفحة يبدّل اللغة ويحوّل الاتجاه (RTL/LTR) تلقائيًا، والاختيار محفوظ في المتصفح.
- لفتح الموقع بالإنجليزية مباشرة: `index.html?lang=en`

## ملاحظات مهمة / Notes

- **نموذج البلاغ تجريبي**: لا يحفظ ولا يرسل أي بيانات، ولا يتصل بأي جهة. مكتوب ذلك في الصفحة نفسها.
- **أرقام لوحة التحليلات بيانات تجريبية** أُنشئت للعرض فقط، وليست بلاغات حقيقية. لوحة Power BI الخاصة بالفريق تعتمد على مجموعة بيانات المشروع.
- **الإحصاءات في صفحات الأنواع** مأخوذة من المصادر المذكورة فقط: Pew Research Center (2022) وCyberSafeKids (2024–2025). أقسام الظاهرة في الإساءة اللفظية والتهديدات ونشر المعلومات الشخصية بدون رقم لأن المصدر لم يكن مسمّى.
- أرقام المساعدة في مصر: مكافحة جرائم المعلومات **108**، خط نجدة الطفل **16000**، نجدة الشرطة **122**.

## النشر على GitHub Pages / Publishing

1. أنشئ مستودعًا جديدًا (public) على GitHub.
2. ارفع محتويات هذا المجلد كما هي (بحيث يكون `index.html` في جذر المستودع).
3. من المستودع: Settings → Pages → Source: *Deploy from a branch* → Branch: `main` / folder: `/ (root)` → Save.
4. بعد دقيقة أو دقيقتين يصبح الموقع على `https://<username>.github.io/<repo>/`.

---

مشروع طلابي — قسم الذكاء الاصطناعي، كلية الحاسبات والذكاء الاصطناعي.
