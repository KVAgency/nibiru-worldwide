// Names appear on a big screen, so insults are refused. The list is written in ROT13 to keep it out of sight.
const turn = (s: string) => s.replace(/[a-z]/g, c => String.fromCharCode(((c.charCodeAt(0) - 84) % 26) + 97)).split(' ');
const PART = turn('cvmqn cvmqr zhvr zhvfg pnpng pbnvr ynontvh shghgv shgrz shghv shgzn fhtrb fhtvchyn ontchyn shpx phag avttre avttn snttbg ovgpu juber nffubyr uvgyre xhejn uherafbua chggnan fnybcr crqbsvy'), WORD = new Set(turn('chyn chyr cravf phein pheir puhw sbgmr chgn ongneq cbea qvpx pbpx encr shgh shgr nany frk anmv nefpu fuvg zreqr zvreqn'));
const LIKE: Record<string, string> = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', $: 's', '@': 'a' };
const once = (s: string) => s.replace(/(.)\1+/g, '$1');
export function rude(name: string) {
  const words = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[013457$@]/g, c => LIKE[c]).split(/[^a-z]+/).filter(Boolean), all = words.join('');
  return words.some(w => WORD.has(w) || WORD.has(once(w))) || (words.every(w => w.length === 1) && WORD.has(all)) || [all, once(all)].some(x => PART.some(p => x.includes(p)));
}
