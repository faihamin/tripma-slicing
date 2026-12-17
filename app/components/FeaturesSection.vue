<template>
  <section class="features">
    <div class="features__grid">
      <div class="feature">
        <div class="feature__icon">💎</div>
        <h3 class="feature__title">Cheap flights</h3>
        <p class="feature__desc">Compare prices from hundreds of airlines to find the best deal.</p>
      </div>
      <div class="feature">
        <div class="feature__icon">🗓</div>
        <h3 class="feature__title">Flexible booking</h3>
        <p class="feature__desc">Plans change. Change your flight dates easily with no hidden fees.</p>
      </div>
      <div class="feature">
        <div class="feature__icon">🛡</div>
        <h3 class="feature__title">Secure payment</h3>
        <p class="feature__desc">Your payment information is always encrypted and protected.</p>
      </div>
      <div class="feature">
        <div class="feature__icon">🎧</div>
        <h3 class="feature__title">24/7 support</h3>
        <p class="feature__desc">Our support team is available anytime, anywhere in the world.</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.features {
  padding: 3rem 5%;
}

.features__grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.feature__icon {
  font-size: 1.5rem;
  margin-bottom: 8px;
}

.feature__title {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 4px;
  color: var(--color-text);
}

.feature__desc {
  font-size: 0.85rem;
  color: var(--color-muted);
  line-height: 1.5;
}
</style>
