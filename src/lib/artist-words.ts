// Words of the artist pages. Romanian for artists at home, English for everybody else.
import type { Lang } from './geo.ts';
const EN = {
  h1: 'Your song climbs through creators', sub: 'Ten creators test it first. We pay them. If people like it, the next country opens.', send: 'Send your song', sending: 'Sending…', fleet: 'Sample creators film it here, so you can watch the climb', have: 'I already sent one',
  step: ['Test', 'Home', 'Neighbours', 'Europe', 'Stage'], where: ['10 creators', 'Romania and Moldova', '6 countries', 'All of Europe', 'Beach, Please! or NIBIRU'],
  asks: 'What every step asks', pay: 'We pay creators up to {x}', videos: '{n} test videos', taps: '{n} of 1,000 viewers tap', free: '{n} people use it without being paid', back: 'The song earned back {n}% of its cost', last: 'You play live',
  euro: 'Who gets €1 from streams', dist: 'Distribution', share: 'Creators', rest: 'Split by the people who made the song', draft: 'Draft rules. Global Records sets the final ones.',
  f1: 'You', f2: 'The song', f3: 'Who made it', f4: 'The 15 seconds', of: '{n} of 4', next: 'Next', back1: 'Back',
  name: 'Artist name', city: 'City', email: 'Email', emailwhy: 'We write when your song moves.', handle: 'TikTok or Instagram', followers: 'Followers', listeners: 'Monthly listeners on Spotify', who: 'Who brought your listeners', wviews: 'Views', wtaps: 'Opened the song', wplays: 'Plays, estimate',
  title: 'Song title', mood: 'What does it sound like?', moodex: 'Slow, good for sunset shots', fits: 'Who should film with it?', upto: 'Up to three', isrc: 'ISRC, if it is already out', isrcex: 'ROABC2600001',
  all100: 'Everybody together is 100%', person: 'Name', add: 'Add a person', left: '{n}% still free', over: '{n}% too much', right: '100%', yes: 'Everybody else gets a link and says yes.',
  role: { Label: 'Label', Artist: 'Artist', Producer: 'Producer', Songwriter: 'Songwriter', 'Guest artist': 'Guest artist' } as Record<string, string>,
  file: 'Choose the audio file', filewhy: 'MP3, WAV or M4A. Only 15 seconds are sent.', reading: 'Opening the file', move: 'Move the window to the best part', play: 'Play', stop: 'Stop', other: 'Another file', mine: 'I made this song, or I may send it', badfile: 'This file does not open. Try an MP3.', longfile: 'Choose a song between 5 seconds and 15 minutes.',
  in: '{x} is in', listens: 'Global Records listens to it. Then ten creators film with it.', open: 'Open my songs', theirs: 'Send each one their link', copy: 'Copy the link', copied: 'Copied',
  mysongs: 'My songs', add1: 'Add a song', reach: 'To reach {x}', day: 'Day {n} of {m}', dayx: 'Day {n}', waits: 'Waiting for a listen', waitsyes: 'Waiting for a yes from {x}', stopped: 'Stopped', stoppedwhy: 'Not now',
  gtaps: 'Viewers who tap, of 1,000', gfree: 'People who use it for free', gback: 'Cost earned back', gvideos: 'Test videos', done: 'Open',
  repost: 'Repost these', repostwhy: 'Your fans hear it again. The creator gets €{x}.', asked: 'The label asks you for this one', did: 'I reposted it', didit: 'Reposted', see: 'Copy the video link', thanks: '{x} gets €{n} now',
  got: 'You earned', fromstreams: 'From streams', fromshows: 'From shows', bycountry: 'Where people listen', streams: 'streams', views: 'views', made: 'videos', none: 'Streams show up here every morning.',
  top: 'Your song is on the way to the stage.', sample: 'Sample artist, invented numbers', team: 'Team view', out: 'Sign out', gone: 'Delete my account', sure: 'Delete your songs and your name?', no: 'No', yesdel: 'Yes, delete', none1: 'You are not signed in', noneb: 'Open the link from your email, or send a song.',
  sign: '{a} says you made this song together', youget: 'Your part', ok: 'Yes, this is right', okdone: 'Thank you. Your yes is saved.', wrong: 'If it is wrong, talk to {a} first.', saved: 'Saved', dead: 'This link does not work any more', ready: 'All three are done. Global Records opens the next step.',
};
const RO: typeof EN = {
  h1: 'Piesa ta urcă prin creatori', sub: 'Zece creatori o testează primii. Îi plătim noi. Dacă prinde, se deschide țara următoare.', send: 'Trimite piesa', sending: 'Se trimite…', fleet: 'Aici filmează creatori de probă, ca să vezi cum urcă', have: 'Am trimis deja una',
  step: ['Test', 'Acasă', 'Vecinii', 'Europa', 'Scena'], where: ['10 creatori', 'România și Moldova', '6 țări', 'Toată Europa', 'Beach, Please! sau NIBIRU'],
  asks: 'Ce cere fiecare treaptă', pay: 'Plătim creatorii cu până la {x}', videos: '{n} clipuri de test', taps: '{n} din 1.000 de oameni apasă', free: '{n} oameni o folosesc neplătiți', back: 'Piesa și-a scos {n}% din cost', last: 'Cânți live',
  euro: 'Cine primește 1 € din streamuri', dist: 'Distribuție', share: 'Creatorii', rest: 'Împărțit între cei care au făcut piesa', draft: 'Reguli propuse. Global Records le stabilește pe cele finale.',
  f1: 'Tu', f2: 'Piesa', f3: 'Cine a făcut-o', f4: 'Cele 15 secunde', of: '{n} din 4', next: 'Mai departe', back1: 'Înapoi',
  name: 'Numele de artist', city: 'Orașul', email: 'Email', emailwhy: 'Îți scriem când piesa urcă.', handle: 'TikTok sau Instagram', followers: 'Urmăritori', listeners: 'Ascultători pe lună pe Spotify', who: 'Cine ți-a adus ascultători', wviews: 'Vizualizări', wtaps: 'Au deschis piesa', wplays: 'Ascultări, estimat',
  title: 'Titlul piesei', mood: 'Cum sună?', moodex: 'Lentă, bună pentru apusuri', fits: 'Cine ar trebui să filmeze cu ea?', upto: 'Cel mult trei', isrc: 'ISRC, dacă e deja lansată', isrcex: 'ROABC2600001',
  all100: 'Toți împreună fac 100%', person: 'Nume', add: 'Adaugă pe cineva', left: 'Mai sunt {n}%', over: 'Cu {n}% prea mult', right: '100%', yes: 'Ceilalți primesc un link și spun da.',
  role: { Label: 'Casa de discuri', Artist: 'Artist', Producer: 'Producător', Songwriter: 'Compozitor', 'Guest artist': 'Artist invitat' },
  file: 'Alege fișierul audio', filewhy: 'MP3, WAV sau M4A. Trimitem doar 15 secunde.', reading: 'Deschid fișierul', move: 'Mută fereastra pe partea cea mai bună', play: 'Ascultă', stop: 'Stop', other: 'Alt fișier', mine: 'Piesa e a mea sau am voie să o trimit', badfile: 'Fișierul nu se deschide. Încearcă un MP3.', longfile: 'Alege o piesă între 5 secunde și 15 minute.',
  in: '{x} a ajuns', listens: 'Global Records o ascultă. Apoi zece creatori filmează cu ea.', open: 'Deschide piesele mele', theirs: 'Trimite fiecăruia linkul lui', copy: 'Copiază linkul', copied: 'Copiat',
  mysongs: 'Piesele mele', add1: 'Adaugă o piesă', reach: 'Ca să ajungă: {x}', day: 'Ziua {n} din {m}', dayx: 'Ziua {n}', waits: 'Așteaptă să fie ascultată', waitsyes: 'Lipsește un da de la {x}', stopped: 'Oprită', stoppedwhy: 'Nu acum',
  gtaps: 'Oameni care apasă, din 1.000', gfree: 'Oameni care o folosesc neplătiți', gback: 'Cost recuperat', gvideos: 'Clipuri de test', done: 'Deschis',
  repost: 'Repostează-le', repostwhy: 'Fanii tăi o aud iar. Creatorul primește {x} €.', asked: 'Casa de discuri te roagă pentru acesta', did: 'Am repostat', didit: 'Repostat', see: 'Copiază linkul clipului', thanks: '{x} primește {n} € acum',
  got: 'Ai câștigat', fromstreams: 'Din streamuri', fromshows: 'Din concerte', bycountry: 'Unde te ascultă', streams: 'streamuri', views: 'vizualizări', made: 'clipuri', none: 'Streamurile apar aici în fiecare dimineață.',
  top: 'Piesa ta e în drum spre scenă.', sample: 'Artist inventat, cifre inventate', team: 'Echipa', out: 'Ieși din cont', gone: 'Șterge contul', sure: 'Ștergem piesele și numele tău?', no: 'Nu', yesdel: 'Da, șterge', none1: 'Nu ești conectat', noneb: 'Deschide linkul din email sau trimite o piesă.',
  sign: '{a} spune că ați făcut piesa împreună', youget: 'Partea ta', ok: 'Da, e corect', okdone: 'Mulțumim. Am salvat răspunsul tău.', wrong: 'Dacă nu e corect, vorbește întâi cu {a}.', saved: 'Salvat', dead: 'Linkul nu mai funcționează', ready: 'Toate trei sunt gata. Global Records deschide treapta următoare.',
};
export type ArtistWords = typeof EN;
export const artistWords = (l: Lang): ArtistWords => (l === 'ro' ? RO : EN);
export const put = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
