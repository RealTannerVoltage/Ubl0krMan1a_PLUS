<script lang="ts">
  import Header from './lib/components/Header.svelte';
  import Footer from './lib/components/Footer.svelte';
  import { router, isKnownRoute } from './lib/router.svelte';
  import Home from './lib/pages/Home.svelte';
  import Proxies from './lib/pages/Proxies.svelte';
  import Games from './lib/pages/Games.svelte';
  import Webretro from './lib/pages/Webretro.svelte';
  import Roms from './lib/pages/Roms.svelte';
  import Computing from './lib/pages/Computing.svelte';
  import CodeOrg from './lib/pages/CodeOrg.svelte';
  import H4x from './lib/pages/H4x.svelte';
  import Team from './lib/pages/Team.svelte';
  import News from './lib/pages/News.svelte';
  import ImageDump from './lib/pages/ImageDump.svelte';
  import Rules from './lib/pages/Rules.svelte';
  import Requests from './lib/pages/Requests.svelte';
  import StyleGuide from './lib/pages/StyleGuide.svelte';
  import Allies from './lib/pages/Allies.svelte';
  import NotFound from './lib/pages/NotFound.svelte';

  const path = $derived(router.path);

  function pageFor(p: string) {
    switch (p) {
      case '/':
        return Home;
      case '/proxies':
        return Proxies;
      case '/games':
        return Games;
      case '/games/webretro':
        return Webretro;
      case '/roms':
        return Roms;
      case '/computing':
        return Computing;
      case '/computing/code-org':
        return CodeOrg;
      case '/h4x':
        return H4x;
      case '/team':
        return Team;
      case '/news':
        return News;
      case '/images':
        return ImageDump;
      case '/rules':
        return Rules;
      case '/requests':
        return Requests;
      case '/style-guide':
        return StyleGuide;
      case '/allies':
        return Allies;
      default:
        return NotFound;
    }
  }

  const Page = $derived(pageFor(path));
</script>

<svelte:head>
  <title>
    {path === '/' ? 'Unbl0krM@n14!Plus' : `${path.slice(1)} / Unbl0krM@n14!Plus`}
  </title>
</svelte:head>

<Header />

<main>
  {#key path}
    <Page />
  {/key}
</main>

<Footer />
