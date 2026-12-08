<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import EmptyState from '../components/EmptyState.svelte';
  import { fetchProxies, fetchProxy } from '../api';
  import type { ProxySummary, ProxyServer } from '../types';

  let proxies = $state<ProxySummary[] | null>(null);
  let error = $state<string | null>(null);
  let query = $state('');
  let expanded = $state<Record<string, boolean>>({});
  let servers = $state<Record<string, ProxyServer[]>>({});
  let serverErrors = $state<Record<string, string>>({});

  $effect(() => {
    fetchProxies()
      .then((data) => (proxies = data.proxies))
      .catch((err: Error) => (error = err.message));
  });

  const filtered = $derived(
    (proxies ?? []).filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()))
  );

  function toggle(slug: string) {
    expanded[slug] = !expanded[slug];
    if (expanded[slug] && servers[slug] === undefined && serverErrors[slug] === undefined) {
      fetchProxy(slug)
        .then((data) => (servers[slug] = data.proxy.servers))
        .catch((err: Error) => (serverErrors[slug] = err.message));
    }
  }

  function safeHref(url: string): string | null {
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null;
    } catch {
      return null;
    }
  }
</script>

<PageHeader
  eyebrow="The side door"
  title="Pr0x13$"
  intro="Doorways to the wider web, organized by project."
/>

<div class="state-banner">«if a server is blocked, try another or wait for more!»</div>

<label class="field proxy-search">
  <span class="sr-only">Search proxies</span>
  <input
    type="search"
    placeholder="Search proxies…"
    bind:value={query}
    autocomplete="off"
  />
</label>

{#if error}
  <div class="state-banner state-banner--error" role="alert">
    Could not load proxies: {error}
  </div>
{:else if proxies === null}
  <p class="loading">Loading proxies…</p>
{:else if filtered.length === 0}
  <EmptyState title="No proxies matched">
    <p>Try a different search, or check back later for more!</p>
  </EmptyState>
{:else}
  <div class="proxy-list">
    {#each filtered as proxy (proxy.slug)}
      <article class="card proxy-card">
        <div class="proxy-head">
          <h2>{proxy.name}</h2>
          {#if proxy.isNew}
            <span class="badge">NEW</span>
          {/if}
          <button
            class="expand-btn"
            type="button"
            aria-expanded={!!expanded[proxy.slug]}
            onclick={() => toggle(proxy.slug)}
          >
            {expanded[proxy.slug] ? 'Hide servers' : 'Show servers'}
          </button>
        </div>

        <p class="proxy-meta">
          {proxy.serverCount} server{proxy.serverCount === 1 ? '' : 's'} configured
          {#if proxy.classicServerCount !== null}
            · Unbl0krM@n14!Classic listed {proxy.classicServerCount}
          {/if}
        </p>

        {#if expanded[proxy.slug]}
          {#if serverErrors[proxy.slug]}
            <div class="state-banner state-banner--error" role="alert">
              Could not load servers: {serverErrors[proxy.slug]}
            </div>
          {:else if servers[proxy.slug] === undefined}
            <p class="loading">Loading servers…</p>
          {:else if servers[proxy.slug].length === 0}
            <EmptyState title="No servers configured yet">
              <p>
                This proxy has not been configured with server URLs yet. «if a server is blocked,
                try another or wait for more!»
              </p>
            </EmptyState>
          {:else}
            <ul class="server-list">
              {#each servers[proxy.slug] as server, index (server.id)}
                {@const href = safeHref(server.url)}
                <li>
                  {#if href}
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      Server {index + 1} <span aria-hidden="true">↗</span>
                    </a>
                  {:else}
                    <span class="server-invalid">Server {index + 1} (invalid URL, not linked)</span>
                  {/if}
                </li>
              {/each}
            </ul>
          {/if}
        {/if}

        {#if proxy.acknowledgedTeam}
          <p class="proxy-credit">Thanks to the {proxy.acknowledgedTeam}.</p>
        {/if}
      </article>
    {/each}
  </div>
{/if}

<section class="section-gap">
  <h2>Acknowledgements</h2>
  <p class="page-intro">
    Unbl0krM@n14!Plus thanks the Ut0pi@ team, Hyp@ck3l team, Interst3ll@r team, Shuttl3 team,
    D@yDr34m X team, R@mm3rh3@d team, Sp@c3 team, and D0ge Unbl0ck3r team. Unbl0ck3d G@mez is
    credited to Tanner Voltage.
  </p>
</section>

<style>
  .proxy-search {
    max-width: 360px;
  }

  .proxy-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .proxy-head {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    flex-wrap: wrap;
  }

  .proxy-head h2 {
    margin: 0;
    font-size: 1.3rem;
  }

  .expand-btn {
    margin-left: auto;
    background: var(--md-surface-high);
    border: 1px solid var(--md-outline);
    color: var(--md-text);
    border-radius: var(--radius-pill);
    padding: 6px 16px;
    font: inherit;
    font-weight: 600;
    font-size: 0.85rem;
    cursor: pointer;
    transition: border-color var(--transition);
  }

  .expand-btn:hover {
    border-color: var(--md-primary);
  }

  .expand-btn[aria-expanded='true'] {
    border-color: var(--md-primary);
    color: var(--md-primary);
  }

  .proxy-meta {
    color: var(--md-text-secondary);
    font-size: 0.92rem;
  }

  .proxy-credit {
    color: var(--md-text-secondary);
    font-size: 0.85rem;
    margin-bottom: 0;
    border-top: 1px solid rgba(255, 255, 255, 0.06);
    padding-top: var(--space-3);
  }

  .server-list {
    list-style: none;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-bottom: var(--space-4);
  }

  .server-list a {
    display: inline-block;
    background: var(--md-surface-high);
    border: 1px solid var(--md-outline);
    border-radius: var(--radius-pill);
    padding: 6px 16px;
    font-weight: 600;
    text-decoration: none;
    transition:
      border-color var(--transition),
      background var(--transition);
  }

  .server-list a:hover {
    border-color: var(--md-primary);
    background: rgba(255, 23, 68, 0.08);
  }

  .server-invalid {
    color: var(--md-text-secondary);
    font-size: 0.9rem;
  }
</style>
