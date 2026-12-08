<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';

  const announcements = [
    {
      date: 'January 20, 2026',
      text: 'Created style guide and started update of styles'
    },
    {
      date: 'September 25, 2025',
      text: 'We have made the news available starting now!'
    }
  ];
</script>

<PageHeader
  eyebrow="Announcements"
  title="News"
  intro="Official updates from the Unbl0krM@n14!Plus team, newest first."
/>

<ol class="news-list">
  {#each announcements as item (item.date)}
    <li class="card news-item">
      <time datetime={item.date}>{item.date}</time>
      <p>{item.text}</p>
    </li>
  {/each}
</ol>

<style>
  .news-list {
    list-style: none;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .news-item time {
    display: block;
    color: var(--md-primary);
    font-weight: 700;
    font-size: 0.88rem;
    margin-bottom: var(--space-1);
  }

  .news-item p {
    margin-bottom: 0;
  }
</style>
