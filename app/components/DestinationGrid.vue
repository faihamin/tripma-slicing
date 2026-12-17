<template>
  <section class="deals">
    <div class="deals__header">
      <h2 class="deals__title">Find your next adventure with these <span>flight deals</span></h2>
      <a href="#" class="deals__all">All →</a>
    </div>

    <div class="deals__grid">
      <article class="deal-card">
        <div class="deal-card__img deal-card__img--shanghai"></div>
        <div class="deal-card__body">
          <div class="deal-card__row">
            <h3>The Bund, <span>Shanghai</span></h3>
            <strong>$598</strong>
          </div>
          <p>China's most international city</p>
        </div>
      </article>

      <article class="deal-card">
        <div class="deal-card__img deal-card__img--sydney"></div>
        <div class="deal-card__body">
          <div class="deal-card__row">
            <h3>Sydney Opera House, <span>Sydney</span></h3>
            <strong>$981</strong>
          </div>
          <p>Take a stroll along the famous harbor</p>
        </div>
      </article>

      <article class="deal-card">
        <div class="deal-card__img deal-card__img--kyoto"></div>
        <div class="deal-card__body">
          <div class="deal-card__row">
            <h3>Kōdaiji Temple, <span>Kyoto</span></h3>
            <strong>$633</strong>
          </div>
          <p>Step back in time in the Gion district</p>
        </div>
      </article>

      <article class="deal-card deal-card--wide">
        <div class="deal-card__img deal-card__img--kenya"></div>
        <div class="deal-card__body">
          <div class="deal-card__row">
            <h3>Tsavo East National Park, <span>Kenya</span></h3>
            <strong>$1,248</strong>
          </div>
          <p>Named after the Tsavo River, and opened in April 1984, Tsavo East National Park is one of the oldest parks in Kenya. It is located in the semi-arid Taru Desert.</p>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.deals {
  padding: 3rem 5%;
}

.deals__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.deals__title {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--color-text);
}

.deals__title span {
  color: var(--color-primary);
}

.deals__all {
  color: var(--color-muted);
  text-decoration: none;
  font-size: 0.9rem;
}

.deals__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.deal-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.deal-card--wide {
  grid-column: 1 / -1;
}

.deal-card__img {
  height: 220px;
  background-size: cover;
  background-position: center;
  background-color: #d9dbe9;
}

.deal-card--wide .deal-card__img {
  height: 260px;
}

.deal-card__body {
  padding: 12px 16px;
}

.deal-card__row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.deal-card__row h3 {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-text);
}

.deal-card__row h3 span {
  color: var(--color-primary);
}

.deal-card__row strong {
  font-size: 0.9rem;
  color: var(--color-text);
}

.deal-card__body p {
  font-size: 0.75rem;
  color: var(--color-muted);
  line-height: 1.5;
}

/* ganti dengan gambar asli */
.deal-card__img--shanghai { background-image: url('/images/deals-shanghai.jpg'); }
.deal-card__img--sydney { background-image: url('/images/deals-sydney.jpg'); }
.deal-card__img--kyoto { background-image: url('/images/deals-kyoto.jpg'); }
.deal-card__img--kenya { background-image: url('/images/deals-kenya.jpg'); }
</style>
