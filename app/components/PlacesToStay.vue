<template>
  <section class="places">
    <div class="places__header">
      <h2 class="places__title">Explore unique <span>places to stay</span></h2>
      <a href="#" class="places__all">All →</a>
    </div>

    <div class="places__grid">
      <article class="place-card">
        <div class="place-card__img place-card__img--maldives"></div>
        <div class="place-card__body">
          <h3>Stay among the atolls in <span>Maldives</span></h3>
          <p>From the 2nd century AD, the islands were known as the 'Money Isles' due to the abundance of cowry shells, a currency of the early ages.</p>
        </div>
      </article>

      <article class="place-card">
        <div class="place-card__img place-card__img--morocco"></div>
        <div class="place-card__body">
          <h3>Experience the Ourika Valley in <span>Morocco</span></h3>
          <p>Morocco's Hispano-Moorish architecture blends influences from Berber culture, Spain, and contemporary artistic currents in the Middle East.</p>
        </div>
      </article>

      <article class="place-card">
        <div class="place-card__img place-card__img--mongolia"></div>
        <div class="place-card__body">
          <h3>Live traditionally in <span>Mongolia</span></h3>
          <p>Traditional Mongolian yurts consists of an angled latticework of wood or bamboo for walls, ribs, and a wheel.</p>
        </div>
      </article>
    </div>

    <div class="places__cta">
      <button class="places__btn">Explore more stays</button>
    </div>
  </section>
</template>

<style scoped>
.places {
  padding: 3rem 5%;
}

.places__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.places__title {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--color-text);
}

.places__title span {
  color: #2bb673;
}

.places__all {
  color: var(--color-muted);
  text-decoration: none;
  font-size: 0.9rem;
}

.places__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.place-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.place-card__img {
  height: 220px;
  background-size: cover;
  background-position: center;
  background-color: #d9dbe9;
}

.place-card__body {
  padding: 12px 16px;
}

.place-card__body h3 {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 4px;
}

.place-card__body h3 span {
  color: #2bb673;
}

.place-card__body p {
  font-size: 0.75rem;
  color: var(--color-muted);
  line-height: 1.5;
}

.places__cta {
  display: flex;
  justify-content: center;
  margin-top: 2rem;
}

.places__btn {
  background: var(--color-primary);
  color: #fff;
  border: none;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
}

.place-card__img--maldives { background-image: url('/images/cover/places-maldives.webp'); }
.place-card__img--morocco { background-image: url('/images/cover/places-morocco.webp'); }
.place-card__img--mongolia { background-image: url('/images/cover/places-mongolia.webp'); }
</style>
