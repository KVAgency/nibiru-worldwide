// Outreach: who to write to, what to write in their language, and when to write again.
import { CITIES, COUNTRIES, langOf, type Lang } from './geo.ts';
import { CITY_GOAL, NICHES } from './brand.ts';
import { lineIn, type Tongue } from './lines.ts';
import { fitScore } from './score.ts';
import { hash } from './rand.ts';
import type { Stage } from './names.ts';

export const GAPS = [3, 4, 7];                                       // days between message 1, 2, 3 and 4
export type Lead = { id: string; handle: string; name: string; platform: string; cc: string; city?: number; followers: number; median: number; niche: string; fit: number; from: string; stage: Stage; touches: { at: number; how: string }[]; due?: number; note?: string; code?: string; email?: string; demo: boolean; at: number };
export const LEAD_FROM = ['Follows Beach, Please! on Instagram', 'Tagged NIBIRU last summer', 'TikTok search: festival travel', 'YouTube search: hip-hop reaction', 'Suggested by a creator', 'Old influencer form'];
export function makeLead(x: { handle: string; platform?: string; cc: string; city?: number; followers: number; median?: number; niche?: string; from?: string; name?: string; email?: string }, at: number, demo = false): Lead {
  const median = x.median ?? Math.round(x.followers * 0.18), niche = NICHES.includes(x.niche ?? '') ? x.niche! : 'lifestyle', fit = fitScore({ niche, followers: x.followers, median, cc: x.cc, perWeek: 3 }).total;
  return { id: 'L' + hash(x.handle + (x.platform ?? '')).toString(36), handle: x.handle, name: x.name ?? x.handle, platform: x.platform ?? 'TikTok', cc: x.cc, city: x.city, followers: x.followers, median, niche, fit, from: x.from ?? 'Added by the team', stage: 'found', touches: [], email: x.email, demo, at };
}
export const tierOf = (fit: number) => (fit >= 85 ? 'A' : fit >= 70 ? 'B' : 'C');

const M: Record<Lang, [string, string, string, string]> = {
  en: ['Hi {name}, your videos fit {event}. Creators get 5% to 12% of every ticket sold with their link. I kept pass {n} of 10 in {city} for you: {link}', 'Hi {name}, pass {n} of 10 in {city} is still free. It takes one minute: {link}', 'Here is a video idea for you, {name}: "{hook}". Use it with us or without us. {link}', 'Last message from me, {name}. Your link keeps working if you want it later: {link}'],
  ro: ['Salut, {name}! Clipurile tale se potrivesc cu {event}. Creatorii primesc între 5% și 12% din fiecare bilet vândut cu linkul lor. Ți-am păstrat locul {n} din 10 în {city}: {link}', 'Salut, {name}! Locul {n} din 10 în {city} e încă liber. Durează un minut: {link}', 'O idee de clip pentru tine, {name}: „{hook}”. O poți folosi cu noi sau fără noi. {link}', 'Ultimul mesaj de la mine, {name}. Linkul tău rămâne activ dacă îl vrei mai târziu: {link}'],
  hu: ['Szia {name}! A videóid illenek ide: {event}. Az alkotók 5–12%-ot kapnak minden jegy után, amit a linkjükkel vesznek. A 10 helyből a(z) {n}. a tiéd lehet, {city}: {link}', 'Szia {name}! {city}: a(z) {n}. hely még szabad a 10-ből. Egy perc az egész: {link}', 'Egy videóötlet neked, {name}: „{hook}”. Velünk vagy nélkülünk is használhatod. {link}', 'Ez az utolsó üzenetem, {name}. A linked később is működik: {link}'],
  bg: ['Здравей, {name}! Видеата ти пасват на {event}. Създателите получават от 5% до 12% от всеки билет, продаден с техния линк. Запазих ти място {n} от 10 в {city}: {link}', 'Здравей, {name}! Място {n} от 10 в {city} още е свободно. Отнема една минута: {link}', 'Идея за видео за теб, {name}: „{hook}“. Ползвай я с нас или без нас. {link}', 'Последно съобщение от мен, {name}. Линкът ти остава активен: {link}'],
  de: ['Hi {name}, deine Videos passen zu {event}. Creator bekommen 5 % bis 12 % von jedem Ticket über ihren Link. Platz {n} von 10 in {city} ist für dich reserviert: {link}', 'Hi {name}, Platz {n} von 10 in {city} ist noch frei. Es dauert eine Minute: {link}', 'Eine Videoidee für dich, {name}: „{hook}“. Nutze sie mit uns oder ohne uns. {link}', 'Letzte Nachricht von mir, {name}. Dein Link bleibt aktiv, falls du später willst: {link}'],
  it: ['Ciao {name}, i tuoi video sono perfetti per {event}. I creator ricevono dal 5% al 12% di ogni biglietto venduto con il loro link. Ti ho tenuto il posto {n} di 10 a {city}: {link}', 'Ciao {name}, il posto {n} di 10 a {city} è ancora libero. Basta un minuto: {link}', 'Un’idea per un video, {name}: «{hook}». Usala con noi o senza di noi. {link}', 'Ultimo messaggio da parte mia, {name}. Il tuo link resta attivo: {link}'],
  fr: ['Salut {name}, tes vidéos vont bien avec {event}. Les créateurs reçoivent 5 % à 12 % de chaque billet vendu avec leur lien. Je t’ai gardé la place {n} sur 10 à {city} : {link}', 'Salut {name}, la place {n} sur 10 à {city} est encore libre. Ça prend une minute : {link}', 'Une idée de vidéo pour toi, {name} : « {hook} ». Avec nous ou sans nous. {link}', 'Dernier message de ma part, {name}. Ton lien reste actif : {link}'],
  es: ['Hola {name}, tus vídeos encajan con {event}. Los creadores reciben del 5 % al 12 % de cada entrada vendida con su enlace. Te guardé el sitio {n} de 10 en {city}: {link}', 'Hola {name}, el sitio {n} de 10 en {city} sigue libre. Es un minuto: {link}', 'Una idea de vídeo para ti, {name}: «{hook}». Úsala con nosotros o sin nosotros. {link}', 'Último mensaje de mi parte, {name}. Tu enlace sigue activo: {link}'],
  pl: ['Cześć {name}, twoje filmy pasują do {event}. Twórcy dostają od 5% do 12% z każdego biletu sprzedanego z ich linku. Mam dla ciebie miejsce {n} z 10, {city}: {link}', 'Cześć {name}, miejsce {n} z 10 ({city}) jest wciąż wolne. To jedna minuta: {link}', 'Pomysł na film dla ciebie, {name}: „{hook}”. Użyj go z nami albo bez nas. {link}', 'Ostatnia wiadomość ode mnie, {name}. Twój link dalej działa: {link}'],
};
export function leadText(l: Lead, per: number[], origin: string, lang: Lang = langOf(l.cc)) {
  const ev = fitScore({ niche: l.niche, followers: l.followers, median: l.median, cc: l.cc, perWeek: 3 }).best, city = l.city !== undefined ? CITIES[l.city].name : COUNTRIES[l.cc].name, step = Math.min(3, l.touches.length);
  const v: Record<string, string> = { name: l.name, event: ev.name, n: String(Math.min(CITY_GOAL, (l.city !== undefined ? per[l.city] : 3) + 1)), city, link: `${origin}/go/x-${l.id.toLowerCase()}`, hook: lineIn(lang as Tongue, l.niche === 'travel' ? 'trip' : l.niche === 'comedy' || l.niche === 'lifestyle' ? 'price' : 'pov').hook };
  return { step: step + 1, lang, text: M[lang][step].replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '') };
}
