import * as THREE from 'https://esm.sh/three@0.160.0';
import { OrbitControls } from 'https://esm.sh/three@0.160.0/addons/controls/OrbitControls.js';
import { FontLoader } from 'https://esm.sh/three@0.160.0/addons/loaders/FontLoader.js';
import { TextGeometry } from 'https://esm.sh/three@0.160.0/addons/geometries/TextGeometry.js';
import { gsap } from 'https://esm.sh/gsap@3.12.2';

// ==========================================================================
// Configurations & Theme Definitions
// ==========================================================================
const THEMES = {
  cyberpunk: {
    highlight: '#ff007f', // Pink
    accent: '#00f3ff',    // Cyan
    ambient: '#10051d',   // Purple/Navy
    particleColor: '#00f3ff'
  },
  emerald: {
    highlight: '#00ffaa', // Mint
    accent: '#00aaff',    // Blue
    ambient: '#051b14',   // Dark Green
    particleColor: '#00ffaa'
  },
  sunset: {
    highlight: '#ff6200', // Orange
    accent: '#ff0055',    // Pink/Red
    ambient: '#1e0a05',   // Deep Rust
    particleColor: '#ffbb00'
  },
  velvet: {
    highlight: '#8a2be2', // Violet
    accent: '#e0115f',    // Ruby
    ambient: '#0b051a',   // Dark Indigo
    particleColor: '#da70d6'
  }
};

let currentTheme = 'cyberpunk';

// ==========================================================================
// Core Three.js Scene Variables
// ==========================================================================
let scene, camera, renderer, controls;
let textMesh, textGeometry;
let particlesGeometry, particlesMesh;
let spotlight, pointLight, ambientLight;
let mouse = { x: 0, y: 0 };
let targetMouse = { x: 0, y: 0 };

// Settings
const settings = {
  autoRotate: true,
  rotationSpeed: 0.5,
  particlesEnabled: true
};

// Elements
const loaderEl = document.getElementById('loader');
const loaderBarEl = document.querySelector('.loader-bar-inner');
const loaderStatusEl = document.querySelector('.loader-status');

// ==========================================================================
// Initialize Scene Setup
// ==========================================================================
function init() {
  // 1. Scene Setup
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(THEMES[currentTheme].ambient, 0.045);

  // 2. Camera Setup
  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 12);

  // 3. WebGL Renderer
  renderer = new THREE.WebGLRenderer({
    canvas: document.getElementById('webgl-canvas'),
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // 4. Orbit Controls
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxDistance = 25;
  controls.minDistance = 6;
  controls.enablePan = false;

  // 5. Lights
  setupLighting();

  // 6. Particles Background
  setupParticles();

  // 7. Load Font and Create 3D Text
  load3DFont();

  // 8. Event Listeners
  window.addEventListener('resize', onWindowResize);
  window.addEventListener('mousemove', onMouseMove);

  setupUIControls();
  animate();
}

// ==========================================================================
// Lighting Design
// ==========================================================================
function setupLighting() {
  // Ambient Light for overall base illumination
  ambientLight = new THREE.AmbientLight(THEMES[currentTheme].ambient, 3.0);
  scene.add(ambientLight);

  // Cursor Tracking Point Light (creates shiny specular reflections on text)
  pointLight = new THREE.PointLight(THEMES[currentTheme].accent, 8, 25);
  pointLight.position.set(0, 0, 5);
  pointLight.castShadow = true;
  scene.add(pointLight);

  // Spotlight focusing on the text geometry
  spotlight = new THREE.SpotLight(THEMES[currentTheme].highlight, 15, 30, Math.PI / 4, 0.8, 1);
  spotlight.position.set(5, 5, 8);
  spotlight.castShadow = true;
  spotlight.shadow.mapSize.width = 1024;
  spotlight.shadow.mapSize.height = 1024;
  scene.add(spotlight);
}

// ==========================================================================
// Particle Starfield Creation
// ==========================================================================
function setupParticles() {
  const particleCount = 2000;
  particlesGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const scales = new Float32Array(particleCount);

  for (let i = 0; i < particleCount * 3; i += 3) {
    // Distribute particles in a spherical layout around origin
    const radius = 8 + Math.random() * 15;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);

    positions[i] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i + 2] = radius * Math.cos(phi);
    
    scales[i / 3] = Math.random() * 0.12 + 0.02;
  }

  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particlesGeometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

  // Circular Glow Texture
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 16);
  const texture = new THREE.CanvasTexture(canvas);

  const particlesMaterial = new THREE.PointsMaterial({
    color: THEMES[currentTheme].particleColor,
    size: 0.18,
    map: texture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
  scene.add(particlesMesh);
}

// ==========================================================================
// Font Loader & Text Mesh Creation
// ==========================================================================
function load3DFont() {
  updateLoader(20, 'Loading Font Face...');
  const loader = new FontLoader();
  const fontUrl = 'https://unpkg.com/three@0.160.0/examples/fonts/helvetiker_bold.typeface.json';

  loader.load(
    fontUrl,
    (font) => {
      updateLoader(75, 'Constructing 3D Geometry...');
      
      textGeometry = new TextGeometry('Poppy.', {
        font: font,
        size: 1.6,
        height: 0.5,
        curveSegments: 16,
        bevelEnabled: true,
        bevelThickness: 0.08,
        bevelSize: 0.04,
        bevelOffset: 0,
        bevelSegments: 8
      });

      // Center geometry bounding box
      textGeometry.center();

      // Premium Shiny Glass/Chrome Physical Material
      const textMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.9,
        roughness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        reflectivity: 1.0,
        transmission: 0.2, // Gives a slight glowing glass refraction
        ior: 1.5,
        thickness: 0.2,
        sheen: 1.0,
        sheenColor: new THREE.Color(THEMES[currentTheme].highlight)
      });

      textMesh = new THREE.Mesh(textGeometry, textMaterial);
      textMesh.castShadow = true;
      textMesh.receiveShadow = true;
      scene.add(textMesh);

      // Successfully Loaded
      updateLoader(100, 'Initialization Complete');
      setTimeout(() => {
        loaderEl.classList.add('fade-out');
      }, 500);
    },
    // OnProgress
    (xhr) => {
      if (xhr.lengthComputable) {
        const percent = Math.round((xhr.loaded / xhr.total) * 50) + 20;
        updateLoader(percent, 'Downloading Font Face...');
      }
    },
    // OnError
    (err) => {
      console.error('Failed to load typeface json:', err);
      loaderStatusEl.textContent = 'Failed to load assets. Retrying...';
    }
  );
}

function updateLoader(percentage, statusText) {
  loaderBarEl.style.width = `${percentage}%`;
  loaderStatusEl.textContent = statusText;
}

// ==========================================================================
// Window Resizing & Mouse Movement Event Handlers
// ==========================================================================
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function onMouseMove(event) {
  // Normalize mouse coordinates (-1 to 1)
  targetMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  targetMouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

// ==========================================================================
// Interactive Control Panel Setup
// ==========================================================================
function setupUIControls() {
  // 1. Auto Rotate Toggle
  const autoRotateCheckbox = document.getElementById('auto-rotate');
  autoRotateCheckbox.addEventListener('change', (e) => {
    settings.autoRotate = e.target.checked;
  });

  // 2. Speed Slider
  const speedSlider = document.getElementById('rotation-speed');
  speedSlider.addEventListener('input', (e) => {
    settings.rotationSpeed = parseFloat(e.target.value);
  });

  // 3. Particles Toggle
  const particlesCheckbox = document.getElementById('particle-toggle');
  particlesCheckbox.addEventListener('change', (e) => {
    settings.particlesEnabled = e.target.checked;
    particlesMesh.visible = e.target.checked;
  });

  // 4. Color Theme Selection
  const themeBtns = document.querySelectorAll('.theme-btn');
  themeBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      themeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const themeKey = btn.dataset.theme;
      changeColorTheme(themeKey);
    });
  });

  // 5. Reset Camera View
  const resetBtn = document.getElementById('reset-btn');
  resetBtn.addEventListener('click', () => {
    gsap.to(camera.position, {
      x: 0,
      y: 0,
      z: 12,
      duration: 1.5,
      ease: 'power2.inOut',
      onUpdate: () => controls.update()
    });
    gsap.to(controls.target, {
      x: 0,
      y: 0,
      z: 0,
      duration: 1.5,
      ease: 'power2.inOut'
    });
  });
}

// Smooth transition between visual color presets using GSAP
function changeColorTheme(themeName) {
  currentTheme = themeName;
  const theme = THEMES[themeName];

  // Update root color variables for HTML styling
  document.documentElement.style.setProperty('--theme-highlight', theme.highlight);
  document.documentElement.style.setProperty('--theme-accent', theme.accent);
  document.documentElement.style.setProperty('--theme-glow', `${theme.highlight}5a`);

  // Animate spotlight color
  gsap.to(spotlight.color, {
    r: new THREE.Color(theme.highlight).r,
    g: new THREE.Color(theme.highlight).g,
    b: new THREE.Color(theme.highlight).b,
    duration: 1.2
  });

  // Animate point light color
  gsap.to(pointLight.color, {
    r: new THREE.Color(theme.accent).r,
    g: new THREE.Color(theme.accent).g,
    b: new THREE.Color(theme.accent).b,
    duration: 1.2
  });

  // Animate ambient light color
  gsap.to(ambientLight.color, {
    r: new THREE.Color(theme.ambient).r,
    g: new THREE.Color(theme.ambient).g,
    b: new THREE.Color(theme.ambient).b,
    duration: 1.2
  });

  // Animate Fog Color
  gsap.to(scene.fog.color, {
    r: new THREE.Color(theme.ambient).r,
    g: new THREE.Color(theme.ambient).g,
    b: new THREE.Color(theme.ambient).b,
    duration: 1.2
  });

  // Update text material colors
  if (textMesh) {
    gsap.to(textMesh.material.sheenColor, {
      r: new THREE.Color(theme.highlight).r,
      g: new THREE.Color(theme.highlight).g,
      b: new THREE.Color(theme.highlight).b,
      duration: 1.2
    });
  }

  // Update particles color
  if (particlesMesh) {
    gsap.to(particlesMesh.material.color, {
      r: new THREE.Color(theme.particleColor).r,
      g: new THREE.Color(theme.particleColor).g,
      b: new THREE.Color(theme.particleColor).b,
      duration: 1.2
    });
  }
}

// ==========================================================================
// Animation Loop
// ==========================================================================
let lastTime = 0;

function animate(time) {
  requestAnimationFrame(animate);

  const delta = (time - lastTime) * 0.001 || 0.016;
  lastTime = time;

  // 1. Smoothly interpolate mouse coordinates for light tracking
  mouse.x += (targetMouse.x - mouse.x) * 0.08;
  mouse.y += (targetMouse.y - mouse.y) * 0.08;

  // Move pointlight according to mouse position
  pointLight.position.x = mouse.x * 6;
  pointLight.position.y = mouse.y * 4;

  // 2. Animate 3D Text levitation and subtle hover tilting
  if (textMesh) {
    const elapsed = time * 0.001;
    // Levitating animation (sine wave)
    textMesh.position.y = Math.sin(elapsed * 1.5) * 0.15;
    
    // Auto-rotation or mouse-reactive tilting
    if (settings.autoRotate) {
      textMesh.rotation.y += delta * settings.rotationSpeed;
      textMesh.rotation.x = Math.sin(elapsed * 0.8) * 0.08;
    } else {
      // Tilt slightly toward mouse when auto-rotate is disabled
      textMesh.rotation.y += (mouse.x * 0.8 - textMesh.rotation.y) * 0.05;
      textMesh.rotation.x += (-mouse.y * 0.4 - textMesh.rotation.x) * 0.05;
    }
  }

  // 3. Animate particles rotating and floating
  if (particlesMesh && settings.particlesEnabled) {
    particlesMesh.rotation.y += 0.0006;
    particlesMesh.rotation.x += 0.0003;
    
    // Wave particle turbulence
    const positions = particlesGeometry.attributes.position.array;
    for (let i = 1; i < positions.length; i += 3) {
      positions[i] += Math.sin((time * 0.001) + positions[i-1]) * 0.0015;
    }
    particlesGeometry.attributes.position.needsUpdate = true;
  }

  // 4. Update Orbit Controls
  controls.update();

  // 5. Render Scene
  renderer.render(scene, camera);
}

// Start
init();
