<script lang="ts">
  import { navItems, router } from '../router.svelte';
  import AppLink from './AppLink.svelte';

  let menuOpen = $state(false);
  let dialogRef = $state<HTMLDivElement | null>(null);
  let menuButtonRef = $state<HTMLButtonElement | null>(null);

  function toggleMenu() {
    menuOpen = !menuOpen;
    if (menuOpen) {
      setTimeout(() => dialogRef?.querySelector('a, button')?.focus(), 0);
    }
  }

  function closeMenu() {
    menuOpen = false;
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && menuOpen) {
      menuOpen = false;
      menuButtonRef?.focus();
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

<header class="site-header">
  <div class="header-inner">
    <AppLink href="/" activeClass="logo-link">
      <span class="logo">Unbl0krM@n14<span class="logo-plus">!Plus</span></span>
    </AppLink>

    <nav class="desktop-nav" aria-label="Primary navigation">
      {#each navItems as item (item.path)}
        <AppLink href={item.path} activeClass="nav-link">{item.label}</AppLink>
      {/each}
    </nav>

    <button
      class="menu-button"
      type="button"
      bind:this={menuButtonRef}
      aria-expanded={menuOpen}
      aria-controls="mobile-drawer"
      onclick={toggleMenu}
    >
      <span class="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
      <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
    </button>
  </div>

  {#if menuOpen}
    <div class="drawer-backdrop" onclick={closeMenu} aria-hidden="true"></div>
    <div id="mobile-drawer" class="drawer" bind:this={dialogRef} role="dialog" aria-label="Site menu">
      <nav aria-label="Mobile navigation">
        {#each navItems as item (item.path)}
          <AppLink href={item.path} activeClass="drawer-link">
            <span onclick={closeMenu}>{item.label}</span>
          </AppLink>
        {/each}
      </nav>
      <p class="drawer-note">100% free. Never pay anyone for access.</p>
    </div>
  {/if}
</header>

<style>
  .site-header {
    position: sticky;
    top: 0;
    z-index: 50;
    background: rgba(9, 9, 9, 0.92);
    backdrop-filter: blur(8px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  }

  .header-inner {
    max-width: var(--content-width);
    margin: 0 auto;
    padding: var(--space-3) var(--space-4);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
  }

  .logo-link {
    text-decoration: none;
  }

  .logo {
    font-weight: 800;
    font-size: 1.15rem;
    letter-spacing: 0.02em;
    white-space: nowrap;
    color: var(--md-text);
  }

  .logo-plus {
    color: var(--md-primary);
  }

  .desktop-nav {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    justify-content: flex-end;
  }

  .desktop-nav :global(.nav-link) {
    color: var(--md-text-secondary);
    text-decoration: none;
    font-size: 0.88rem;
    font-weight: 600;
    padding: 6px 10px;
    border-radius: var(--radius-pill);
    transition:
      color var(--transition),
      background var(--transition);
  }

  .desktop-nav :global(.nav-link:hover) {
    color: var(--md-text);
    background: var(--md-surface-high);
  }

  .desktop-nav :global(.nav-link.active) {
    color: #fff;
    background: var(--md-deep-red);
  }

  .menu-button {
    display: none;
    background: var(--md-surface-high);
    border: 1px solid var(--md-outline);
    color: var(--md-text);
    border-radius: var(--radius-s);
    font-size: 1.2rem;
    line-height: 1;
    padding: 8px 12px;
    cursor: pointer;
  }

  .drawer-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    z-index: 40;
  }

  .drawer {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    width: min(320px, 85vw);
    background: var(--md-surface);
    border-left: 1px solid var(--md-outline);
    z-index: 60;
    padding: var(--space-5);
    overflow-y: auto;
    animation: drawer-in 180ms ease;
  }

  @keyframes drawer-in {
    from {
      transform: translateX(24px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  .drawer nav {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .drawer :global(.drawer-link) {
    display: block;
    color: var(--md-text);
    text-decoration: none;
    font-weight: 600;
    padding: var(--space-3);
    border-radius: var(--radius-s);
    transition: background var(--transition);
  }

  .drawer :global(.drawer-link:hover) {
    background: var(--md-surface-high);
  }

  .drawer :global(.drawer-link.active) {
    background: var(--md-deep-red);
    color: #fff;
  }

  .drawer-note {
    margin-top: var(--space-5);
    color: var(--md-text-secondary);
    font-size: 0.85rem;
  }

  @media (max-width: 900px) {
    .desktop-nav {
      display: none;
    }
    .menu-button {
      display: inline-block;
    }
  }
</style>
