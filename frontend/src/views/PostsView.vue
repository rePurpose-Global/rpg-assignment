<template>
  <section class="page-card">
    <p class="eyebrow">Workspace preview</p>
    <h2 class="page-title">Plain-text posts will live here.</h2>
    <p class="page-copy">
      This route is already shaped around the assignment outcome: a simple composer, a recent feed,
      and space for live notifications.
    </p>

    <div class="split-panel">
      <div class="mini-card">
        <h3>Composer shell</h3>
        <form class="stacked-form" @submit.prevent>
          <label class="field">
            <span>Write a post</span>
            <textarea
              disabled
              placeholder="Share a plain-text update with everyone on the platform..."
            />
          </label>

          <div class="button-row">
            <button class="primary-button" type="submit" disabled>Publishing comes next</button>
          </div>
        </form>
      </div>

      <div class="mini-card">
        <h3>Feed and notifications roadmap</h3>
        <p>
          The next slices will transform this panel from static scaffolding into a live
          authenticated experience.
        </p>
        <ul>
          <li>Auth gating and current-user awareness.</li>
          <li>Persistent posts rendered newest-first.</li>
          <li>In-app notifications without a reload.</li>
        </ul>
      </div>
    </div>
  </section>
</template>
