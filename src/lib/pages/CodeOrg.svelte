<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import BackButton from '../components/BackButton.svelte';
  import EmptyState from '../components/EmptyState.svelte';
</script>

<BackButton fallback="/computing" />

<PageHeader
  eyebrow="Computing"
  title="Code.org Python Lab projects"
  intro="A home for Python Lab projects made by the community."
/>

<EmptyState title="No projects configured yet">
  <p>
    The original project's Python Lab page had project links that were not carried over. When real
    project URLs are provided, they will be listed here. Nothing is invented in the meantime.
  </p>
</EmptyState>
