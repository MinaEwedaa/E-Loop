/**
 * FOOTER UNIFIED SYSTEM
 * Injects a localized, consistent footer into all pages.
 */
document.addEventListener('DOMContentLoaded', () => {
    renderGlobalFooter();
});

function renderGlobalFooter() {
    const footerContainer = document.querySelector('footer.footer');
    if (!footerContainer) return;

    footerContainer.innerHTML = `
    <div class="footer-top">
      <div>
        <div class="footer-brand-logo">
          <div class="logo-icon" style="width:28px;height:28px;font-size:.9rem;">♻️</div> e-loop
        </div>
        <p class="footer-brand-desc" data-t="footerDesc">Egypt's first AI-powered e-waste management platform — connecting users with certified recycling companies for a greener tomorrow.</p>
        <div class="footer-social">
          <a href="https://www.facebook.com/share/17VopqeTha/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" class="soc-btn"><i class="fab fa-facebook-f"></i></a>
          <a href="https://x.com/eloop62735" target="_blank" rel="noopener noreferrer" class="soc-btn">𝕏</a>
          <a href="https://www.instagram.com/eloop.platform?igsh=MThiNTJta2doZXE3" target="_blank" rel="noopener noreferrer" class="soc-btn"><i class="fab fa-instagram"></i></a>
        </div>
      </div>
      <div class="footer-col">
        <h4 data-t="platform">Platform</h4>
        <ul>
          <li><a href="index.html?page=landing" data-t="howLabel">How It Works</a></li>
          <li><a href="sell-device.html" data-t="smartPricing">AI Pricing</a></li>
          <li><a href="recycling-center.html" data-t="recycling">Drop-off Map</a></li>
          <li><a href="index.html?page=landing" data-t="earnRewards">Rewards</a></li>
          <li><a href="device-tracking.html" data-t="orderTracking">Order Tracking</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4 data-t="company">Company</h4>
        <ul>
          <li><a href="about-contact.html" data-t="aboutEloop">About E-Loop</a></li>
          <li><a href="index.html?page=landing" data-t="ourPartners">Our Partners</a></li>
          <li><a href="index.html?page=landing" data-t="careers">Careers</a></li>
          <li><a href="index.html?page=landing" data-t="pressMedia">Press & Media</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4 data-t="support">Support</h4>
        <ul>
          <li><a href="about-contact.html" data-t="helpCenter">Help Center</a></li>
          <li><a href="about-contact.html" data-t="about">Contact Us</a></li>
          <li><a href="index.html?page=landing" data-t="privacyPolicy">Privacy Policy</a></li>
          <li><a href="index.html?page=landing" data-t="termsOfUse">Terms of Use</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© 2026 E-Loop</p>
      <p data-t="madeWith">Made with 💚 for a greener Egypt</p>
    </div>
    `;

    // Re-apply translations if the language system is loaded
    if (typeof setLanguage === 'function') {
        const currentLang = localStorage.getItem('language') || 'ar';
        setLanguage(currentLang);
    }
}
