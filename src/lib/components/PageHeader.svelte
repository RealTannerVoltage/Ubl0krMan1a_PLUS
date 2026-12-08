<script lang="ts">
  import type { Snippet } from 'svelte';

  type Props = {
    eyebrow?: string;
    title: string;
    intro?: string;
    children?: Snippet;
  };

  const { eyebrow, title, intro, children }: Props = $props();
</script>

<header class="page-header">
  {#if eyebrow}
    <p class="eyebrow">{eyebrow}</p>
  {/if}
  <h1 class="page-title">{title}</h1>
  {#if intro}
    <p class="page-intro">{intro}</p>
  {/if}
  {@render children?.()}
</header>
