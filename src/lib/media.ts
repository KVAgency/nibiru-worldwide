// Which picture or film belongs to which event, clip and moment. Photos and films: Beach, Please! and NIBIRU (organiser), plus a few Pexels clips. See docs/CREDITS.md.
export type Media = { v?: string; p: string };                        // v: /footage/<v>.mp4 · p: /photos/<p>.webp or the film's own cover
export const photo = (p: string, small = false) => `/photos/${p}${small ? '-s' : ''}.webp`;
export const cover = (m: Media, small = false) => (m.v ? `/footage/${m.v}.jpg` : photo(m.p, small));
export const EVENT_MEDIA: Record<string, Media> = {
  bp27: { v: 'bp-air', p: 'aerial' }, galaxia: { p: 'galfire' }, nebula: { v: 'arena', p: 'nebpink' }, rock: { v: 'rock', p: 'rock' }, kpop: { v: 'laser', p: 'kpop' }, stardust: { v: 'drone', p: 'planets' }, retro: { v: 'retro', p: 'retro' },
};
export const CLIP_MEDIA: Record<string, Media> = {
  'main-day1': { v: 'bp-air', p: 'aerial' }, sunrise: { v: 'sunrise', p: 'sunset' }, camp: { p: 'camp' }, arrive: { v: 'train', p: 'promenade' }, 'kpop-dance': { v: 'dance', p: 'kpop' }, 'retro-night': { v: 'retro', p: 'retro' }, 'rock-wall': { v: 'rock', p: 'rock' }, food: { v: 'prom', p: 'food' },
};
// A moment inside a clip can have its own picture.
export const SCENE: Record<string, Media> = { arrival: { p: 'promenade' }, beach: { p: 'sunset' }, crowd: { v: 'hands', p: 'crowd' }, drop: { v: 'smoke', p: 'night' }, sunrise: { v: 'sunrise', p: 'sunset' }, camp: { p: 'camp' }, fireworks: { v: 'fireworks', p: 'fireworks' } };
// Creator videos in the sample world use these as covers, by what the video is about.
export const FORMAT_MEDIA: Record<string, Media[]> = {
  'Getting there': [{ v: 'prom', p: 'promenade' }, { p: 'couple' }, { v: 'drone', p: 'coast' }, { p: 'islandsun' }, { p: 'dusk' }], 'What it costs': [{ p: 'food' }, { p: 'camp' }, { v: 'tents', p: 'campgreen' }, { p: 'campgreen' }],
  'Crowd POV': [{ v: 'hands', p: 'crowd' }, { v: 'smoke', p: 'night' }, { v: 'bp-air', p: 'aerial' }, { v: 'stage', p: 'stage' }, { p: 'white' }], 'Day at the beach': [{ v: 'sunrise', p: 'sunset' }, { p: 'sunset' }, { v: 'planets', p: 'planets' }, { p: 'island' }, { p: 'islandtall' }],
  'Myth or true': [{ v: 'park', p: 'rides' }, { p: 'wheel' }, { v: 'wheel', p: 'wheel' }, { p: 'vip' }], 'With friends': [{ p: 'flag' }, { v: 'ride', p: 'swing' }, { p: 'people' }, { p: 'swing' }],
};
export const mediaFor = (format: string, seed: number): Media => { const a = FORMAT_MEDIA[format] ?? FORMAT_MEDIA['Crowd POV']; return a[Math.abs(seed) % a.length]; };
