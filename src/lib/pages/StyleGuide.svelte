<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import EmptyState from '../components/EmptyState.svelte';

  const palette = [
    { name: 'Primary red', value: '#FF1744' },
    { name: 'Deep red', value: '#B71C1C' },
    { name: 'Background', value: '#090909' },
    { name: 'Surface', value: '#171717' },
    { name: 'Elevated surface', value: '#222222' },
    { name: 'Primary text', value: '#F5F5F5' },
    { name: 'Secondary text', value: '#AAAAAA' }
  ];
</script>

<PageHeader
  eyebrow="«Here are some Design ideas played out»"
  title="Style Guide"
  intro="The visual rules of Unbl0krM@n14!Plus: Cyber Red X meets Material Design 3, dark by default."
/>

<section>
  <h2>Colors</h2>
  <div class="swatch-grid">
    {#each palette as color (color.value)}
      <div class="card swatch">
        <div class="swatch-color" style:background={color.value}></div>
        <p class="swatch-name">{color.name}</p>
        <code>{color.value}</code>
      </div>
    {/each}
  </div>
  <p class="page-intro">
    Red is the accent, not the theme. Backgrounds stay dark and calm; red marks actions, focus, and
    highlights.
  </p>
</section>

<section class="section-gap">
  <h2>Typography</h2>
  <div class="card type-card">
    <p class="type-h1">Heading 1 — clamp(2.4rem, 6vw, 3.6rem)</p>
    <p class="type-h2">Heading 2 — section titles</p>
    <p class="type-h3">Heading 3 — card titles</p>
    <p>Body text uses the system font stack for speed and readability.</p>
    <p><code>Monospace</code> is reserved for code and values.</p>
  </div>
</section>

<section class="section-gap">
  <h2>Components</h2>
  <div class="card component-demo">
    <h3>Buttons</h3>
    <div class="row">
      <button class="btn" type="button">Primary</button>
      <button class="btn btn--outlined" type="button">Outlined</button>
      <button class="btn" type="button" disabled>Disabled</button>
    </div>

    <h3>Inputs</h3>
    <div class="row column">
      <input type="text" placeholder="Text input" aria-label="Style guide text input" />
      <textarea rows="2" placeholder="Textarea" aria-label="Style guide textarea"></textarea>
    </div>

    <h3>States</h3>
    <div class="state-banner">Standard notice banner</div>
    <div class="state-banner state-banner--warning">Warning banner (like the scam warning)</div>
    <div class="state-banner state-banner--success">Success banner</div>
    <div class="state-banner state-banner--error">Error banner</div>
    <EmptyState title="Empty state">
      <p>Used when something is honest about not existing yet.</p>
    </EmptyState>
  </div>
</section>

<section class="section-gap">
  <h2>Conventions</h2>
  <ul>
    <li>Dark interface, red accents, Material 3-style rounded cards (16px radius).</li>
    <li>Subtle transitions (~160ms). Respect <code>prefers-reduced-motion</code>.</li>
    <li>Visible focus rings for keyboard users.</li>
    <li>Section names keep their Classic spelling: Pr0x13$, G@m3$, H4x…</li>
    <li>Never fake data. If a thing isn't configured, it says so.</li>
    <li>Created January 20, 2026 — «Created style guide and started update of styles».</li>
  </ul>
</section>

<style>
  .swatch-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: var(--space-3);
  }

  .swatch {
    padding: var(--space-3);
    text-align: center;
  }

  .swatch-color {
    height: 56px;
    border-radius: var(--radius-s);
    border: 1px solid rgba(255, 255, 255, 0.12);
    margin-bottom: var(--space-2);
  }

  .swatch-name {
    font-size: 0.82rem;
    font-weight: 700;
    margin-bottom: var(--space-1);
  }

  .type-h1 {
    font-size: clamp(1.9rem, 4vw, 2.8rem);
    font-weight: 700;
    line-height: 1.2;
  }

  .type-h2 {
    font-size: 1.6rem;
    font-weight: 700;
  }

  .type-h3 {
    font-size: 1.2rem;
    font-weight: 700;
  }

  .component-demo .row {
    display: flex;
    gap: var(--space-3);
    flex-wrap: wrap;
    margin-bottom: var(--space-4);
  }

  .component-demo .row.column {
    flex-direction: column;
    max-width: 380px;
  }
</style>
