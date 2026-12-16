import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export default function rakutenAffiliateIds() {
  const env = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
  const getId = (name) => {
    const value = env.match(new RegExp('^' + name + '=([^\\r\\n]+)', 'm'))?.[1]?.trim();
    if (!value || !/^[0-9a-f]{8}(?:\.[0-9a-f]{8}){3}$/i.test(value)) {
      throw new Error('Invalid or missing ' + name + ' in .env');
    }
    return value;
  };
  // Check the build configuration without modifying issued affiliate links.
  getId('RAKUTEN_AFFILIATE_ID');
  getId('RAKUTEN_WIDGET_AFFILIATE_ID');
  return { name: 'rakuten-affiliate-ids' };
}
