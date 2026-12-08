<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import EmptyState from '../components/EmptyState.svelte';
</script>

<PageHeader
  eyebrow="Friends of the site"
  title="Allies"
  intro="Partner projects of Unbl0krM@n14!."
/>

<div class="card-grid">
  <article class="card">
    <h2>G@m3rM4n14</h2>
    <p>An allied project from the Unbl0krM@n14! community.</p>
    <EmptyState title="No link configured">
      <p>A link to G@m3rM4n14 has not been set up yet.</p>
    </EmptyState>
  </article>
</div>

<p class="allies-credit">
  The Allies section is credited to <strong>Kaleb Mena</strong> and <strong>Tanner Voltage</strong>.
</p>

<style>
  .allies-credit {
    margin-top: var(--space-6);
    color: var(--md-text-secondary);
  }
</style>
