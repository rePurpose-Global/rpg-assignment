<template>
  <section class="page-card">
    <p class="eyebrow">Route ready</p>
    <h2 class="page-title">Log in to the publishing desk.</h2>
    <p class="page-copy">
      This screen is now part of the real app flow. Next we will connect it to GraphQL, persist a
      JWT, and unlock the authenticated post workspace.
    </p>

    <form class="stacked-form" @submit.prevent>
      <label class="field">
        <span>Email</span>
        <input type="email" placeholder="mage@rpg.blog" disabled />
      </label>

      <label class="field">
        <span>Password</span>
        <input type="password" placeholder="Enter your password" disabled />
      </label>

      <div class="button-row">
        <button class="primary-button" type="submit" disabled>API wiring next</button>
        <RouterLink class="secondary-button" to="/register">Open registration</RouterLink>
      </div>
    </form>

    <p class="support-copy">
      Authentication behavior is not connected yet. This baseline gives us the final screen shape
      before the real auth flow lands.
    </p>
  </section>
</template>
