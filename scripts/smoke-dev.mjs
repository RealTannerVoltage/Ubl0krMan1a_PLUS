import { unstable_dev } from 'wrangler';

const ROUTES = [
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
  '/allies',
  '/this/route/does/not/exist'
];

async function main() {
  const worker = await unstable_dev('server/index.ts', {
    configPath: 'wrangler.toml',
    port: 8799,
    persist: true,
    experimental: { disableExperimentalWarning: true },
  });

  const results = {};
  try {
    for (const route of ROUTES) {
      const res = await worker.fetch(route, {
        headers: { 'sec-fetch-mode': 'navigate' },
        redirect: 'manual',
      });
      const html = await res.text();
      results[route] = {
        status: res.status,
        isHtml: html.startsWith('<!doctype html>'),
        hasAppDiv: html.includes('id="app"'),
        hasBundle: html.includes('/assets/index-'),
      };
    }

    const index = await (await worker.fetch('/')).text();
    const js = index.match(/\/assets\/index-[\w-]+\.js/)?.[0];
    const css = index.match(/\/assets\/index-[\w-]+\.css/)?.[0];

    if (js) {
      const res = await worker.fetch(js);
      const body = await res.text();
      results['asset:' + js] = {
        status: res.status,
        contentType: res.headers.get('content-type'),
        bytes: body.length,
        mountsApp: body.includes('app'),
        hasAllRoutes: ['proxies', 'games', 'roms', 'style-guide', 'allies'].every((r) =>
          body.includes('"' + '/' + r + '"') || body.includes('/' + r)
        ),
      };
    }
    if (css) {
      const res = await worker.fetch(css);
      results['asset:' + css] = {
        status: res.status,
        contentType: res.headers.get('content-type'),
        bytes: (await res.text()).length,
      };
    }
  } finally {
    await worker.stop();
  }

  return results;
}

main()
  .then((r) => console.log('SPA_SMOKE_OK ' + JSON.stringify(r, null, 2)))
  .catch((e) => {
    console.error('SPA_SMOKE_FAIL', e);
    process.exit(1);
  });
