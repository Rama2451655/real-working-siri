import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Real 3D WebGL background (three.js). Layers, back to front:
 *  1. animated nebula / aurora shader (fbm noise) that slowly flows
 *  2. a spiral galaxy of 1,400 twinkling particles that rotates in depth
 *  3. a glowing core (sphere / torus knot / icosahedron) with a fresnel-rim shader and a breathing surface
 *  4. three gyroscope rings, 12 drifting crystal wireframes (gold + cyan)
 * The camera drifts with your finger / mouse and with the phone's tilt (parallax).
 * The whole scene reacts to the assistant: Idle (calm indigo), Listening (cyan + rose, big breathing),
 * Thinking (violet + gold, fast spin), Speaking (emerald + sky, pulsing waves).
 * Safety: pauses when the app is hidden, ~45 fps cap, pixel ratio <= 1.5, honours "reduce motion",
 * disposes everything on unmount and shows a CSS aurora if WebGL is not available.
 */

const STATE_COLORS = {
  Idle: { a: [0.36, 0.42, 1.0], b: [0.78, 0.36, 1.0], energy: 0.35, spin: 1.0 },
  Listening: { a: [0.15, 0.85, 1.0], b: [1.0, 0.3, 0.55], energy: 1.0, spin: 2.2 },
  Thinking: { a: [0.62, 0.42, 1.0], b: [1.0, 0.8, 0.4], energy: 0.8, spin: 3.4 },
  Speaking: { a: [0.2, 1.0, 0.72], b: [0.3, 0.7, 1.0], energy: 1.3, spin: 1.6 }
};

const NEBULA_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const NEBULA_FRAG = `
precision mediump float;
varying vec2 vUv;
uniform float uTime;
uniform vec3 uColA;
uniform vec3 uColB;
uniform float uEnergy;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}
void main() {
  vec2 p = (vUv - 0.5) * vec2(1.4, 2.2) * 2.0;
  float t = uTime * 0.045;
  float n1 = fbm(p + vec2(t, -t * 0.6));
  float n2 = fbm(p * 1.7 - vec2(t * 0.8, t) + n1 * 1.4);
  vec3 deep = vec3(0.015, 0.012, 0.06);
  vec3 col = mix(deep, uColA * 0.55, smoothstep(0.25, 0.85, n1));
  col = mix(col, uColB * 0.7, smoothstep(0.4, 0.95, n2) * (0.55 + 0.25 * uEnergy));
  float ridge = smoothstep(0.55, 0.0, abs(n2 - 0.52)) * 0.28;
  col += mix(uColA, uColB, n1) * ridge;
  float vign = smoothstep(1.25, 0.15, length(vUv - 0.5) * 1.55);
  gl_FragColor = vec4(col * (0.5 + 0.9 * vign), 1.0);
}`;

const CORE_VERT = `
varying vec3 vN;
varying vec3 vV;
varying float vWave;
uniform float uTime;
uniform float uPulse;
void main() {
  float w = sin(position.y * 3.2 + uTime * 1.7) * 0.5 + 0.5;
  vec3 pos = position + normal * (w * 0.07 * uPulse);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  vWave = w;
  gl_Position = projectionMatrix * mv;
}`;

const CORE_FRAG = `
precision mediump float;
varying vec3 vN;
varying vec3 vV;
varying float vWave;
uniform vec3 uColA;
uniform vec3 uColB;
void main() {
  float f = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 2.2);
  vec3 col = mix(uColA, uColB, clamp(vWave * 0.7 + f * 0.6, 0.0, 1.0));
  gl_FragColor = vec4(col * (0.55 + f * 1.5), f * 0.95 + 0.14);
}`;

const STAR_VERT = `
attribute float aSize;
attribute float aPhase;
attribute float aMix;
uniform float uTime;
uniform float uPx;
varying float vTw;
varying float vMix;
void main() {
  vec3 p = position;
  float a = uTime * 0.05 + aPhase * 0.4;
  float c = cos(a);
  float s = sin(a);
  p.xz = mat2(c, -s, s, c) * p.xz;
  p.y += sin(uTime * 0.5 + aPhase * 6.0) * 0.09;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(aSize * uPx * (9.0 / max(-mv.z, 0.5)), 1.0, 22.0);
  vTw = 0.5 + 0.5 * sin(uTime * (0.8 + aPhase) + aPhase * 20.0);
  vMix = aMix;
}`;

const STAR_FRAG = `
precision mediump float;
varying float vTw;
varying float vMix;
uniform vec3 uColA;
uniform vec3 uColB;
void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r = length(d);
  if (r > 0.5) discard;
  float g = smoothstep(0.5, 0.0, r);
  vec3 gold = vec3(1.0, 0.82, 0.5);
  vec3 col = mix(mix(uColA, uColB, vMix), gold, step(0.93, vMix));
  gl_FragColor = vec4(col * (0.7 + vTw), g * (0.3 + 0.7 * vTw));
}`;

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

export default function ThreeBackground({ mode = 'mesh', active = false, state }) {
  const mountRef = useRef(null);
  const stateRef = useRef('Idle');
  stateRef.current = state || (active ? 'Listening' : 'Idle');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;
    if (!webglAvailable()) {
      setFailed(true);
      return undefined;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'low-power' });
    } catch {
      setFailed(true);
      return undefined;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    const el = renderer.domElement;
    el.style.width = '100%';
    el.style.height = '100%';
    el.style.display = 'block';
    container.appendChild(el);

    const disposables = [];
    const track = (o) => { disposables.push(o); return o; };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 80);
    camera.position.set(0, 0, 5);

    const colA = new THREE.Color(0.36, 0.42, 1.0);
    const colB = new THREE.Color(0.78, 0.36, 1.0);
    const tgtA = new THREE.Color();
    const tgtB = new THREE.Color();

    // 1. nebula backdrop
    const nebulaMat = track(new THREE.ShaderMaterial({
      vertexShader: NEBULA_VERT,
      fragmentShader: NEBULA_FRAG,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTime: { value: 0 },
        uColA: { value: colA },
        uColB: { value: colB },
        uEnergy: { value: 0.35 }
      }
    }));
    const nebulaGeo = track(new THREE.PlaneGeometry(1, 1));
    const nebula = new THREE.Mesh(nebulaGeo, nebulaMat);
    nebula.position.z = -14;
    nebula.renderOrder = -10;
    scene.add(nebula);

    // 2. galaxy particles
    const N = 1400;
    const pos = new Float32Array(N * 3);
    const size = new Float32Array(N);
    const phase = new Float32Array(N);
    const mix = new Float32Array(N);
    for (let i = 0; i < N; i += 1) {
      const arm = i % 3;
      const r = Math.pow(Math.random(), 0.62) * 7.5 + 0.9;
      const ang = r * 0.85 + arm * ((Math.PI * 2) / 3) + (Math.random() - 0.5) * 0.7;
      pos[i * 3] = Math.cos(ang) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * (1.2 + r * 0.25);
      pos[i * 3 + 2] = Math.sin(ang) * r - 2.5;
      size[i] = 0.6 + Math.random() * 2.2;
      phase[i] = Math.random();
      mix[i] = Math.random();
    }
    const starGeo = track(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
    starGeo.setAttribute('aMix', new THREE.BufferAttribute(mix, 1));
    const starMat = track(new THREE.ShaderMaterial({
      vertexShader: STAR_VERT,
      fragmentShader: STAR_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPx: { value: dpr },
        uColA: { value: colA },
        uColB: { value: colB }
      }
    }));
    const stars = new THREE.Points(starGeo, starMat);
    stars.frustumCulled = false;
    scene.add(stars);

    // 3. glowing core
    let coreGeo;
    let wireGeo;
    if (mode === 'knot') {
      coreGeo = new THREE.TorusKnotGeometry(1.0, 0.34, 160, 24);
      wireGeo = new THREE.TorusKnotGeometry(1.0, 0.34, 70, 10);
    } else if (mode === 'icosa') {
      coreGeo = new THREE.IcosahedronGeometry(1.5, 1);
      wireGeo = new THREE.IcosahedronGeometry(1.56, 1);
    } else {
      coreGeo = new THREE.IcosahedronGeometry(1.35, 5);
      wireGeo = new THREE.IcosahedronGeometry(1.42, 2);
    }
    track(coreGeo);
    track(wireGeo);
    const coreMat = track(new THREE.ShaderMaterial({
      vertexShader: CORE_VERT,
      fragmentShader: CORE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPulse: { value: 1 },
        uColA: { value: colA },
        uColB: { value: colB }
      }
    }));
    const core = new THREE.Mesh(coreGeo, coreMat);
    const wireEdges = track(new THREE.WireframeGeometry(wireGeo));
    const wireMat = track(new THREE.LineBasicMaterial({ color: 0x9fb0ff, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }));
    const wire = new THREE.LineSegments(wireEdges, wireMat);
    const coreGroup = new THREE.Group();
    coreGroup.add(core);
    coreGroup.add(wire);
    scene.add(coreGroup);

    // 4a. gyroscope rings
    const rings = [];
    for (let i = 0; i < 3; i += 1) {
      const g = track(new THREE.TorusGeometry(2.1 + i * 0.38, 0.007 + i * 0.002, 6, 180));
      const m = track(new THREE.MeshBasicMaterial({ color: i === 1 ? 0xffd28a : 0x8fd8ff, transparent: true, opacity: 0.5 - i * 0.1, blending: THREE.AdditiveBlending, depthWrite: false }));
      const ring = new THREE.Mesh(g, m);
      ring.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      rings.push({ mesh: ring, sx: 0.12 + i * 0.07, sy: 0.18 - i * 0.05 });
      scene.add(ring);
    }

    // 4b. crystal wireframes
    const crystalGeos = [track(new THREE.OctahedronGeometry(0.2, 0)), track(new THREE.TetrahedronGeometry(0.22, 0))];
    const crystalEdges = crystalGeos.map((g) => track(new THREE.EdgesGeometry(g)));
    const matGold = track(new THREE.LineBasicMaterial({ color: 0xffd28a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    const matCyan = track(new THREE.LineBasicMaterial({ color: 0x7fe3ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    const crystals = [];
    for (let i = 0; i < 12; i += 1) {
      const c = new THREE.LineSegments(crystalEdges[i % 2], i % 3 === 0 ? matGold : matCyan);
      const ang = (i / 12) * Math.PI * 2 + Math.random() * 0.6;
      const rad = 2.6 + Math.random() * 3.4;
      const base = { x: Math.cos(ang) * rad, y: (Math.random() - 0.5) * 6, z: Math.sin(ang) * rad * 0.6 - 1 };
      c.position.set(base.x, base.y, base.z);
      c.scale.setScalar(0.6 + Math.random() * 1.3);
      crystals.push({ mesh: c, base, sp: 0.15 + Math.random() * 0.5, ph: Math.random() * 6.28, rx: Math.random() * 0.8, ry: Math.random() * 0.8 });
      scene.add(c);
    }

    // sizing
    const resize = () => {
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 640;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const dist = camera.position.z - nebula.position.z;
      const vh = 2 * dist * Math.tan((camera.fov * Math.PI) / 360);
      nebula.scale.set(vh * camera.aspect * 1.25, vh * 1.25, 1);
      // keep the core inside the screen on narrow phones
      coreGroup.scale.setScalar(Math.min(1, camera.aspect * 1.25));
    };
    resize();
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(resize);
      ro.observe(container);
    } else {
      window.addEventListener('resize', resize);
    }

    // parallax: finger / mouse + phone tilt
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      look.tx = (e.clientX / w - 0.5) * 2;
      look.ty = -(e.clientY / h - 0.5) * 2;
    };
    const onTilt = (e) => {
      if (e.gamma == null || e.beta == null) return;
      look.tx = Math.max(-1, Math.min(1, e.gamma / 30));
      look.ty = Math.max(-1, Math.min(1, -(e.beta - 45) / 30));
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('deviceorientation', onTilt, { passive: true });

    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const motion = reduce ? 0.3 : 1;

    let energy = 0.35;
    let spin = 1;
    let t = 0;
    let last = performance.now();
    let lastDraw = 0;
    let raf = 0;
    let disposed = false;

    const frame = () => {
      if (disposed) return;
      raf = requestAnimationFrame(frame);
      if (document.hidden) { last = performance.now(); return; }
      const now = performance.now();
      if (now - lastDraw < 22) return; // ~45 fps cap
      lastDraw = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt * motion;

      const cfg = STATE_COLORS[stateRef.current] || STATE_COLORS.Idle;
      tgtA.setRGB(cfg.a[0], cfg.a[1], cfg.a[2]);
      tgtB.setRGB(cfg.b[0], cfg.b[1], cfg.b[2]);
      colA.lerp(tgtA, 0.04);
      colB.lerp(tgtB, 0.04);
      energy += (cfg.energy - energy) * 0.05;
      spin += (cfg.spin - spin) * 0.05;

      nebulaMat.uniforms.uTime.value = t;
      nebulaMat.uniforms.uEnergy.value = energy;
      starMat.uniforms.uTime.value = t * (0.6 + energy * 0.5);
      coreMat.uniforms.uTime.value = t * (0.8 + energy);
      coreMat.uniforms.uPulse.value = 0.6 + energy * 1.2;

      const breathe = 1 + Math.sin(t * (2 + energy * 3)) * 0.035 * (0.4 + energy);
      coreGroup.rotation.y += dt * 0.35 * spin * motion;
      coreGroup.rotation.x = Math.sin(t * 0.4) * 0.35;
      core.scale.setScalar(breathe);
      wire.scale.setScalar(breathe * (1.02 + 0.02 * Math.sin(t * 1.3)));
      wireMat.opacity = 0.2 + 0.18 * energy;

      for (let i = 0; i < rings.length; i += 1) {
        const r = rings[i];
        r.mesh.rotation.x += dt * r.sx * spin * motion;
        r.mesh.rotation.y += dt * r.sy * spin * motion;
        r.mesh.scale.setScalar(1 + Math.sin(t * 1.4 + i) * 0.025 * energy);
      }
      for (let i = 0; i < crystals.length; i += 1) {
        const c = crystals[i];
        c.mesh.rotation.x += dt * c.rx * spin * motion;
        c.mesh.rotation.y += dt * c.ry * spin * motion;
        c.mesh.position.y = c.base.y + Math.sin(t * c.sp + c.ph) * 0.35;
        c.mesh.position.x = c.base.x + Math.cos(t * c.sp * 0.7 + c.ph) * 0.2;
      }

      look.x += (look.tx - look.x) * 0.05;
      look.y += (look.ty - look.y) * 0.05;
      camera.position.x = look.x * 0.7;
      camera.position.y = look.y * 0.45;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };
    frame();

    const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); };
    const onRestored = () => { if (!disposed) { cancelAnimationFrame(raf); frame(); } };
    el.addEventListener('webglcontextlost', onLost);
    el.addEventListener('webglcontextrestored', onRestored);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('deviceorientation', onTilt);
      el.removeEventListener('webglcontextlost', onLost);
      el.removeEventListener('webglcontextrestored', onRestored);
      disposables.forEach((d) => { try { d.dispose(); } catch { /* ignore */ } });
      try { renderer.dispose(); } catch { /* ignore */ }
      try { renderer.forceContextLoss(); } catch { /* ignore */ }
      if (el.parentNode === container) container.removeChild(el);
    };
  }, [mode]);

  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      <div className="bg-aurora absolute inset-0" />
      {!failed && <div ref={mountRef} className="absolute inset-0 opacity-90" />}
      <div className="absolute inset-0 bg-vignette" />
    </div>
  );
}
