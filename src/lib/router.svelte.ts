const routes = [
  '/',
  '/proxies',
  '/games',
  '/games/webretro',
  '/roms',
  '/computing',
  '/computing/code-org',
  '/h4x',
  '/team',
  '/news',
  '/images',
  '/rules',
  '/requests',
  '/style-guide',
  '/allies'
] as const;

export type RoutePath = (typeof routes)[number];

export function isKnownRoute(path: string): boolean {
  return (routes as readonly string[]).includes(path);
}

export const navItems: { label: string; path: RoutePath }[] = [
  { label: 'Pr0x13$', path: '/proxies' },
  { label: 'G@m3$', path: '/games' },
  { label: 'Roms', path: '/roms' },
  { label: 'Computing', path: '/computing' },
  { label: 'H4x', path: '/h4x' },
  { label: 'Our Team', path: '/team' },
  { label: 'News', path: '/news' },
  { label: 'Image Dump', path: '/images' },
  { label: 'Rules', path: '/rules' },
  { label: 'Requests', path: '/requests' },
  { label: 'Style Guide', path: '/style-guide' },
  { label: 'Allies', path: '/allies' }
];

class Router {
  path = $state<string>(typeof window === 'undefined' ? '/' : window.location.pathname);

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('popstate', () => {
        this.path = window.location.pathname;
        window.scrollTo(0, 0);
      });
    }
  }

  navigate(to: string) {
    if (to === this.path) return;
    window.history.pushState({}, '', to);
    this.path = to;
    window.scrollTo(0, 0);
  }

  back(fallback: string = '/') {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      this.navigate(fallback);
    }
  }
}

export const router = new Router();
