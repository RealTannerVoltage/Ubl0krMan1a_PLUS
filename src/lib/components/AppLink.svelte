<script lang="ts">
  import type { Snippet } from 'svelte';
  import { router } from '../router.svelte';

  type Props = {
    href: string;
    activeClass?: string;
    children?: Snippet;
  };

  const { href, activeClass = '' }: Props = $props();

  function onClick(event: MouseEvent) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    router.navigate(href);
  }
</script>

<!-- svelte-ignore a11y_invalid_attribute -->
<a
  href={href}
  onclick={onClick}
  class={router.path === href ? `active ${activeClass}` : activeClass}
  aria-current={router.path === href ? 'page' : undefined}
>
  {@render children?.()}
</a>
