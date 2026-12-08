<script lang="ts">
  import AppLink from '../components/AppLink.svelte';
  import { navItems, router } from '../router.svelte';
  import { fetchProxies } from '../api';
  import type { ProxySummary } from '../types';

  let proxies = $state<ProxySummary[] | null>(null);

  $effect(() => {
    fetchProxies()
      .then((data) => (proxies = data.proxies))
      .catch(() => (proxies = []));
  });

  const highlights = [
    {
      title: 'Pr0x13$',
      description: 'Doorways to the wider web. If a server is blocked, try another or wait for more!',
      path: '/proxies'
    },
    {
      title: 'G@m3$',
      description: 'Untitled Tank Game, Samsung Clicker, Webretro and more.',
      path: '/games'
    },
    {
      title: 'Roms',
      description: 'Game files for webretro and friends. Bring your own legally obtained copies.',
      path: '/roms'
    },
    {
      title: 'H4x',
      description: 'Exthang3r, Rigtools and other experiments.',
      path: '/h4x'
    }
  ];

  function search(event: Event) {
    const query = (event.target as HTMLInputElement).value.trim().toLowerCase();
    if (query === '') return;
    const match = navItems.find(
      (item) =>
        item.label.toLowerCase().includes(query) || item.path.slice(1).toLowerCase().includes(query)
    );
    if (match) {
      router.navigate(match.path);
    }
  }
</script>

<section class="hero">
  <p class="eyebrow">The successor to Unbl0krM@n14!Classic</p>
  <h1>Ubl0krs.<br />G@m3$.<br /><em>More.</em></h1>
  <p class="hero-copy">
    The ultim@te place to find Ubl0krs, G@m3$, and more. Pick a lane, find a favorite, and get
    going.
  </p>
  <p class="hero-free"><strong>Unbl0krM@n14!Plus is 100% free.</strong> No subscriptions, no premium
    plans, no paywalls. Ever.</p>

  <label class="hero-search">
    <span class="sr-only">Search sections</span>
    <input
      type="search"
      placeholder="Search sections (try “roms” or “news”)"
      oninput={search}
      autocomplete="off"
    />
  </label>
</section>

<div class="state-banner state-banner--warning" role="status">
  ⚠ Don't get scammed by people asking for payment to access Ublokrmania!
</div>

<section class="section-gap" aria-label="Popular sections">
  <h2>Start here</h2>
  <div class="card-grid">
    {#each highlights as item (item.path)}
      <AppLink href={item.path} activeClass="tile-link">
        <article class="card card--interactive tile">
          <h3>{item.title}</h3>
          <p>{item.description}</p>
        </article>
      </AppLink>
    {/each}
  </div>
</section>

<section class="section-gap" aria-label="All sections">
  <h2>Every corner of the site</h2>
  <ul class="index-list">
    {#each navItems as item (item.path)}
      <li>
        <AppLink href={item.path} activeClass="index-link">{item.label}</AppLink>
      </li>
    {/each}
  </ul>
</section>

<section class="section-gap" aria-label="Proxy status">
  <h2>Pr0x13$ at a glance</h2>
  {#if proxies === null}
    <p class="loading">Loading proxies…</p>
  {:else}
    <p>
      {proxies.length} prox{proxies.length === 1 ? 'y' : 'ies'} listed,
      {proxies.reduce((total, p) => total + p.serverCount, 0)} server URL(s) configured so far.
    </p>
    <AppLink href="/proxies" activeClass="btn">Browse Pr0x13$</AppLink>
  {/if}
</section>

<style>
  .hero {
    padding: var(--space-6) 0 var(--space-5);
  }

  .hero h1 {
    font-size: clamp(2.4rem, 6vw, 3.6rem);
  }

  .hero em {
    color: var(--md-primary);
    font-style: normal;
  }

  .hero-copy {
    color: var(--md-text-secondary);
    font-size: 1.1rem;
    max-width: 60ch;
  }

  .hero-free {
    color: var(--md-text);
  }

  .hero-search {
    display: block;
    max-width: 420px;
    margin-top: var(--space-4);
  }

  .tile-link {
    text-decoration: none;
    color: inherit;
    display: block;
    height: 100%;
  }

  .tile p {
    color: var(--md-text-secondary);
    margin-bottom: 0;
  }

  .index-list {
    list-style: none;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .index-list :global(.index-link) {
    display: inline-block;
    background: var(--md-surface);
    border: 1px solid var(--md-outline);
    border-radius: var(--radius-pill);
    padding: 6px 16px;
    color: var(--md-text);
    text-decoration: none;
    font-weight: 600;
    font-size: 0.92rem;
    transition:
      border-color var(--transition),
      background var(--transition);
  }

  .index-list :global(.index-link:hover) {
    border-color: var(--md-primary);
    background: var(--md-surface-high);
  }
</style>
