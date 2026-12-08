<script lang="ts">
  import AppLink from './AppLink.svelte';
</script>

<footer class="site-footer">
  <div class="footer-inner">
    <p class="footer-warning">
      ⚠ Don't get scammed by people asking for payment to access Ublokrmania! This site is 100%
      free.
    </p>
    <nav aria-label="Footer navigation">
      <AppLink href="/rules">Rules</AppLink>
      <AppLink href="/requests">Requests</AppLink>
      <AppLink href="/style-guide">Style Guide</AppLink>
      <AppLink href="/allies">Allies</AppLink>
    </nav>
    <p class="footer-copy">(c) 2026 Unbl0krM@n14!Plus</p>
    <p class="footer-sub">The successor to Unbl0krM@n14!Classic</p>
  </div>
</footer>

<style>
  .site-footer {
    border-top: 1px solid rgba(255, 255, 255, 0.06);
    background: var(--md-surface);
    margin-top: var(--space-8);
  }

  .footer-inner {
    max-width: var(--content-width);
    margin: 0 auto;
    padding: var(--space-6) var(--space-4);
  }

  .footer-warning {
    color: #ffb300;
    font-weight: 600;
    font-size: 0.92rem;
    margin-bottom: var(--space-4);
  }

  footer nav {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    margin-bottom: var(--space-4);
  }

  footer nav :global(a) {
    color: var(--md-text-secondary);
    text-decoration: none;
    font-size: 0.9rem;
  }

  footer nav :global(a:hover) {
    color: var(--md-text);
  }

  .footer-copy {
    font-weight: 700;
    margin-bottom: 0;
  }

  .footer-sub {
    color: var(--md-text-secondary);
    font-size: 0.85rem;
    margin-bottom: 0;
  }
</style>
