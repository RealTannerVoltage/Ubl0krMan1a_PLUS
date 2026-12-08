<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';

  const rules = [
    'Do not cuss (f-words, s-words, n-words etc.) EVER.',
    'Do not remove/change anything existent without permission.',
    'Do not add badges that you don\'t own to your profile.',
    'Do not add emojis to your name AT ALL unless they\'re your badges.',
    'Do not bomb “Ally Documents”.'
  ];
</script>

<PageHeader
  eyebrow="The law of the land"
  title="Rules"
  intro="The original rules, kept exactly as they were."
/>

<ol class="rules-list">
  {#each rules as rule, index (index)}
    <li class="card rule-item">
      <span class="rule-number" aria-hidden="true">{index + 1}</span>
      <p>{rule}</p>
    </li>
  {/each}
</ol>

<p class="rules-credit">Rules made by <strong>Kaleb Mena</strong> and <strong>Tanner Voltage</strong>.</p>

<style>
  .rules-list {
    list-style: none;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    counter-reset: none;
  }

  .rule-item {
    display: flex;
    align-items: flex-start;
    gap: var(--space-4);
  }

  .rule-number {
    flex-shrink: 0;
    width: 34px;
    height: 34px;
    display: grid;
    place-items: center;
    background: var(--md-deep-red);
    color: #fff;
    font-weight: 800;
    border-radius: var(--radius-pill);
  }

  .rule-item p {
    margin: 0;
    align-self: center;
  }

  .rules-credit {
    margin-top: var(--space-5);
    color: var(--md-text-secondary);
  }
</style>
