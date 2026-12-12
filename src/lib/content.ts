// Missions: what creators do this week, and what the AI proposes next.
export type Mission = { id: string; title: string; detail: string; every: 'This week' | 'This month'; goal: number; tickets: number; eur: number; go: 'links' | 'songs' | 'invite' | 'avatar' };
export const MISSIONS: Mission[] = [
  { id: 'first', title: 'Post your first video', detail: 'Make one link, post the video, put the link in your bio or story.', every: 'This week', goal: 1, tickets: 1, eur: 0, go: 'links' },
  { id: 'idea1', title: 'Film one recommended idea', detail: 'Pick one on the home screen and film it your way.', every: 'This week', goal: 1, tickets: 2, eur: 0, go: 'links' },
  { id: 'avatar', title: 'Wear the profile picture', detail: 'Use the festival frame for 48 hours.', every: 'This week', goal: 1, tickets: 1, eur: 0, go: 'avatar' },
  { id: 'friend2', title: 'Bring 2 creators from your city', detail: 'They join with your invite link.', every: 'This month', goal: 2, tickets: 3, eur: 0, go: 'invite' },
  { id: 'song1', title: 'Use one new song', detail: 'One video with the sound and one story with the song card.', every: 'This month', goal: 1, tickets: 0, eur: 15, go: 'songs' },
];
// Waiting for a person to approve. Nothing reaches creators before that.
export const IDEAS: (Mission & { why: string })[] = [
  { id: 'trip', title: 'Show your trip in 20 seconds', detail: 'From your front door to Costinești: transport, time, price.', every: 'This week', goal: 1, tickets: 2, eur: 0, go: 'links', why: 'Travel videos bring the most buyers per click in several countries.' },
  { id: 'kdance', title: 'Learn the K-Pop Days dance', detail: '8 counts, filmed outside, tag your city.', every: 'This month', goal: 1, tickets: 2, eur: 0, go: 'links', why: 'K-Pop Days sells far less than its creators could carry.' },
  { id: 'duo', title: 'Film with a creator from another country', detail: 'Duet, stitch or call. Both of you count.', every: 'This month', goal: 1, tickets: 3, eur: 0, go: 'invite', why: 'Creators who invite others stay active longer.' },
  { id: 'cost', title: 'Everything I paid, on one screen', detail: 'Ticket, travel, tent, food. Honest numbers.', every: 'This week', goal: 1, tickets: 2, eur: 0, go: 'links', why: 'People ask about the price in the comments first.' },
];
