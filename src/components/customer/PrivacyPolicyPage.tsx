import React from 'react';
import { ShieldCheck, Database, LockKeyhole, MessageCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { dataStore } from '../../services/dataStore';

type PolicySection = {
  title: string;
  items: string[];
};

export const PrivacyPolicyPage: React.FC = () => {
  const { lang } = useLanguage();
  const settings = dataStore.getSettings();
  const email = settings.support_email || 'bidayahome@gmail.com';
  const phone = settings.support_phone || '01509990745';

  const content = lang === 'ar'
    ? {
        eyebrow: 'الخصوصية وحماية البيانات',
        title: 'سياسة الخصوصية',
        updated: 'آخر تحديث: 16 ديسمبر 2026',
        intro: 'توضح هذه السياسة كيف تتعامل بداية هوم مع البيانات عند تصفح المتجر أو إضافة منتجات للسلة أو إرسال طلب. لا نبيع بيانات العملاء أو نستخدمها لأغراض إعلانية غير مرتبطة بخدمتنا.',
        sections: [
          { title: 'البيانات التي نجمعها', items: ['بيانات الطلب التي تدخلها بنفسك: الاسم، رقم الهاتف، المحافظة والمنطقة والعنوان والملاحظات اللازمة لتجهيز وتسليم الطلب.', 'بيانات سلة الطلب والمنتجات التي تختارها. تُحفظ السلة والمفضلة والمقارنة على جهازك لتسهيل عودتك إليها.', 'بيانات استخدام عامة مثل الصفحات والمنتجات التي تمت مشاهدتها، نوع الجهاز، مصدر الزيارة، ومعرّفات عشوائية غير مرتبطة بالاسم أو الهاتف.'] },
          { title: 'كيف نستخدم البيانات', items: ['تأكيد الطلب، التواصل بخصوصه، ترتيبه وتجهيزه وتسليمه، وخدمة ما بعد البيع.', 'تحسين المنتجات وتجربة الموقع بالاعتماد على إحصاءات مجمعة لا تتضمن اسمك أو رقم هاتفك.', 'حماية الموقع ومنع إساءة الاستخدام والوفاء بالالتزامات القانونية عند الاقتضاء.'] },
          { title: 'المشاركة والحماية', items: ['تُرسل بيانات الطلب إلى نظام إدارة الطلبات الخاص بنا، وقد نشارك الحد الأدنى اللازم مع شركة الشحن لإتمام التوصيل.', 'عند الضغط على واتساب، تنتقل المحادثة إلى واتساب وفق سياسة الخصوصية الخاصة به.', 'نستخدم أدوات قياس الاستخدام بإعدادات تمنع إرسال الاسم أو رقم الهاتف أو العنوان أو نص البحث الخام إلى التحليلات.', 'نطبق ضوابط وصول للمستخدمين الإداريين. ومع ذلك لا توجد وسيلة نقل أو تخزين إلكتروني آمنة بنسبة 100%.'] },
          { title: 'الاحتفاظ والاختيارات', items: ['نحتفظ ببيانات الطلب للمدة اللازمة لتنفيذه وخدمته والوفاء بالمتطلبات المحاسبية أو القانونية.', 'يمكنك حذف بيانات السلة أو المفضلة أو المقارنة من جهازك عبر إعدادات المتصفح أو التخزين المحلي.', 'يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها متى كان ذلك مسموحًا، عبر قنوات التواصل أدناه.'] }
        ],
        contactTitle: 'طلبات الخصوصية والتواصل',
        contactText: 'لأي سؤال أو طلب متعلق ببياناتك، تواصل مع فريق بداية هوم. يرجى استخدام رقم الهاتف الذي تم به الطلب لتأكيد الهوية قبل معالجة الطلب.',
        notice: 'باستمرارك في استخدام الموقع أو إرسال طلب، فإنك تقر بأنك قرأت هذه السياسة. قد نحدّثها عند تغير طريقة عمل الموقع أو المتطلبات القانونية.'
      }
    : {
        eyebrow: 'Privacy & data protection',
        title: 'Privacy Policy',
        updated: 'Last updated: 16 December 2026',
        intro: 'This policy explains how Bidaya Home handles data when you browse the store, add products to your cart, or place an order. We do not sell customer data or use it for unrelated advertising.',
        sections: [
          { title: 'Data we collect', items: ['Order details you provide: name, phone number, governorate, area, address, and delivery notes.', 'Cart and selected-product data. Cart, wishlist, and comparison choices are stored on your device to make them available when you return.', 'General usage data such as viewed pages and products, device type, traffic source, and random identifiers not tied to your name or phone number.'] },
          { title: 'How we use data', items: ['To confirm, prepare, deliver, and support your order.', 'To improve the store using aggregated statistics that do not include your name or phone number.', 'To secure the service, prevent misuse, and meet legal obligations where applicable.'] },
          { title: 'Sharing and security', items: ['Order data is sent to our order-management system and we may share the minimum required information with a delivery provider to complete delivery.', 'When you choose WhatsApp, your conversation is handled by WhatsApp under its own privacy policy.', 'Our analytics configuration excludes names, phone numbers, addresses, and raw search text.', 'We use access controls for administrative users, although no electronic system is completely secure.'] },
          { title: 'Retention and choices', items: ['We retain order data only as long as needed to fulfil and support the order and meet accounting or legal requirements.', 'You can clear cart, wishlist, and comparison data from your browser settings or local storage.', 'You can ask to access, correct, or delete your data where permitted by contacting us below.'] }
        ],
        contactTitle: 'Privacy requests and contact',
        contactText: 'For questions or requests about your data, contact the Bidaya Home team. Please use the phone number linked to your order so we can verify your identity before processing a request.',
        notice: 'By continuing to use the website or submitting an order, you acknowledge this policy. We may update it when the website or legal requirements change.'
      };

  return (
    <div style={{ background: 'var(--bg-main)', minHeight: '75vh', padding: '48px 0 64px' }}>
      <div className="container" style={{ maxWidth: '920px' }}>
        <header style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--primary-700)', fontWeight: 800, fontSize: '.9rem' }}><ShieldCheck size={18} />{content.eyebrow}</div>
          <h1 style={{ marginTop: '10px', fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 900 }}>{content.title}</h1>
          <p style={{ marginTop: '8px', color: 'var(--text-muted)', fontSize: '.9rem' }}>{content.updated}</p>
        </header>

        <article style={{ background: '#fff', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-xl)', padding: 'clamp(20px, 5vw, 40px)', boxShadow: 'var(--shadow-sm)' }}>
          <p style={{ fontSize: '1rem', lineHeight: 1.9, color: 'var(--text-secondary)', marginBottom: '30px' }}>{content.intro}</p>
          {content.sections.map((section, index) => (
            <section key={section.title} style={{ paddingTop: index ? '24px' : 0, marginTop: index ? '24px' : 0, borderTop: index ? '1px solid var(--border-subtle)' : undefined }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '1.2rem', fontWeight: 800, marginBottom: '12px' }}><Database size={19} color="var(--primary-700)" />{section.title}</h2>
              <ul style={{ paddingInlineStart: '22px', display: 'grid', gap: '9px', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                {section.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          ))}

          <section style={{ marginTop: '30px', padding: '20px', background: 'var(--primary-50)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--primary-100)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '1.1rem', fontWeight: 800, marginBottom: '8px' }}><LockKeyhole size={18} color="var(--primary-700)" />{content.contactTitle}</h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>{content.contactText}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '12px', fontWeight: 700, color: 'var(--primary-800)' }}>
              <a href={`mailto:${email}`}>{email}</a><a href={`tel:${phone}`} dir="ltr">{phone}</a><span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><MessageCircle size={16} />WhatsApp</span>
            </div>
          </section>
          <p style={{ marginTop: '24px', color: 'var(--text-muted)', fontSize: '.86rem', lineHeight: 1.7 }}>{content.notice}</p>
        </article>
      </div>
    </div>
  );
};
