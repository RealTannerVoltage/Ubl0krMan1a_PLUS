<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import EmptyState from '../components/EmptyState.svelte';
  import AppLink from '../components/AppLink.svelte';
  import { fetchGames } from '../api';
  import type { Game } from '../types';

  let games = $state<Game[] | null>(null);
  let error = $state<string | null>(null);
  let query = $state('');

  $effect(() => {
    fetchGames()
      .then((data) => (games = data.games))
      .catch((err: Error) => (error = err.message));
  });

  const filtered = $derived(
    (games ?? []).filter(
      (g) =>
        g.name.toLowerCase().includes(query.trim().toLowerCase()) ||
        g.description.toLowerCase().includes(query.trim().toLowerCase())
    )
  );
</script>

<PageHeader
  eyebrow="The shelf"
  title="G@m3$"
  intro="Games from Unbl0krM@n14!Classic, plus anything new we add later."
/>

<label class="field game-search">
  <span class="sr-only">Search games</span>
  <input type="search" placeholder="Search g@m3$…" bind:value={query} autocomplete="off" />
</label>

{#if error}
  <div class="state-banner state-banner--error" role="alert">Could not load games: {error}</div>
{:else if games === null}
  <p class="loading">Loading games…</p>
{:else if filtered.length === 0}
  <EmptyState title="No games matched">
    <p>Try a different search.</p>
  </EmptyState>
{:else}
  <div class="card-grid">
    {#each filtered as game (game.slug)}
      <article class="card game-card">
        <h2>{game.name}</h2>
        <p class="game-desc">{game.description}</p>
        {#if game.slug === 'webretro'}
          <AppLink href="/games/webretro" activeClass="btn">Open Webretro</AppLink>
        {:else if game.url}
          <a class="btn" href={game.url} target="_blank" rel="noopener noreferrer">
            Play now <span aria-hidden="true">↗</span>
          </a>
        {:else}
          <span class="not-configured" title="No game URL has been configured yet">
            Not configured yet
          </span>
        {/if}
      </article>
    {/each}
  </div>
{/if}

<style>
  .game-search {
    max-width: 360px;
  }

  .game-card {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .game-card h2 {
    margin: 0;
    font-size: 1.25rem;
  }

  .game-desc {
    color: var(--md-text-secondary);
    flex: 1;
  }

  .not-configured {
    display: inline-block;
    color: var(--md-text-secondary);
    border: 1px dashed var(--md-outline);
    border-radius: var(--radius-pill);
    padding: 6px 16px;
    font-size: 0.88rem;
  }
</style>
