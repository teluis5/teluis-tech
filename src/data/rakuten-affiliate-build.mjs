import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export default function rakutenAffiliateIds() {
  const env = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
  const getId = (name) => {
    const value = env.match(new RegExp('^' + name + '=([^\\r\\n]+)', 'm'))?.[1]?.trim();
    if (!value || !/^[0-9a-f]{8}(?:\.[0-9a-f]{8}){3}$/i.test(value)) {
      throw new Error('Invalid or missing ' + name + ' in .env');
    }
    return value;
  };
  const linkId = getId('RAKUTEN_AFFILIATE_ID');
  const widgetId = getId('RAKUTEN_WIDGET_AFFILIATE_ID');
  return {
    name: 'rakuten-affiliate-ids',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const visit = (folder) => {
          for (const entry of readdirSync(folder, { withFileTypes: true })) {
            const path = join(folder, entry.name);
            if (entry.isDirectory()) visit(path);
            else if (entry.isFile() && /\.(html|json)$/i.test(entry.name)) {
              const original = readFileSync(path, 'utf8');
              const updated = original
                .replace(/(hb\.afl\.rakuten\.co\.jp\/(?:hgc|ichiba)\/)[0-9a-f]{8}(?:\.[0-9a-f]{8}){3}/gi, (_, prefix) => prefix + linkId)
                .replace(/(rakuten_affiliateId=)[0-9a-f]{8}(?:\.[0-9a-f]{8}){3}/gi, (_, prefix) => prefix + widgetId);
              if (updated !== original) writeFileSync(path, updated);
            }
          }
        };
        visit(fileURLToPath(dir));
      },
    },
  };
}
