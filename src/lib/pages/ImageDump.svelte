<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import EmptyState from '../components/EmptyState.svelte';
</script>

<PageHeader
  eyebrow="Community gallery"
  title="Image Dump"
  intro="A shared pile of images from the community."
/>

<EmptyState title="The dump is empty">
  <p>
    No images have been added yet. The gallery structure is ready — real images will appear here
    once they're actually provided.
  </p>
</EmptyState>
