// 3D hero scene: a slowly turning golden lotus with drifting diya sparks.
import * as THREE from 'three';

export function mountLotus(container: HTMLElement, opts: { pedestal?: boolean } = {}) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 3.2, 7.5);
  camera.lookAt(0, 0.4, 0);

  // Lights: warm key light from the flame, soft fill, rim from behind.
  scene.add(new THREE.AmbientLight(0xffe2c4, 0.55));
  const key = new THREE.PointLight(0xffb347, 40, 20);
  key.position.set(0, 3, 2);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff7a9a, 1.4);
  rim.position.set(-4, 2, -4);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, 0.6);
  fill.position.set(4, 5, 5);
  scene.add(fill);

  // In pedestal mode the lotus sits low, under the deity photo.
  const world = new THREE.Group();
  // In pedestal mode the SVG shrine replaces the 3D lotus; only sparks remain.
  if (opts.pedestal) world.visible = false;
  scene.add(world);
  const lotus = new THREE.Group();
  world.add(lotus);

  // Petal: a half-ellipsoid with a pointed tip, curved upward.
  function petalGeometry(length: number, width: number) {
    const geo = new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      // v.y in [0,1] is along the petal's length after rotation below
      const t = v.y; // 0 at base .. 1 at tip
      const taper = Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.05)) ** 0.8;
      const x = v.x * width * (0.35 + 0.65 * taper) * (1 - t * 0.55);
      const z = v.z * 0.18 * width;
      const y = t * length;
      // bend outward/upward like a cupped petal
      pos.setXYZ(i, x, y, z + Math.pow(t, 2) * 0.35 * length);
    }
    geo.computeVertexNormals();
    return geo;
  }

  const layers = [
    { count: 10, len: 1.9, wid: 0.62, tilt: 1.15, color: 0xf7a8b8, ring: 0.25 },
    { count: 10, len: 1.6, wid: 0.55, tilt: 0.75, color: 0xf9c6cf, ring: 0.2 },
    { count: 8, len: 1.25, wid: 0.48, tilt: 0.4, color: 0xfde3e6, ring: 0.12 },
  ];
  const petals: THREE.Mesh[] = [];
  layers.forEach((L, li) => {
    const geo = petalGeometry(L.len, L.wid);
    const mat = new THREE.MeshPhysicalMaterial({
      color: L.color,
      roughness: 0.45,
      sheen: 1,
      sheenColor: new THREE.Color(0xffd27a),
      clearcoat: 0.3,
      side: THREE.DoubleSide,
      emissive: new THREE.Color(0xff6f61),
      emissiveIntensity: 0.06,
    });
    for (let i = 0; i < L.count; i++) {
      const holder = new THREE.Group();
      const angle = (i / L.count) * Math.PI * 2 + li * (Math.PI / L.count);
      holder.rotation.y = angle;
      const petal = new THREE.Mesh(geo, mat);
      petal.position.z = L.ring;
      petal.rotation.x = L.tilt; // open outward
      petal.userData.baseTilt = L.tilt;
      petal.userData.phase = angle + li;
      holder.add(petal);
      lotus.add(holder);
      petals.push(petal);
    }
  });

  // Golden seed pod in the centre.
  const gold = new THREE.MeshStandardMaterial({ color: 0xe8b432, metalness: 0.9, roughness: 0.25, emissive: 0x6b3d00, emissiveIntensity: 0.25 });
  const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.35, 32), gold);
  pod.position.y = 0.35;
  lotus.add(pod);
  for (let i = 0; i < 7; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), gold);
    const a = (i / 7) * Math.PI * 2;
    s.position.set(i === 0 ? 0 : Math.cos(a) * 0.22, 0.54, i === 0 ? 0 : Math.sin(a) * 0.22);
    lotus.add(s);
  }

  // Lily pads / golden base ring.
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.05, 16, 120), gold);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.05;
  world.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.025, 12, 120), gold);
  ring2.rotation.x = Math.PI / 2;
  ring2.position.y = -0.1;
  world.add(ring2);

  // Diya flame glow above the lotus.
  const glowTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,240,200,1)');
    grd.addColorStop(0.25, 'rgba(255,190,80,0.8)');
    grd.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 }));
  halo.scale.set(2.6, 2.6, 1);
  halo.position.y = 0.9;
  if (!opts.pedestal) world.add(halo);

  // Floating sparks.
  const N = 260;
  const sparkPos = new Float32Array(N * 3);
  const speeds = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const r = 1 + Math.random() * 4.5;
    const a = Math.random() * Math.PI * 2;
    sparkPos.set([Math.cos(a) * r, Math.random() * 6 - 1, Math.sin(a) * r], i * 3);
    speeds[i] = 0.15 + Math.random() * 0.45;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparks = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({ size: 0.13, map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: 0xffd38a }),
  );
  scene.add(sparks);

  // Pointer parallax.
  const target = { x: 0, y: 0 };
  const onMove = (e: PointerEvent) => {
    target.x = (e.clientX / window.innerWidth - 0.5) * 2;
    target.y = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener('pointermove', onMove);

  function resize() {
    const { clientWidth: w, clientHeight: h } = container;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  // Only animate while visible.
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(container);

  const clock = new THREE.Clock();
  let bloom = reduceMotion ? 1 : 0;
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (visible) {
      bloom = Math.min(1, bloom + dt * 0.5);
      const ease = 1 - Math.pow(1 - bloom, 3);
      petals.forEach((p) => {
        const breathe = reduceMotion ? 0 : Math.sin(t * 0.8 + p.userData.phase) * 0.04;
        p.rotation.x = p.userData.baseTilt * ease + breathe;
      });
      if (!reduceMotion) {
        lotus.rotation.y += dt * 0.15;
        lotus.position.y = Math.sin(t * 0.9) * 0.08;
        halo.material.opacity = 0.75 + Math.sin(t * 6) * 0.08 + Math.sin(t * 13) * 0.05;
        const p = sparkGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < N; i++) {
          let y = p.getY(i) + speeds[i] * dt;
          if (y > 5) y = -1;
          p.setY(i, y);
          p.setX(i, p.getX(i) + Math.sin(t + i) * 0.002);
        }
        p.needsUpdate = true;
      }
      camera.position.x += (target.x * 1.2 - camera.position.x) * 0.04;
      camera.position.y += (3.2 - target.y * 0.8 - camera.position.y) * 0.04;
      camera.lookAt(0, 0.4, 0);
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
  }
  frame();
}
