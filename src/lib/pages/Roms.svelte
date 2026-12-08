<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import EmptyState from '../components/EmptyState.svelte';

  const roms = [
    '3541 - Pokemon Platinum Version (US)',
    'Pokemon - Leaf Green Version',
    'Pokemon - HeartGold Version',
    'Mario Kart DS (USA)'
  ];
</script>

<PageHeader
  eyebrow="Game files"
  title="Roms"
  intro="«You will need webretro or something similar.»"
/>

<p>
  These are titles the Unbl0krM@n14!Classic community played in the browser via webretro. This site
  does not host or link to ROM downloads. To play, you need a compatible emulator (like webretro,
  see <a href="/games/webretro">the Webretro section</a>) and legally obtained copies of the games.
</p>

{#if roms.length === 0}
  <EmptyState title="No roms listed" />
{:else}
  <ul class="rom-list">
    {#each roms as rom (rom)}
      <li class="card rom-item">{rom}</li>
    {/each}
  </ul>
{/if}

<section class="section-gap">
  <h2>How to use these</h2>
  <ol>
    <li>Get the game file legally — for example by dumping it from a cartridge you own.</li>
    <li>Open webretro (see the G@m3$ section).</li>
    <li>Load the ROM file into the emulator.</li>
    <li>Play!</li>
  </ol>
</section>

<style>
  .rom-list {
    list-style: none;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: var(--space-3);
  }

  .rom-item {
    padding: var(--space-4);
    font-weight: 600;
  }
</style>
