<template>
  <footer class="footer">
    <div class="footer__top">
      <div class="footer__logo">Tripma</div>

      <div class="footer__cols">
        <div class="footer__col">
          <h4>About</h4>
          <a href="#">About Tripma</a>
          <a href="#">How it works</a>
          <a href="#">Careers</a>
          <a href="#">Press</a>
          <a href="#">Blog</a>
          <a href="#">Forum</a>
        </div>

        <div class="footer__col">
          <h4>Partner with us</h4>
          <a href="#">Partnership programs</a>
          <a href="#">Affiliate program</a>
          <a href="#">Connectivity partners</a>
          <a href="#">Promotions and events</a>
          <a href="#">Integrations</a>
          <a href="#">Community</a>
          <a href="#">Loyalty program</a>
        </div>

        <div class="footer__col">
          <h4>Support</h4>
          <a href="#">Help Center</a>
          <a href="#">Contact us</a>
          <a href="#">Privacy policy</a>
          <a href="#">Terms of service</a>
          <a href="#">Trust and safety</a>
          <a href="#">Accessibility</a>
        </div>

        <div class="footer__col">
          <h4>Get the app</h4>
          <a href="#">Tripma for Android</a>
          <a href="#">Tripma for iOS</a>
          <a href="#">Mobile site</a>

          <div class="footer__apps">
            <img
              src="/images/app-store-badge.png"
              alt="Download on the App Store"
              class="store-badge"
            />
            <img
              src="/images/google-play-badge.png"
              alt="Get it on Google Play"
              class="store-badge"
            />
          </div>
        </div>
      </div>
    </div>

    <div class="footer__bottom">
      <div class="footer__social">
        <a href="#" aria-label="Twitter">
          <img src="/images/icon-twitter.png" alt="Twitter" />
        </a>
        <a href="#" aria-label="Instagram">
          <img src="/images/icon-instagram.png" alt="Instagram" />
        </a>
        <a href="#" aria-label="Facebook">
          <img src="/images/icon-facebook.png" alt="Facebook" />
        </a>
      </div>
      <p>© 2020 Tripma incorporated</p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  padding: 3.5rem 5% 1.5rem;
  background: #fff;
  border-top: 1px solid #e5e7eb;
  color: #6b7280;
}

.footer__top {
  display: grid;
  grid-template-columns: 1.6fr 1fr 1.3fr 1fr 1.2fr;
  gap: 2rem;
  padding-bottom: 2.5rem;
}

.footer__logo {
  font-weight: 700;
  font-size: 1.5rem;
  color: var(--color-primary);
  line-height: 1.2;
  align-self: start;
  margin-top: -2px;
}

.footer__cols {
  display: contents;
}

.footer__col {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.footer__col h4 {
  font-size: 0.9rem;
  font-weight: 600;
  color: #3b3f5c;
  margin-bottom: 8px;
}

.footer__col a {
  text-decoration: none;
  font-size: 0.8rem;
  color: #8e90a6;
  line-height: 1.5;
}

.footer__col a:hover {
  color: var(--color-primary);
}

.footer__apps {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
}

.store-badge {
  height: 36px;
  width: auto;
  object-fit: contain;
  cursor: pointer;
}

.footer__bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
  font-size: 0.75rem;
  color: #8e90a6;
}

.footer__social {
  display: flex;
  gap: 16px;
  align-items: center;
}

.footer__social a {
  display: flex;
  align-items: center;
}

.footer__social img {
  width: 16px;
  height: 16px;
  opacity: 0.75;
}

.footer__social img:hover {
  opacity: 1;
}

@media (max-width: 900px) {
  .footer__top {
    grid-template-columns: 1fr 1fr;
  }
  .footer__logo {
    grid-column: 1 / -1;
  }
}
</style>
