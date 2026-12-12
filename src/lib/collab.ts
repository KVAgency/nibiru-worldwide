// An artist and the best creators for the song, country by country. Nobody is added without a yes.
import { CITIES, LANGS, type Lang } from './geo.ts';
import { STAR } from './brand.ts';
import { openIn } from './label.ts';
import { hash, rng } from './rand.ts';
import type { Creator } from './seed.ts';

export const PLANS = ['duet', 'stage', 'first'] as const;
export type Plan = (typeof PLANS)[number];
export type Collab = { id: string; song: string; plan: Plan; eur: number; at: number; secs: number; asked: string[]; said: Record<string, 'yes' | 'no'> };
export type Answer = 'waiting' | 'yes' | 'no' | 'posted';
// Which creators carry which kind of song. Every song has its own three.
const STYLE: Record<string, string[]> = { picatura: ['travel', 'lifestyle', 'retro'], aitot: ['comedy', 'lifestyle', 'dance'], fulloption: ['travel', 'dance', 'electronic'], morenito: ['hip-hop', 'electronic', 'travel'], tren: ['travel', 'electronic', 'lifestyle'], sefa: ['lifestyle', 'travel', 'retro'], lume: ['comedy', 'lifestyle', 'hip-hop'], seara: ['lifestyle', 'travel', 'hip-hop'], ascunsa: ['dance', 'lifestyle', 'retro'], ploi: ['lifestyle', 'travel', 'retro'], greseli: ['hip-hop', 'lifestyle', 'dance'], telefon: ['hip-hop', 'dance', 'comedy'] };
export type SongFit = { id: string; step: number; fits?: string[] };
export const stylesOf = (song: SongFit) => song.fits ?? STYLE[song.id] ?? ['lifestyle', 'travel', 'dance'];
const short = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(n));
/** 0 to 100: style 35, results 25, views 25, uses songs already 15. At most two creators per city, so the song travels. */
export function match(list: Creator[], song: SongFit, n = 40) {
  const town = new Map<number, number>(), out: { code: string; name: string; cc: string; city: string; niche: string; median: number; score: number; why: string }[] = [];
  const all = list.filter(c => c.status === 'approved' && openIn(song, c.cc)).map(c => { const i = stylesOf(song).indexOf(c.niche), style = i < 0 ? 12 : 35 - i * 4, rate = c.clicks > 150 ? Math.min(1, c.tickets / c.clicks / 0.05) : 0.35, views = Math.min(1, Math.log10(Math.max(10, c.median)) / 5), uses = c.doors.includes('songs'); return { c, i, uses, score: Math.round(style + rate * 25 + views * 25 + (uses ? 15 : 0)) }; }).sort((a, b) => b.score - a.score || b.c.median - a.c.median);
  for (const { c, i, uses, score } of all) { const k = town.get(c.city) ?? 0; if (k >= 2) continue; town.set(c.city, k + 1); out.push({ code: c.code, name: c.name, cc: c.cc, city: CITIES[c.city].name, niche: c.niche, median: c.median, score, why: [i >= 0 ? `films ${c.niche}` : '', `${short(c.median)} views`, uses ? 'uses songs' : ''].filter(Boolean).join(', ') }); if (out.length >= n) break; }
  return { fit: all.filter(x => x.i >= 0).length, all: all.length, list: out };
}
/** Invented creators answer by themselves. The star and real people answer in their own app. */
export function answer(x: Collab, c: Creator, now: number): { a: Answer; views: number } {
  if (!c.demo || c.code === STAR) return { a: x.said[c.code] ?? 'waiting', views: 0 };
  const r = rng(hash(x.id + c.code)), t1 = x.at + (0.06 + r() * 0.5) * x.secs * 1000, yes = r() < 0.76, t2 = t1 + (0.1 + r() * 0.32) * x.secs * 1000, does = r() < 0.88, v = c.median * (0.7 + r() * 1.1);
  return now < t1 ? { a: 'waiting', views: 0 } : !yes ? { a: 'no', views: 0 } : now < t2 || !does ? { a: 'yes', views: 0 } : { a: 'posted', views: Math.round(v * Math.min(1, (now - t2) / (x.secs * 250))) };
}

const L = (l: Lang) => LANGS.indexOf(l), put = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
const ASK = ['{artist} wants to work with you', '{artist} vrea să lucreze cu tine', '{artist} veled szeretne dolgozni', '{artist} иска да работи с теб', '{artist} will mit dir arbeiten', '{artist} vuole lavorare con te', '{artist} veut travailler avec toi', '{artist} quiere trabajar contigo', '{artist} chce z tobą pracować'];
const YES = ['I’m in', 'Mă bag', 'Benne vagyok', 'Участвам', 'Ich bin dabei', 'Ci sto', 'J’en suis', 'Me apunto', 'Wchodzę w to'], IN = ['You are in', 'Ești în echipă', 'Benne vagy', 'Участваш', 'Du bist dabei', 'Sei dei nostri', 'Tu en fais partie', 'Estás dentro', 'Jesteś w grze'];
const P: Record<Plan, [string, string][]> = {
  duet: [['One video together', '{artist} sends you a video. You answer with yours. You both post it.'], ['Un clip împreună', '{artist} îți trimite un clip. Răspunzi cu al tău. Postați amândoi.'], ['Egy közös videó', '{artist} küld neked egy videót. Te a sajátoddal válaszolsz. Mindketten posztoljátok.'], ['Едно общо видео', '{artist} ти изпраща видео. Отговаряш със свое. И двамата го публикувате.'], ['Ein Video zusammen', '{artist} schickt dir ein Video. Du antwortest mit deinem. Ihr postet es beide.'], ['Un video insieme', '{artist} ti manda un video. Tu rispondi con il tuo. Lo pubblicate tutti e due.'], ['Une vidéo ensemble', '{artist} t’envoie une vidéo. Tu réponds avec la tienne. Vous la publiez tous les deux.'], ['Un vídeo juntos', '{artist} te manda un vídeo. Respondes con el tuyo. Lo publicáis los dos.'], ['Wspólny film', '{artist} wysyła ci film. Odpowiadasz swoim. Publikujecie go oboje.']],
  stage: [['One day backstage', 'Come to the sound check on the Black Sea and film what nobody else sees.'], ['O zi în backstage', 'Vino la probele de sunet, la mare, și filmează ce nu vede nimeni.'], ['Egy nap a kulisszák mögött', 'Gyere el a hangpróbára a Fekete-tengerhez, és vedd fel, amit senki más nem lát.'], ['Един ден зад кулисите', 'Ела на саундчека на Черно море и снимай това, което никой друг не вижда.'], ['Ein Tag hinter der Bühne', 'Komm zum Soundcheck ans Schwarze Meer und filme, was sonst niemand sieht.'], ['Un giorno nel backstage', 'Vieni al soundcheck sul Mar Nero e filma quello che nessun altro vede.'], ['Une journée en coulisses', 'Viens aux balances au bord de la mer Noire et filme ce que personne d’autre ne voit.'], ['Un día entre bastidores', 'Ven a la prueba de sonido en el mar Negro y graba lo que nadie más ve.'], ['Dzień za kulisami', 'Przyjedź na próbę dźwięku nad Morze Czarne i nagraj to, czego nikt inny nie widzi.']],
  first: [['First with the new song', 'You get “{song}” one day before everybody else. Post it at the same hour as {artist}.'], ['Înaintea tuturor cu piesa nouă', 'Primești „{song}” cu o zi înaintea tuturor. Postezi la aceeași oră cu {artist}.'], ['Elsőként az új dallal', 'Egy nappal mindenki előtt megkapod: „{song}”. Ugyanabban az órában posztolod, mint {artist}.'], ['Първи с новата песен', 'Получаваш „{song}“ ден преди всички. Публикуваш в същия час като {artist}.'], ['Zuerst mit dem neuen Song', 'Du bekommst „{song}“ einen Tag vor allen anderen. Du postest zur selben Stunde wie {artist}.'], ['Prima di tutti con la nuova canzone', 'Ricevi «{song}» un giorno prima di tutti. La pubblichi alla stessa ora di {artist}.'], ['Avant tout le monde avec le nouveau titre', 'Tu reçois « {song} » un jour avant tout le monde. Tu publies à la même heure que {artist}.'], ['Antes que nadie con la nueva canción', 'Recibes «{song}» un día antes que los demás. La publicas a la misma hora que {artist}.'], ['Nowa piosenka przed wszystkimi', 'Dostajesz „{song}” dzień przed innymi. Publikujesz o tej samej godzinie co {artist}.']],
};
export function collabText(l: Lang, plan: Plan, song: { title: string; artist: string }) { const v = { artist: song.artist, song: song.title }, [title, text] = P[plan][L(l)]; return { ask: put(ASK[L(l)], v), yes: YES[L(l)], in: IN[L(l)], title, text: put(text, v) }; }
