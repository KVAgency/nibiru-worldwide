// One winning video, 17 languages. Hooks are short enough to read in the first second of the video.
export const TONGUES = ['en', 'ro', 'bg', 'hu', 'sr', 'el', 'tr', 'pl', 'cs', 'sk', 'uk', 'de', 'it', 'fr', 'es', 'pt', 'nl'] as const;
export type Tongue = (typeof TONGUES)[number];
export const TONGUE_NAME: Record<Tongue, string> = { en: 'English', ro: 'Romanian', bg: 'Bulgarian', hu: 'Hungarian', sr: 'Serbian', el: 'Greek', tr: 'Turkish', pl: 'Polish', cs: 'Czech', sk: 'Slovak', uk: 'Ukrainian', de: 'German', it: 'Italian', fr: 'French', es: 'Spanish', pt: 'Portuguese', nl: 'Dutch' };
/** The country each language is shown with. */
export const TONGUE_CC: Record<Tongue, string> = { en: 'GB', ro: 'RO', bg: 'BG', hu: 'HU', sr: 'RS', el: 'GR', tr: 'TR', pl: 'PL', cs: 'CZ', sk: 'SK', uk: 'UA', de: 'DE', it: 'IT', fr: 'FR', es: 'ES', pt: 'PT', nl: 'NL' };
export const HOOKS = ['trip', 'price', 'pov', 'day', 'truth', 'friends'] as const;
export type Hook = (typeof HOOKS)[number];
const KIND: Record<string, Hook> = { 'Getting there': 'trip', 'What it costs': 'price', 'Crowd POV': 'pov', 'Day at the beach': 'day', 'Myth or true': 'truth', 'With friends': 'friends' };
export const hookOf = (format: string): Hook => KIND[format] ?? 'pov';

type Pack = Record<Hook, string>;
const A: Record<Tongue, Pack> = {
  en: { trip: 'I went from my bed to this beach in one day', price: 'Five days by the sea. Guess what I paid', pov: 'POV: 8 pm, feet in the sand, first bass', day: 'Morning swim, nap, then the headliner', truth: 'Three things people get wrong about this beach', friends: 'Send this to the friend who always cancels' },
  ro: { trip: 'Din pat până pe plaja asta, într-o singură zi', price: 'Cinci zile la mare. Ghici cât am dat', pov: 'POV: ora 20, picioarele în nisip, primul bas', day: 'Dimineața înot, la prânz dorm, seara concert', truth: 'Trei lucruri false despre plaja asta', friends: 'Trimite asta prietenului care anulează mereu' },
  bg: { trip: 'От леглото до този плаж само за един ден', price: 'Пет дни на море. Познай колко платих', pov: 'POV: 20 часа, крака в пясъка, първият бас', day: 'Сутрин плувам, следобед спя, вечер концерт', truth: 'Три неща за този плаж, които не са верни', friends: 'Прати това на приятеля, който все отказва' },
  hu: { trip: 'Az ágyamból erre a partra egyetlen nap alatt', price: 'Öt nap a tengernél. Tippeld meg, mennyi volt', pov: 'POV: este 8, láb a homokban, első basszus', day: 'Reggel úszás, délután alvás, este koncert', truth: 'Három dolog erről a partról, ami nem igaz', friends: 'Küldd el a barátodnak, aki mindig lemondja' },
  sr: { trip: 'Od kreveta do ove plaže za jedan dan', price: 'Pet dana na moru. Pogodi koliko je koštalo', pov: 'POV: 20 časova, noge u pesku, prvi bas', day: 'Ujutru plivanje, popodne san, uveče koncert', truth: 'Tri stvari o ovoj plaži koje nisu tačne', friends: 'Pošalji ovo drugu koji uvek otkaže' },
  el: { trip: 'Από το κρεβάτι μου σε αυτή την παραλία σε μία μέρα', price: 'Πέντε μέρες στη θάλασσα. Μάντεψε πόσο πλήρωσα', pov: 'POV: 8 το βράδυ, πόδια στην άμμο, το πρώτο μπάσο', day: 'Πρωί μπάνιο, μεσημέρι ύπνος, βράδυ συναυλία', truth: 'Τρία πράγματα για αυτή την παραλία που δεν ισχύουν', friends: 'Στείλ’ το στον φίλο που πάντα ακυρώνει' },
  tr: { trip: 'Yatağımdan bu plaja tek günde geldim', price: 'Denizde beş gün. Ne ödediğimi tahmin et', pov: 'POV: akşam 8, ayaklar kumda, ilk bas', day: 'Sabah deniz, öğlen uyku, akşam konser', truth: 'Bu plaj hakkında doğru olmayan üç şey', friends: 'Bunu hep iptal eden arkadaşına gönder' },
  pl: { trip: 'Z łóżka na tę plażę w jeden dzień', price: 'Pięć dni nad morzem. Zgadnij, ile to kosztowało', pov: 'POV: 20:00, stopy w piasku, pierwszy bas', day: 'Rano morze, potem drzemka, wieczorem koncert', truth: 'Trzy rzeczy o tej plaży, które nie są prawdą', friends: 'Wyślij to znajomym, którzy zawsze odwołują' },
  cs: { trip: 'Z postele na tuhle pláž za jediný den', price: 'Pět dní u moře. Hádej, kolik mě to stálo', pov: 'POV: 8 večer, nohy v písku, první basy', day: 'Ráno moře, odpoledne spánek, večer koncert', truth: 'Tři věci o téhle pláži, které nejsou pravda', friends: 'Pošli to kamarádovi, co to vždycky zruší' },
  sk: { trip: 'Z postele na túto pláž za jediný deň', price: 'Päť dní pri mori. Hádaj, koľko ma to stálo', pov: 'POV: 8 večer, nohy v piesku, prvé basy', day: 'Ráno more, poobede spánok, večer koncert', truth: 'Tri veci o tejto pláži, ktoré nie sú pravda', friends: 'Pošli to kamarátovi, čo to vždy zruší' },
  uk: { trip: 'З ліжка на цей пляж за один день', price: 'П’ять днів на морі. Вгадай, скільки це коштувало', pov: 'POV: 20:00, ноги в піску, перший бас', day: 'Вранці море, вдень сон, увечері концерт', truth: 'Три речі про цей пляж, які не є правдою', friends: 'Надішли це другові, який завжди скасовує' },
  de: { trip: 'Vom Bett an diesen Strand, an einem Tag', price: 'Fünf Tage am Meer. Rate, was ich bezahlt habe', pov: 'POV: 20 Uhr, Füße im Sand, der erste Bass', day: 'Morgens ins Meer, mittags schlafen, abends Konzert', truth: 'Drei Dinge über diesen Strand, die nicht stimmen', friends: 'Schick das an den Freund, der immer absagt' },
  it: { trip: 'Dal mio letto a questa spiaggia in un giorno', price: 'Cinque giorni al mare. Indovina quanto ho speso', pov: 'POV: sono le 20, piedi nella sabbia, primo basso', day: 'Mattina mare, pomeriggio nanna, sera concerto', truth: 'Tre cose su questa spiaggia che non sono vere', friends: 'Mandalo all’amico che dà sempre buca' },
  fr: { trip: 'De mon lit à cette plage en une journée', price: 'Cinq jours à la mer. Devine combien j’ai payé', pov: 'POV : 20 h, les pieds dans le sable, première basse', day: 'Matin baignade, midi sieste, soir concert', truth: 'Trois idées fausses sur cette plage', friends: 'Envoie ça à l’ami qui annule toujours' },
  es: { trip: 'De mi cama a esta playa en un solo día', price: 'Cinco días en el mar. Adivina cuánto pagué', pov: 'POV: 8 de la tarde, pies en la arena, primer bajo', day: 'Por la mañana playa, luego siesta y concierto', truth: 'Tres cosas sobre esta playa que no son verdad', friends: 'Mándaselo al amigo que siempre cancela' },
  pt: { trip: 'Da minha cama a esta praia num só dia', price: 'Cinco dias no mar. Adivinha quanto paguei', pov: 'POV: 20h, pés na areia, o primeiro grave', day: 'De manhã mar, à tarde sesta, à noite concerto', truth: 'Três coisas sobre esta praia que não são verdade', friends: 'Manda isto ao amigo que cancela sempre' },
  nl: { trip: 'Van mijn bed naar dit strand in één dag', price: 'Vijf dagen aan zee. Raad wat ik betaalde', pov: 'POV: 20.00 uur, voeten in het zand, eerste bas', day: 'Ochtend zwemmen, middag slapen, avond concert', truth: 'Drie dingen over dit strand die niet kloppen', friends: 'Stuur dit naar de vriend die altijd afzegt' },
};
/** The card another creator sees: recommended for you, film mine, tickets sold. */
const R: Record<Tongue, [string, string, string]> = {
  en: ['Recommended for you', 'Film mine', 'Tickets'], ro: ['Recomandat pentru tine', 'Filmez și eu', 'Bilete'], bg: ['Препоръчано за теб', 'Снимам моето', 'Билети'], hu: ['Neked ajánljuk', 'Én is leforgatom', 'Jegyek'], sr: ['Preporuka za tebe', 'Snimam svoj', 'Karte'],
  el: ['Προτείνεται για σένα', 'Γυρίζω το δικό μου', 'Εισιτήρια'], tr: ['Senin için önerildi', 'Ben de çekiyorum', 'Bilet'], pl: ['Polecane dla ciebie', 'Nagram swój', 'Bilety'], cs: ['Doporučeno pro tebe', 'Natočím svoje', 'Lístky'], sk: ['Odporúčané pre teba', 'Natočím svoje', 'Lístky'],
  uk: ['Рекомендовано для тебе', 'Зніму своє', 'Квитки'], de: ['Für dich empfohlen', 'Ich drehe meins', 'Tickets'], it: ['Consigliato per te', 'Giro il mio', 'Biglietti'], fr: ['Recommandé pour toi', 'Je tourne la mienne', 'Billets'], es: ['Recomendado para ti', 'Grabo el mío', 'Entradas'],
  pt: ['Recomendado para ti', 'Gravo o meu', 'Bilhetes'], nl: ['Aanbevolen voor jou', 'Ik film de mijne', 'Tickets'],
};
export const recText = (l: Tongue) => ({ rec: R[l][0], mine: R[l][1], sold: R[l][2] });
/** The prepared line, or the one Claude wrote for this video. */
export const lineIn = (l: Tongue, h: Hook, own?: Record<string, Partial<Record<string, string>>>) => ({ hook: own?.[l]?.[h] || A[l][h] });
