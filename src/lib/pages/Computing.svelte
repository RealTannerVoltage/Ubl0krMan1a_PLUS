<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import AppLink from '../components/AppLink.svelte';
  import EmptyState from '../components/EmptyState.svelte';
</script>

<PageHeader
  eyebrow="Learn & build"
  title="Computing"
  intro="Programming resources and experiments from the Unbl0krM@n14! community."
/>

<div class="card-grid">
  <article class="card">
    <h2>Code.org Python Lab projects</h2>
    <p>
      Projects made in Code.org's Python Lab. The original project had its own page for these.
    </p>
    <AppLink href="/computing/code-org" activeClass="btn">Open projects page</AppLink>
  </article>

  <article class="card">
    <h2>voltage!script interpreter</h2>
    <p>The little scripting language experiment from the original project.</p>
    <EmptyState title="Not available yet">
      <p>
        The voltage!script interpreter has not been ported to Unbl0krM@n14!Plus yet. Nothing is
        faked here — it will show up once it actually works.
      </p>
    </EmptyState>
  </article>
</div>
