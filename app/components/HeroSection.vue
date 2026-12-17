<template>
  <section class="hero">
    <h1 class="hero__title">It's more than<br />just a trip</h1>

    <form class="search">
      <div class="search__field">
        <span class="search__icon">✈</span>
        <input type="text" placeholder="From where?" />
      </div>
      <div class="search__field">
        <span class="search__icon">✈</span>
        <input type="text" placeholder="Where to?" />
      </div>
      <div class="search__field">
        <span class="search__icon">📅</span>
        <input type="text" placeholder="Depart - Return" />
      </div>
      <div class="search__field search__field--small">
        <span class="search__icon">👤</span>
        <input type="text" placeholder="1 Adult" />
      </div>
      <button type="submit" class="search__btn">Search</button>
    </form>
  </section>
</template>

<style scoped>
.hero {
  min-height: 680px;
  padding: 7rem 5% 6rem;
  text-align: center;
  background-color: #f7f8fc;
  background-image: url('~/assets/images/hero-map.png');
  background-repeat: no-repeat;
  background-position: center top;
  background-size: cover;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
}

.hero__title {
  font-size: 3rem;
  font-weight: 700;
  color: var(--color-primary);
  line-height: 1.2;
  margin-bottom: 3rem;
}

.search {
  display: flex;
  align-items: stretch;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: var(--radius);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  max-width: 960px;
  margin: 0 auto;
  overflow: hidden;
}

.search__field {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  flex: 1;
  border-right: 1px solid #e5e7eb;
  min-width: 0;
}

.search__field input {
  border: none;
  outline: none;
  width: 100%;
  font-size: 0.85rem;
  color: var(--color-text);
}

.search__field--small {
  flex: 0 0 130px;
}

.search__icon {
  font-size: 0.9rem;
  color: var(--color-muted);
}

.search__btn {
  background: var(--color-primary);
  color: #fff;
  border: none;
  padding: 0 28px;
  font-weight: 600;
  cursor: pointer;
  font-size: 0.85rem;
}
</style>