// One winning video, 17 languages. Hooks are short enough to read in the first second of the video.
export const AD_LANGS = ['en', 'ro', 'bg', 'hu', 'sr', 'el', 'tr', 'pl', 'cs', 'sk', 'uk', 'de', 'it', 'fr', 'es', 'pt', 'nl'] as const;
export type AdLang = (typeof AD_LANGS)[number];
export const AD_LANG_NAME: Record<AdLang, string> = { en: 'English', ro: 'Romanian', bg: 'Bulgarian', hu: 'Hungarian', sr: 'Serbian', el: 'Greek', tr: 'Turkish', pl: 'Polish', cs: 'Czech', sk: 'Slovak', uk: 'Ukrainian', de: 'German', it: 'Italian', fr: 'French', es: 'Spanish', pt: 'Portuguese', nl: 'Dutch' };
/** Country where each language is advertised first. */
export const AD_CC: Record<AdLang, string> = { en: 'GB', ro: 'RO', bg: 'BG', hu: 'HU', sr: 'RS', el: 'GR', tr: 'TR', pl: 'PL', cs: 'CZ', sk: 'SK', uk: 'UA', de: 'DE', it: 'IT', fr: 'FR', es: 'ES', pt: 'PT', nl: 'NL' };
export const HOOKS = ['trip', 'price', 'pov'] as const;
export type Hook = (typeof HOOKS)[number];
export const HOOK_NAME: Record<Hook, string> = { trip: 'Getting there', price: 'What it costs', pov: 'Crowd POV' };
export const hookOf = (format: string): Hook => (format === 'What it costs' || format === 'Myth or true' ? 'price' : format === 'Getting there' ? 'trip' : 'pov');

type Pack = { trip: string; price: string; pov: string; cta: string; tag: string };
const A: Record<AdLang, Pack> = {
  en: { trip: 'I went from my bed to this beach in one day', price: 'Five days by the sea. Guess what I paid', pov: 'POV: 8 pm, feet in the sand, first bass', cta: 'Get your ticket', tag: 'Ad' },
  ro: { trip: 'Din pat până pe plaja asta, într-o singură zi', price: 'Cinci zile la mare. Ghici cât am dat', pov: 'POV: ora 20, picioarele în nisip, primul bas', cta: 'Ia-ți biletul', tag: 'Publicitate' },
  bg: { trip: 'От леглото до този плаж само за един ден', price: 'Пет дни на море. Познай колко платих', pov: 'POV: 20 часа, крака в пясъка, първият бас', cta: 'Вземи билет', tag: 'Реклама' },
  hu: { trip: 'Az ágyamból erre a partra egyetlen nap alatt', price: 'Öt nap a tengernél. Tippeld meg, mennyi volt', pov: 'POV: este 8, láb a homokban, első basszus', cta: 'Kérem a jegyem', tag: 'Reklám' },
  sr: { trip: 'Od kreveta do ove plaže za jedan dan', price: 'Pet dana na moru. Pogodi koliko je koštalo', pov: 'POV: 20 časova, noge u pesku, prvi bas', cta: 'Uzmi kartu', tag: 'Oglas' },
  el: { trip: 'Από το κρεβάτι μου σε αυτή την παραλία σε μία μέρα', price: 'Πέντε μέρες στη θάλασσα. Μάντεψε πόσο πλήρωσα', pov: 'POV: 8 το βράδυ, πόδια στην άμμο, το πρώτο μπάσο', cta: 'Πάρε εισιτήριο', tag: 'Διαφήμιση' },
  tr: { trip: 'Yatağımdan bu plaja tek günde geldim', price: 'Denizde beş gün. Ne ödediğimi tahmin et', pov: 'POV: akşam 8, ayaklar kumda, ilk bas', cta: 'Biletini al', tag: 'Reklam' },
  pl: { trip: 'Z łóżka na tę plażę w jeden dzień', price: 'Pięć dni nad morzem. Zgadnij, ile to kosztowało', pov: 'POV: 20:00, stopy w piasku, pierwszy bas', cta: 'Kup bilet', tag: 'Reklama' },
  cs: { trip: 'Z postele na tuhle pláž za jediný den', price: 'Pět dní u moře. Hádej, kolik mě to stálo', pov: 'POV: 8 večer, nohy v písku, první basy', cta: 'Kup si lístek', tag: 'Reklama' },
  sk: { trip: 'Z postele na túto pláž za jediný deň', price: 'Päť dní pri mori. Hádaj, koľko ma to stálo', pov: 'POV: 8 večer, nohy v piesku, prvé basy', cta: 'Kúp si lístok', tag: 'Reklama' },
  uk: { trip: 'З ліжка на цей пляж за один день', price: 'П’ять днів на морі. Вгадай, скільки це коштувало', pov: 'POV: 20:00, ноги в піску, перший бас', cta: 'Купити квиток', tag: 'Реклама' },
  de: { trip: 'Vom Bett an diesen Strand, an einem Tag', price: 'Fünf Tage am Meer. Rate, was ich bezahlt habe', pov: 'POV: 20 Uhr, Füße im Sand, der erste Bass', cta: 'Ticket holen', tag: 'Werbung' },
  it: { trip: 'Dal mio letto a questa spiaggia in un giorno', price: 'Cinque giorni al mare. Indovina quanto ho speso', pov: 'POV: sono le 20, piedi nella sabbia, primo basso', cta: 'Prendi il biglietto', tag: 'Pubblicità' },
  fr: { trip: 'De mon lit à cette plage en une journée', price: 'Cinq jours à la mer. Devine combien j’ai payé', pov: 'POV : 20 h, les pieds dans le sable, première basse', cta: 'Prends ton billet', tag: 'Publicité' },
  es: { trip: 'De mi cama a esta playa en un solo día', price: 'Cinco días en el mar. Adivina cuánto pagué', pov: 'POV: 8 de la tarde, pies en la arena, primer bajo', cta: 'Consigue tu entrada', tag: 'Publicidad' },
  pt: { trip: 'Da minha cama a esta praia num só dia', price: 'Cinco dias no mar. Adivinha quanto paguei', pov: 'POV: 20h, pés na areia, o primeiro grave', cta: 'Compra o teu bilhete', tag: 'Publicidade' },
  nl: { trip: 'Van mijn bed naar dit strand in één dag', price: 'Vijf dagen aan zee. Raad wat ik betaalde', pov: 'POV: 20.00 uur, voeten in het zand, eerste bas', cta: 'Pak je ticket', tag: 'Advertentie' },
};
/** The prepared line, or the one Claude wrote for this video. */
export const adText = (l: AdLang, h: Hook, own?: Record<string, Record<string, string>>) => ({ hook: own?.[l]?.[h] || A[l][h], cta: A[l].cta, tag: A[l].tag });
