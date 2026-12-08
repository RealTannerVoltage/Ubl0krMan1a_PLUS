<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import BackButton from '../components/BackButton.svelte';
  import EmptyState from '../components/EmptyState.svelte';
</script>

<BackButton fallback="/games" />

<PageHeader
  eyebrow="Emulator"
  title="Webretro"
  intro="Webretro runs classic consoles right in your browser — but it cannot run without game files."
/>

<div class="state-banner state-banner--warning" role="status">
  «! You need roms to play this. !»
</div>

<p>
  Webretro needs ROM files (game copies) before you can play anything. See the
  <a href="/roms">Roms</a> section, and only use game files you have the legal right to use.
</p>

<section class="section-gap">
  <h2>Server options</h2>
  <div class="card-grid">
    <article class="card">
      <h3>Server 1</h3>
      <p class="server-note">H4x/proxy is required to use this.</p>
      <EmptyState title="Not configured">
        <p>No URL has been set up for this option yet.</p>
      </EmptyState>
    </article>
    <article class="card">
      <h3>Server 2</h3>
      <p class="server-note">Google Drive offline download.</p>
      <EmptyState title="Not configured">
        <p>No URL has been set up for this option yet.</p>
      </EmptyState>
    </article>
  </div>
  <p class="page-intro section-gap">
    Nothing here downloads or runs automatically. When links are configured, you will always click
    them on purpose.
  </p>
</section>

<style>
  .server-note {
    color: var(--md-text-secondary);
    font-size: 0.92rem;
  }
</style>
