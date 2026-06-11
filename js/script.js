// App State for Mock Interactions
let userStats = {
    points: 0,
    items: 0,
    co2: 0
};

document.addEventListener('DOMContentLoaded', () => {
    // Register Service Worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js')
                .then(reg => console.log('Service Worker Registered!', reg))
                .catch(err => console.log('Service Worker registration failed:', err));
        });
    }

    // Initial routing logic - start at splash
    initRouter();
    setupInteractions();
    updateUIStats();
});

function initRouter() {
    // Show splash screen initially for 2 seconds, then go to login
    setTimeout(() => {
        navigateTo('login', null, false); // Don't animate splash out
    }, 2000);

    // Setup bottom nav clicks
    const navItems = document.querySelectorAll('.bottom-nav .nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function (e) {
            // Remove active from all
            navItems.forEach(nav => nav.classList.remove('active'));
            // Add active to clicked
            this.classList.add('active');
        });
    });

    // Prevent default form submission on login
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            navigateTo('home');
        });
    }
}

function setupInteractions() {
    // Sell Now button in AI screen
    const sellBtn = document.querySelector('#screen-ai .btn-primary.dark');
    if (sellBtn) {
        sellBtn.addEventListener('click', () => {
            handleRecycleSuccess('Device sold for EGP 450! 💰');
        });
    }

    // Get Discount button
    const discountBtn = document.querySelector('#screen-ai .btn-secondary');
    if (discountBtn) {
        discountBtn.addEventListener('click', () => {
            handleRecycleSuccess('Voucher generated! Check your email. 🎫');
        });
    }
}

function handleRecycleSuccess(message) {
    // Update stats
    userStats.points += 50;
    userStats.items += 1;
    userStats.co2 += 2.5;

    alert(message);
    updateUIStats();
    navigateTo('impact');
}

function updateUIStats() {
    // Update Home Stats
    const homeStats = document.querySelectorAll('.stat-value');
    if (homeStats.length >= 3) {
        homeStats[0].textContent = userStats.points;
        homeStats[1].textContent = userStats.items;
        homeStats[2].textContent = `${userStats.co2} kg`;
    }

    // Update Profile Stats
    const profilePoints = document.querySelector('.p-stat h4');
    const profileItems = document.querySelectorAll('.p-stat h4')[1];
    if (profilePoints) profilePoints.textContent = userStats.points;
    if (profileItems) profileItems.textContent = userStats.items;

    // Update Impact Stats
    const impactCo2 = document.querySelector('.impact-card.primary-gradient h3');
    const impactItems = document.querySelector('.impact-card.bg-white h3');
    if (impactCo2) impactCo2.textContent = `${userStats.co2} kg`;
    if (impactItems) impactItems.textContent = userStats.items;

    // Remove empty state if history exists
    const emptyState = document.querySelector('.empty-state');
    if (userStats.items > 0 && emptyState) {
        emptyState.innerHTML = `
            <div style="text-align:left; padding:10px;">
                <div style="display:flex; justify-content:space-between; margin-bottom:10px; border-bottom:1px solid #eee; padding-bottom:5px;">
                    <span>Smartphone XL</span>
                    <span style="color:var(--color-primary-dark)">+50 pts</span>
                </div>
            </div>
        `;
    }
}

// Simple state management for screens
window.navigateTo = function (screenId, event = null, animate = true) {
    if (event) event.preventDefault();

    const screens = document.querySelectorAll('.screen');
    const targetScreen = document.getElementById(`screen-${screenId}`);

    if (!targetScreen) return;

    // Hide all screens
    screens.forEach(screen => {
        if (screen.classList.contains('active')) {
            screen.style.opacity = '0';
            screen.style.transform = 'translateX(-20px)'; // Slide left
            setTimeout(() => {
                screen.classList.remove('active');
                // Reset transform for next time it appears
                screen.style.transform = 'translateX(20px)';
            }, 300); // match CSS transition
        }
    });

    // Show target screen
    setTimeout(() => {
        targetScreen.classList.add('active');
        // Force reflow
        void targetScreen.offsetWidth;
        targetScreen.style.opacity = '1';
        targetScreen.style.transform = 'translateX(0)';

        // Update bottom nav state if needed
        updateNav(screenId);

        // Scan Simulation Delay
        if (screenId === 'scan') {
            setTimeout(() => {
                if (document.getElementById('screen-scan').classList.contains('active')) {
                    // Set a random price for the AI estimation
                    const randomPrice = Math.floor(Math.random() * 500) + 100;
                    const priceElement = document.querySelector('.est-amount');
                    if (priceElement) priceElement.textContent = `EGP ${randomPrice}`;
                    
                    navigateTo('ai');
                }
            }, 3000); // Wait 3 seconds then route to AI estimation
        }
    }, animate ? 300 : 0);
};

function updateNav(screenId) {
    const navItems = document.querySelectorAll('.bottom-nav .nav-item');
    navItems.forEach(nav => nav.classList.remove('active'));

    // Map screen to nav icon index
    if (screenId === 'home') navItems[0].classList.add('active');
    else if (screenId === 'categories') navItems[1].classList.add('active');
    else if (screenId === 'scan' || screenId === 'ai') navItems[2].classList.add('active');
    else if (screenId === 'impact') navItems[3].classList.add('active');
    else if (screenId === 'profile') navItems[4].classList.add('active');
}
