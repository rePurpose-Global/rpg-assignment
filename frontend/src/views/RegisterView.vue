<template>
  <section class="page-card">
    <p class="eyebrow">Route ready</p>
    <h2 class="page-title">Create an account for the demo.</h2>
    <p class="page-copy">
      The layout is ready so the next pass can focus on validation, persistence, and auth responses
      instead of reshaping the UI.
    </p>

    <form class="stacked-form" @submit.prevent>
      <label class="field">
        <span>Email</span>
        <input type="email" placeholder="bard@rpg.blog" disabled />
      </label>

      <label class="field">
        <span>Password</span>
        <input type="password" placeholder="Choose a secure password" disabled />
      </label>

      <label class="field">
        <span>Confirm password</span>
        <input type="password" placeholder="Repeat your password" disabled />
      </label>

      <div class="button-row">
        <button class="primary-button" type="submit" disabled>Registration wiring next</button>
        <RouterLink class="secondary-button" to="/login">Back to login</RouterLink>
      </div>
    </form>

    <div class="inline-note">
      The assignment scope stays intentionally lean: email-based signup now, with richer account
      management deferred unless the brief asks for more.
    </div>
  </section>
</template>
