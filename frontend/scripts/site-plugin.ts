import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { runnerImport, type Connect, type Plugin, type ResolvedConfig } from 'vite';

/**
 * Builds the public pages and makes `npm run dev` and `npm run preview` answer
 * like Vercel does. The rules for addresses live only in vercel.json.
 */

interface SiteInfo {
  siteUrl: string;
  googleVerification: string;
}

/** Exports of src/site/document.tsx, which belongs to the app's TypeScript project. */
interface SiteModule {
  renderDocument(file: string, source: string, site: SiteInfo): string;
  renderRobots(siteUrl: string): string;
  renderSitemap(siteUrl: string): string;
  renderLlms(siteUrl: string): string;
}

interface VercelConfig {
  redirects: { source: string; destination: string }[];
  rewrites: { source: string; destination: string }[];
  headers: { source: string; headers: { key: string; value: string }[] }[];
}

const SITE_MODULE = '/src/site/document.tsx';

/** An address set by the owner wins. On Vercel its own production domain is the second choice. */
export function resolveSiteUrl(env: Record<string, string | undefined>): string {
  const vercelDomain = env.VERCEL_PROJECT_PRODUCTION_URL;
  const value = env.VITE_SITE_URL?.trim() || (vercelDomain ? `https://${vercelDomain}` : '');
  if (!value) return '';
  if (!/^https?:\/\/[^/?#\s]+\/*$/.test(value)) {
    throw new Error(
      `VITE_SITE_URL must be the address of the site, like https://shop.example, not "${value}"`
    );
  }
  return value.replace(/\/+$/, '');
}

/** Covers the source patterns used in vercel.json: plain text, groups and `:name`. */
const matches = (source: string, pathname: string) =>
  new RegExp(`^${source.replace(/:\w+/g, '[^/]+')}$`).test(pathname);

function vercelRules(root: string): Connect.NextHandleFunction {
  return (req, res, next) => {
    const config = JSON.parse(
      fs.readFileSync(path.join(root, 'vercel.json'), 'utf8')
    ) as VercelConfig;
    const [pathname, query] = (req.url ?? '/').split('?');
    const search = query === undefined ? '' : `?${query}`;
    const trimmed = pathname.replace(/\/+$/, '') || '/';
    const redirect =
      config.redirects.find(({ source }) => matches(source, pathname))?.destination ??
      (trimmed === pathname || trimmed.startsWith('/@') ? undefined : trimmed);
    if (redirect) {
      res.writeHead(308, { Location: redirect + search }).end();
      return;
    }
    for (const rule of config.headers) {
      if (rule.source.startsWith('/assets/') || !matches(rule.source, pathname)) continue;
      for (const { key, value } of rule.headers) res.setHeader(key, value);
    }
    const rewrite = config.rewrites.find(({ source }) => matches(source, pathname));
    if (rewrite) req.url = rewrite.destination + search;
    next();
  };
}

/** Runs after the files were tried: a page nobody has gets 404.html with status 404. */
function notFound(
  root: string,
  readPage: () => Promise<string>
): (req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction) => void {
  return (req, res, next) => {
    const file = (req.url ?? '/').split('?')[0];
    const isPage = req.headers.accept?.includes('text/html');
    if (!isPage || (file.endsWith('.html') && fs.existsSync(path.join(root, file)))) return next();
    readPage().then(
      (html) => res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }).end(html),
      next
    );
  };
}

export function sitePlugin(): Plugin {
  let config: ResolvedConfig;
  let site: SiteInfo;
  let load: () => Promise<SiteModule>;

  return {
    name: 'hisab-site',
    config: () => ({ appType: 'mpa' }),

    configResolved(resolved) {
      config = resolved;
      site = {
        siteUrl: resolveSiteUrl({ ...process.env, ...config.env }),
        googleVerification: config.env.VITE_GOOGLE_SITE_VERIFICATION?.trim() ?? '',
      };
      let built: Promise<SiteModule> | undefined;
      load = () =>
        (built ??= runnerImport<SiteModule>(path.join(config.root, SITE_MODULE), {
          root: config.root,
          configFile: false,
          logLevel: 'error',
          resolve: { alias: config.resolve.alias },
        }).then((result) => result.module));
    },

    buildStart() {
      if (config.command !== 'build') return;
      if (!site.siteUrl) {
        config.logger.warn(
          '\n[site] VITE_SITE_URL is not set. The pages are built WITHOUT canonical and language\n' +
            '[site] links, preview images and sitemap.xml. Set it in Vercel before going live.\n'
        );
      } else {
        config.logger.info(`[site] Address used in the public pages: ${site.siteUrl}`);
      }
    },

    configureServer(server) {
      load = () => server.ssrLoadModule(SITE_MODULE) as Promise<SiteModule>;
      server.middlewares.use(vercelRules(config.root));
      const textFiles: Record<string, (m: SiteModule) => string> = {
        '/robots.txt': (m) => m.renderRobots(site.siteUrl),
        '/llms.txt': (m) => m.renderLlms(site.siteUrl),
      };
      server.middlewares.use((req, res, next) => {
        const render = textFiles[req.url ?? ''];
        if (!render) return next();
        load().then((m) => {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end(render(m));
        }, next);
      });
      return () => {
        server.middlewares.use(
          notFound(config.root, () => server.transformIndexHtml('/404.html', ''))
        );
      };
    },

    configurePreviewServer(server) {
      const dist = path.resolve(config.root, config.build.outDir);
      server.middlewares.use(vercelRules(config.root));
      return () => {
        server.middlewares.use(
          notFound(dist, () => fs.promises.readFile(path.join(dist, '404.html'), 'utf8'))
        );
      };
    },

    transformIndexHtml: {
      order: 'pre',
      async handler(html, { path: page }) {
        return (await load()).renderDocument(path.posix.basename(page), html, site);
      },
    },

    async generateBundle() {
      const module = await load();
      const files: Record<string, string> = {
        'robots.txt': module.renderRobots(site.siteUrl),
        'llms.txt': module.renderLlms(site.siteUrl),
        ...(site.siteUrl ? { 'sitemap.xml': module.renderSitemap(site.siteUrl) } : {}),
      };
      for (const [fileName, source] of Object.entries(files)) {
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
  };
}
