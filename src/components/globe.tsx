'use client';
// The Earth at night, seen from space. City lights are real (NASA Black Marble); every arc is a creator city sending fans to the beach.
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export type Dot = { lat: number; lng: number; w: number };
export type Ping = { id: string; lat: number; lng: number };
const HOME = { lat: 43.95, lng: 28.64 }, rad = Math.PI / 180;
const at = (lat: number, lng: number, r = 1) => new THREE.Vector3(r * Math.cos(lat * rad) * Math.sin(lng * rad), r * Math.sin(lat * rad), r * Math.cos(lat * rad) * Math.cos(lng * rad));

const EARTH_V = `varying vec2 vUv; varying vec3 vN; varying vec3 vP; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }`;
const EARTH_F = `uniform sampler2D night, relief; uniform vec3 accent; varying vec2 vUv; varying vec3 vN; varying vec3 vP;
void main(){ vec3 n=texture2D(night,vUv).rgb; vec4 r=texture2D(relief,vUv); vec2 px=vec2(1./2048.,1./1024.);
  float h=r.r, dx=texture2D(relief,vUv+vec2(px.x,0.)).r-h, dy=texture2D(relief,vUv+vec2(0.,px.y)).r-h; float land=1.-smoothstep(.35,.6,r.g);
  float lum=max(n.r,n.g)-n.b*.30; float lit=smoothstep(.010,.17,lum); vec3 sea=vec3(.0018,.0042,.0092); vec3 soil=vec3(.0105,.0132,.0185)+vec3(.5,.6,.8)*(dx-dy)*.16;
  vec3 c=mix(sea,max(soil,vec3(.004)),land); c+=vec3(1.,.62,.26)*pow(lit,1.5)*1.15; c+=vec3(1.,.92,.78)*pow(lit,4.)*1.5;
  vec3 v=normalize(-vP); float f=1.-max(dot(vN,v),0.); float sun=smoothstep(.05,1.,dot(vN,normalize(vec3(-.75,.55,.12))));
  c+=vec3(.03,.10,.24)*sun*pow(f,1.6)*.75; c+=mix(vec3(.10,.34,.9),accent,.2)*pow(f,6.)*.75; gl_FragColor=vec4(c,1.); }`;
const AIR_V = `varying vec3 vN; varying vec3 vP; void main(){ vN=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }`;
const AIR_F = `uniform vec3 accent; varying vec3 vN; varying vec3 vP; void main(){ float d=max(0.,-dot(vN,normalize(-vP))); float f=pow(min(1.,d/.52),3.6); float s=.16+.84*smoothstep(-.2,1.,dot(normalize(vN.xy+1e-4),normalize(vec2(-.75,.62)))); gl_FragColor=vec4(mix(vec3(.14,.40,1.),accent,.16)*f*s*.95,f); }`;
const ARC_F = `uniform float t, o, k; uniform vec3 accent; varying vec2 vUv; void main(){ float h=fract(t*.16+o)*1.5-.2; float d=h-vUv.x; float tail=smoothstep(.42,0.,d)*step(0.,d); float head=smoothstep(.02,0.,abs(d)); float a=(.10+tail*.95+head*1.6)*k; gl_FragColor=vec4(mix(accent,vec3(1.),head*.8),1.)*a; }`;
const RING_F = `uniform float t; uniform vec3 accent; varying vec2 vUv; void main(){ float d=length(vUv-.5)*2.; float a=0.; for(int i=0;i<3;i++){ float p=fract(t*.45+float(i)/3.); a+=smoothstep(.05,0.,abs(d-p))*(1.-p); } a+=smoothstep(.13,.02,d)*2.; gl_FragColor=vec4(accent*a,a); }`;

export function Globe({ dots, pings = [], accent = '#14ff2c', className = '', dist = 3.1, shift = [0, 0], focus = { lat: 40, lng: 14 }, drag = false, label, lit, glow = 1 }: { dots: Dot[]; pings?: Ping[]; lit?: Ping[]; glow?: number; accent?: string; className?: string; dist?: number; shift?: [number, number]; focus?: { lat: number; lng: number }; drag?: boolean; label?: string }) {
  const box = useRef<HTMLDivElement>(null), tag = useRef<HTMLDivElement>(null), bus = useRef<{ ping: (p: Ping) => void; tint: (c: string) => void; light: (p: Ping) => void; dark: () => void } | null>(null), seen = useRef(new Set<string>());
  useEffect(() => {
    const el = box.current!, quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, small = innerWidth < 760;
    let gl: THREE.WebGLRenderer; try { gl = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { el.style.background = 'radial-gradient(circle at 60% 60%, #0b2038, #000 60%)'; return; }
    gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.75)); gl.setClearColor(0x000000, 1); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.25; el.prepend(gl.domElement); Object.assign(gl.domElement.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', opacity: '0', transition: 'opacity 1.4s' });
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 60), world = new THREE.Group(), col = new THREE.Color(accent), load = new THREE.TextureLoader(), kill: { dispose: () => void }[] = []; scene.add(world);
    const tex = (u: string, srgb: boolean) => { const x = load.load(u, () => { gl.domElement.style.opacity = '1'; }); x.anisotropy = 8; if (srgb) x.colorSpace = THREE.SRGBColorSpace; kill.push(x); return x; }, keep = <T extends { dispose: () => void }>(x: T) => (kill.push(x), x);
    const ball = keep(new THREE.SphereGeometry(1, 128, 96)); ball.rotateY(-Math.PI / 2);
    world.add(new THREE.Mesh(ball, keep(new THREE.ShaderMaterial({ vertexShader: EARTH_V, fragmentShader: EARTH_F, uniforms: { night: { value: tex('/earth/earth-night.webp', true) }, relief: { value: tex('/earth/relief.webp', false) }, accent: { value: col } } }))));
    scene.add(new THREE.Mesh(keep(new THREE.SphereGeometry(1.17, 64, 48)), keep(new THREE.ShaderMaterial({ vertexShader: AIR_V, fragmentShader: AIR_F, uniforms: { accent: { value: col } }, side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }))));
    // stars
    const sp = new Float32Array(900 * 3); for (let i = 0; i < 900; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(18 + Math.random() * 10); sp.set([v.x, v.y, v.z], i * 3); } const sg = keep(new THREE.BufferGeometry()); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); scene.add(new THREE.Points(sg, keep(new THREE.PointsMaterial({ color: 0x9fb4d8, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false }))));
    // cities
    const disc = keep(new THREE.CircleGeometry(0.0044, 14)), dm = keep(new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })), inst = new THREE.InstancedMesh(disc, dm, Math.max(1, dots.length)), m4 = new THREE.Matrix4(), up = new THREE.Vector3(0, 0, 1);
    dots.forEach((d, i) => { const p = at(d.lat, d.lng, 1.004); m4.compose(p, new THREE.Quaternion().setFromUnitVectors(up, p.clone().normalize()), new THREE.Vector3(1, 1, 1).multiplyScalar((0.6 + d.w * 1.1) * (0.4 + glow * 0.6))); inst.setMatrixAt(i, m4); }); inst.count = dots.length; world.add(inst);
    // arcs
    const home = at(HOME.lat, HOME.lng), arcs: { m: THREE.ShaderMaterial; die?: number; mesh: THREE.Mesh }[] = [];
    const arc = (lat: number, lng: number, o: number, k: number, out = false) => { const a = out ? home.clone() : at(lat, lng), home2 = out ? at(lat, lng) : home, g = a.angleTo(home2), lift = 1 + Math.min(0.55, g * 0.42), q = (f: number) => a.clone().lerp(home2, f).normalize().multiplyScalar(lift), c = new THREE.CubicBezierCurve3(a.clone().multiplyScalar(1.003), q(0.28), q(0.72), home2.clone().multiplyScalar(1.003)), geo = new THREE.TubeGeometry(c, 44, 0.0017, 5), m = new THREE.ShaderMaterial({ vertexShader: EARTH_V, fragmentShader: ARC_F, uniforms: { t: { value: 0 }, o: { value: o }, k: { value: k }, accent: { value: col } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), mesh = new THREE.Mesh(geo, m); world.add(mesh); const r = { m, mesh } as (typeof arcs)[number]; arcs.push(r); return r; };
    [...dots].sort((a, b) => b.w - a.w).slice(0, small ? 34 : 64).forEach((d, i) => arc(d.lat, d.lng, (i * 0.618) % 1, (0.5 + d.w * 0.4) * glow));
    const ring = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.34, 0.34)), keep(new THREE.ShaderMaterial({ vertexShader: EARTH_V, fragmentShader: RING_F, uniforms: { t: { value: 0 }, accent: { value: col } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }))); ring.position.copy(home).multiplyScalar(1.006); ring.quaternion.setFromUnitVectors(up, home.clone().normalize()); world.add(ring);
    const comp = new EffectComposer(gl); comp.addPass(new RenderPass(scene, cam)); const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), (small ? 0.36 : 0.46) * glow, 0.6, 0.3); comp.addPass(bloom); comp.addPass(new OutputPass());
    let W = 0, H = 0; const size = () => { W = el.clientWidth; H = el.clientHeight; if (!W || !H) return; gl.setSize(W, H, false); comp.setPixelRatio(gl.getPixelRatio()); comp.setSize(W, H); cam.aspect = W / H; cam.position.z = dist; cam.setViewOffset(W, H, -shift[0] * W, -shift[1] * H, W, H); cam.updateProjectionMatrix(); }, ro = new ResizeObserver(size); ro.observe(el); size();
    let ox = 0, oy = 0, vx = 0, down: { x: number; y: number; ox: number; oy: number } | null = null, raf = 0, on = false, clock = 0, last = 0; const aim = { lat: focus.lat, lng: focus.lng };
    const pd = (ev: PointerEvent) => { down = { x: ev.clientX, y: ev.clientY, ox, oy }; el.setPointerCapture(ev.pointerId); }, pm = (ev: PointerEvent) => { if (!down) return; const n = down.ox - (ev.clientX - down.x) * 0.16; vx = n - ox; ox = n; oy = Math.max(-35, Math.min(35, down.oy + (ev.clientY - down.y) * 0.12)); }, pu = () => { down = null; };
    if (drag) { el.style.touchAction = 'pan-y'; el.style.cursor = 'grab'; el.addEventListener('pointerdown', pd); el.addEventListener('pointermove', pm); addEventListener('pointerup', pu); }
    // cities a campaign has reached: the news flies out, the city lights up and stays lit
    const lights: { mesh: THREE.Mesh; born: number }[] = [], halo = keep(new THREE.ShaderMaterial({ vertexShader: EARTH_V, fragmentShader: `uniform vec3 accent; varying vec2 vUv; void main(){ float d=length(vUv-.5)*2.; float a=pow(max(0.,1.-d),2.4)*1.2+smoothstep(.2,.05,d)*1.6; gl_FragColor=vec4(mix(accent,vec3(1.),smoothstep(.22,.0,d)*.8)*a,a); }`, uniforms: { accent: { value: col } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })), pad = keep(new THREE.PlaneGeometry(0.05, 0.05));
    const v = new THREE.Vector3(), frame = (ms: number) => { const dt = Math.min(0.05, (ms - last) / 1000 || 0.016); last = ms; clock += dt; if (!down) { vx *= 0.94; ox += vx; }
      const lng = aim.lng + ox + Math.sin(clock * 0.09) * 9, lat = aim.lat + oy + Math.sin(clock * 0.07) * 2; world.rotation.set(lat * rad, -lng * rad, 0, 'XYZ');
      for (let i = arcs.length - 1; i >= 0; i--) { const a = arcs[i]; a.m.uniforms.t.value = a.die ? a.m.uniforms.t.value + dt * 3.4 : clock; if (a.die && ms > a.die) { world.remove(a.mesh); a.mesh.geometry.dispose(); a.m.dispose(); arcs.splice(i, 1); } } (ring.material as THREE.ShaderMaterial).uniforms.t.value = clock; for (const l of lights) { const p = Math.min(1, (ms - l.born - 1100) / 900), k = p <= 0 ? 0.001 : 1 + 2.6 * Math.pow(1 - p, 3); l.mesh.scale.setScalar(k); }
      if (tag.current) { v.copy(home).multiplyScalar(1.01); world.updateMatrixWorld(); v.applyMatrix4(world.matrixWorld); const front = v.z > 0.25; v.project(cam); tag.current.style.transform = `translate(${((v.x + 1) / 2) * W}px, ${((1 - v.y) / 2) * H}px)`; tag.current.style.opacity = front ? '1' : '0'; }
      comp.render(dt); if (!quiet) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([x]) => { if (x.isIntersecting && !on) { on = true; raf = requestAnimationFrame(frame); } else if (!x.isIntersecting && on) { on = false; cancelAnimationFrame(raf); } }, { rootMargin: '80px' }); io.observe(el);
    bus.current = { ping: p => { const r = arc(p.lat, p.lng, 0, 2.4); r.m.uniforms.t.value = 0.8; r.die = performance.now() + 2000; }, tint: c => col.set(c), light: p => { const r = arc(p.lat, p.lng, 0, 1.5, true); r.m.uniforms.t.value = 0.8; r.die = performance.now() + 1700; const m = new THREE.Mesh(pad, halo), w = at(p.lat, p.lng, 1.007); m.position.copy(w); m.quaternion.setFromUnitVectors(up, w.clone().normalize()); m.scale.setScalar(0.001); world.add(m); lights.push({ mesh: m, born: performance.now() }); }, dark: () => { for (const l of lights) world.remove(l.mesh); lights.length = 0; } };
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); if (drag) { el.removeEventListener('pointerdown', pd); el.removeEventListener('pointermove', pm); removeEventListener('pointerup', pu); } arcs.forEach(a => { a.mesh.geometry.dispose(); a.m.dispose(); }); kill.forEach(x => x.dispose()); comp.dispose(); gl.dispose(); gl.domElement.remove(); bus.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dots.length, dist, shift[0], shift[1], focus.lat, focus.lng]);
  useEffect(() => { bus.current?.tint(accent); }, [accent]);
  useEffect(() => { const first = seen.current.size === 0; for (const p of pings) { if (seen.current.has(p.id)) continue; seen.current.add(p.id); if (!first) bus.current?.ping(p); } }, [pings]);
  const on = useRef(new Set<string>());
  useEffect(() => { if (!lit || !bus.current) return; const ids = new Set(lit.map(x => x.id)); if ([...on.current].some(x => !ids.has(x))) { bus.current.dark(); on.current.clear(); } for (const p of lit) if (!on.current.has(p.id)) { on.current.add(p.id); bus.current.light(p); } }, [lit]);
  return <div ref={box} className={`relative overflow-hidden ${className}`} aria-hidden><div ref={tag} className="pointer-events-none absolute left-0 top-0 transition-opacity">{label && <span className="absolute bottom-4 left-3 whitespace-nowrap rounded-full bg-black/70 px-3 py-1 text-[13px] font-semibold text-white ring-1 ring-white/20 backdrop-blur">{label}</span>}</div></div>;
}
