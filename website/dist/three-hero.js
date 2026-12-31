/** VELNQO landing hero — a lightweight, fabric-led Three.js product scene. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const app = document.querySelector('#app');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let mountedHost = null;
let isActive = false;
let teardown = () => {};

function createSparkleTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function createBackdropTexture() {
  const size = 768;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const base = ctx.createRadialGradient(size * 0.5, size * 0.4, size * 0.04, size * 0.5, size * 0.5, size * 0.75);
  base.addColorStop(0, '#24503a');
  base.addColorStop(0.55, '#152e24');
  base.addColorStop(1, '#050907');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  ctx.globalCompositeOperation = 'lighter';
  [
    { x: 0.2, y: 0.18, r: 0.62, color: '#e8824b' },
    { x: 0.8, y: 0.86, r: 0.52, color: '#1fae7a' }
  ].forEach(({ x, y, r, color }) => {
    const glow = ctx.createRadialGradient(size * x, size * y, 0, size * x, size * y, size * r);
    glow.addColorStop(0, color + 'd0');
    glow.addColorStop(1, color + '00');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
  });
  ctx.globalCompositeOperation = 'source-over';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createGarmentGeometry(tile) {
  const packed = Product360.mesh(tile, 7);
  const surfaces = { positions: [], normals: [], uvs: [] };
  const edges = { positions: [], normals: [], uvs: [] };

  for (let i = 0; i < packed.length; i += 10) {
    const target = packed[i + 8] > 0.5 ? surfaces : edges;
    target.positions.push(packed[i], packed[i + 1], packed[i + 2]);
    target.normals.push(packed[i + 3], packed[i + 4], packed[i + 5]);
    target.uvs.push(packed[i + 6], packed[i + 7]);
  }

  return [surfaces, edges].map((part, index) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(part.positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(part.normals, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(part.uvs, 2));
    geometry.computeBoundingSphere();
    return { geometry, restPositions: new Float32Array(part.positions), surface: index === 0 };
  });
}

function syncHero() {
  const host = document.querySelector('.hero-image');
  const shouldAnimate = Boolean(host) && !reducedMotion.matches;
  if (host === mountedHost && shouldAnimate === isActive) return;

  teardown();
  teardown = () => {};
  mountedHost = host;
  isActive = shouldAnimate;
  if (!shouldAnimate) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-three-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);
  const aurora = document.createElement('div');
  aurora.className = 'hero-aurora';
  aurora.setAttribute('aria-hidden', 'true');
  host.prepend(aurora);

  let renderer;
  let composer;
  let bloomPass;
  let resizeObserver;
  let intersectionObserver;
  let raf = 0;
  let visible = true;
  let disposed = false;
  let drag = null;
  let targetYaw = 0;
  let targetPitch = 0;
  let userYaw = 0;
  let userPitch = 0;
  let controls = null;
  let picker = null;
  let fabricParts = [];
  let activeTile = 0;
  let px = 0, py = 0, tx = 0, ty = 0;
  let baseCameraZ = 7.6;
  const scene = new THREE.Scene();
  const textures = [];
  const onPointerMove = event => {
    if (drag) return;
    const rect = host.getBoundingClientRect();
    tx = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 0.26;
    ty = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 0.16;
  };
  const onPointerLeave = () => { tx = 0; ty = 0; };
  const onDragStart = event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
    canvas.classList.add('is-dragging');
    event.preventDefault();
  };
  const onDragMove = event => {
    if (!drag) return;
    targetYaw += (event.clientX - drag.x) * 0.008;
    targetPitch = THREE.MathUtils.clamp(targetPitch + (event.clientY - drag.y) * 0.004, -0.42, 0.42);
    drag = { x: event.clientX, y: event.clientY };
  };
  const onDragEnd = () => {
    drag = null;
    canvas.classList.remove('is-dragging');
  };
  const onResize = () => resize();

  function dispose() {
    disposed = true;
    cancelAnimationFrame(raf);
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    window.removeEventListener('resize', onResize);
    host.removeEventListener('pointermove', onPointerMove);
    host.removeEventListener('pointerleave', onPointerLeave);
    canvas.removeEventListener('pointerdown', onDragStart);
    canvas.removeEventListener('pointermove', onDragMove);
    canvas.removeEventListener('pointerup', onDragEnd);
    canvas.removeEventListener('pointercancel', onDragEnd);
    scene.traverse(object => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => material.dispose());
      }
    });
    textures.forEach(texture => texture.dispose());
    bloomPass?.dispose?.();
    composer?.dispose?.();
    renderer?.dispose();
    renderer?.forceContextLoss();
    controls?.remove();
    picker?.remove();
    host.classList.remove('hero-three-ready');
    canvas.remove();
    aurora.remove();
  }

  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;

    const backdropTexture = createBackdropTexture();
    textures.push(backdropTexture);
    scene.background = backdropTexture;

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.9, 0.6, 0.62);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
    camera.position.z = 7.6;
    scene.add(new THREE.AmbientLight(0xcfe0d4, 0.75));
    const key = new THREE.DirectionalLight(0xfff1d9, 4.2);
    key.position.set(-3, 4, 6);
    scene.add(key);
    const fill = new THREE.PointLight(0xa6b68b, 26, 16);
    fill.position.set(3.5, 0.2, 4);
    scene.add(fill);
    const rim = new THREE.PointLight(0xd98964, 20, 12);
    rim.position.set(-3, 1.3, -2);
    scene.add(rim);

    const sparkleTexture = createSparkleTexture();
    textures.push(sparkleTexture);
    const sparkleCount = 90;
    const sparklePositions = new Float32Array(sparkleCount * 3);
    const sparkleColors = new Float32Array(sparkleCount * 3);
    const sparkleBaseY = new Float32Array(sparkleCount);
    const sparklePhases = new Float32Array(sparkleCount);
    const sparklePalette = [new THREE.Color(0xf0a868), new THREE.Color(0xe8824b), new THREE.Color(0x3fcf9a), new THREE.Color(0xd9c5ac)];
    for (let i = 0; i < sparkleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.05 + Math.random() * 1.75;
      const height = -1.7 + Math.random() * 3.6;
      sparklePositions[i * 3] = Math.cos(angle) * radius;
      sparklePositions[i * 3 + 1] = height;
      sparklePositions[i * 3 + 2] = Math.sin(angle) * radius * 0.55 - 0.15;
      sparkleBaseY[i] = height;
      sparklePhases[i] = Math.random() * Math.PI * 2;
      const color = sparklePalette[i % sparklePalette.length];
      sparkleColors[i * 3] = color.r;
      sparkleColors[i * 3 + 1] = color.g;
      sparkleColors[i * 3 + 2] = color.b;
    }
    const sparkleGeometry = new THREE.BufferGeometry();
    sparkleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(sparklePositions, 3));
    sparkleGeometry.setAttribute('color', new THREE.Float32BufferAttribute(sparkleColors, 3));
    const sparkles = new THREE.Points(sparkleGeometry, new THREE.PointsMaterial({
      size: 0.1,
      map: sparkleTexture,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.9,
      sizeAttenuation: true
    }));
    scene.add(sparkles);

    const glowOrbs = [
      { color: 0xe8824b, size: 1.9, position: [-2.6, 2.3, -1.9], phase: 0 },
      { color: 0x2cc48d, size: 1.6, position: [2.8, -1.6, -1.6], phase: 2.6 }
    ].map(({ color, size, position, phase }) => {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        color,
        map: sparkleTexture,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.85
      }));
      sprite.scale.set(size, size, 1);
      sprite.position.set(...position);
      sprite.userData.phase = phase;
      sprite.userData.baseScale = size;
      scene.add(sprite);
      return sprite;
    });

    const garment = new THREE.Group();
    garment.position.set(0, 0.02, 0);
    garment.rotation.y = -0.16;
    garment.scale.set(1.42, 1.5, 1.25);
    scene.add(garment);

    const clothMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.82,
      metalness: 0,
      side: THREE.DoubleSide,
      transparent: true,
      alphaTest: 0.035
    });
    const edgeMaterial = new THREE.MeshStandardMaterial({
      color: 0x455b43,
      roughness: 0.92,
      side: THREE.DoubleSide
    });
    const hangerWood = new THREE.MeshStandardMaterial({ color: 0xb4845b, roughness: 0.62 });
    const hangerHook = new THREE.MeshStandardMaterial({ color: 0x9a8065, metalness: 0.42, roughness: 0.38 });
    const addHangerTube = (points, radius, material) => {
      const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
      garment.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, radius, 8, false), material));
    };
    addHangerTube([[-0.7, 1.1, -0.28], [-0.48, 1.2, -0.28], [-0.2, 1.34, -0.28], [0, 1.42, -0.28], [0.2, 1.34, -0.28], [0.48, 1.2, -0.28], [0.7, 1.1, -0.28]], 0.022, hangerWood);
    addHangerTube([[0, 1.4, -0.28], [0.1, 1.49, -0.28], [0.1, 1.6, -0.28], [0.06, 1.67, -0.28], [-0.02, 1.67, -0.28], [-0.08, 1.61, -0.28]], 0.014, hangerHook);
    const textile = new THREE.TextureLoader().load(
      'hanging-garments.png',
      texture => {
        if (disposed) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.wrapS = THREE.ClampToEdgeWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        texture.repeat.set(0.25, 1 - 145 / texture.image.height);
        texture.offset.set(activeTile * 0.25, 0);
        clothMaterial.map = texture;
        clothMaterial.needsUpdate = true;
        composer.render();
      },
      undefined,
      error => console.warn('VELNQO garment texture unavailable; using the solid fabric fallback.', error)
    );
    textures.push(textile);

    function setGarmentStyle(tile) {
      fabricParts.forEach(part => {
        garment.remove(part.mesh);
        part.geometry.dispose();
      });
      fabricParts = createGarmentGeometry(tile).map(part => {
        const mesh = new THREE.Mesh(part.geometry, part.surface ? clothMaterial : edgeMaterial);
        garment.add(mesh);
        return { ...part, mesh };
      });
      activeTile = tile;
      textile.offset.x = tile * 0.25;
      textile.needsUpdate = true;
      garment.position.y = tile === 2 ? -0.43 : 0.02;
      targetYaw = 0;
      targetPitch = 0;
    }

    setGarmentStyle(0);

    const stageGold = new THREE.MeshStandardMaterial({ color: 0xb77b60, metalness: 0.38, roughness: 0.4 });
    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 1.02, 0.1, 64),
      new THREE.MeshPhysicalMaterial({
        color: 0xe7d8c2, metalness: 0.18, roughness: 0.38
      })
    );
    platform.position.set(0, -2.16, -0.08);
    scene.add(platform);
    const platformRim = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.018, 8, 96), stageGold);
    platformRim.position.set(0, -2.1, -0.08);
    platformRim.rotation.x = Math.PI / 2;
    scene.add(platformRim);

    function resize() {
      if (!renderer) return;
      const rect = host.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      renderer.setSize(width, height, false);
      composer?.setSize(width, height);
      camera.aspect = width / height;
      baseCameraZ = width < 600 ? 8.8 : 7.6;
      camera.position.z = baseCameraZ;
      camera.updateProjectionMatrix();
    }

    resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    if (resizeObserver) resizeObserver.observe(host);
    else window.addEventListener('resize', onResize, { passive: true });
    resize();
    host.addEventListener('pointermove', onPointerMove, { passive: true });
    host.addEventListener('pointerleave', onPointerLeave, { passive: true });
    canvas.addEventListener('pointerdown', onDragStart);
    canvas.addEventListener('pointermove', onDragMove);
    canvas.addEventListener('pointerup', onDragEnd);
    canvas.addEventListener('pointercancel', onDragEnd);

    controls = document.createElement('div');
    controls.className = 'hero-three-controls';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Garment preview controls');
    const hint = document.createElement('span');
    hint.className = 'hero-three-hint';
    hint.textContent = 'Drag to rotate · Full 360°';
    controls.append(hint);
    const addControl = (label, glyph, action) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'hero-three-control';
      button.setAttribute('aria-label', label);
      button.textContent = glyph;
      button.addEventListener('click', action);
      controls.append(button);
    };
    addControl('Turn garment 90 degrees left', '←', () => { targetYaw -= Math.PI / 2; });
    addControl('Reset garment view', '↺', () => {
      targetYaw = 0;
      targetPitch = 0;
    });
    addControl('Turn garment 90 degrees right', '→', () => { targetYaw += Math.PI / 2; });
    host.append(controls);

    picker = document.createElement('div');
    picker.className = 'hero-garment-picker';
    picker.setAttribute('role', 'group');
    picker.setAttribute('aria-label', 'Choose a garment to preview');
    const styles = [{ tile: 0, label: 'Botanical kurti' }, { tile: 2, label: 'Graphic tee' }];
    styles.forEach(({ tile, label }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'hero-garment-option';
      button.dataset.garmentTile = String(tile);
      button.setAttribute('aria-pressed', String(tile === 0));
      button.textContent = label;
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        setGarmentStyle(tile);
        picker.querySelectorAll('.hero-garment-option').forEach(option => {
          option.setAttribute('aria-pressed', String(option === button));
        });
      });
      picker.append(button);
    });
    host.append(picker);
    host.classList.add('hero-three-ready');

    if ('IntersectionObserver' in window) {
      intersectionObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) animate();
      }, { threshold: 0.05 });
      intersectionObserver.observe(host);
    }

    const clock = new THREE.Clock();
    function animate() {
      if (!visible || disposed) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();
      const intro = THREE.MathUtils.smoothstep(time, 0.05, 1.25);
      px += (tx - px) * 0.035;
      py += (ty - py) * 0.035;
      userYaw += (targetYaw - userYaw) * 0.12;
      userPitch += (targetPitch - userPitch) * 0.12;

      garment.rotation.y = -0.16 + Math.sin(time * 0.15) * 0.1 + px + userYaw;
      garment.rotation.x = Math.sin(time * 0.21) * 0.025 + py + userPitch;
      garment.position.y = (activeTile === 2 ? -0.43 : 0.02) + Math.sin(time * 0.42) * 0.035;
      const breathe = 1 + Math.sin(time * 0.6) * 0.012;
      garment.scale.set(1.42 * intro * breathe + 0.08, 1.5 * intro * breathe + 0.08, 1.25 * intro * breathe + 0.08);
      fabricParts.forEach(part => {
        const positions = part.geometry.attributes.position;
        const uvs = part.geometry.attributes.uv;
        for (let i = 0; i < positions.count; i++) {
          const offset = i * 3;
          const u = uvs.getX(i);
          const v = (part.restPositions[offset + 1] + 1.4) / 2.65;
          const edge = Math.abs(u - 0.5) * 2;
          const wave = Math.sin(v * 7.5 - time * 1.25 + u * 3.1);
          positions.setX(i, part.restPositions[offset] + Math.sin(time * 0.5 + v * 3) * edge * 0.012);
          positions.setZ(i, part.restPositions[offset + 2] + wave * (0.008 + edge * 0.035));
        }
        positions.needsUpdate = true;
      });

      fill.color.setHSL((0.36 + Math.sin(time * 0.05) * 0.08 + 1) % 1, 0.55, 0.56);
      rim.color.setHSL((0.045 + Math.sin(time * 0.045 + 2.1) * 0.05 + 1) % 1, 0.72, 0.62);

      const sparklePos = sparkleGeometry.attributes.position;
      for (let i = 0; i < sparkleCount; i++) {
        sparklePos.setY(i, sparkleBaseY[i] + Math.sin(time * 0.5 + sparklePhases[i]) * 0.14);
      }
      sparklePos.needsUpdate = true;
      sparkles.rotation.y = time * 0.04;

      camera.position.x = Math.sin(time * 0.08) * 0.45;
      camera.position.y = 0.32 + Math.sin(time * 0.06) * 0.1;
      camera.position.z = baseCameraZ + Math.sin(time * 0.05 + 1) * 0.3;
      camera.lookAt(0, 0.05, 0);

      glowOrbs.forEach(orb => {
        const pulse = 1 + Math.sin(time * 0.5 + orb.userData.phase) * 0.18;
        orb.scale.set(orb.userData.baseScale * pulse, orb.userData.baseScale * pulse, 1);
        orb.material.opacity = 0.7 + Math.sin(time * 0.5 + orb.userData.phase) * 0.2;
      });

      platform.position.y = -2.16 + Math.sin(time * 0.42) * 0.01;
      composer.render();
    }

    animate();
    teardown = dispose;
  } catch (error) {
    dispose();
    isActive = false;
    console.warn('VELNQO 3D hero unavailable; retaining static hero image.', error);
  }
}

const appObserver = new MutationObserver(syncHero);
if (app) appObserver.observe(app, { childList: true });
reducedMotion.addEventListener?.('change', syncHero);
window.addEventListener('pagehide', () => {
  teardown();
  appObserver.disconnect();
  reducedMotion.removeEventListener?.('change', syncHero);
}, { once: true });
syncHero();
