<script lang="ts">
  type Props = {
    title?: string;
    children?: import('svelte').Snippet;
  };

  const { title = 'Nothing here yet', children }: Props = $props();
</script>

<div class="empty-state">
  <h3>{title}</h3>
  {#if children}
    {@render children()}
  {/if}
</div>
