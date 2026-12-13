// What happens to a video before it counts: the app checks the link and the ad label, a person watches it, then the numbers decide.
import type { Media } from './media.ts';

/** The five reasons for a no. The creator reads them in their own language, from how.ts, in this order. */
export const RULES = ['ad', 'own', 'music', 'safe', 'fact'] as const;
export type Rule = (typeof RULES)[number];
export const RULE_NAME: Record<Rule, string> = { ad: 'No ad label', own: 'Somebody else’s video', music: 'Music without rights', safe: 'Hate, drugs or danger', fact: 'Wrong date, price or name' };

export type Seen = { id: string; code: string; name: string; cc: string; platform: string; title: string; url?: string; thumb?: string; media?: Media; views: number; at: number; demo: boolean };
export type Judged = { ok: boolean; why?: Rule; at: number; v?: Seen };

/** The words that say "this is an ad" in the captions of our nine languages. */
const AD = /(?:^|[\s#(\[])(?:ad|ads|advert|advertisement|sponsored|publicitate|reclam[aă]|reklám|hirdetés|реклама|werbung|anzeige|pubblicità|adv|publicité|pub|publi|publicidad|reklama|współpraca)(?=$|[\s#.,!?):|\]])/i;
export const saysAd = (caption: string) => AD.test(caption);
export const checks = (v: { title: string; link: boolean; read: boolean }) => [
  { ok: v.read, yes: 'The link opens', no: 'The platform did not answer' },
  { ok: saysAd(v.title), yes: 'It says it is an ad', no: 'No ad label in the caption' },
  { ok: v.link, yes: 'Their own link is in it', no: 'Posted without their own link' },
];
