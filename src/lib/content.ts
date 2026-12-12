// Clips, songs and missions for the demo. Scenes are drawn by the app, so no footage rights are needed.
export type Beat = { t: number; d: number; say: string; energy: number; scene: string };
export type Clip = { id: string; title: string; ev: string; day: string; beats: Beat[] };
const B = (s: string): Beat[] => s.split('\n').filter(Boolean).map(l => { const [t, d, energy, scene, say] = l.split('|'); const [m, x] = t.split(':'); return { t: +m * 60 + +x, d: +d, energy: +energy, scene, say }; });
export const CLIPS: Clip[] = [
  { id: 'main-day1', title: 'Main stage, day 1', ev: 'bp27', day: 'Day 1 live', beats: B(`0:00|95|22|arrival|Gates open, the first thousand people run to the front row\n1:35|140|38|beach|Sunset over the beach while the crowd fills the sand\n3:55|280|55|crowd|The host counts everyone in, hands up, all the way to the sea\n8:35|24|97|drop|Countdown from ten, lights off, first bass drop of the festival\n8:59|190|71|crowd|The whole beach jumps at the same time\n12:09|120|44|beach|Slow song, phone lights from the stage to the water`) },
  { id: 'sunrise', title: 'Sunrise set on the beach', ev: 'bp27', day: 'Day 3 live', beats: B(`0:00|210|31|beach|Five in the morning, still dancing barefoot in the sand\n3:30|26|92|sunrise|The sun comes out of the sea exactly on the drop\n3:56|180|63|sunrise|Strangers hug, everybody films the first light\n6:56|150|40|beach|Morning swim right next to the stage`) },
  { id: 'camp', title: 'Camping tour', ev: 'bp27', day: 'Behind the scenes', beats: B(`0:00|70|35|camp|How much a tent spot costs and where to find it\n1:10|22|84|camp|Full camping tour in twenty seconds: showers, food, charging\n1:32|130|46|arrival|The walk from the tent to the main stage takes six minutes`) },
  { id: 'arrive', title: 'From the airport to the sand', ev: 'bp27', day: 'Travel', beats: B(`0:00|60|30|arrival|Landing in Constanța, the train leaves every hour\n1:00|25|88|arrival|From the plane to the beach in under two hours, step by step\n1:25|95|41|beach|What to pack for five days by the sea`) },
  { id: 'kpop-dance', title: 'Dance crews rehearsal', ev: 'kpop', day: 'K-Pop Days', beats: B(`0:00|80|48|crowd|Forty dance crews rehearse on the promenade\n1:20|28|95|drop|The random dance circle: everyone knows the moves\n1:48|110|60|crowd|Fans trade photo cards and light sticks`) },
  { id: 'retro-night', title: 'Nineties night', ev: 'retro', day: 'Retrograde', beats: B(`0:00|90|42|fireworks|Parents and kids sing the same chorus\n1:30|24|90|fireworks|Fireworks over the sea on the last chorus\n1:54|120|50|crowd|The biggest karaoke on the coast`) },
  { id: 'rock-wall', title: 'Rock Days, front row', ev: 'rock', day: 'Rock Days', beats: B(`0:00|75|58|crowd|The circle pit opens right at the edge of the beach\n1:15|23|94|drop|Guitar solo, flames, and the front row goes wild\n1:38|90|52|beach|Cold drink, feet in the water, next band in ten minutes`) },
  { id: 'food', title: 'What food costs', ev: 'nebula', day: 'Promenade', beats: B(`0:00|50|33|camp|A full meal on the promenade, with prices\n0:50|27|81|camp|I ate for a whole day with twenty euro, here is how\n1:17|60|39|arrival|The best spot nobody tells you about`) },
];
export const bestBeat = (c: Clip) => c.beats.reduce((a, b) => (b.energy > a.energy ? b : a));
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export type Song = { id: string; title: string; artist: string; tier: 1 | 2 | 3; mood: string; pay: number; tone: string };
// Invented songs and artists. Real ones come from the label, with their permission.
export const SONGS: Song[] = [
  { id: 'valuri', title: 'Valuri', artist: 'Sample artist A', tier: 1, mood: 'Slow, good for sunset shots', pay: 15, tone: 'aqua' },
  { id: 'nisip', title: 'Nisip în pantofi', artist: 'Sample artist B', tier: 1, mood: 'Funny, good for day-in-my-life videos', pay: 15, tone: 'sun' },
  { id: 'granita', title: 'Fără graniță', artist: 'Sample artist C', tier: 2, mood: 'Fast, good for travel cuts', pay: 25, tone: 'buoy' },
  { id: 'midnight', title: 'Midnight in Constanța', artist: 'Sample artist D', tier: 3, mood: 'Big chorus, good for crowd videos', pay: 40, tone: 'pink' },
];
export const TIERS = {
  1: { name: 'Home', where: 'Romania and Moldova', cc: ['RO', 'MD'] },
  2: { name: 'Neighbours', where: 'Romania, Moldova, Bulgaria, Hungary, Serbia, Slovakia', cc: ['RO', 'MD', 'BG', 'HU', 'RS', 'SK'] },
  3: { name: 'Europe', where: 'Every country in Europe', cc: null as string[] | null },
} as const;
export const songOpen = (s: Song, cc: string) => { const t = TIERS[s.tier].cc as readonly string[] | null; return !t || t.includes(cc); };

export type Mission = { id: string; title: string; detail: string; every: 'This week' | 'This month'; goal: number; tickets: number; eur: number; go: 'links' | 'clips' | 'songs' | 'invite' | 'avatar' };
export const MISSIONS: Mission[] = [
  { id: 'first', title: 'Post your first video', detail: 'Make one link, post the video, put the link in your bio or story.', every: 'This week', goal: 1, tickets: 1, eur: 0, go: 'links' },
  { id: 'clip3', title: 'Post 3 clips from the library', detail: 'Any moment, any platform. Each one needs its own link.', every: 'This week', goal: 3, tickets: 2, eur: 0, go: 'clips' },
  { id: 'avatar', title: 'Wear the profile picture', detail: 'Use the festival frame for 48 hours.', every: 'This week', goal: 1, tickets: 1, eur: 0, go: 'avatar' },
  { id: 'friend2', title: 'Bring 2 creators from your city', detail: 'They join with your invite link.', every: 'This month', goal: 2, tickets: 3, eur: 0, go: 'invite' },
  { id: 'song1', title: 'Use one new song', detail: 'One video with the sound and one story with the song card.', every: 'This month', goal: 1, tickets: 0, eur: 15, go: 'songs' },
];
// Waiting for a person to approve. Nothing reaches creators before that.
export const IDEAS: (Mission & { why: string })[] = [
  { id: 'trip', title: 'Show your trip in 20 seconds', detail: 'From your front door to Costinești: transport, time, price.', every: 'This week', goal: 1, tickets: 2, eur: 0, go: 'links', why: 'Travel videos bring the most buyers per click in several countries.' },
  { id: 'kdance', title: 'Learn the K-Pop Days dance', detail: '8 counts, filmed outside, tag your city.', every: 'This month', goal: 1, tickets: 2, eur: 0, go: 'clips', why: 'K-Pop Days sells far less than its creators could carry.' },
  { id: 'duo', title: 'Film with a creator from another country', detail: 'Duet, stitch or call. Both of you count.', every: 'This month', goal: 1, tickets: 3, eur: 0, go: 'invite', why: 'Creators who invite others stay active longer.' },
  { id: 'cost', title: 'Everything I paid, on one screen', detail: 'Ticket, travel, tent, food. Honest numbers.', every: 'This week', goal: 1, tickets: 2, eur: 0, go: 'links', why: 'People ask about the price in the comments first.' },
];
