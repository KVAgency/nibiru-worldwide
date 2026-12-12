// Copies the server settings from this laptop to Vercel and restarts the site. Shows names, never values.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline/promises';

const read = f => (fs.existsSync(f) ? Object.fromEntries(fs.readFileSync(f, 'utf8').split(/\r?\n/).map(l => l.match(/^([A-Z_]+)=(.+)$/)).filter(Boolean).map(m => [m[1], m[2].trim().replace(/^["']|["']$/g, '')])) : {});
const here = read('.env.local'), tools = read('../lead-engine/.env');
if (!here.WEBHOOK_KEY) { here.WEBHOOK_KEY = randomBytes(18).toString('base64url'); fs.appendFileSync('.env.local', `\nWEBHOOK_KEY=${here.WEBHOOK_KEY}\n`); }
if (!here.CRON_SECRET) { here.CRON_SECRET = randomBytes(18).toString('base64url'); fs.appendFileSync('.env.local', `\nCRON_SECRET=${here.CRON_SECRET}\n`); }
if (!here.DATABASE_URL) { console.log('The database address is missing on this laptop (.env.local). Ask Claude.'); process.exit(1); }
const all = { DATABASE_URL: here.DATABASE_URL, WEBHOOK_KEY: here.WEBHOOK_KEY, YOUTUBE_API_KEY: here.YOUTUBE_API_KEY ?? tools.YOUTUBE_API_KEY, ANTHROPIC_API_KEY: here.ANTHROPIC_API_KEY, RESEND_API_KEY: here.RESEND_API_KEY, MAIL_FROM: here.MAIL_FROM, CRON_SECRET: here.CRON_SECRET, SOUNDCHARTS_ID: here.SOUNDCHARTS_ID, SOUNDCHARTS_KEY: here.SOUNDCHARTS_KEY };
// Only names go into the command line. Values travel through the pipe.
const vercel = (args, input) => spawnSync(`npx vercel ${args}`, { shell: true, encoding: 'utf8', input });
const ask = createInterface({ input: process.stdin, output: process.stdout });
while ((all.HQ_PIN ?? '').length < 4) all.HQ_PIN = (await ask.question('Choose a PIN for the team page (4 characters or more), then press Enter: ')).trim();
ask.close();
let bad = 0;
for (const [name, value] of Object.entries(all)) {
  if (!value) { console.log(`- ${name}: not on this laptop, skipped`); continue; }
  const r = vercel(`env add ${name} production --force --yes --sensitive`, value); if (r.status) bad++;
  console.log(r.status ? `x ${name}: ${(r.stderr || r.stdout).trim().split('\n').at(-1).replaceAll(value, '***')}` : `+ ${name}: online`);
}
if (bad) process.exit(1);
console.log('Restarting the site, about one minute...');
const d = spawnSync('npx vercel redeploy nibiru-worldwide.vercel.app --target production', { shell: true, stdio: 'inherit' });
console.log(d.status ? 'The restart failed. Send Claude a picture of this.' : 'Done. The site uses the real database now.');
