import * as THREE from 'three';

// Simple arctic-inspired WebGL scene with floating ice shards,
// drift particles, and scroll-reactive camera. Mirrors the aesthetic
// language of igloo.inc (frozen, dark, iridescent) without copying.

export const webglScene = (() => {
  let renderer, scene, camera;
  let crystals = [];
  let particles;
  let clock = new THREE.Clock();
  let scrollProgress = 0;
  let mouse = new THREE.Vector2(0, 0);
  let targetMouse = new THREE.Vector2(0, 0);
  let canvas;
  let started = false;

  const crystalPalette = [
    new THREE.Color('#7cc2ff'),
    new THREE.Color('#a6d4ff'),
    new THREE.Color('#cfe6ff'),
    new THREE.Color('#4f9eff'),
    new THREE.Color('#87b4e8'),
  ];

  function init() {
    canvas = document.getElementById('webgl-canvas');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x05070b, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05070b, 0.018);

    camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
    camera.position.set(0, 0, 20);

    // Lighting
    const ambient = new THREE.AmbientLight(0x3a4c6e, 0.4);
    scene.add(ambient);

    const key = new THREE.DirectionalLight(0xcfe6ff, 1.8);
    key.position.set(8, 12, 6);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x4f9eff, 1.1);
    rim.position.set(-10, -4, -6);
    scene.add(rim);

    const accent = new THREE.PointLight(0xa6d4ff, 2, 40);
    accent.position.set(-4, 3, 8);
    scene.add(accent);

    // Crystals
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = window.innerWidth < 700;
    const CRYSTAL_COUNT = reducedMotion ? 6 : mobile ? 12 : 22;
    for (let i = 0; i < CRYSTAL_COUNT; i++) {
      crystals.push(createCrystal(i, CRYSTAL_COUNT));
    }

    // Particles (distant ice dust / aurora)
    createParticles();

    // Distant gradient plane (aurora)
    createAurora();

    // Events
    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    // Scroll tie-in
    if (window.GLACIAR && window.GLACIAR.ScrollTrigger) {
      // attached later via start()
    }
  }

  function createCrystal(i, total) {
    const group = new THREE.Group();

    // Build a low-poly crystal shard
    const geo = new THREE.IcosahedronGeometry(1, 0);
    // Stretch vertices to feel crystalline
    const pos = geo.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const x = pos.getX(v);
      const y = pos.getY(v);
      const z = pos.getZ(v);
      const len = Math.sqrt(x*x+y*y+z*z);
      const stretch = 1 + Math.random() * 1.6;
      pos.setXYZ(v, x * (0.6 + Math.random() * 0.4), y * stretch, z * (0.6 + Math.random() * 0.4));
    }
    geo.computeVertexNormals();

    const color = crystalPalette[i % crystalPalette.length];
    const mat = new THREE.MeshPhysicalMaterial({
      color,
      metalness: 0.2,
      roughness: 0.15,
      transmission: 0.85,
      thickness: 1.2,
      ior: 1.35,
      transparent: true,
      opacity: 0.85,
      envMapIntensity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      emissive: color.clone().multiplyScalar(0.15),
    });

    const mesh = new THREE.Mesh(geo, mat);
    group.add(mesh);

    // Wireframe overlay
    const wireGeo = new THREE.EdgesGeometry(geo, 20);
    const wireMat = new THREE.LineBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.25 });
    const wire = new THREE.LineSegments(wireGeo, wireMat);
    group.add(wire);

    // Size distribution — one hero crystal up close
    const isHero = i === 0;
    const scale = isHero ? 5.5 : (1.2 + Math.random() * 2.8);
    group.scale.setScalar(scale);

    // Position around the scene, distributed in depth
    const spread = 28;
    group.position.set(
      (Math.random() - 0.5) * spread,
      (Math.random() - 0.5) * spread * 0.8,
      -Math.random() * 25 - (isHero ? 2 : 4)
    );
    if (isHero) {
      group.position.set(3, -1, -8);
    }

    group.userData = {
      rotSpeed: {
        x: (Math.random() - 0.5) * 0.15,
        y: (Math.random() - 0.5) * 0.2 + 0.1,
        z: (Math.random() - 0.5) * 0.1
      },
      floatAmp: 0.3 + Math.random() * 0.6,
      floatSpeed: 0.3 + Math.random() * 0.4,
      baseY: group.position.y,
      phase: Math.random() * Math.PI * 2,
      scale
    };

    scene.add(group);
    return group;
  }

  function createParticles() {
    const count = window.innerWidth < 700 ? 600 : 1400;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 2] = Math.random() * -60 - 2;
      const c = crystalPalette[Math.floor(Math.random() * crystalPalette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });
    particles = new THREE.Points(geo, mat);
    scene.add(particles);
  }

  function createAurora() {
    // Large translucent plane with shader-like gradient effect, far away
    const geo = new THREE.PlaneGeometry(120, 80, 32, 32);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor1: { value: new THREE.Color('#0a1628') },
        uColor2: { value: new THREE.Color('#1b3a6b') },
        uColor3: { value: new THREE.Color('#4f9eff') }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vPos;
        uniform float uTime;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.y += sin(p.x * 0.1 + uTime * 0.3) * 2.0;
          p.x += cos(p.y * 0.08 + uTime * 0.2) * 1.5;
          vPos = p;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        varying vec3 vPos;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec3 uColor3;
        uniform float uTime;
        void main() {
          float wave = sin(vUv.x * 3.0 + uTime * 0.3) * 0.5 + 0.5;
          float wave2 = sin(vUv.y * 4.0 - uTime * 0.2 + wave * 2.0) * 0.5 + 0.5;
          vec3 col = mix(uColor1, uColor2, vUv.y);
          col = mix(col, uColor3, wave2 * 0.3 * vUv.y);
          float alpha = smoothstep(0.0, 0.4, vUv.y) * smoothstep(1.0, 0.6, vUv.y);
          alpha *= 0.35;
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const aurora = new THREE.Mesh(geo, mat);
    aurora.position.set(0, -15, -45);
    aurora.userData.isAurora = true;
    aurora.userData.mat = mat;
    scene.add(aurora);
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function onMouseMove(e) {
    targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  function onScroll({ progress }) {
    scrollProgress = progress;
  }

  function start() {
    started = true;
    // attach scroll listener now that GLACIAR exists
    if (window.GLACIAR && window.GLACIAR.lenis) {
      window.GLACIAR.lenis.on('scroll', ({ progress }) => {
        scrollProgress = progress;
      });
    }
    animate();
  }

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Smooth mouse
    mouse.x += (targetMouse.x - mouse.x) * 0.05;
    mouse.y += (targetMouse.y - mouse.y) * 0.05;

    // Camera tied to scroll and mouse
    const camTargetX = mouse.x * 2.0 + Math.sin(t * 0.2) * 0.2;
    const camTargetY = mouse.y * 1.2 - scrollProgress * 8 + Math.cos(t * 0.15) * 0.3;
    const camTargetZ = 20 - scrollProgress * 6 + Math.sin(t * 0.1) * 0.3;
    camera.position.x += (camTargetX - camera.position.x) * 0.04;
    camera.position.y += (camTargetY - camera.position.y) * 0.04;
    camera.position.z += (camTargetZ - camera.position.z) * 0.04;
    camera.lookAt(0, -scrollProgress * 4, 0);

    // Crystals
    crystals.forEach((c, i) => {
      const d = c.userData;
      c.rotation.x += d.rotSpeed.x * 0.008;
      c.rotation.y += d.rotSpeed.y * 0.008;
      c.rotation.z += d.rotSpeed.z * 0.008;
      c.position.y = d.baseY + Math.sin(t * d.floatSpeed + d.phase) * d.floatAmp;
      c.position.x += Math.cos(t * d.floatSpeed * 0.5 + d.phase) * d.floatAmp * 0.3;
      // Scroll drift
      c.position.y -= scrollProgress * 0.5;
      // Subtle scale pulse
      const pulse = 1 + Math.sin(t * 0.8 + d.phase) * 0.02;
      c.scale.setScalar(d.scale * pulse);
    });

    // Particles
    if (particles) {
      particles.rotation.y = t * 0.02;
      particles.rotation.x = mouse.y * 0.08;
      const pp = particles.geometry.attributes.position;
      // Simple wave motion via global rotation is enough for perf
    }

    // Aurora
    scene.traverse((o) => {
      if (o.userData.isAurora && o.userData.mat) {
        o.userData.mat.uniforms.uTime.value = t;
        o.position.y = -15 - scrollProgress * 4;
      }
    });

    renderer.render(scene, camera);
  }

  return { init, start };
})();
