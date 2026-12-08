<script lang="ts">
  import { router } from '../router.svelte';

  type Props = {
    fallback?: string;
  };

  const { fallback = '/' }: Props = $props();
</script>

<button class="back-link" type="button" onclick={() => router.back(fallback)}>
  <span aria-hidden="true">←</span> Back
</button>
