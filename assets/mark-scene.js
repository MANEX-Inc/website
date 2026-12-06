                                                     
                                                                                                 
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildChip, PACKAGE } from './chip-geometry.js';

const ENTRANCE = 2.8;
const ease = (x) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);
const easeIO = (x) => { x = Math.min(Math.max(x, 0), 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

export function mountMark(host, opts) {
  const reduce = !!opts.reduce;
  const mobile = !!opts.mobile;
  const gsap = opts.gsap || null;
  const ScrollTrigger = opts.ScrollTrigger || null;

  const canvas = document.createElement('canvas');
  canvas.className = 'ribbon-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: 'high-performance' });
  } catch (err) { canvas.remove(); throw err; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.set(0, 0, 6.4);

  const chip = buildChip();
  const root = new THREE.Group();
  scene.add(root);

                                      
  const packageMat = new THREE.MeshPhysicalMaterial({ color: 0xc2c8d4, metalness: 1, roughness: 0.26, clearcoat: 0.5, clearcoatRoughness: 0.15 });
  const pkg = new THREE.Mesh(new RoundedBoxGeometry(chip.package.w, chip.package.h, chip.package.t, 4, chip.package.radius), packageMat);
  root.add(pkg);

                                                
  const coreMat = new THREE.MeshPhysicalMaterial({ color: 0xa90d24, metalness: 0.7, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const core = new THREE.Mesh(new THREE.BoxGeometry(chip.coreSize, chip.coreSize, 0.02), coreMat);
  core.position.z = chip.package.t / 2 + 0.012;
  root.add(core);

                                           
  const tileMat = new THREE.MeshPhysicalMaterial({ color: 0x1a1d25, metalness: 0.55, roughness: 0.38, clearcoat: 0.3 });
  const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), tileMat, chip.tiles.length);
  root.add(tiles);

                                      
  const pinMat = new THREE.MeshPhysicalMaterial({ color: 0xcaa968, metalness: 1, roughness: 0.34, clearcoat: 0.3 });
  const pins = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), pinMat, chip.pins.length);
  root.add(pins);

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const tileRest = chip.tiles.map((t) => new THREE.Vector3(t.x, t.y, t.z));
  const pinRest = chip.pins.map((pn) => new THREE.Vector3(pn.x, pn.y, pn.z));

                                                                    
  const key = new THREE.DirectionalLight(0xffffff, 1.3);
  key.position.set(2.5, 4, 5);
  scene.add(key);
  const rim = new THREE.PointLight(0xed2338, 4, 14, 2);
  rim.position.set(-3.4, -2.2, 2.4);
  scene.add(rim);

              
  function resize() {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

                                                                                           
  const state = { p: 0 };
  let tween = null;
  if (gsap && ScrollTrigger && !reduce) {
    tween = gsap.to(state, { p: 1, ease: 'none', scrollTrigger: { trigger: opts.trigger || host, start: 'top top', end: 'bottom top', scrub: 0.6 } });
  }
  function onScrollFallback() {
    if (tween) return;
    const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    state.p = Math.min(Math.max(window.scrollY / max, 0), 1);
  }
  window.addEventListener('scroll', onScrollFallback, { passive: true });

                                                                                         
  function assemble(t) {
    const pkgK = 0.86 + 0.14 * easeIO(t / 1.3);
    pkg.scale.setScalar(pkgK);
    core.scale.setScalar(pkgK);
    for (let i = 0; i < chip.tiles.length; i++) {
      const delay = 0.35 + (i % 4) * 0.12 + Math.floor(i / 4) * 0.08;
      const k = ease((t - delay) / 0.7);
      p.copy(tileRest[i]); p.z += (1 - k) * 0.55;
      s.set(chip.tiles[i].s, chip.tiles[i].s, 0.06 * (0.5 + 0.5 * k));
      m.compose(p, q, s);
      tiles.setMatrixAt(i, m);
    }
    tiles.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < chip.pins.length; i++) {
      const pn = chip.pins[i];
      const delay = 1.1 + (i % 12) * 0.05;
      const k = ease((t - delay) / 0.6);
      p.copy(pinRest[i]);
      s.set(pn.sx, pn.sy, pn.sz * Math.max(k, 0.001));
      m.compose(p, q, s);
      pins.setMatrixAt(i, m);
    }
    pins.instanceMatrix.needsUpdate = true;
  }

                                                                           
  let visible = true, running = false, raf = 0, t0 = 0, assembling = !reduce;
  const io = new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    if (visible) start(); else stop();
  }, { threshold: 0 });
  io.observe(host);
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (visible) start(); });

  function frame(now) {
    if (!running) return;
    const t = (now - t0) / 1000;
    if (assembling) {
      assemble(t);
      if (t > ENTRANCE) assembling = false;
    }
    if (!tween) onScrollFallback();
    const pr = state.p;
    root.rotation.set(0.55 - pr * 0.25, -0.5 + pr * 1.0, 0);
    root.position.y = (0.5 - pr) * 0.12;
    camera.position.z = 6.4 - pr * 0.7;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (running) return;
    running = true;
    t0 = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();
    destroy();
    host.classList.add('is-static');
  });

  if (reduce) {
    assemble(ENTRANCE + 1);
    root.rotation.set(0.55 - 0.125, -0.5 + 0.25, 0);
    renderer.render(scene, camera);
  } else {
    start();
  }

  function destroy() {
    stop();
    io.disconnect();
    ro.disconnect();
    window.removeEventListener('scroll', onScrollFallback);
    if (tween) tween.kill();
    packageMat.dispose(); coreMat.dispose(); tileMat.dispose(); pinMat.dispose();
    pkg.geometry.dispose(); core.geometry.dispose(); tiles.geometry.dispose(); pins.geometry.dispose();
    envRT.dispose(); pmrem.dispose(); renderer.dispose();
    canvas.remove();
  }
  return { destroy: destroy };
}