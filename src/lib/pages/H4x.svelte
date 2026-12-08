<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import EmptyState from '../components/EmptyState.svelte';
</script>

<PageHeader
  eyebrow="Experiments"
  title="H4x"
  intro="Community tools and experiments. Nothing here runs automatically, and nothing here changes your browser settings."
/>

<div class="card-grid">
  <article class="card">
    <h2>Exthang3r</h2>
    <p>
      A text/data exchange experiment from Unbl0krM@n14!Classic. In the original project it was a
      blob of HTML and JavaScript you were told to copy and paste into a new tab.
    </p>
    <EmptyState title="Not included">
      <p>
        The original embedded code has not been carried over. Pasting unknown scripts into a tab is
        risky, so this site will only ever include it with clear, informed, explicit user action —
        and never hidden behind a button that just "works".
      </p>
    </EmptyState>
  </article>

  <article class="card">
    <h2>Rigtools</h2>
    <p>A community tool from the original project.</p>
    <EmptyState title="Not configured">
      <p>No link or content for Rigtools has been set up yet.</p>
    </EmptyState>
  </article>
</div>

<section class="section-gap">
  <div class="state-banner">
    H4x content is treated as untrusted. Unbl0krM@n14!Plus will never silently execute imported
    scripts, modify your browser, or bypass security controls.
  </div>
</section>
