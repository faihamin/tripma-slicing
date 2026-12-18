<script setup lang="ts">
const about = ['About Tripma', 'How it works', 'Careers', 'Press', 'Blog', 'Forum']
const partners = [
  'Partnership programs', 'Affiliate program', 'Connectivity partners',
  'Promotions and events', 'Integrations', 'Community', 'Loyalty program'
]
const support = ['Help Center', 'Contact us', 'Privacy policy', 'Terms of service', 'Trust and safety', 'Accessibility']
</script>

<template>
  <footer class="app-footer">
    <div class="footer-inner">
      <div class="footer-top">
        <div class="footer-brand">
          <h3>Tripma</h3>
        </div>

        <div class="footer-col">
          <h4>About</h4>
          <a v-for="i in about" :key="i" href="#">{{ i }}</a>
        </div>

        <div class="footer-col">
          <h4>Partner with us</h4>
          <a v-for="i in partners" :key="i" href="#">{{ i }}</a>
        </div>

        <div class="footer-col">
          <h4>Support</h4>
          <a v-for="i in support" :key="i" href="#">{{ i }}</a>
        </div>

        <div class="footer-col">
          <h4>Get the app</h4>
          <a href="#">Tripma for Android</a>
          <a href="#">Tripma for iOS</a>
          <a href="#">Mobile site</a>
          <div class="store-badges">
            <a href="#" class="store-badge">
              <img src="/images/app-store-badge.png" alt="Download on the App Store" />
            </a>
            <a href="#" class="store-badge">
              <img src="/images/google-play-badge.png" alt="Get it on Google Play" />
            </a>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <div class="social-icons">
          <a href="#" aria-label="Twitter">
            <img src="/images/icon-twitter.png" alt="Twitter" />
          </a>
          <a href="#" aria-label="Facebook">
            <img src="/images/icon-facebook.png" alt="Facebook" />
          </a>
          <a href="#" aria-label="Instagram">
            <img src="/images/icon-instagram.png" alt="Instagram" />
          </a>
        </div>
        <span class="copyright">© 2020 Tripma incorporated</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  border-top: 1px solid #e5e7eb;
  padding: 3rem 5% 1.5rem;
  background: #fff;
}

.footer-inner {
  max-width: 1200px;
  margin: 0 auto;
}

.footer-top {
  display: grid;
  grid-template-columns: 1.2fr repeat(4, 1fr);
  gap: 2rem;
  margin-bottom: 2.5rem;
}

.footer-brand h3 {
  color: #605dec;
  font-size: 1.1rem;
  font-weight: 800;
}

.footer-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.footer-col h4 {
  font-size: 0.75rem;
  font-weight: 700;
  margin-bottom: 4px;
  color: #27273f;
}

.footer-col a {
  font-size: 0.7rem;
  color: #6e7491;
  text-decoration: none;
}

.footer-col a:hover {
  color: #605dec;
}

.store-badges {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 6px;
}

.store-badge img {
  height: 32px;
  width: auto;
  display: block;
}

.footer-bottom {
  border-top: 1px solid #e5e7eb;
  padding-top: 1.25rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.social-icons {
  display: flex;
  align-items: center;
  gap: 16px;
}

.social-icons img {
  width: 16px;
  height: 16px;
  object-fit: contain;
  display: block;
  opacity: 0.7;
}

.social-icons a:hover img {
  opacity: 1;
}

.copyright {
  font-size: 0.7rem;
  color: #6e7491;
}

@media (max-width: 900px) {
  .footer-top {
    grid-template-columns: 1fr 1fr;
  }
}
</style>