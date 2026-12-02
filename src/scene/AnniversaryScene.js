import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { THEMES } from '../data/defaultData.js';
import { createPolaroidTexture } from './polaroidTexture.js';

export class AnniversaryScene {
  constructor(canvas, config, callbacks = {}) {
    this.canvas = canvas;
    this.config = config;
    this.callbacks = callbacks;
    this.theme = THEMES[config.theme] || THEMES.rosegold;

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2(-10, -10);
    this.hoveredCard = null;
    this.selectedMemoryIndex = -1;

    this.cameraTween = null;
    this.memoryGroups = [];
    this.constellationLines = [];
    this.lanterns = [];
    this.fireworks = [];
    this.isDisposed = false;
    this.unboxState = 'closed'; // 'closed' | 'opening' | 'opened'
    this.unboxProgress = 0;

    this.initRenderer();
    this.initScene();
    this.initLights();
    this.initStarfield();
    this.initGalaxyRibbon();
    this.initPedestal();
    this.initCenterpieceHeart();
    this.initAdditionalCenterpieces();
    this.initGiftBox();
    this.initOrreryRings();
    this.initWorldEffects();
    this.buildMemoryConstellation(config.memories);
    this.setCenterpiece(config.centerpiece || 'heart');
    this.prepareClosedGiftState();
    this.initControls();
    this.bindEvents();

    // Frame the 3D Gift Box cleanly at the center on arrival
    const arrivalPos = this.isMobileViewport()
      ? new THREE.Vector3(0, 3.2, 11.8)
      : new THREE.Vector3(0, 2.8, 9.6);
    this.camera.position.copy(arrivalPos);
    this.controls.target.set(0, 0.5, 0);
    this.controls.update();

    this.animate();
  }

  isMobileViewport() {
    return window.innerWidth < 768 || window.innerHeight > window.innerWidth * 1.15;
  }

  getOverviewPose() {
    if (this.isMobileViewport()) {
      return {
        pos: new THREE.Vector3(0, 3.4, 16.4),
        look: new THREE.Vector3(0, 0.55, 0)
      };
    }
    return {
      pos: new THREE.Vector3(0, 3.0, 12.6),
      look: new THREE.Vector3(0, 0.75, 0)
    };
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    const maxDpr = this.isMobileViewport() ? 1.75 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(this.theme.bgHex);
    this.scene.fog = new THREE.FogExp2(this.theme.fogHex, 0.022);

    this.camera = new THREE.PerspectiveCamera(
      this.isMobileViewport() ? 54 : 46,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.62,
      0.55,
      0.28
    );
    this.composer.addPass(this.bloomPass);
  }

  initLights() {
    this.ambientLight = new THREE.AmbientLight(0xd8c8e8, 0.65);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.PointLight(this.theme.heartColor, 26, 28, 1.4);
    this.keyLight.position.set(0, 2.2, 3.2);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.PointLight(this.theme.ringColor, 22, 32, 1.4);
    this.rimLight.position.set(-5.5, 4.5, -4.5);
    this.scene.add(this.rimLight);

    this.fillLight = new THREE.PointLight(this.theme.particleC, 16, 30, 1.4);
    this.fillLight.position.set(6, -1, 4);
    this.scene.add(this.fillLight);

    this.coreLight = new THREE.PointLight(this.theme.heartColor, 18, 12, 1.8);
    this.coreLight.position.set(0, 1.25, 0);
    this.scene.add(this.coreLight);
  }

  initStarfield() {
    const count = 2400;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);

    const cA = new THREE.Color(this.theme.particleA);
    const cB = new THREE.Color(this.theme.particleB);
    const cC = new THREE.Color(this.theme.particleC);
    const palette = [cA, cB, cC, new THREE.Color(0xffffff)];

    for (let i = 0; i < count; i++) {
      const r = 14 + Math.random() * 58;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.75 + 2;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const col = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;

      scales[i] = 0.6 + Math.random() * 2.4;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    this.starMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }
      },
      vertexShader: `
        attribute vec3 aColor;
        attribute float aScale;
        attribute float aPhase;
        varying vec3 vColor;
        varying float vTwinkle;
        uniform float uTime;
        uniform float uPixelRatio;

        void main() {
          vColor = aColor;
          vTwinkle = 0.55 + 0.45 * sin(uTime * 1.6 + aPhase);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aScale * uPixelRatio * (110.0 / -mvPosition.z) * (0.85 + 0.3 * vTwinkle);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vTwinkle;

        void main() {
          float d = distance(gl_PointCoord, vec2(0.5));
          if (d > 0.5) discard;
          float strength = pow(1.0 - d * 2.0, 2.2);
          gl_FragColor = vec4(vColor * (0.9 + 0.5 * vTwinkle), strength * vTwinkle);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.starfield = new THREE.Points(geo, this.starMaterial);
    this.scene.add(this.starfield);
  }

  initGalaxyRibbon() {
    const count = 1600;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const innerCol = new THREE.Color(this.theme.particleB);
    const outerCol = new THREE.Color(this.theme.particleA);

    for (let i = 0; i < count; i++) {
      const branch = i % 3;
      const radius = 2.2 + Math.pow(Math.random(), 1.25) * 14.5;
      const spin = radius * 0.55;
      const angle = (branch / 3) * Math.PI * 2 + spin;
      const spread = 0.45 + radius * 0.08;

      positions[i * 3] = Math.cos(angle) * radius + (Math.random() - 0.5) * spread;
      positions[i * 3 + 1] = -2.1 + (Math.random() - 0.5) * (0.55 + radius * 0.04);
      positions[i * 3 + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * spread;

      const mixed = innerCol.clone().lerp(outerCol, Math.min(1, radius / 15));
      colors[i * 3] = mixed.r;
      colors[i * 3 + 1] = mixed.g;
      colors[i * 3 + 2] = mixed.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.galaxyMaterial = new THREE.PointsMaterial({
      size: 0.085,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.galaxy = new THREE.Points(geo, this.galaxyMaterial);
    this.scene.add(this.galaxy);
  }

  initPedestal() {
    // Sleek dark obsidian disc
    const baseGeo = new THREE.CylinderGeometry(3.2, 3.6, 0.24, 64);
    const baseMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f0b18,
      metalness: 0.85,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12
    });
    this.pedestal = new THREE.Mesh(baseGeo, baseMat);
    this.pedestal.position.y = -2.25;
    this.scene.add(this.pedestal);

    // Custom GLSL animated golden light-ripple halo on the pedestal
    const haloGeo = new THREE.PlaneGeometry(9.6, 9.6);
    this.haloMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(this.theme.ringColor) },
        uColorB: { value: new THREE.Color(this.theme.heartColor) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;

        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          if (r > 1.0) discard;

          float wave = sin(r * 22.0 - uTime * 2.4) * 0.5 + 0.5;
          float ring1 = smoothstep(0.03, 0.0, abs(r - 0.67));
          float ring2 = smoothstep(0.018, 0.0, abs(r - 0.88));
          float ripple = pow(wave, 5.0) * smoothstep(1.0, 0.22, r) * 0.35;
          float centerGlow = exp(-r * 3.8) * 0.48;

          vec3 col = mix(uColorB, uColorA, r);
          float alpha = clamp(ripple + ring1 * 0.65 + ring2 * 0.35 + centerGlow, 0.0, 1.0);
          gl_FragColor = vec4(col, alpha * 0.72);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const haloMesh = new THREE.Mesh(haloGeo, this.haloMaterial);
    haloMesh.rotation.x = -Math.PI / 2;
    haloMesh.position.y = -2.11;
    this.scene.add(haloMesh);
  }

  initCenterpieceHeart() {
    this.heartGroup = new THREE.Group();
    this.heartGroup.position.set(0, 1.15, 0);
    this.scene.add(this.heartGroup);

    // Parametric heart shape
    const heartShape = new THREE.Shape();
    const scale = 0.095;
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const t = (i / 120) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3) * scale;
      const y =
        (13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)) *
        scale;
      pts.push(new THREE.Vector2(x, y));
    }
    heartShape.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      heartShape.lineTo(pts[i].x, pts[i].y);
    }

    const extrudeSettings = {
      depth: 0.36,
      bevelEnabled: true,
      bevelSegments: 24,
      steps: 1,
      bevelSize: 0.34,
      bevelThickness: 0.38,
      curveSegments: 96
    };

    const heartGeo = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
    heartGeo.center();
    heartGeo.computeVertexNormals();

    this.heartMaterial = new THREE.MeshPhysicalMaterial({
      color: this.theme.heartColor,
      emissive: this.theme.heartEmissive,
      emissiveIntensity: 0.85,
      metalness: 0.18,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      iridescence: 0.75,
      iridescenceIOR: 1.4,
      transmission: 0.18,
      thickness: 1.2
    });

    this.heartMesh = new THREE.Mesh(heartGeo, this.heartMaterial);
    this.heartGroup.add(this.heartMesh);

    // Inner glowing crystal core
    const coreGeo = new THREE.OctahedronGeometry(0.42, 2);
    this.coreMaterial = new THREE.MeshBasicMaterial({
      color: this.theme.ringColor,
      transparent: true,
      opacity: 0.65
    });
    this.heartCore = new THREE.Mesh(coreGeo, this.coreMaterial);
    this.heartGroup.add(this.heartCore);

    // Delicate golden dust aura around the heart
    const auraCount = 260;
    const auraPos = new Float32Array(auraCount * 3);
    for (let i = 0; i < auraCount; i++) {
      const t = Math.random() * Math.PI * 2;
      const spread = 0.85 + Math.random() * 0.45;
      const x = 16 * Math.pow(Math.sin(t), 3) * scale * spread;
      const y =
        (13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)) *
        scale *
        spread;
      const z = (Math.random() - 0.5) * 1.3;
      auraPos[i * 3] = x;
      auraPos[i * 3 + 1] = y;
      auraPos[i * 3 + 2] = z;
    }
    const auraGeo = new THREE.BufferGeometry();
    auraGeo.setAttribute('position', new THREE.BufferAttribute(auraPos, 3));
    this.heartAuraMaterial = new THREE.PointsMaterial({
      color: this.theme.ringColor,
      size: 0.055,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.heartAura = new THREE.Points(auraGeo, this.heartAuraMaterial);
    this.heartGroup.add(this.heartAura);
  }

  initAdditionalCenterpieces() {
    // --- Model 2: Enchanted Glass Rose Dome ---
    this.roseGroup = new THREE.Group();
    this.roseGroup.position.set(0, 1.15, 0);
    this.scene.add(this.roseGroup);

    // Sculpted blooming 3D rose (Fibonacci spiral petals)
    this.roseFlower = new THREE.Group();
    this.roseFlower.position.y = -0.35;
    this.roseGroup.add(this.roseFlower);

    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.bezierCurveTo(0.24, 0.14, 0.34, 0.56, 0, 0.72);
    petalShape.bezierCurveTo(-0.34, 0.56, -0.24, 0.14, 0, 0);

    const petalGeo = new THREE.ShapeGeometry(petalShape, 14);
    this.rosePetalMat = new THREE.MeshPhysicalMaterial({
      color: this.theme.heartColor,
      emissive: this.theme.heartEmissive,
      emissiveIntensity: 0.72,
      roughness: 0.28,
      metalness: 0.08,
      clearcoat: 0.55,
      side: THREE.DoubleSide
    });

    const goldenAngle = 2.3999632;
    for (let i = 0; i < 24; i++) {
      const layer = i / 24;
      const petal = new THREE.Mesh(petalGeo, this.rosePetalMat);
      const angle = i * goldenAngle;
      const radius = 0.06 + layer * 0.28;
      petal.position.set(
        Math.cos(angle) * radius,
        0.52 - layer * 0.16,
        Math.sin(angle) * radius
      );
      petal.rotation.y = -angle + Math.PI / 2;
      petal.rotation.x = 0.22 + layer * 0.85;
      const s = 0.55 + layer * 0.65;
      petal.scale.set(s, s, s);
      this.roseFlower.add(petal);
    }

    // Stem & 2 leaves
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x2d6a4f,
      emissive: 0x0b2e1e,
      roughness: 0.45,
      metalness: 0.1
    });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.55, 14), stemMat);
    stem.position.y = -0.28;
    this.roseFlower.add(stem);

    const leafGeo = new THREE.ShapeGeometry(petalShape, 8);
    const leaf1 = new THREE.Mesh(leafGeo, stemMat);
    leaf1.position.set(0.04, -0.35, 0);
    leaf1.rotation.set(0.5, 0.3, -1.05);
    leaf1.scale.set(0.55, 0.72, 0.55);
    this.roseFlower.add(leaf1);

    const leaf2 = new THREE.Mesh(leafGeo, stemMat);
    leaf2.position.set(-0.04, -0.58, 0.02);
    leaf2.rotation.set(0.45, -0.4, 1.1);
    leaf2.scale.set(0.48, 0.65, 0.48);
    this.roseFlower.add(leaf2);

    // Falling enchanted petal inside the glass dome
    this.fallingRosePetal = new THREE.Mesh(petalGeo, this.rosePetalMat);
    this.fallingRosePetal.scale.setScalar(0.45);
    this.fallingRosePetal.position.set(0.55, 0.2, 0.25);
    this.roseGroup.add(this.fallingRosePetal);

    // Crystal glass cloche dome
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.06,
      metalness: 0.05,
      transmission: 0.82,
      transparent: true,
      opacity: 0.34,
      ior: 1.45,
      clearcoat: 1.0,
      depthWrite: false
    });
    const domeBody = new THREE.Mesh(
      new THREE.CylinderGeometry(1.38, 1.38, 1.95, 48, 1, true),
      glassMat
    );
    domeBody.position.y = -0.32;
    this.roseGroup.add(domeBody);

    const domeCap = new THREE.Mesh(
      new THREE.SphereGeometry(1.38, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2),
      glassMat
    );
    domeCap.position.y = 0.65;
    this.roseGroup.add(domeCap);

    // Gold cloche rim base
    const clocheRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.4, 0.045, 16, 64),
      new THREE.MeshStandardMaterial({
        color: this.theme.ringColor,
        metalness: 0.9,
        roughness: 0.2
      })
    );
    clocheRim.rotation.x = Math.PI / 2;
    clocheRim.position.y = -1.29;
    this.roseGroup.add(clocheRim);

    // --- Model 3: Intertwined Infinity Promise Rings ---
    this.ringsGroup = new THREE.Group();
    this.ringsGroup.position.set(0, 1.15, 0);
    this.scene.add(this.ringsGroup);

    this.promiseRingMatA = new THREE.MeshPhysicalMaterial({
      color: this.theme.ringColor,
      emissive: this.theme.ringColor,
      emissiveIntensity: 0.22,
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 1.0
    });
    this.promiseRingMatB = new THREE.MeshPhysicalMaterial({
      color: 0xf4f1fa,
      emissive: this.theme.heartEmissive,
      emissiveIntensity: 0.25,
      metalness: 0.95,
      roughness: 0.12,
      clearcoat: 1.0
    });

    const bandGeo = new THREE.TorusGeometry(1.08, 0.145, 28, 96);

    this.ringA = new THREE.Group();
    this.ringA.position.set(-0.56, 0.05, 0);
    this.ringA.rotation.set(0.32, 0.45, 0.25);
    const bandA = new THREE.Mesh(bandGeo, this.promiseRingMatA);
    this.ringA.add(bandA);

    // Solitaire diamond crown on Ring A
    const diamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        emissive: 0xd8f3ff,
        emissiveIntensity: 0.65,
        metalness: 0.1,
        roughness: 0.02,
        clearcoat: 1.0,
        iridescence: 1.0
      })
    );
    diamond.position.set(0, 1.24, 0);
    diamond.scale.set(1.05, 1.18, 1.05);
    this.ringA.add(diamond);
    this.ringsGroup.add(this.ringA);

    this.ringB = new THREE.Group();
    this.ringB.position.set(0.56, -0.05, 0);
    this.ringB.rotation.set(-0.42, -0.55, -0.3);
    const bandB = new THREE.Mesh(bandGeo, this.promiseRingMatB);
    this.ringB.add(bandB);
    this.ringsGroup.add(this.ringB);

    // --- Model 4: Twin Celestial Planets (Long-Distance / Soulmate Worlds) ---
    this.planetsGroup = new THREE.Group();
    this.planetsGroup.position.set(0, 1.15, 0);
    this.scene.add(this.planetsGroup);

    this.planetAMat = new THREE.MeshPhysicalMaterial({
      color: this.theme.heartColor,
      emissive: this.theme.heartEmissive,
      emissiveIntensity: 0.8,
      roughness: 0.22,
      metalness: 0.25,
      clearcoat: 0.9,
      iridescence: 0.65
    });
    this.planetA = new THREE.Group();
    this.planetA.position.set(-1.15, 0.28, 0);
    this.planetA.add(new THREE.Mesh(new THREE.SphereGeometry(0.68, 40, 40), this.planetAMat));
    const saturnRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.04, 0.035, 14, 72),
      this.promiseRingMatA
    );
    saturnRing.rotation.set(1.25, 0.25, 0.2);
    this.planetA.add(saturnRing);
    this.planetsGroup.add(this.planetA);

    this.planetBMat = new THREE.MeshPhysicalMaterial({
      color: 0xe4f1ff,
      emissive: this.theme.ringColor,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.3,
      clearcoat: 1.0
    });
    this.planetB = new THREE.Mesh(new THREE.SphereGeometry(0.5, 36, 36), this.planetBMat);
    this.planetB.position.set(1.18, -0.24, 0.15);
    this.planetsGroup.add(this.planetB);

    // Luminous golden stardust bridge arcing between the two worlds
    const bridgeCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-1.15, 0.28, 0),
      new THREE.Vector3(0, 1.25, 0.35),
      new THREE.Vector3(1.18, -0.24, 0.15)
    );
    const bridgePts = bridgeCurve.getPoints(64);
    const bridgePositions = new Float32Array(bridgePts.length * 3);
    bridgePts.forEach((pt, idx) => {
      bridgePositions[idx * 3] = pt.x;
      bridgePositions[idx * 3 + 1] = pt.y;
      bridgePositions[idx * 3 + 2] = pt.z;
    });
    const bridgeGeo = new THREE.BufferGeometry();
    bridgeGeo.setAttribute('position', new THREE.BufferAttribute(bridgePositions, 3));
    this.planetBridgeMat = new THREE.PointsMaterial({
      color: this.theme.ringColor,
      size: 0.085,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.planetBridge = new THREE.Points(bridgeGeo, this.planetBridgeMat);
    this.planetsGroup.add(this.planetBridge);

    // --- Model 5: Velvet Proposal Ring Box + Solitaire Diamond Ring ---
    this.ringboxGroup = new THREE.Group();
    this.ringboxGroup.position.set(0, 1.0, 0);
    this.scene.add(this.ringboxGroup);

    const velvetMat = new THREE.MeshPhysicalMaterial({
      color: 0x260c24,
      emissive: 0x120412,
      roughness: 0.88,
      metalness: 0.04,
      sheen: 1.0,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color(0xff8fab)
    });
    const satinMat = new THREE.MeshStandardMaterial({
      color: 0xf9f1eb,
      roughness: 0.42,
      metalness: 0.05
    });

    // Box lower shell
    const boxBase = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.72, 1.85), velvetMat);
    boxBase.position.y = -0.36;
    this.ringboxGroup.add(boxBase);

    // Gold clasp & trim line
    const boxTrim = new THREE.Mesh(new THREE.BoxGeometry(2.01, 0.06, 1.91), this.promiseRingMatA);
    boxTrim.position.y = -0.02;
    this.ringboxGroup.add(boxTrim);

    // Plush cushion pad inside box
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.24, 1.58), satinMat);
    cushion.position.y = -0.06;
    this.ringboxGroup.add(cushion);

    // Hinged lid pivoted at the back edge
    this.ringboxLidPivot = new THREE.Group();
    this.ringboxLidPivot.position.set(0, 0.02, -0.92);
    this.ringboxLidPivot.rotation.x = -1.78;
    this.ringboxGroup.add(this.ringboxLidPivot);

    const lidOuter = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.48, 1.85), velvetMat);
    lidOuter.position.set(0, 0.24, 0.92);
    this.ringboxLidPivot.add(lidOuter);

    const lidLining = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.06, 1.64), satinMat);
    lidLining.position.set(0, 0.03, 0.92);
    this.ringboxLidPivot.add(lidLining);

    // Solitaire engagement ring rising from cushion
    this.proposalRing = new THREE.Group();
    this.proposalRing.position.set(0, 0.42, 0.06);
    this.ringboxGroup.add(this.proposalRing);

    const solBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.075, 24, 72),
      this.promiseRingMatA
    );
    this.proposalRing.add(solBand);

    // 4 delicate prongs + sparkling crown diamond
    const prongGeo = new THREE.CylinderGeometry(0.022, 0.018, 0.24, 8);
    for (let p = 0; p < 4; p++) {
      const a = (p / 4) * Math.PI * 2 + Math.PI / 4;
      const prong = new THREE.Mesh(prongGeo, this.promiseRingMatA);
      prong.position.set(Math.cos(a) * 0.14, 0.66, Math.sin(a) * 0.14);
      prong.rotation.z = -Math.cos(a) * 0.22;
      prong.rotation.x = Math.sin(a) * 0.22;
      this.proposalRing.add(prong);
    }

    this.solitaireDiamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 1),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        emissive: 0xdff6ff,
        emissiveIntensity: 0.78,
        metalness: 0.08,
        roughness: 0.02,
        clearcoat: 1.0,
        iridescence: 1.0
      })
    );
    this.solitaireDiamond.position.set(0, 0.78, 0);
    this.solitaireDiamond.scale.set(1.08, 0.92, 1.08);
    this.proposalRing.add(this.solitaireDiamond);

    // --- Model 6: Diamond Filigree Heart Locket Pendant ---
    this.locketGroup = new THREE.Group();
    this.locketGroup.position.set(0, 1.15, 0);
    this.scene.add(this.locketGroup);

    const heartCurvePts = [];
    for (let i = 0; i < 64; i++) {
      const t = (i / 64) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3) * 0.088;
      const y =
        (13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)) *
        0.088;
      heartCurvePts.push(new THREE.Vector3(x, y, 0));
    }
    const heartCurve = new THREE.CatmullRomCurve3(heartCurvePts, true);
    const locketBezel = new THREE.Mesh(
      new THREE.TubeGeometry(heartCurve, 96, 0.11, 20, true),
      this.promiseRingMatA
    );
    this.locketGroup.add(locketBezel);

    // Inner delicate second filigree loop
    const innerBezel = new THREE.Mesh(
      new THREE.TubeGeometry(heartCurve, 72, 0.04, 12, true),
      this.promiseRingMatB
    );
    innerBezel.scale.setScalar(0.8);
    this.locketGroup.add(innerBezel);

    // Pendant bail + subtle upper necklace arc
    const bail = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.038, 14, 32),
      this.promiseRingMatA
    );
    bail.position.set(0, 0.72, 0);
    bail.rotation.y = Math.PI / 2;
    this.locketGroup.add(bail);

    // Floating iridescent gemstone suspended inside the open heart
    this.locketGemMat = new THREE.MeshPhysicalMaterial({
      color: this.theme.heartColor,
      emissive: this.theme.heartEmissive,
      emissiveIntensity: 0.95,
      metalness: 0.12,
      roughness: 0.04,
      clearcoat: 1.0,
      iridescence: 1.0
    });
    this.locketGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), this.locketGemMat);
    this.locketGem.position.set(0, -0.05, 0);
    this.locketGem.scale.set(0.95, 1.25, 0.75);
    this.locketGroup.add(this.locketGem);
  }

  initGiftBox() {
    // Sculpted 3D Unfolding Explosion Gift Box (4 hinged walls + ribboned lid + 3D bow)
    this.giftBoxGroup = new THREE.Group();
    this.giftBoxGroup.position.set(0, 0.35, 0);
    this.scene.add(this.giftBoxGroup);

    this.giftBoxMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b1236,
      emissive: 0x24071f,
      emissiveIntensity: 0.45,
      roughness: 0.28,
      metalness: 0.18,
      clearcoat: 0.85,
      transparent: true,
      opacity: 1
    });

    this.giftRibbonMat = new THREE.MeshPhysicalMaterial({
      color: this.theme.ringColor,
      emissive: this.theme.ringColor,
      emissiveIntensity: 0.35,
      metalness: 0.9,
      roughness: 0.18,
      clearcoat: 1.0,
      transparent: true,
      opacity: 1
    });

    const size = 2.45;
    const half = size / 2;
    const wallThick = 0.09;

    // Base floor of the gift box
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(size, wallThick, size),
      this.giftBoxMat
    );
    floor.position.y = -half;
    floor.userData = { isGiftBox: true };
    this.giftBoxGroup.add(floor);

    // Helper to build a hinged wall that unfolds outward 90 deg like a pop-up 3D card
    this.giftWalls = [];
    const wallSpecs = [
      { pos: [0, -half, half], axis: 'x', dir: 1, w: size, d: wallThick, ribW: 0.34, ribD: wallThick + 0.03 },
      { pos: [0, -half, -half], axis: 'x', dir: -1, w: size, d: wallThick, ribW: 0.34, ribD: wallThick + 0.03 },
      { pos: [half, -half, 0], axis: 'z', dir: -1, w: wallThick, d: size, ribW: wallThick + 0.03, ribD: 0.34 },
      { pos: [-half, -half, 0], axis: 'z', dir: 1, w: wallThick, d: size, ribW: wallThick + 0.03, ribD: 0.34 }
    ];

    wallSpecs.forEach((spec) => {
      const pivot = new THREE.Group();
      pivot.position.set(...spec.pos);

      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(spec.w, size, spec.d),
        this.giftBoxMat
      );
      panel.position.y = half;
      panel.userData = { isGiftBox: true };
      pivot.add(panel);

      const ribbon = new THREE.Mesh(
        new THREE.BoxGeometry(spec.ribW, size + 0.02, spec.ribD),
        this.giftRibbonMat
      );
      ribbon.position.y = half;
      ribbon.userData = { isGiftBox: true };
      pivot.add(ribbon);

      this.giftBoxGroup.add(pivot);
      this.giftWalls.push({ pivot, axis: spec.axis, dir: spec.dir });
    });

    // Lid + crossed silk ribbon + sculpted 3D bow
    this.giftLidGroup = new THREE.Group();
    this.giftLidGroup.position.set(0, half + 0.14, 0);
    this.giftBoxGroup.add(this.giftLidGroup);

    const lidCap = new THREE.Mesh(
      new THREE.BoxGeometry(size + 0.18, 0.32, size + 0.18),
      this.giftBoxMat
    );
    lidCap.userData = { isGiftBox: true };
    this.giftLidGroup.add(lidCap);

    const lidRib1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.35, size + 0.22),
      this.giftRibbonMat
    );
    lidRib1.userData = { isGiftBox: true };
    this.giftLidGroup.add(lidRib1);

    const lidRib2 = new THREE.Mesh(
      new THREE.BoxGeometry(size + 0.22, 0.35, 0.36),
      this.giftRibbonMat
    );
    lidRib2.userData = { isGiftBox: true };
    this.giftLidGroup.add(lidRib2);

    // Sculpted 3D ribbon bow loops on top of lid
    const bowLoopGeo = new THREE.TorusGeometry(0.42, 0.095, 16, 40);
    for (let b = 0; b < 4; b++) {
      const angle = (b / 4) * Math.PI * 2 + Math.PI / 4;
      const loop = new THREE.Mesh(bowLoopGeo, this.giftRibbonMat);
      loop.position.set(Math.cos(angle) * 0.3, 0.38, Math.sin(angle) * 0.3);
      loop.rotation.set(0.55, -angle, 0.25);
      loop.scale.set(1.1, 0.72, 0.8);
      loop.userData = { isGiftBox: true };
      this.giftLidGroup.add(loop);
    }
    const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), this.giftRibbonMat);
    bowKnot.position.y = 0.26;
    bowKnot.userData = { isGiftBox: true };
    this.giftLidGroup.add(bowKnot);
  }

  prepareClosedGiftState() {
    this.unboxState = 'closed';
    this.unboxProgress = 0;
    this.giftBoxGroup.visible = true;
    this.giftBoxGroup.scale.setScalar(1);
    this.giftBoxMat.opacity = 1;
    this.giftRibbonMat.opacity = 1;
    this.giftLidGroup.position.set(0, 1.365, 0);
    this.giftLidGroup.rotation.set(0, 0, 0);
    this.giftWalls.forEach((w) => {
      w.pivot.rotation.set(0, 0, 0);
    });

    // Tuck centerpiece, orrery & polaroids inside the gift box until unboxed
    this.orreryGroup.scale.setScalar(0.001);
    this.getAllCenterpieceGroups().forEach((g) => g.scale.setScalar(0.001));
    this.memoryGroups.forEach((entry) => {
      entry.group.scale.setScalar(0.001);
      entry.group.position.set(0, 0.5, 0);
    });
    this.constellationLines.forEach((l) => {
      l.visible = false;
    });
  }

  getAllCenterpieceGroups() {
    return [
      this.heartGroup,
      this.roseGroup,
      this.ringsGroup,
      this.ringboxGroup,
      this.locketGroup,
      this.planetsGroup
    ].filter(Boolean);
  }

  setCenterpiece(id) {
    this.activeCenterpiece = id || 'heart';
    this.heartGroup.visible = this.activeCenterpiece === 'heart';
    if (this.roseGroup) this.roseGroup.visible = this.activeCenterpiece === 'rose';
    if (this.ringsGroup) this.ringsGroup.visible = this.activeCenterpiece === 'rings';
    if (this.ringboxGroup) this.ringboxGroup.visible = this.activeCenterpiece === 'ringbox';
    if (this.locketGroup) this.locketGroup.visible = this.activeCenterpiece === 'locket';
    if (this.planetsGroup) this.planetsGroup.visible = this.activeCenterpiece === 'planets';
  }

  initOrreryRings() {
    this.orreryGroup = new THREE.Group();
    this.orreryGroup.position.set(0, 1.15, 0);
    this.scene.add(this.orreryGroup);

    this.ringMaterial = new THREE.MeshStandardMaterial({
      color: this.theme.ringColor,
      emissive: this.theme.ringColor,
      emissiveIntensity: 0.28,
      metalness: 0.92,
      roughness: 0.2
    });

    this.rings = [];
    const specs = [
      { radius: 2.35, tube: 0.022, tiltX: 0.48, tiltZ: 0.22, speed: 0.35 },
      { radius: 2.85, tube: 0.016, tiltX: -0.62, tiltZ: 0.35, speed: -0.26 },
      { radius: 3.35, tube: 0.012, tiltX: 0.2, tiltZ: -0.58, speed: 0.18 }
    ];

    specs.forEach((spec) => {
      const ringHolder = new THREE.Group();
      ringHolder.rotation.x = spec.tiltX;
      ringHolder.rotation.z = spec.tiltZ;

      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(spec.radius, spec.tube, 16, 128),
        this.ringMaterial
      );
      torus.rotation.x = Math.PI / 2;
      ringHolder.add(torus);

      // Orbiting star beads on each ring
      for (let b = 0; b < 3; b++) {
        const angle = (b / 3) * Math.PI * 2;
        const bead = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 16, 16),
          new THREE.MeshBasicMaterial({ color: 0xfff5e0 })
        );
        bead.position.set(Math.cos(angle) * spec.radius, 0, Math.sin(angle) * spec.radius);
        ringHolder.add(bead);
      }

      this.orreryGroup.add(ringHolder);
      this.rings.push({ group: ringHolder, speed: spec.speed });
    });
  }

  initWorldEffects() {
    // --- 1. Kyoto Lantern River (3D Sakura Petals + Ambient Horizon Lanterns) ---
    this.kyotoGroup = new THREE.Group();
    this.scene.add(this.kyotoGroup);

    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.bezierCurveTo(0.08, 0.06, 0.1, 0.19, 0.02, 0.26);
    petalShape.lineTo(0, 0.22);
    petalShape.lineTo(-0.02, 0.26);
    petalShape.bezierCurveTo(-0.1, 0.19, -0.08, 0.06, 0, 0);

    const petalGeo = new THREE.ShapeGeometry(petalShape, 8);
    const petalMat = new THREE.MeshStandardMaterial({
      color: 0xffb7c5,
      emissive: 0xff6b9d,
      emissiveIntensity: 0.35,
      roughness: 0.4,
      side: THREE.DoubleSide
    });

    const petalCount = 160;
    this.sakuraMesh = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
    this.sakuraData = [];
    this.sakuraDummy = new THREE.Object3D();

    for (let i = 0; i < petalCount; i++) {
      this.sakuraData.push({
        x: (Math.random() - 0.5) * 24,
        y: (Math.random() - 0.5) * 14 + 2,
        z: (Math.random() - 0.5) * 22,
        vx: -0.25 - Math.random() * 0.35,
        vy: -0.35 - Math.random() * 0.45,
        vz: (Math.random() - 0.5) * 0.2,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        spin: 0.6 + Math.random() * 1.4,
        scale: 0.55 + Math.random() * 0.75
      });
    }
    this.kyotoGroup.add(this.sakuraMesh);

    // Ambient warm paper lanterns hovering along the distant Kyoto river
    this.kyotoLanterns = [];
    const lBodyGeo = new THREE.CylinderGeometry(0.24, 0.18, 0.46, 12, 1, true);
    const lBodyMat = new THREE.MeshBasicMaterial({
      color: 0xffcf87,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide
    });
    const lCoreGeo = new THREE.SphereGeometry(0.1, 10, 10);
    const lCoreMat = new THREE.MeshBasicMaterial({ color: 0xfff6d6 });

    for (let i = 0; i < 14; i++) {
      const g = new THREE.Group();
      const angle = (i / 14) * Math.PI * 2;
      const dist = 10.5 + (i % 3) * 2.4;
      const baseY = -1.6 + (i % 4) * 1.45;
      g.position.set(Math.cos(angle) * dist, baseY, Math.sin(angle) * dist);
      g.add(new THREE.Mesh(lBodyGeo, lBodyMat));
      g.add(new THREE.Mesh(lCoreGeo, lCoreMat));
      this.kyotoGroup.add(g);
      this.kyotoLanterns.push({ group: g, baseY, phase: i * 0.9 });
    }

    // --- 2. Aurora Sanctuary (Custom GLSL Northern Lights Curtain + Arctic Snowdust) ---
    this.auroraGroup = new THREE.Group();
    this.scene.add(this.auroraGroup);

    this.auroraMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        uniform float uTime;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float wave = sin(uv.x * 12.0 + uTime * 0.55) * 1.15 + cos(uv.x * 6.0 - uTime * 0.35) * 0.8;
          pos.z += wave * sin(uv.y * 3.14159);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }

        void main() {
          // Vertical curtain bands shimmering horizontally
          float band1 = sin(vUv.x * 26.0 + uTime * 0.7) * 0.5 + 0.5;
          float band2 = sin(vUv.x * 48.0 - uTime * 0.45 + vUv.y * 2.2) * 0.5 + 0.5;
          float curtain = pow(band1 * 0.65 + band2 * 0.35, 1.8);

          // Soft vertical fade at bottom and top of sky ribbon
          float vFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.22, vUv.y);
          float hFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);

          vec3 emerald = vec3(0.25, 0.98, 0.72);
          vec3 cyan = vec3(0.28, 0.78, 0.96);
          vec3 violet = vec3(0.56, 0.24, 0.92);

          vec3 col = mix(emerald, cyan, smoothstep(0.1, 0.55, vUv.y));
          col = mix(col, violet, smoothstep(0.45, 0.92, vUv.y));

          float alpha = curtain * vFade * hFade * 0.58;
          gl_FragColor = vec4(col * 1.15, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });

    const curtainGeo = new THREE.CylinderGeometry(18, 20, 11, 72, 16, true, Math.PI * 0.55, Math.PI * 0.9);
    const curtain1 = new THREE.Mesh(curtainGeo, this.auroraMaterial);
    curtain1.position.set(0, 6.2, -3);
    this.auroraGroup.add(curtain1);

    const curtain2 = new THREE.Mesh(curtainGeo, this.auroraMaterial);
    curtain2.position.set(2, 7.6, -6);
    curtain2.rotation.y = 0.55;
    curtain2.scale.set(1.15, 0.85, 1.15);
    this.auroraGroup.add(curtain2);

    // Arctic ice-crystal snowdust
    const snowCount = 360;
    const snowPos = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 24;
      snowPos[i * 3 + 1] = (Math.random() - 0.5) * 14 + 2;
      snowPos[i * 3 + 2] = (Math.random() - 0.5) * 24;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowMat = new THREE.PointsMaterial({
      color: 0xd0f8ff,
      size: 0.08,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    this.auroraSnow = new THREE.Points(snowGeo, snowMat);
    this.auroraGroup.add(this.auroraSnow);

    // --- 3. Morning Daylight Sky (Custom GLSL Sunlit Sky Dome + 3D Fluffy Clouds) ---
    this.daylightGroup = new THREE.Group();
    this.scene.add(this.daylightGroup);

    const skyDomeGeo = new THREE.SphereGeometry(85, 36, 24);
    const skyDomeMat = new THREE.ShaderMaterial({
      uniforms: {
        uZenith: { value: new THREE.Color(0x2d7dd2) },
        uMid: { value: new THREE.Color(0x6fb7f2) },
        uHorizon: { value: new THREE.Color(0xf7d8c4) },
        uSunDir: { value: new THREE.Vector3(0.35, 0.35, -0.85).normalize() }
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vWorldDir;
        uniform vec3 uZenith;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        uniform vec3 uSunDir;

        void main() {
          float h = clamp(vWorldDir.y, -0.35, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(-0.22, 0.18, h));
          col = mix(col, uZenith, smoothstep(0.14, 0.65, h));

          // Soft radiant morning sun halo
          float sunDot = max(dot(normalize(vWorldDir), uSunDir), 0.0);
          col += vec3(1.0, 0.9, 0.72) * pow(sunDot, 14.0) * 0.28;
          col += vec3(1.0, 0.96, 0.88) * pow(sunDot, 120.0) * 0.45;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    this.daylightSkyDome = new THREE.Mesh(skyDomeGeo, skyDomeMat);
    this.daylightGroup.add(this.daylightSkyDome);

    // Warm morning sun directional light
    this.sunLight = new THREE.DirectionalLight(0xfff5e4, 1.9);
    this.sunLight.position.set(10, 14, 8);
    this.daylightGroup.add(this.sunLight);

    // Sculpted 3D fluffy clouds drifting gently across the morning sky
    this.daylightClouds = [];
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff0f5,
      emissiveIntensity: 0.12,
      roughness: 0.88,
      metalness: 0.0,
      transparent: true,
      opacity: 0.94,
      fog: false
    });
    const puffGeo = new THREE.SphereGeometry(1, 16, 14);

    for (let i = 0; i < 16; i++) {
      const cloud = new THREE.Group();
      const angle = (i / 16) * Math.PI * 2;
      const dist = 16 + (i % 3) * 5;
      const y = -0.5 + (i % 4) * 2.1;
      cloud.position.set(Math.cos(angle) * dist, y, Math.sin(angle) * dist);

      const puffs = 4 + (i % 3);
      for (let p = 0; p < puffs; p++) {
        const puff = new THREE.Mesh(puffGeo, cloudMat);
        const s = 1.0 + Math.random() * 1.1;
        puff.scale.set(s * 1.4, s * 0.72, s);
        puff.position.set((p - puffs / 2) * 1.35, Math.sin(p) * 0.32, (Math.random() - 0.5) * 0.7);
        cloud.add(puff);
      }
      cloud.lookAt(0, y, 0);
      this.daylightGroup.add(cloud);
      this.daylightClouds.push({ group: cloud, angle, dist, baseY: y, speed: 0.015 + (i % 3) * 0.008 });
    }

    this.updateWorldVisibility(this.theme.worldEffect);
  }

  updateWorldVisibility(worldEffect) {
    const isDay = worldEffect === 'daylight';
    if (this.kyotoGroup) this.kyotoGroup.visible = worldEffect === 'kyoto';
    if (this.auroraGroup) this.auroraGroup.visible = worldEffect === 'aurora';
    if (this.daylightGroup) this.daylightGroup.visible = isDay;
    if (this.starfield) this.starfield.visible = !isDay;
    if (this.galaxy) this.galaxy.visible = !isDay;
    if (this.pedestal) {
      this.pedestal.material.color.setHex(isDay ? 0xf5ece6 : 0x0f0b18);
      this.pedestal.material.roughness = isDay ? 0.24 : 0.16;
    }
    if (this.ambientLight) {
      this.ambientLight.intensity = isDay ? 1.25 : 0.65;
    }
    if (this.bloomPass) {
      this.bloomPass.strength = isDay ? 0.08 : 0.62;
    }
    if (this.scene && this.scene.fog) {
      this.scene.fog.density = isDay ? 0.002 : 0.022;
    }
  }

  buildMemoryConstellation(memories) {
    // Dispose previous memory meshes if rebuilding
    this.memoryGroups.forEach((entry) => {
      this.scene.remove(entry.group);
      entry.texture.dispose();
    });
    this.constellationLines.forEach((line) => {
      this.scene.remove(line);
      line.geometry.dispose();
      line.material.dispose();
    });
    this.memoryGroups = [];
    this.constellationLines = [];

    const count = memories.length;
    const orbitRadius = 6.2;

    memories.forEach((memory, i) => {
      // Offset by PI/6 so polaroids symmetrically frame the centerpiece instead of blocking front center
      const angle = (i / count) * Math.PI * 2 + Math.PI / 6;
      const baseY = 0.65 + Math.sin(i * 1.15) * 1.1 + (i % 2 === 0 ? 0.35 : -0.15);
      const x = Math.cos(angle) * orbitRadius;
      const z = Math.sin(angle) * orbitRadius;

      const group = new THREE.Group();
      group.position.set(x, baseY, z);

      // Face gently outward while angling toward viewer
      group.lookAt(x * 2, baseY, z * 2);

      const texture = createPolaroidTexture(memory, i);

      // Polaroid card (artwork visible cleanly on both sides for every orbit angle)
      const cardGeo = new THREE.BoxGeometry(1.55, 1.88, 0.055);
      const sideMat = new THREE.MeshStandardMaterial({
        color: this.theme.ringColor,
        metalness: 0.8,
        roughness: 0.25
      });
      const frontMat = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.32,
        metalness: 0.05
      });

      const cardMesh = new THREE.Mesh(cardGeo, [
        sideMat,
        sideMat,
        sideMat,
        sideMat,
        frontMat,
        frontMat
      ]);
      cardMesh.userData = { memoryIndex: i };
      group.add(cardMesh);

      // Subtle golden glow halo behind card
      const glowFrameGeo = new THREE.PlaneGeometry(1.74, 2.08);
      const glowFrameMat = new THREE.MeshBasicMaterial({
        color: this.theme.ringColor,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const glowFrame = new THREE.Mesh(glowFrameGeo, glowFrameMat);
      glowFrame.position.z = -0.04;
      group.add(glowFrame);

      this.scene.add(group);
      this.memoryGroups.push({
        group,
        cardMesh,
        glowFrame,
        texture,
        basePos: new THREE.Vector3(x, baseY, z),
        angle,
        phase: i * 1.1
      });

      // Delicate constellation line connecting card to center heart
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 1.15, 0),
        new THREE.Vector3(x, baseY, z)
      ]);
      const lineMat = new THREE.LineBasicMaterial({
        color: this.theme.ringColor,
        transparent: true,
        opacity: 0.16
      });
      const line = new THREE.Line(lineGeo, lineMat);
      this.scene.add(line);
      this.constellationLines.push(line);
    });
  }

  initControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.enablePan = false;
    this.controls.minDistance = 4.0;
    this.controls.maxDistance = 24;
    this.controls.maxPolarAngle = Math.PI * 0.62;
    this.controls.minPolarAngle = Math.PI * 0.18;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.45;
  }

  bindEvents() {
    this.onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const mobile = this.isMobileViewport();
      this.camera.fov = mobile ? 54 : 46;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      const maxDpr = mobile ? 1.75 : 2;
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxDpr));
      this.composer.setSize(w, h);
      this.bloomPass.setSize(w, h);
      if (this.starMaterial) {
        this.starMaterial.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, maxDpr);
      }
    };

    this.onPointerMove = (e) => {
      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    this.pointerDownPos = { x: 0, y: 0 };
    this.onPointerDown = (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    this.onPointerUp = (e) => {
      // Ignore drag gestures (slightly more forgiving tap threshold on touch screens)
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (Math.hypot(dx, dy) > 14) return;

      // Only raycast when clicking the canvas directly
      if (e.target !== this.canvas) return;

      this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);

      // If Gift Box is still closed, tapping directly on the 3D Gift Box opens it!
      if (this.unboxState === 'closed' && this.giftBoxGroup && this.giftBoxGroup.visible) {
        const giftHits = this.raycaster.intersectObjects(this.giftBoxGroup.children, true);
        if (giftHits.length > 0 && this.callbacks.onGiftBoxClick) {
          this.callbacks.onGiftBoxClick();
          return;
        }
      }

      if (this.unboxState !== 'opened') return;

      const meshes = this.memoryGroups.map((m) => m.cardMesh);
      const hits = this.raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.memoryIndex;
        this.focusOnMemory(idx);
        if (this.callbacks.onSelectMemory) {
          this.callbacks.onSelectMemory(idx);
        }
      }
    };

    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
  }

  playIntroSweep() {
    this.unboxState = 'opening';
    this.unboxProgress = 0;
    const { pos, look } = this.getOverviewPose();
    this.tweenCamera(pos, look, 2.2);
    this.launchWish();
    setTimeout(() => this.launchWish(), 360);
    setTimeout(() => this.launchWish(), 780);
  }

  replayGiftUnboxing() {
    this.selectedMemoryIndex = -1;
    this.controls.autoRotate = true;
    this.prepareClosedGiftState();
    const arrivalPos = this.isMobileViewport()
      ? new THREE.Vector3(0, 3.2, 11.8)
      : new THREE.Vector3(0, 2.8, 9.6);
    this.tweenCamera(arrivalPos, new THREE.Vector3(0, 0.5, 0), 0.9);
  }

  focusOnMemory(index) {
    const entry = this.memoryGroups[index];
    if (!entry) return;
    this.selectedMemoryIndex = index;
    this.controls.autoRotate = false;

    const cardPos = entry.group.position.clone();
    const outward = new THREE.Vector3(cardPos.x, 0, cardPos.z).normalize();

    if (this.isMobileViewport()) {
      // On mobile portrait, center the 3D Polaroid cleanly between the top HUD and bottom sheet
      const camPos = cardPos
        .clone()
        .addScaledVector(outward, 5.75)
        .add(new THREE.Vector3(0, -0.25, 0));
      const lookTarget = cardPos.clone().add(new THREE.Vector3(0, -0.58, 0));
      this.tweenCamera(camPos, lookTarget, 1.2);
    } else {
      // On desktop, shift look-at slightly right so the 3D Polaroid frames cleanly to the left of the panel
      const rightVec = new THREE.Vector3()
        .crossVectors(new THREE.Vector3(0, 1, 0), outward)
        .normalize();
      const camPos = cardPos
        .clone()
        .addScaledVector(outward, 4.45)
        .addScaledVector(rightVec, 0.75)
        .add(new THREE.Vector3(0, 0.25, 0));
      const lookTarget = cardPos.clone().addScaledVector(rightVec, 0.75);
      this.tweenCamera(camPos, lookTarget, 1.25);
    }

    this.constellationLines.forEach((line, i) => {
      line.material.opacity = i === index ? 0.78 : 0.1;
    });
  }

  resetCamera() {
    this.selectedMemoryIndex = -1;
    this.controls.autoRotate = true;
    const { pos, look } = this.getOverviewPose();
    this.tweenCamera(pos, look, 1.3);
    this.constellationLines.forEach((line) => {
      line.material.opacity = 0.16;
    });
  }

  tweenCamera(targetPos, targetLookAt, duration = 1.2) {
    this.cameraTween = {
      startPos: this.camera.position.clone(),
      endPos: targetPos.clone(),
      startLook: this.controls.target.clone(),
      endLook: targetLookAt.clone(),
      elapsed: 0,
      duration
    };
  }

  applyTheme(themeId) {
    const theme = THEMES[themeId] || THEMES.rosegold;
    this.theme = theme;

    this.scene.background.setHex(theme.bgHex);
    this.scene.fog.color.setHex(theme.fogHex);

    this.heartMaterial.color.setHex(theme.heartColor);
    this.heartMaterial.emissive.setHex(theme.heartEmissive);
    if (this.rosePetalMat) {
      this.rosePetalMat.color.setHex(theme.heartColor);
      this.rosePetalMat.emissive.setHex(theme.heartEmissive);
    }
    if (this.promiseRingMatA) {
      this.promiseRingMatA.color.setHex(theme.ringColor);
      this.promiseRingMatA.emissive.setHex(theme.ringColor);
    }
    if (this.planetAMat) {
      this.planetAMat.color.setHex(theme.heartColor);
      this.planetAMat.emissive.setHex(theme.heartEmissive);
    }
    if (this.planetBridgeMat) {
      this.planetBridgeMat.color.setHex(theme.ringColor);
    }
    if (this.locketGemMat) {
      this.locketGemMat.color.setHex(theme.heartColor);
      this.locketGemMat.emissive.setHex(theme.heartEmissive);
    }
    if (this.giftRibbonMat) {
      this.giftRibbonMat.color.setHex(theme.ringColor);
      this.giftRibbonMat.emissive.setHex(theme.ringColor);
    }
    this.coreMaterial.color.setHex(theme.ringColor);
    this.heartAuraMaterial.color.setHex(theme.ringColor);
    this.ringMaterial.color.setHex(theme.ringColor);
    this.ringMaterial.emissive.setHex(theme.ringColor);

    this.keyLight.color.setHex(theme.heartColor);
    this.rimLight.color.setHex(theme.ringColor);
    this.fillLight.color.setHex(theme.particleC);
    this.coreLight.color.setHex(theme.heartColor);

    this.haloMaterial.uniforms.uColorA.value.setHex(theme.ringColor);
    this.haloMaterial.uniforms.uColorB.value.setHex(theme.heartColor);

    this.memoryGroups.forEach((entry) => {
      entry.glowFrame.material.color.setHex(theme.ringColor);
    });
    this.constellationLines.forEach((line) => {
      line.material.color.setHex(theme.ringColor);
    });
    this.updateWorldVisibility(theme.worldEffect);
  }

  updateMemories(memories) {
    this.buildMemoryConstellation(memories);
  }

  launchWish() {
    this.spawnSkyLantern();
    this.spawnHeartFirework();
  }

  spawnSkyLantern() {
    const lanternGroup = new THREE.Group();
    const angle = Math.random() * Math.PI * 2;
    const dist = 2.5 + Math.random() * 6.5;
    lanternGroup.position.set(Math.cos(angle) * dist, -2.5, Math.sin(angle) * dist);

    // Warm paper lantern cylinder
    const bodyGeo = new THREE.CylinderGeometry(0.22, 0.16, 0.42, 16, 1, true);
    const bodyMat = new THREE.MeshBasicMaterial({
      color: 0xffd28a,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    lanternGroup.add(body);

    // Inner candle flame
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff8dc })
    );
    flame.position.y = -0.1;
    lanternGroup.add(flame);

    this.scene.add(lanternGroup);
    this.lanterns.push({
      group: lanternGroup,
      bodyMat,
      vy: 0.55 + Math.random() * 0.45,
      swayPhase: Math.random() * Math.PI * 2,
      age: 0,
      maxAge: 14
    });
  }

  spawnHeartFirework() {
    const count = 130;
    const positions = new Float32Array(count * 3);
    const velocities = [];
    const colors = new Float32Array(count * 3);

    const origin = new THREE.Vector3(
      (Math.random() - 0.5) * 9,
      3.5 + Math.random() * 3.5,
      (Math.random() - 0.5) * 6 - 1.5
    );

    const colA = new THREE.Color(this.theme.heartColor);
    const colB = new THREE.Color(this.theme.ringColor);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = origin.x;
      positions[i * 3 + 1] = origin.y;
      positions[i * 3 + 2] = origin.z;

      // Heart-shaped 3D velocity burst!
      const t = (i / count) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3) * 0.14;
      const hy =
        (13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)) *
        0.14;
      const hz = (Math.random() - 0.5) * 0.7;
      const speedJitter = 0.85 + Math.random() * 0.35;

      velocities.push(new THREE.Vector3(hx * speedJitter, hy * speedJitter, hz));

      const c = colA.clone().lerp(colB, Math.random());
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.13,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const points = new THREE.Points(geo, mat);
    this.scene.add(points);

    this.fireworks.push({
      points,
      geo,
      mat,
      velocities,
      age: 0,
      maxAge: 2.8
    });
  }

  updateHover() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const meshes = this.memoryGroups.map((m) => m.cardMesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    const hitIndex = hits.length > 0 ? hits[0].object.userData.memoryIndex : -1;

    if (hitIndex !== this.hoveredCard) {
      this.hoveredCard = hitIndex;
      this.canvas.style.cursor = hitIndex >= 0 ? 'pointer' : 'grab';
    }
  }

  animate() {
    if (this.isDisposed) return;
    requestAnimationFrame(() => this.animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    // Update shaders
    this.starMaterial.uniforms.uTime.value = elapsed;
    this.haloMaterial.uniforms.uTime.value = elapsed;

    // Update Kyoto world (tumbling sakura petals + gentle horizon lanterns)
    if (this.kyotoGroup && this.kyotoGroup.visible) {
      for (let i = 0; i < this.sakuraData.length; i++) {
        const p = this.sakuraData[i];
        p.x += (p.vx + Math.sin(elapsed * 0.8 + i) * 0.14) * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.rx += p.spin * dt;
        p.ry += p.spin * 0.7 * dt;
        if (p.y < -4.5) {
          p.y = 9.5;
          p.x = (Math.random() - 0.5) * 24;
        }
        if (p.x < -13) p.x = 13;

        this.sakuraDummy.position.set(p.x, p.y, p.z);
        this.sakuraDummy.rotation.set(p.rx, p.ry, p.rz);
        this.sakuraDummy.scale.setScalar(p.scale);
        this.sakuraDummy.updateMatrix();
        this.sakuraMesh.setMatrixAt(i, this.sakuraDummy.matrix);
      }
      this.sakuraMesh.instanceMatrix.needsUpdate = true;

      this.kyotoLanterns.forEach((l) => {
        l.group.position.y = l.baseY + Math.sin(elapsed * 0.85 + l.phase) * 0.25;
        l.group.rotation.y = elapsed * 0.2 + l.phase;
      });
    }

    // Update Aurora world (flowing GLSL northern lights + drifting ice snow)
    if (this.auroraGroup && this.auroraGroup.visible) {
      this.auroraMaterial.uniforms.uTime.value = elapsed;
      const posAttr = this.auroraSnow.geometry.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) - 0.35 * dt;
        if (y < -4.5) y = 9.5;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
      this.auroraSnow.rotation.y = elapsed * 0.03;
    }

    // Update Morning Daylight clouds gentle drift
    if (this.daylightGroup && this.daylightGroup.visible) {
      this.daylightClouds.forEach((c) => {
        const a = c.angle + elapsed * c.speed;
        c.group.position.x = Math.cos(a) * c.dist;
        c.group.position.z = Math.sin(a) * c.dist;
        c.group.position.y = c.baseY + Math.sin(elapsed * 0.5 + c.angle) * 0.22;
        c.group.lookAt(0, c.group.position.y, 0);
      });
    }

    // Gentle cosmos rotation
    this.starfield.rotation.y = elapsed * 0.014;
    this.galaxy.rotation.y = -elapsed * 0.045;

    // --- 3D Unfolding Gift Box Choreography ---
    if (this.unboxState === 'closed' && this.giftBoxGroup) {
      // Inviting anticipation hover & subtle pulse
      this.giftBoxGroup.position.y = 0.35 + Math.sin(elapsed * 1.9) * 0.16;
      this.giftBoxGroup.rotation.y = elapsed * 0.32;
      const bounce = 1 + Math.pow(Math.sin(elapsed * 2.4), 10) * 0.04;
      this.giftBoxGroup.scale.setScalar(bounce);
    } else if (this.unboxState === 'opening' && this.giftBoxGroup) {
      this.unboxProgress = Math.min(1, this.unboxProgress + dt * 0.52);
      const p = this.unboxProgress;
      const easeOut = 1 - Math.pow(1 - p, 3);

      // 1. Lid lifts & spins away (0 -> 0.45)
      const lidT = Math.min(1, p / 0.45);
      this.giftLidGroup.position.y = 1.365 + lidT * 4.8;
      this.giftLidGroup.rotation.y = lidT * 1.9;
      this.giftLidGroup.rotation.x = -lidT * 0.55;

      // 2. All 4 gift box walls fold outward 90 deg like a pop-up 3D explosion card (0.12 -> 0.62)
      const wallT = Math.max(0, Math.min(1, (p - 0.12) / 0.5));
      const wallEase = 1 - Math.pow(1 - wallT, 3);
      this.giftWalls.forEach((w) => {
        w.pivot.rotation[w.axis] = w.dir * wallEase * (Math.PI / 2);
      });

      // 3. Box gently fades out once unfolded (0.62 -> 1.0)
      const fadeT = Math.max(0, (p - 0.62) / 0.38);
      this.giftBoxMat.opacity = Math.max(0, 1 - fadeT);
      this.giftRibbonMat.opacity = Math.max(0, 1 - fadeT);

      // 4. Centerpiece & Orrery rise dramatically from inside the box (0.22 -> 0.85)
      const riseT = Math.max(0, Math.min(1, (p - 0.22) / 0.63));
      const riseEase = 1 - Math.pow(1 - riseT, 3);
      this.orreryGroup.scale.setScalar(Math.max(0.001, riseEase));
      this.getAllCenterpieceGroups().forEach((g) => {
        g.scale.setScalar(Math.max(0.001, riseEase));
      });

      // 5. All 6 Memory Polaroids bloom radially outward into constellation orbit (0.3 -> 1.0)
      const memT = Math.max(0, Math.min(1, (p - 0.3) / 0.7));
      const memEase = 1 - Math.pow(1 - memT, 3);
      this.memoryGroups.forEach((entry) => {
        entry.group.scale.setScalar(Math.max(0.001, memEase));
        entry.group.position.lerpVectors(new THREE.Vector3(0, 0.5, 0), entry.basePos, memEase);
      });

      if (p >= 1) {
        this.unboxState = 'opened';
        this.giftBoxGroup.visible = false;
        this.orreryGroup.scale.setScalar(1);
        this.getAllCenterpieceGroups().forEach((g) => g.scale.setScalar(1));
        this.constellationLines.forEach((l) => {
          l.visible = true;
        });
      }
    }

    // Heart floating + heartbeat pulse
    const centerY = 1.15 + Math.sin(elapsed * 1.1) * 0.14;
    if (this.unboxState === 'opened') {
      const beat = 1 + Math.pow(Math.sin(elapsed * 2.1), 8) * 0.055;
      this.heartGroup.scale.setScalar(beat);
    }
    this.heartGroup.position.y = centerY;
    this.heartMesh.rotation.y = elapsed * 0.32;
    this.heartCore.rotation.y = -elapsed * 0.7;
    this.heartCore.rotation.x = elapsed * 0.45;
    this.heartAura.rotation.y = elapsed * 0.22;

    // Rose Dome animation
    if (this.roseGroup && this.roseGroup.visible) {
      this.roseGroup.position.y = centerY;
      this.roseFlower.rotation.y = elapsed * 0.25;
      const fallCycle = (elapsed * 0.22) % 1;
      this.fallingRosePetal.position.y = 0.25 - fallCycle * 1.35;
      this.fallingRosePetal.position.x = 0.42 + Math.sin(elapsed * 1.6) * 0.24;
      this.fallingRosePetal.position.z = 0.2 + Math.cos(elapsed * 1.3) * 0.22;
      this.fallingRosePetal.rotation.set(elapsed * 0.8, elapsed * 1.1, Math.sin(elapsed) * 0.6);
    }

    // Intertwined Infinity Rings animation
    if (this.ringsGroup && this.ringsGroup.visible) {
      this.ringsGroup.position.y = centerY;
      this.ringsGroup.rotation.y = elapsed * 0.34;
      this.ringA.rotation.z = 0.25 + Math.sin(elapsed * 0.9) * 0.12;
      this.ringB.rotation.z = -0.3 - Math.sin(elapsed * 0.9) * 0.12;
    }

    // Twin Celestial Planets animation
    if (this.planetsGroup && this.planetsGroup.visible) {
      this.planetsGroup.position.y = centerY;
      this.planetsGroup.rotation.y = elapsed * 0.28;
      this.planetA.rotation.y = elapsed * 0.45;
      this.planetB.rotation.y = -elapsed * 0.55;
    }

    // Velvet Proposal Ring Box animation
    if (this.ringboxGroup && this.ringboxGroup.visible) {
      this.ringboxGroup.position.y = centerY - 0.15;
      this.ringboxGroup.rotation.y = Math.sin(elapsed * 0.45) * 0.42;
      this.ringboxLidPivot.rotation.x = -1.78 + Math.sin(elapsed * 0.9) * 0.07;
      this.solitaireDiamond.rotation.y = elapsed * 0.9;
    }

    // Diamond Heart Locket Pendant animation
    if (this.locketGroup && this.locketGroup.visible) {
      this.locketGroup.position.y = centerY;
      this.locketGroup.rotation.y = elapsed * 0.36;
      this.locketGem.rotation.y = -elapsed * 0.85;
      this.locketGem.position.y = -0.05 + Math.sin(elapsed * 1.8) * 0.08;
    }

    // Orrery rings rotation
    this.orreryGroup.position.y = this.heartGroup.position.y;
    this.rings.forEach((r) => {
      r.group.rotation.y += dt * r.speed;
    });

    // Memory Polaroids gentle hover & float (once unboxed)
    if (this.unboxState === 'opened') {
      this.memoryGroups.forEach((entry, i) => {
        const floatY = Math.sin(elapsed * 0.9 + entry.phase) * 0.14;
        entry.group.position.y = entry.basePos.y + floatY;

        const isActive = i === this.hoveredCard || i === this.selectedMemoryIndex;
        const targetScale = isActive ? 1.12 : 1.0;
        entry.group.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
        entry.glowFrame.material.opacity +=
          ((isActive ? 0.52 : 0.15) - entry.glowFrame.material.opacity) * 0.1;

        // Keep line attached to floating card
        const posAttr = this.constellationLines[i].geometry.attributes.position;
        posAttr.setXYZ(0, 0, this.heartGroup.position.y, 0);
        posAttr.setXYZ(1, entry.group.position.x, entry.group.position.y, entry.group.position.z);
        posAttr.needsUpdate = true;
      });
    }

    // Update sky lanterns
    for (let i = this.lanterns.length - 1; i >= 0; i--) {
      const l = this.lanterns[i];
      l.age += dt;
      l.group.position.y += l.vy * dt;
      l.group.position.x += Math.sin(elapsed * 1.2 + l.swayPhase) * 0.008;
      l.group.rotation.y += dt * 0.4;
      const fade = l.age > l.maxAge - 3 ? Math.max(0, (l.maxAge - l.age) / 3) : 1;
      l.bodyMat.opacity = 0.85 * fade * (0.92 + Math.sin(elapsed * 9 + l.swayPhase) * 0.08);

      if (l.age >= l.maxAge) {
        this.scene.remove(l.group);
        this.lanterns.splice(i, 1);
      }
    }

    // Update heart fireworks
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      fw.age += dt;
      const posAttr = fw.geo.attributes.position;
      for (let p = 0; p < fw.velocities.length; p++) {
        const v = fw.velocities[p];
        v.multiplyScalar(0.965);
        v.y -= 0.35 * dt;
        posAttr.setXYZ(
          p,
          posAttr.getX(p) + v.x * dt,
          posAttr.getY(p) + v.y * dt,
          posAttr.getZ(p) + v.z * dt
        );
      }
      posAttr.needsUpdate = true;
      fw.mat.opacity = Math.max(0, 1 - fw.age / fw.maxAge);

      if (fw.age >= fw.maxAge) {
        this.scene.remove(fw.points);
        fw.geo.dispose();
        fw.mat.dispose();
        this.fireworks.splice(i, 1);
      }
    }

    // Smooth camera tween
    if (this.cameraTween) {
      this.cameraTween.elapsed += dt;
      const t = Math.min(1, this.cameraTween.elapsed / this.cameraTween.duration);
      // Cubic ease out
      const ease = 1 - Math.pow(1 - t, 3);
      this.camera.position.lerpVectors(this.cameraTween.startPos, this.cameraTween.endPos, ease);
      this.controls.target.lerpVectors(this.cameraTween.startLook, this.cameraTween.endLook, ease);
      if (t >= 1) {
        this.cameraTween = null;
      }
    }

    this.updateHover();
    this.controls.update();
    this.composer.render();
  }

  dispose() {
    this.isDisposed = true;
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
