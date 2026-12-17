<template>
  <header>
    <!-- Promo bar -->
    <div class="promo">
      <p>Join Tripma today and save up to 20% on your flight using code TRIPMA at checkout. Promotion valid for new users only.</p>
      <button class="promo__close">✕</button>
    </div>

    <!-- Navbar -->
    <nav class="navbar">
      <div class="navbar__logo">Tripma</div>
      <div class="navbar__menu">
        <a href="#">Flights</a>
        <a href="#">About</a>
        <a href="#">Help</a>
      </div>
      <div class="navbar__actions">
        <button class="btn btn--ghost">Sign up</button>
        <button class="btn btn--primary">Sign in</button>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.promo {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  background: var(--color-promo);
  color: #fff;
  font-size: 0.75rem;
  padding: 8px 16px;
  position: relative;
}

.promo__close {
  position: absolute;
  right: 16px;
  background: transparent;
  border: none;
  color: #fff;
  cursor: pointer;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 5%;
  background: var(--color-bg);
  border-bottom: 1px solid #e5e7eb;
}

.navbar__logo {
  font-weight: 700;
  font-size: 1.25rem;
  color: var(--color-primary);
}

.navbar__menu {
  display: flex;
  gap: 2rem;
}

.navbar__menu a {
  text-decoration: none;
  color: var(--color-text);
  font-weight: 500;
  font-size: 0.9rem;
}

.navbar__actions {
  display: flex;
  gap: 8px;
}

.btn {
  padding: 8px 16px;
  border-radius: var(--radius);
  border: none;
  cursor: pointer;
  font-weight: 500;
  font-size: 0.85rem;
}

.btn--ghost {
  background: transparent;
  color: var(--color-primary);
}

.btn--primary {
  background: var(--color-primary);
  color: #fff;
}
</style>