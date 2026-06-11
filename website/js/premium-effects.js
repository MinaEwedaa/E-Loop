/**
 * E-Loop Premium UI Effects
 * Includes: Magnetic Buttons, 3D Card Tilt, Custom Interactive Cursor
 */

document.addEventListener('DOMContentLoaded', () => {
    initMagneticButtons();
    initTiltEffects();
    initPremiumCursor();
});

/**
 * MAGNETIC BUTTONS
 * Buttons that pull towards the cursor when nearby
 */
function initMagneticButtons() {
    const magneticElements = document.querySelectorAll('.btn-magnetic, .btn-user-type, .auth-back-btn, .btn-auth-submit');
    
    magneticElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            // Pull strength
            const s = 0.35; 
            el.style.transform = `translate(${x * s}px, ${y * s}px)`;
            
            // Inner text/icon secondary pull
            const content = el.querySelector('span, i, .btn-text');
            if (content) {
                content.style.transform = `translate(${x * (s * 0.5)}px, ${y * (s * 0.5)}px)`;
            }
        });
        
        el.addEventListener('mouseleave', () => {
            el.style.transform = `translate(0px, 0px)`;
            const content = el.querySelector('span, i, .btn-text');
            if (content) content.style.transform = `translate(0px, 0px)`;
        });
    });
}

/**
 * 3D TILT EFFECTS
 * Adds a subtle 3D tilt reaction to cards
 */
function initTiltEffects() {
    const tiltElements = document.querySelectorAll('.user-type-card, .auth-glass-widget');
    
    tiltElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = ((y - centerY) / centerY) * -10; // Max 10 degrees
            const rotateY = ((x - centerX) / centerX) * 10;
            
            el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        el.addEventListener('mouseleave', () => {
            el.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        });
    });
}

/**
 * PREMIUM CURSOR
 * A sleek, high-end cursor that reacts to interactive elements
 */
function initPremiumCursor() {
    const cursor = document.getElementById('cursor');
    const follower = document.getElementById('cursorFollower');
    
    if (!cursor || !follower) return;

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    let followerX = 0, followerY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    const tick = () => {
        // Smooth interpolation
        cursorX += (mouseX - cursorX) * 0.2;
        cursorY += (mouseY - cursorY) * 0.2;
        
        followerX += (mouseX - followerX) * 0.1;
        followerY += (mouseY - followerY) * 0.1;

        cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
        follower.style.transform = `translate3d(${followerX}px, ${followerY}px, 0)`;

        requestAnimationFrame(tick);
    };
    tick();

    // Hover interactions
    const interactives = document.querySelectorAll('a, button, .user-type-card, .auth-glass-widget, [onclick]');
    interactives.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('cursor-hover');
            follower.classList.add('follower-hover');
        });
        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('cursor-hover');
            follower.classList.remove('follower-hover');
        });
    });
}
