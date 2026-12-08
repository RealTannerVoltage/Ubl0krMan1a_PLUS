<script lang="ts">
  import { navItems, router } from '../router.svelte';
</script>

<div class="notfound">
  <p class="eyebrow">Error 404</p>
  <h1>This corner doesn't exist</h1>
  <p class="page-intro">
    The page you were looking for isn't here. Maybe it moved, maybe it never existed — either way,
    nothing exploded.
  </p>
  <button class="btn" type="button" onclick={() => router.back('/')}>Go back</button>

  <h2 class="section-gap">Or try one of these:</h2>
  <ul class="nf-list">
    {#each navItems as item (item.path)}
      <li><a href={item.path} onclick={(e) => { e.preventDefault(); router.navigate(item.path); }}>{item.label}</a></li>
    {/each}
  </ul>
</div>

<style>
  .notfound {
    padding: var(--space-7) 0;
    text-align: center;
  }

  .nf-list {
    list-style: none;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    justify-content: center;
  }

  .nf-list a {
    color: var(--md-primary);
    font-weight: 600;
    text-decoration: none;
  }

  .nf-list a:hover {
    text-decoration: underline;
  }
</style>
