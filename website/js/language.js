// Read saved language immediately (before DOMContentLoaded) to prevent flash
const savedLang = localStorage.getItem('language') || 'ar';
document.documentElement.setAttribute('lang', savedLang);
document.documentElement.setAttribute('dir', savedLang === 'ar' ? 'rtl' : 'ltr');

function setLanguage(lang) {
    localStorage.setItem('language', lang);
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.body.classList.toggle('rtl', lang === 'ar');

    if (typeof translations === 'undefined') {
        console.warn('Translations object not found');
        return;
    }

    // Translate all [data-t] elements
    document.querySelectorAll('[data-t]').forEach(function(el) {
        const key = el.getAttribute('data-t');
        if (translations[lang] && translations[lang][key] !== undefined) {
            el.innerHTML = translations[lang][key];
        }
    });

    // Update language toggle button label
    document.querySelectorAll('.btn-lang-text').forEach(function(span) {
        span.textContent = lang === 'en' ? 'AR' : 'EN';
    });

    // Translate placeholder text for inputs
    document.querySelectorAll('[data-t-placeholder]').forEach(function(input) {
        const key = input.getAttribute('data-t-placeholder');
        if (translations[lang] && translations[lang][key] !== undefined) {
            input.placeholder = translations[lang][key];
        }
    });

    // Sync any other language-dependent UI
    window.dispatchEvent(new CustomEvent('languageChanged', { detail: lang }));
}

function toggleLanguage() {
    const current = localStorage.getItem('language') || 'ar';
    setLanguage(current === 'en' ? 'ar' : 'en');
}

// Initial application
document.addEventListener('DOMContentLoaded', function() {
    setLanguage(localStorage.getItem('language') || 'ar');
});

// Also apply immediately if DOM is already ready
if (document.readyState === 'interactive' || document.readyState === 'complete') {
    setLanguage(localStorage.getItem('language') || 'ar');
}
