window.addEventListener('DOMContentLoaded', () => {
    // Dynamically rebuild the navbar with the new premium design
    rebuildNavbar();

    const urlParams = new URLSearchParams(window.location.search);
    const page = urlParams.get('page');
    
    // 1. Handle cross-page navigation
    if (page) {
        const isIndex = window.location.pathname.endsWith('index.html') || 
                        window.location.pathname === '/' || 
                        window.location.pathname.endsWith('/') ||
                        window.location.pathname === '';

        if (isIndex) {
            if (typeof switchPage === 'function') {
                setTimeout(() => {
                    switchPage(page);
                    syncActiveLink();
                }, 100);
            }
        } else {
            window.location.href = `index.html?page=${page}`;
        }
    } else {
        // Just sync active link for non-parameter pages
        syncActiveLink();
    }

    // Click toggle for Services dropdown (touch/click support)
    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('.nav-dropdown-trigger');
        const wrapper = e.target.closest('.nav-dropdown-wrapper');
        
        if (!wrapper) {
            document.querySelectorAll('.nav-dropdown-wrapper').forEach(w => w.classList.remove('active'));
        } else if (trigger) {
            e.preventDefault();
            wrapper.classList.toggle('active');
        }
    });

    // 2. Handle User Profile UI (Global)
    updateUserProfile();
});

// Re-render the navbar dynamically on language change to ensure instant bilingual translation
window.addEventListener('languageChanged', () => {
    rebuildNavbar();
    updateUserProfile();
});

/**
 * REBUILD NAVBAR
 * Programmatically builds a premium, clean, grouped navigation structure
 * with dynamic bilingual support and real-time active state syncing.
 */
function rebuildNavbar() {
    const navLinksContainer = document.querySelector('.nav-links');
    if (!navLinksContainer) return;

    const lang = localStorage.getItem('language') || 'ar';
    
    // Get translations or fallback
    const t = (key, defaultText) => {
        if (typeof translations !== 'undefined' && translations[lang] && translations[lang][key] !== undefined) {
            return translations[lang][key];
        }
        return defaultText;
    };

    // Rebuild links with premium dropdown architecture
    navLinksContainer.innerHTML = `
        <a href="index.html" class="nav-link-pill" data-t="home">${t('home', 'Home')}</a>
        
        <div class="nav-dropdown-wrapper">
            <a href="javascript:void(0)" class="nav-link-pill nav-dropdown-trigger">
                <span data-t="services">${t('services', 'Services')}</span>
                <i class="fas fa-chevron-down dropdown-arrow"></i>
            </a>
            <div class="nav-dropdown-menu">
                <div class="dropdown-grid">
                    <a href="ai-scanner.html" class="dropdown-item">
                        <div class="dropdown-icon">🤖</div>
                        <div class="dropdown-info">
                            <div class="dropdown-title" data-t="aiScanner">${t('aiScanner', 'AI Scanner')}</div>
                            <div class="dropdown-desc" data-t="aiScannerDesc">${t('aiScannerDesc', 'Scan & get instant AI valuation')}</div>
                        </div>
                    </a>
                    <a href="sell-device.html" class="dropdown-item">
                        <div class="dropdown-icon">📱</div>
                        <div class="dropdown-info">
                            <div class="dropdown-title" data-t="sell">${t('sell', 'Sell Device')}</div>
                            <div class="dropdown-desc" data-t="sellDesc">${t('sellDesc', 'Recycle old devices for cash')}</div>
                        </div>
                    </a>
                    <a href="device-tracking.html" class="dropdown-item">
                        <div class="dropdown-icon">📦</div>
                        <div class="dropdown-info">
                            <div class="dropdown-title" data-t="trackDevice">${t('trackDevice', 'Track Device')}</div>
                            <div class="dropdown-desc" data-t="trackDeviceDesc">${t('trackDeviceDesc', "Follow device recycling stages")}</div>
                        </div>
                    </a>
                    <a href="recycling-center.html" class="dropdown-item">
                        <div class="dropdown-icon">📍</div>
                        <div class="dropdown-info">
                            <div class="dropdown-title" data-t="recycling">${t('recycling', 'Recycling Center')}</div>
                            <div class="dropdown-desc" data-t="recyclingDesc">${t('recyclingDesc', 'Find nearest drop-off hubs')}</div>
                        </div>
                    </a>
                </div>
            </div>
        </div>
        
        <a href="rewards.html" class="nav-link-pill" data-t="ecoRewards">${t('ecoRewards', 'Eco Rewards')}</a>
        <a href="company-registration.html" class="nav-link-pill" data-t="forBusiness">${t('forBusiness', 'For Business')}</a>
        <a href="about-contact.html" class="nav-link-pill" data-t="about">${t('about', 'About & Contact')}</a>
    `;

    syncActiveLink();
}

/**
 * SYNC ACTIVE LINK
 * Highlights the active link based on the page's current URL path
 */
function syncActiveLink() {
    const path = window.location.pathname;
    const links = document.querySelectorAll('.nav-links .nav-link-pill');
    const dropdownTrigger = document.querySelector('.nav-dropdown-trigger');
    const dropdownItems = document.querySelectorAll('.dropdown-item');
    
    // Reset all states
    links.forEach(link => {
        link.classList.remove('active-link');
        link.style.color = ''; 
        link.style.background = '';
        link.style.fontWeight = '';
    });
    
    dropdownItems.forEach(item => {
        item.classList.remove('active-link');
    });

    if (dropdownTrigger) {
        dropdownTrigger.classList.remove('active-link');
        dropdownTrigger.style.color = '';
        dropdownTrigger.style.background = '';
        dropdownTrigger.style.fontWeight = '';
    }

    function setActive(el) {
        el.classList.add('active-link');
        el.style.color = 'var(--g-dark, #1a2f18)';
        el.style.background = 'rgba(140, 179, 137, 0.15)';
        el.style.fontWeight = '700';
    }

    // Determine which page is current and set active link
    if (path.includes('ai-scanner.html')) {
        const item = document.querySelector('.dropdown-item[href="ai-scanner.html"]');
        if (item) item.classList.add('active-link');
        if (dropdownTrigger) setActive(dropdownTrigger);
    } else if (path.includes('sell-device.html')) {
        const item = document.querySelector('.dropdown-item[href="sell-device.html"]');
        if (item) item.classList.add('active-link');
        if (dropdownTrigger) setActive(dropdownTrigger);
    } else if (path.includes('device-tracking.html')) {
        const item = document.querySelector('.dropdown-item[href="device-tracking.html"]');
        if (item) item.classList.add('active-link');
        if (dropdownTrigger) setActive(dropdownTrigger);
    } else if (path.includes('recycling-center.html')) {
        const item = document.querySelector('.dropdown-item[href="recycling-center.html"]');
        if (item) item.classList.add('active-link');
        if (dropdownTrigger) setActive(dropdownTrigger);
    } else if (path.includes('rewards.html')) {
        const link = document.querySelector('.nav-links a[href="rewards.html"]');
        if (link) setActive(link);
    } else if (path.includes('company-registration.html')) {
        const link = document.querySelector('.nav-links a[href="company-registration.html"]');
        if (link) setActive(link);
    } else if (path.includes('about-contact.html')) {
        const link = document.querySelector('.nav-links a[href="about-contact.html"]');
        if (link) setActive(link);
    } else if (path.includes('index.html') || path.endsWith('/') || path === '') {
        const link = document.querySelector('.nav-links a[href="index.html"]');
        if (link) setActive(link);
    }
}

// Intercept switchPage calls if possible (monkey patch)
const originalSwitchPage = window.switchPage;
window.switchPage = function(id) {
    if (typeof originalSwitchPage === 'function') {
        originalSwitchPage(id);
    }
    syncActiveLink(id);
};

/**
 * MOCK DATABASE
 * For "temo" and other users as requested
 */
const mockDB = {
    users: [
        { email: 'temo@eloop.com', name: 'Temo', role: 'user' },
        { email: 'admin@eloop.com', name: 'Admin', role: 'admin' }
    ]
};

function updateUserProfile() {
    let userEmail = localStorage.getItem('userEmail');
    let userName = localStorage.getItem('userName');
    const wrapper = document.querySelector('.user-auth-wrapper');
    
    if (!wrapper) return;

    if (userEmail && !userName) {
        const user = mockDB.users.find(u => u.email === userEmail);
        if (user) userName = user.name;
    }
    
    if (userEmail) {
        const displayName = userName || userEmail.split('@')[0] || 'User';
        wrapper.innerHTML = createUserProfileHTML(displayName, userEmail);
        setupUserProfileDropdown();
    }
}

function createUserProfileHTML(displayName, userEmail) {
    const lang = localStorage.getItem('language') || 'ar';
    const t = (key, defaultText) => {
        if (typeof translations !== 'undefined' && translations[lang] && translations[lang][key] !== undefined) {
            return translations[lang][key];
        }
        return defaultText || key;
    };
    
    // Check if the logged-in user is an admin to show Admin dashboard link in dropdown
    const isAdmin = userEmail === 'admin@eloop.com'; 
    const adminLinkHTML = isAdmin ? `
        <div onclick="window.location.href='admin-dashboard.html'" style="padding: 10px 16px; cursor: pointer; display: flex; align-items: center; gap: 12px; border-radius: 10px; font-size: 0.95rem; font-weight: 600; color: #444; transition: all 0.2s;" onmouseover="this.style.background='#f0f7f0'; this.style.color='#2d4a2a'" onmouseout="this.style.background='transparent'; this.style.color='#444'">
          <i class="fas fa-shield-alt" style="color: #8cb389; font-size: 1.1rem;"></i> ${t('adminEsg', 'Admin ESG')}
        </div>
    ` : '';

    const initial = displayName.charAt(0).toUpperCase();
    return `
        <div class="user-profile-dropdown-container" style="position: relative;">
          <div class="nav-user-profile" onclick="toggleUserDropdown(event)" style="display:flex; align-items:center; gap:10px; cursor:pointer; background:rgba(140, 179, 137, 0.1); padding:6px 16px; border-radius:50px; border:1px solid rgba(140, 179, 137, 0.2); transition: all 0.3s ease;">
            <div style="width:32px; height:32px; border-radius:50%; background:linear-gradient(135deg, var(--g-primary, #8cb389), var(--g-dark, #1a2f18)); color:white; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:1rem; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
              ${initial}
            </div>
            <span class="nav-user-name" style="font-weight:700; color:var(--g-dark, #1a2f18); font-size: 0.95rem;">${displayName}</span>
            <i class="fas fa-chevron-down" style="font-size:0.75rem; color:var(--muted, #666); transition: transform 0.3s;"></i>
          </div>
          <div class="user-dropdown-menu" style="display: none; position: absolute; top: calc(100% + 12px); right: 0; background: white; border-radius: 16px; box-shadow: 0 10px 40px rgba(0,0,0,0.12); border: 1px solid rgba(0,0,0,0.05); overflow: hidden; min-width: 220px; z-index: 10000; padding: 8px;">
            <div style="padding: 12px 16px; border-bottom: 1px solid #f0f0f0; margin-bottom: 4px;">
                <p style="font-size: 0.75rem; color: #999; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 700;">${t('account', 'Account')}</p>
                <p style="font-weight: 800; color: #333; font-size: 1rem;">${displayName}</p>
            </div>
            <div onclick="window.location.href='user-profile.html'" style="padding: 10px 16px; cursor: pointer; display: flex; align-items: center; gap: 12px; border-radius: 10px; font-size: 0.95rem; font-weight: 600; color: #444; transition: all 0.2s;" onmouseover="this.style.background='#f0f7f0'; this.style.color='#2d4a2a'" onmouseout="this.style.background='transparent'; this.style.color='#444'">
              <i class="fas fa-user-circle" style="color: #8cb389; font-size: 1.1rem;"></i> ${t('dropdownMyProfile', 'My Profile')}
            </div>
            <div onclick="window.location.href='sell-device.html'" style="padding: 10px 16px; cursor: pointer; display: flex; align-items: center; gap: 12px; border-radius: 10px; font-size: 0.95rem; font-weight: 600; color: #444; transition: all 0.2s;" onmouseover="this.style.background='#f0f7f0'; this.style.color='#2d4a2a'" onmouseout="this.style.background='transparent'; this.style.color='#444'">
              <i class="fas fa-plus-circle" style="color: #8cb389; font-size: 1.1rem;"></i> ${t('dropdownSellDevice', 'Sell Device')}
            </div>
            ${adminLinkHTML}
            <div onclick="handleGlobalLogout()" style="padding: 10px 16px; cursor: pointer; display: flex; align-items: center; gap: 12px; border-radius: 10px; font-size: 0.95rem; font-weight: 600; color: #e53935; transition: all 0.2s; margin-top: 4px;" onmouseover="this.style.background='#fff1f0'" onmouseout="this.style.background='transparent'">
              <i class="fas fa-sign-out-alt" style="font-size: 1.1rem;"></i> ${t('dropdownLogout', 'Logout')}
            </div>
          </div>
        </div>
    `;
}

function toggleUserDropdown(event) {
    event.stopPropagation();
    const menu = event.currentTarget.nextElementSibling;
    const isVisible = menu.style.display === 'block';
    
    // Close all other menus
    document.querySelectorAll('.user-dropdown-menu').forEach(m => m.style.display = 'none');
    
    if (!isVisible) {
        menu.style.display = 'block';
        event.currentTarget.querySelector('i').style.transform = 'rotate(180deg)';
    } else {
        event.currentTarget.querySelector('i').style.transform = 'rotate(0deg)';
    }
}

function navigateTo(pageId) {
    window.location.href = `index.html?page=${pageId}`;
}

function setupUserProfileDropdown() {
    document.addEventListener('click', () => {
        document.querySelectorAll('.user-dropdown-menu').forEach(m => {
            m.style.display = 'none';
            const btn = m.previousElementSibling;
            if (btn && btn.querySelector('i')) btn.querySelector('i').style.transform = 'rotate(0deg)';
        });
    });
}

function handleGlobalLogout() {
    if (typeof handleLogout === 'function') {
        handleLogout();
    } else {
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userName');
        localStorage.removeItem('userLogged');
        localStorage.removeItem('selectedUserType');
    }
    window.location.href = 'index.html';
}


// Ensure the profile is updated if the storage changes (e.g. from another tab)
window.addEventListener('storage', (e) => {
    if (e.key === 'userEmail' || e.key === 'userLogged') {
        updateUserProfile();
    }
});
