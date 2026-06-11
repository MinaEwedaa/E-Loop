/* ─────────────────────────────────────────
   ELoop Shared Logic (JS)
   ───────────────────────────────────────── */

const translations = {
  en: {
    home: "Home",
    sell: "Sell Device",
    profile: "My Profile",
    recycling: "Recycling center",
    about: "About & Contact",
    signin: "Sign In",
    getStarted: "Get Started Free",
    heroBadge: "Egypt's First AI-Powered E-Waste Platform",
    heroTitle: "Turn Your <em>E-Waste</em><br>Into Real Value",
    heroSubtitle: "E-Loop connects you with certified recycling centers. Scan your device, get an instant AI-powered price, earn eco-points, and track every step of the journey.",
    joinMission: "Join Our Mission",
    ourImpact: "Our Impact",
    impactTitle: "Making a <em>Real Difference</em>",
    impactSub: "Every device recycled through E-Loop contributes to a cleaner, greener Egypt and a more sustainable planet.",
    wasteRecycled: "Devices Recycled",
    treesSaved: "Trees Saved",
    carbonReduction: "CO₂ Prevented",
    activeUsers: "Active Users",
    certifiedPartners: "Certified Partners",
    missionTitle: "Our Mission",
    missionText: "To revolutionize e-waste management in Egypt through AI-powered technology, creating a sustainable future while rewarding responsible recycling.",
    whyChoose: "Why Choose E-Loop?",
    smartPricing: "Smart Pricing",
    smartPricingText: "AI-powered device valuation for fair pricing",
    dataSecurity: "Data Security",
    dataSecurityText: "Complete data destruction guaranteed",
    zeroWaste: "Zero Waste",
    zeroWasteText: "100% environmentally responsible recycling",
    earnRewards: "Earn Rewards",
    earnRewardsText: "Get rewarded for every device recycled",
    meetTeam: "Meet Our Green Team",
    step1: "Scan Device",
    step2: "Device Details",
    step3: "Price Estimation",
    sellYourDevice: "<span style='color:var(--g-primary);'>Sell</span> Your Device",
    sellYourDeviceSub: "Scan your device or enter details to get instant price estimate",
    centersEgypt: "27 Certified Centers Across Egypt",
    findNearest: "Find Your <em>Nearest Recycling</em> Center",
    dropOffSub: "Drop off your e-waste at certified centers or schedule free pickup from your location",
    featuresLabel: "Platform Features",
    featuresTitle: "Everything You Need to<br><em>Recycle Smarter</em>",
    featuresSub: "A complete ecosystem for responsible e-waste management — from AI valuation to certified recycling and eco-rewards.",
    feat1Title: "AI Price Estimation",
    feat1Desc: "Our machine learning model analyzes brand, model, condition, and live market data to give you the most accurate price in seconds.",
    feat2Title: "Smart Device Scan",
    feat2Desc: "Just point your camera at your device. Our computer vision identifies it instantly — no manual entry needed.",
    feat3Title: "Drop-off Map",
    feat3Desc: "Find the nearest certified collection point or schedule a free home pickup with our network of 42+ recycling partners.",
    feat4Title: "Live Order Tracking",
    feat4Desc: "Follow your device from pickup to final recycling. Real-time updates and a digital certificate when the process completes.",
    feat5Title: "Eco-Rewards System",
    feat5Desc: "Earn eco-points for every responsible action. Redeem them for discounts, vouchers, and exclusive offers from our partners.",
    feat6Title: "Impact Dashboard",
    feat6Desc: "See your personal environmental impact — CO₂ prevented, materials recovered, and your contribution to a circular economy.",
    howLabel: "Our Process",
    howTitle: "How It <em>Works</em>",
    howStep1: "Scan & Value",
    howStep1Desc: "Scan your device with our AI or enter details to get an instant quote.",
    howStep2: "Drop-off or Pickup",
    howStep2Desc: "Choose a nearby certified center or schedule a free home pickup.",
    howStep3: "Certified Recycling",
    howStep3Desc: "Your device is safely recycled and all data is permanently destroyed.",
    howStep4: "Earn Rewards",
    howStep4Desc: "Get eco-points and cash rewards for your contribution to the planet.",
    detailsTitle: "Your Device Details",
    fillInfo: "Fill in the information.",
    deviceType: "Device Type",
    brand: "Brand",
    submitSuccess: "Your Device Details Submitted Successfully!",
    estPrice: "Estimated Price",
    acceptOffer: "✔️ Accept Offer",
    declineOffer: "❌ Decline Offer",
    continue: "Continue ➔",
    devImages: "Device Images",
    upFront: "+ Upload Front",
    upBack: "+ Upload Back",
    upAdd: "+ Additional",
    footerDesc: "Egypt's first AI-powered e-waste management platform — connecting users with certified recycling companies for a greener tomorrow.",
    platform: "Platform",
    company: "Company",
    support: "Support",
    madeWith: "Made with 💚 for a greener Egypt"
  },
  ar: {
    home: "الرئيسية",
    sell: "بيع جهاز",
    profile: "حسابي",
    recycling: "مراكز التدوير",
    about: "عنّا وتواصل معنا",
    signin: "تسجيل الدخول",
    getStarted: "ابدأ مجاناً",
    heroBadge: "أول منصة في مصر لإدارة النفايات الإلكترونية بالذكاء الاصطناعي",
    heroTitle: "حول <em>نفاياتك الإلكترونية</em><br>إلى قيمة حقيقية",
    heroSubtitle: "إي-لوب يوصلك بمراكز إعادة التدوير المعتمدة. امسح جهازك، واحصل على سعر فوري مدعوم بالذكاء الاصطناعي، واكسب نقاط بيئية، وتتبع كل خطوة في الرحلة.",
    joinMission: "انضم لمهمتنا",
    ourImpact: "تأثيرنا",
    impactTitle: "نصنع <em>فرقاً حقيقياً</em>",
    impactSub: "كل جهاز يتم إعادة تدويره من خلال إي-لوب يساهم في جعل مصر أكثر نظافة وخضرة وفي حماية كوكبنا.",
    wasteRecycled: "أجهزة تم تدويرها",
    treesSaved: "أشجار تم إنقاذها",
    carbonReduction: "ثاني أكسيد الكربون الذي تم منعه",
    activeUsers: "مستخدم نشط",
    certifiedPartners: "شركاء معتمدون",
    missionTitle: "مهمتنا",
    missionText: "إحداث ثورة في إدارة النفايات الإلكترونية في مصر من خلال التكنولوجيا المدعومة بالذكاء الاصطناعي، وخلق مستقبل مستدام مع مكافأة إعادة التدوير المسؤولة.",
    whyChoose: "لماذا تختار E-Loop؟",
    smartPricing: "تسعير ذكي",
    smartPricingText: "تقييم الأجهزة بالذكاء الاصطناعي لضمان سعر عادل",
    dataSecurity: "أمن البيانات",
    dataSecurityText: "تدمير كامل للبيانات بشكل مضمون",
    zeroWaste: "صفر نفايات",
    zeroWasteText: "إعادة تدوير مسؤولة بيئياً بنسبة 100%",
    earnRewards: "اكسب مكافآت",
    earnRewardsText: "احصل على مكافآت مقابل كل جهاز تقوم بتدويره",
    meetTeam: "تعرف على فريقنا الأخضر",
    step1: "فحص الجهاز",
    step2: "تفاصيل الجهاز",
    step3: "تقدير السعر",
    sellYourDevice: "<span style='color:var(--g-primary);'>بع</span> جهازك الآن",
    sellYourDeviceSub: "افحص جهازك أو أدخل البيانات للحصول على تقدير فوري للسعر",
    centersEgypt: "27 مركزاً معتمداً في جميع أنحاء مصر",
    findNearest: "ابحث عن <em>أقرب مركز</em> إعادة تدوير",
    dropOffSub: "سلم نفاياتك الإلكترونية في المراكز المعتمدة أو حدد موعداً للاستلام المجاني من موقعك",
    featuresLabel: "مميزات المنصة",
    featuresTitle: "كل ما تحتاجه<br><em>لإعادة تدوير أذكى</em>",
    featuresSub: "نظام متكامل لإدارة النفايات الإلكترونية بمسؤولية - من تقييم الذكاء الاصطناعي إلى التدوير المعتمد والمكافآت البيئية.",
    feat1Title: "تقدير السعر بالذكاء الاصطناعي",
    feat1Desc: "يقوم نموذجنا للتعلم الآلي بتحليل الماركة والموديل والحالة وبيانات السوق المباشرة لإعطائك السعر الأكثر دقة في ثوانٍ.",
    feat2Title: "فحص ذكي للجهاز",
    feat2Desc: "فقط وجه كاميرتك نحو جهازك. يتعرف عليه نظام الرؤية الحاسوبية لدينا فوراً - لا حاجة لإدخال يدوي.",
    feat3Title: "خريطة نقاط التسليم",
    feat3Desc: "ابحث عن أقرب نقطة تجميع معتمدة أو حدد موعداً لاستلام مجاني من المنزل مع شبكتنا التي تضم أكثر من 42 شريكاً.",
    feat4Title: "تتبع مباشر للطلب",
    feat4Desc: "تابع جهازك من وقت الاستلام وحتى إعادة التدوير النهائي. تحديثات فورية وشهادة رقمية عند اكتمال العملية.",
    feat5Title: "نظام المكافآت البيئية",
    feat5Desc: "اكسب نقاطاً بيئية مقابل كل إجراء مسؤول. استبدلها بخصومات وقسائم وعروض حصرية من شركائنا.",
    feat6Title: "لوحة تحكم التأثير",
    feat6Desc: "شاهد تأثيرك البيئي الشخصي - كمية ثاني أكسيد الكربون التي تم منعها، والمواد المستردة، ومساهمتك في الاقتصاد الدائري.",
    howLabel: "عمليتنا",
    howTitle: "كيف <em>يعمل</em> إي-لوب؟",
    howStep1: "افحص وقيم",
    howStep1Desc: "افحص جهازك بالذكاء الاصطناعي أو أدخل التفاصيل للحصول على عرض سعر فوري.",
    howStep2: "سلم أو اطلب استلام",
    howStep2Desc: "اختر مركزاً معتمداً قريباً أو حدد موعداً لاستلام مجاني من منزلك.",
    howStep3: "تدوير معتمد",
    howStep3Desc: "يتم تدوير جهازك بأمان وتدمير جميع البيانات بشكل نهائي.",
    howStep4: "اكسب مكافآت",
    howStep4Desc: "احصل على نقاط بيئية ومكافآت نقدية مقابل مساهمتك في حماية الكوكب.",
    detailsTitle: "تفاصيل جهازك",
    fillInfo: "يرجى ملء البيانات التالية.",
    deviceType: "نوع الجهاز",
    brand: "الماركة",
    submitSuccess: "تم إرسال تفاصيل جهازك بنجاح!",
    estPrice: "السعر التقديري",
    acceptOffer: "✔️ قبول العرض",
    declineOffer: "❌ رفض العرض",
    continue: "استمرار ➔",
    devImages: "صور الجهاز",
    upFront: "+ رفع الصورة الأمامية",
    upBack: "+ رفع الصورة الخلفية",
    upAdd: "+ تفاصيل إضافية",
    footerDesc: "أول منصة في مصر لإدارة النفايات الإلكترونية بالذكاء الاصطناعي - تربط المستخدمين بشركات إعادة التدوير المعتمدة لمستقبل أكثر خضرة.",
    platform: "المنصة",
    company: "الشركة",
    support: "الدعم",
    madeWith: "صنع بـ 💚 من أجل مصر أكثر خضرة"
  }
};

let currentLang = localStorage.getItem('preferredLang') || 'en';

function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('preferredLang', lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  document.querySelectorAll('[data-t]').forEach(el => {
    const key = el.getAttribute('data-t');
    if (translations[lang] && translations[lang][key]) {
      el.innerHTML = translations[lang][key];
    }
  });

  // Update button text
  document.querySelectorAll('.btn-lang-text').forEach(span => {
    span.textContent = lang === 'en' ? 'AR' : 'EN';
  });
  
  window.dispatchEvent(new Event('resize'));
}

function toggleLanguage() {
  setLanguage(currentLang === 'en' ? 'ar' : 'en');
}

// MPA switchPage: Redirects to correct directory
function switchPage(id) {
  const routes = {
    'landing': '../landing/index.html',
    'auth-page': '../auth/index.html',
    'sell-device': '../sell/index.html',
    'user-profile': '../user-profile/index.html',
    'recycling-center': '../recycling/index.html',
    'about-contact': '../about/index.html',
    'admin': '../admin/index.html'
  };

  if (routes[id]) {
    window.location.href = routes[id];
  }
}

// Notifications
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <div class="notification-content">
      <span class="notification-message">${message}</span>
      <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
    </div>
  `;
  document.body.appendChild(notification);
  setTimeout(() => { if (notification.parentElement) notification.remove(); }, 5000);
}

// Modal logic
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add('active');
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove('active');
}

// Initialize on DOM load

// Render User Profile
function renderUserProfile() {
  // Retrieve user data from localStorage (fallback to demo data)
  const user = JSON.parse(localStorage.getItem('userProfile')) || {
    name: 'Matrix',
    joined: 'March 2026',
    co2: 0.0,
    points: 0,
    trees: 0.0,
    submissions: []
  };

  // Update profile header
  const nameEl = document.getElementById('profile-name');
  if (nameEl) nameEl.textContent = `Welcome back, ${user.name}!`;

  // Update impact values
  const co2El = document.getElementById('prof-co2');
  const pointsEl = document.getElementById('prof-points');
  const treesEl = document.getElementById('prof-trees');
  if (co2El) co2El.textContent = user.co2.toFixed(1);
  if (pointsEl) pointsEl.textContent = user.points;
  if (treesEl) treesEl.textContent = user.trees.toFixed(1);

  // Populate submissions table
  const tbody = document.getElementById('userSubmissionsList');
  if (tbody) {
    tbody.innerHTML = '';
    if (user.submissions.length === 0) {
      const row = document.createElement('tr');
      const cell = document.createElement('td');
      cell.colSpan = 4;
      cell.style.textAlign = 'center';
      cell.textContent = 'No submissions yet.';
      row.appendChild(cell);
      tbody.appendChild(row);
    } else {
      user.submissions.forEach(sub => {
        const row = document.createElement('tr');
        const devCell = document.createElement('td');
        devCell.textContent = sub.device;
        const dateCell = document.createElement('td');
        dateCell.textContent = sub.date;
        const valueCell = document.createElement('td');
        valueCell.textContent = sub.value;
        const statusCell = document.createElement('td');
        const tag = document.createElement('span');
        tag.className = `status-tag ${sub.statusClass}`;
        tag.textContent = sub.status;
        statusCell.appendChild(tag);
        row.append(devCell, dateCell, valueCell, statusCell);
        tbody.appendChild(row);
      });
    }
  }
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
  setLanguage(currentLang);
  // If we are on the profile page, render it
  if (window.location.pathname.includes('user-profile')) {
    renderUserProfile();
  }
});
