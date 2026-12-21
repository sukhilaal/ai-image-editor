import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronDown, Download,
  Expand, FileImage, ImagePlus, Menu, MoveRight, ShieldCheck, Sparkles,
  Star, Upload, WandSparkles, X,
} from 'lucide-react';

const features = [
  ['01', 'Background remover', 'Cut out any subject with clean, natural edges.'],
  ['02', 'Image resizer', 'Prepare every image for any canvas or platform.'],
  ['03', 'Smart compressor', 'Shrink file size and keep the details that matter.'],
  ['04', 'Creative filters', 'Give your photos a consistent, considered look.'],
  ['05', 'Format converter', 'Export to the format your workflow needs.'],
  ['06', 'Prompt edit', 'Describe a change and let Gemini edit the image.'],
];

const techStack = [
  ['React', 'react', '61DAFB', '#202a35', '#fff'],
  ['Vite', 'vite', 'ffffff', '#646cff', '#fff'],
  ['JavaScript', 'javascript', '111111', '#f7df1e', '#111'],
  ['Three.js', 'threedotjs', 'ffffff', '#16191b', '#fff'],
  ['Node.js', 'nodedotjs', 'ffffff', '#398348', '#fff'],
  ['Express', 'express', 'ffffff', '#242526', '#fff'],
  ['MongoDB', 'mongodb', 'ffffff', '#168d4b', '#fff'],
  ['Google Gemini', 'googlegemini', 'ffffff', '#3978e8', '#fff'],
  ['Sharp', 'sharp', '171914', '#c5e86c', '#171914'],
];

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not display the edited image.'));
    reader.readAsDataURL(blob);
  });
}

function MoonScene() {
  const host = useRef(null);

  useEffect(() => {
    const mount = host.current;
    if (!mount) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 8.4);

    const moonUniforms = {
      uLightDirection: { value: new THREE.Vector3(-0.9, 0.12, 1).normalize() },
      uTime: { value: 0 },
    };
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(1.72, 80, 80),
      new THREE.ShaderMaterial({
        uniforms: moonUniforms,
        vertexShader: `varying vec3 vNormal; varying vec3 vPosition; varying vec2 vUv; void main(){vNormal=normalize(normalMatrix*normal);vPosition=position;vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
        fragmentShader: `
          varying vec3 vNormal; varying vec3 vPosition; varying vec2 vUv;
          uniform vec3 uLightDirection; uniform float uTime;
          float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
          void main(){
            vec3 n=normalize(vNormal); vec3 l=normalize(uLightDirection);
            float lit=max(dot(n,l),0.0);
            vec2 cell=floor(vUv*vec2(26.0,13.0)); vec2 f=fract(vUv*vec2(26.0,13.0));
            float h=hash(cell); vec2 center=vec2(hash(cell+3.1),hash(cell+8.7));
            float crater=1.0-smoothstep(0.12,0.22,length(f-center));
            float grain=(hash(cell+19.0)-0.5)*0.08;
            float surface=0.76+grain-crater*0.16;
            float terminator=smoothstep(-0.055,0.1,lit);
            float rim=pow(1.0-max(dot(n,vec3(0.0,0.0,1.0)),0.0),3.0)*0.06;
            vec3 dark=vec3(0.055,0.067,0.078); vec3 bright=vec3(0.94,0.89,0.76)*surface;
            vec3 color=mix(dark,bright,terminator)+rim;
            color*=0.93+0.07*sin(uTime*0.4+vPosition.y*2.0);
            gl_FragColor=vec4(color,1.0);
          }`,
      }),
    );
    moon.position.set(0.28, -0.8, 0);
    scene.add(moon);

    scene.add(new THREE.AmbientLight(0x9a9eaa, 1.25));
    const moonGlow = new THREE.DirectionalLight(0xffe7bc, 2.4);
    moonGlow.position.set(-3, 4, 5);
    scene.add(moonGlow);

    const makeRocket = (paint, trim) => {
      const rocket = new THREE.Group();
      const shell = new THREE.MeshStandardMaterial({ color: paint, metalness: 0.48, roughness: 0.32 });
      const details = new THREE.MeshStandardMaterial({ color: trim, metalness: 0.3, roughness: 0.4 });
      const glow = new THREE.MeshBasicMaterial({ color: 0xffaa64, transparent: true, opacity: 0.88 });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.36, 12), shell);
      rocket.add(body);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.057, 0.17, 12), details);
      nose.position.y = 0.265;
      rocket.add(nose);
      const windowGlass = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 12, 10),
        new THREE.MeshBasicMaterial({ color: 0xa7d6d8 }),
      );
      windowGlass.position.set(0, 0.07, 0.066);
      rocket.add(windowGlass);
      for (const side of [-1, 1]) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.14, 0.07), details);
        fin.position.set(side * 0.085, -0.13, 0);
        fin.rotation.z = side * -0.35;
        rocket.add(fin);
      }
      const exhaust = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 9), glow);
      exhaust.position.y = -0.27;
      exhaust.rotation.z = Math.PI;
      rocket.add(exhaust);
      const engineGlow = new THREE.PointLight(0xff9a53, 1.4, 1.1);
      engineGlow.position.y = -0.34;
      rocket.add(engineGlow);
      return rocket;
    };

    const rockets = [
      { mesh: makeRocket(0xe7e2ce, 0xc49d62), radiusX: 2.35, radiusY: 1.85, speed: 0.36, phase: 0.15, depth: 0.65 },
      { mesh: makeRocket(0xb9c9c7, 0xd6b878), radiusX: 2.62, radiusY: 2.02, speed: -0.27, phase: Math.PI * 0.82, depth: -0.8 },
    ];
    rockets.forEach(({ mesh }) => scene.add(mesh));

    const starCount = 190;
    const positions = new Float32Array(starCount * 3);
    const starSizes = new Float32Array(starCount);
    for (let i = 0; i < starCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 11;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6.8;
      positions[i * 3 + 2] = -2 - Math.random() * 4;
      starSizes[i] = Math.random() * 1.7 + 0.35;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeometry.setAttribute('size', new THREE.BufferAttribute(starSizes, 1));
    const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
      color: 0xe7e3d8, size: 0.025, transparent: true, opacity: 0.72, sizeAttenuation: true,
    }));
    scene.add(stars);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 4),
      new THREE.MeshBasicMaterial({ color: 0x121514 }),
    );
    ground.rotation.x = -0.12;
    ground.position.set(0, -3.12, 0.1);
    scene.add(ground);

    const started = performance.now();
    const scrollProgress = { current: 0 };
    let frame = 0;
    let width = mount.clientWidth;
    let height = mount.clientHeight;
    const resize = () => {
      if (!mount.clientWidth || !mount.clientHeight) return;
      width = mount.clientWidth;
      height = mount.clientHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    const scroll = () => {
      scrollProgress.current = Math.min(1, Math.max(0, window.scrollY / Math.max(window.innerHeight * 0.9, 1)));
    };
    window.addEventListener('scroll', scroll, { passive: true });
    const animate = (now) => {
      frame = requestAnimationFrame(animate);
      const elapsed = (now - started) / 1000;
      const intro = Math.min(1, elapsed / 4);
      const phase = Math.min(1, intro * 0.5 + scrollProgress.current * 0.5);
      moon.position.y = -0.82 + intro * 0.24 + scrollProgress.current * 0.42;
      moonUniforms.uLightDirection.value.set(-1.5 * (1 - phase), 0.12, 0.14 + 0.86 * phase).normalize();
      moon.rotation.y = Math.sin(elapsed * 0.12) * 0.09;
      stars.rotation.z = Math.sin(elapsed * 0.04) * 0.012;
      moonUniforms.uTime.value = elapsed;
      rockets.forEach(({ mesh, radiusX, radiusY, speed, phase: startPhase, depth }, index) => {
        const angle = elapsed * speed + startPhase;
        mesh.position.set(
          moon.position.x + Math.cos(angle) * radiusX,
          moon.position.y + Math.sin(angle) * radiusY,
          depth + Math.sin(angle * 0.7) * 0.34,
        );
        const tangent = new THREE.Vector3(
          -Math.sin(angle) * radiusX * speed,
          Math.cos(angle) * radiusY * speed,
          Math.cos(angle * 0.7) * 0.24 * speed,
        ).normalize();
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
        mesh.scale.setScalar(0.9 + Math.sin(elapsed * 1.4 + index * 2) * 0.035);
      });
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', scroll);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div className="moon-scene" ref={host} aria-label="A rising moon moving from crescent to full" role="img" />;
}

function MountainScene() {
  const host = useRef(null);
  const [typedPrompt, setTypedPrompt] = useState('');
  const [cursorState, setCursorState] = useState('rest');
  const [moodApplied, setMoodApplied] = useState(false);
  const [activeMood, setActiveMood] = useState('mountain');
  const moodAppliedRef = useRef(false);
  const activeMoodRef = useRef('mountain');

  useEffect(() => {
    moodAppliedRef.current = moodApplied;
  }, [moodApplied]);
  useEffect(() => {
    activeMoodRef.current = activeMood;
  }, [activeMood]);

  useEffect(() => {
    let cancelled = false;
    const timers = new Set();
    const wait = (duration) => new Promise((resolve) => {
      const timer = setTimeout(() => {
        timers.delete(timer);
        resolve();
      }, duration);
      timers.add(timer);
    });
    const scenes = [
      { prompt: 'Add mountain in my background', mood: 'mountain' },
      { prompt: 'Add beach in my background', mood: 'beach' },
      { prompt: 'Add forest in my background', mood: 'forest' },
      { prompt: 'Add desert in my background', mood: 'desert' },
      { prompt: 'Add city in my background', mood: 'city' },
      { prompt: 'Add snowy mountains in my background', mood: 'snow' },
    ];
    let sceneIndex = 0;
    const repeat = async () => {
      while (!cancelled) {
        const nextScene = scenes[sceneIndex % scenes.length];
        sceneIndex += 1;
        await wait(900);
        for (let index = 1; index <= nextScene.prompt.length && !cancelled; index += 1) {
          setTypedPrompt(nextScene.prompt.slice(0, index));
          await wait(72);
        }
        if (cancelled) break;
        setCursorState('moving');
        await wait(850);
        if (cancelled) break;
        setCursorState('clicking');
        setActiveMood(nextScene.mood);
        setMoodApplied(true);
        await wait(3200);
        if (cancelled) break;
        setMoodApplied(false);
        setCursorState('rest');
        setTypedPrompt('');
        await wait(1400);
      }
    };
    repeat();
    return () => {
      cancelled = true;
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  useEffect(() => {
    const mount = host.current;
    if (!mount) return undefined;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch {
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setClearColor(0x000000, 0);
    mount.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, mount.clientWidth / mount.clientHeight, 0.1, 60);
    camera.position.set(0, 0, 8.5);
    scene.add(new THREE.AmbientLight(0xffffff, 1.7));
    const keyLight = new THREE.DirectionalLight(0xfff2d8, 2.1);
    keyLight.position.set(-3, 5, 6);
    scene.add(keyLight);

    const mountainBackdrop = new THREE.Group();
    scene.add(mountainBackdrop);
    const beachBackdrop = new THREE.Group();
    scene.add(beachBackdrop);
    const forestBackdrop = new THREE.Group();
    const desertBackdrop = new THREE.Group();
    const cityBackdrop = new THREE.Group();
    const snowBackdrop = new THREE.Group();
    [forestBackdrop, desertBackdrop, cityBackdrop, snowBackdrop].forEach((group) => scene.add(group));
    const addPolygon = (group, points, color, z, bottom = -2.8) => {
      const shape = new THREE.Shape();
      shape.moveTo(points[0][0], points[0][1]);
      points.slice(1).forEach(([x, y]) => shape.lineTo(x, y));
      shape.lineTo(3.5, bottom);
      shape.lineTo(-3.5, bottom);
      shape.closePath();
      const ridge = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0 }));
      ridge.position.z = z;
      group.add(ridge);
      return ridge;
    };
    const addMountain = (points, color, z) => addPolygon(mountainBackdrop, points, color, z);
    const farRidge = addMountain([[-3.5, -1.3], [-2.6, 0.35], [-1.8, -0.45], [-0.65, 1.05], [0.2, -0.05], [1.05, 0.72], [2.0, -0.25], [2.7, 0.45], [3.5, -0.9]], 0xbac7b6, -2.2);
    const nearRidge = addMountain([[-3.5, -1.65], [-2.6, -0.5], [-1.65, -1.15], [-0.4, 0.45], [0.6, -0.35], [1.75, 0.25], [2.5, -0.65], [3.5, -0.1]], 0x899a87, -1.15);
    const foreground = addMountain([[-3.5, -2.2], [-2.35, -1.25], [-1.35, -1.55], [-0.2, -0.95], [0.9, -1.32], [2.15, -0.7], [3.5, -1.35]], 0xc9b99e, -0.1);

    const beachSea = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.85), new THREE.MeshBasicMaterial({ color: 0x729fa0, transparent: true, opacity: 0 }));
    beachSea.position.set(0, -0.05, -1.65);
    beachBackdrop.add(beachSea);
    const beach = new THREE.Shape();
    beach.moveTo(-3.5, -0.72);
    beach.bezierCurveTo(-2.35, -0.56, -1.7, -0.93, -0.45, -0.72);
    beach.bezierCurveTo(0.8, -0.5, 1.85, -0.98, 3.5, -0.62);
    beach.lineTo(3.5, -2.8);
    beach.lineTo(-3.5, -2.8);
    beach.closePath();
    const beachSand = new THREE.Mesh(new THREE.ShapeGeometry(beach), new THREE.MeshBasicMaterial({ color: 0xe2c69d, transparent: true, opacity: 0 }));
    beachSand.position.z = -0.62;
    beachBackdrop.add(beachSand);
    const beachSun = new THREE.Mesh(new THREE.CircleGeometry(0.36, 40), new THREE.MeshBasicMaterial({ color: 0xf1bd82, transparent: true, opacity: 0 }));
    beachSun.position.set(-1.85, 1.2, -1.8);
    beachBackdrop.add(beachSun);
    const waveLines = [];
    for (let index = 0; index < 4; index += 1) {
      const wave = new THREE.Mesh(new THREE.PlaneGeometry(0.9 + index * 0.18, 0.018), new THREE.MeshBasicMaterial({ color: 0xe8eee2, transparent: true, opacity: 0 }));
      wave.position.set(-2.2 + index * 1.22, -0.42 + index * 0.09, -1.2 + index * 0.08);
      beachBackdrop.add(wave);
      waveLines.push(wave);
    }

    addPolygon(forestBackdrop, [[-3.5, -1.55], [-2.2, -0.55], [-1.2, -1.3], [0.15, -0.65], [1.35, -1.1], [2.4, -0.48], [3.5, -1.2]], 0xa9baa4, -1.8);
    addPolygon(forestBackdrop, [[-3.5, -1.85], [-2.3, -1.05], [-1.2, -1.55], [0, -1.12], [1.4, -1.62], [2.35, -0.95], [3.5, -1.65]], 0x758d78, -0.95);
    for (let index = 0; index < 11; index += 1) {
      const x = -2.9 + index * 0.58;
      const height = 0.48 + ((index * 7) % 5) * 0.105;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, height * 0.5, 7), new THREE.MeshBasicMaterial({ color: 0x685b4d, transparent: true, opacity: 0 }));
      trunk.position.set(x, -1.32 + height * 0.23, -0.55 + (index % 3) * 0.05);
      forestBackdrop.add(trunk);
      const pine = new THREE.Mesh(new THREE.ConeGeometry(0.16 + height * 0.12, height, 7), new THREE.MeshBasicMaterial({ color: index % 2 ? 0x557567 : 0x658575, transparent: true, opacity: 0 }));
      pine.position.set(x, -1.18 + height * 0.68, -0.48 + (index % 3) * 0.05);
      forestBackdrop.add(pine);
    }

    addPolygon(desertBackdrop, [[-3.5, -1.42], [-2.6, -1.1], [-1.6, -0.95], [-0.35, -1.2], [0.8, -1.04], [1.9, -0.78], [2.8, -0.98], [3.5, -0.85]], 0xe5c89c, -1.5);
    addPolygon(desertBackdrop, [[-3.5, -1.75], [-2.4, -1.5], [-1.15, -1.05], [0.1, -1.32], [1.3, -1.08], [2.5, -1.34], [3.5, -1.05]], 0xc8946c, -0.75);
    const desertSun = new THREE.Mesh(new THREE.CircleGeometry(0.4, 40), new THREE.MeshBasicMaterial({ color: 0xe78e68, transparent: true, opacity: 0 }));
    desertSun.position.set(1.9, 1.2, -1.6);
    desertBackdrop.add(desertSun);
    const cactusMaterial = new THREE.MeshBasicMaterial({ color: 0x667b55, transparent: true, opacity: 0 });
    const cactusMain = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.75, 9), cactusMaterial);
    cactusMain.position.set(2.6, -0.95, -0.45);
    const cactusArm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.32, 8), cactusMaterial);
    cactusArm.position.set(2.48, -0.93, -0.45);
    cactusArm.rotation.z = Math.PI / 2;
    desertBackdrop.add(cactusMain, cactusArm);

    const buildingColors = [0x414950, 0x566067, 0x343d43, 0x68716f, 0x42494c, 0x596262, 0x394248];
    for (let index = 0; index < buildingColors.length; index += 1) {
      const x = -2.85 + index * 0.9;
      const height = 0.9 + ((index * 5) % 4) * 0.24;
      const width = 0.64 + (index % 2) * 0.12;
      const building = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.18), new THREE.MeshBasicMaterial({ color: buildingColors[index], transparent: true, opacity: 0 }));
      building.position.set(x, -1.48 + height / 2, -1.2 + (index % 3) * 0.08);
      cityBackdrop.add(building);
      for (let row = 0; row < 3; row += 1) {
        for (let col = 0; col < 2; col += 1) {
          const windowLight = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.095), new THREE.MeshBasicMaterial({ color: (index + row + col) % 3 ? 0xf0d39a : 0xc7d4ca, transparent: true, opacity: 0 }));
          windowLight.position.set(x - 0.13 + col * 0.25, -1.32 + row * 0.24, building.position.z + 0.1);
          cityBackdrop.add(windowLight);
        }
      }
    }
    const skyline = new THREE.Mesh(new THREE.PlaneGeometry(7, 0.28), new THREE.MeshBasicMaterial({ color: 0x30383d, transparent: true, opacity: 0 }));
    skyline.position.set(0, -1.55, -1.05);
    cityBackdrop.add(skyline);

    addPolygon(snowBackdrop, [[-3.5, -1.6], [-2.5, -0.2], [-1.9, 0.35], [-1.25, -0.55], [-0.25, 1.1], [0.4, 0.05], [1.25, 0.55], [2.1, -0.45], [2.8, 0.25], [3.5, -0.85]], 0xa9bec1, -1.8);
    addPolygon(snowBackdrop, [[-3.5, -1.8], [-2.5, -0.8], [-1.6, -1.15], [-0.35, -0.25], [0.65, -0.95], [1.65, -0.52], [2.55, -1.0], [3.5, -0.65]], 0xdce4dc, -0.9);
    addPolygon(snowBackdrop, [[-1.9, 0.35], [-1.25, -0.55], [-1.55, -0.2], [-1.1, -0.34], [-0.25, 1.1], [0.4, 0.05], [-0.1, 0.45], [-0.35, 0.37]], 0xf5f4ec, -0.82, -0.25);
    const snowSun = new THREE.Mesh(new THREE.CircleGeometry(0.32, 40), new THREE.MeshBasicMaterial({ color: 0xe8aa8c, transparent: true, opacity: 0 }));
    snowSun.position.set(2.2, 1.25, -2);
    snowBackdrop.add(snowSun);

    const sun = new THREE.Mesh(new THREE.CircleGeometry(0.46, 48), new THREE.MeshBasicMaterial({ color: 0xe8ac83, transparent: true, opacity: 0 }));
    sun.position.set(1.85, 1.14, -2.1);
    mountainBackdrop.add(sun);
    const sunHalo = new THREE.Mesh(new THREE.CircleGeometry(0.7, 48), new THREE.MeshBasicMaterial({ color: 0xe8ac83, transparent: true, opacity: 0 }));
    sunHalo.position.set(1.85, 1.14, -2.12);
    mountainBackdrop.add(sunHalo);

    const person = new THREE.Group();
    person.position.set(0.15, -0.72, 0.48);
    const coat = new THREE.MeshStandardMaterial({ color: 0x222a27, roughness: 0.8 });
    const scarf = new THREE.MeshStandardMaterial({ color: 0xe55c60, roughness: 0.72 });
    const skin = new THREE.MeshStandardMaterial({ color: 0xd4a27f, roughness: 0.85 });
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.47, 12), coat);
    torso.position.y = 0.08;
    person.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 14), skin);
    head.position.y = 0.4;
    person.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), coat);
    hair.position.y = 0.43;
    person.add(hair);
    const scarfBand = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.035, 8, 18), scarf);
    scarfBand.position.set(0, 0.29, 0.02);
    scarfBand.rotation.x = Math.PI / 2;
    person.add(scarfBand);
    const makeLimb = (length, radius, material) => {
      const pivot = new THREE.Group();
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.8, radius, length, 9), material);
      limb.position.y = -length / 2;
      pivot.add(limb);
      person.add(pivot);
      return pivot;
    };
    const leftLeg = makeLimb(0.38, 0.055, coat);
    leftLeg.position.set(-0.085, -0.13, 0);
    const rightLeg = makeLimb(0.38, 0.055, coat);
    rightLeg.position.set(0.085, -0.13, 0);
    const leftArm = makeLimb(0.3, 0.045, coat);
    leftArm.position.set(-0.16, 0.18, 0);
    const rightArm = makeLimb(0.3, 0.045, coat);
    rightArm.position.set(0.16, 0.18, 0);
    scene.add(person);

    const started = performance.now();
    let frame = 0;
    const resize = () => {
      if (!mount.clientWidth || !mount.clientHeight) return;
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    const animate = (now) => {
      frame = requestAnimationFrame(animate);
      const time = (now - started) / 1000;
      [
        [mountainBackdrop, 'mountain'], [beachBackdrop, 'beach'], [forestBackdrop, 'forest'],
        [desertBackdrop, 'desert'], [cityBackdrop, 'city'], [snowBackdrop, 'snow'],
      ].forEach(([backdrop, mood]) => {
        const targetOpacity = moodAppliedRef.current && activeMoodRef.current === mood ? 1 : 0;
        backdrop.children.forEach((layer) => {
          layer.material.opacity += (targetOpacity - layer.material.opacity) * 0.075;
        });
      });
      const walk = Math.sin(time * 2.6);
      person.position.x = 0.1 + Math.sin(time * 0.52) * 0.1;
      person.position.y = -0.78 + Math.abs(walk) * 0.045;
      person.rotation.z = Math.sin(time * 1.3) * 0.035;
      leftLeg.rotation.x = walk * 0.38;
      rightLeg.rotation.x = -walk * 0.38;
      leftArm.rotation.x = -walk * 0.26;
      rightArm.rotation.x = walk * 0.26;
      head.rotation.z = Math.sin(time * 1.1) * 0.035;
      farRidge.position.x = Math.sin(time * 0.2) * 0.05;
      nearRidge.position.x = Math.sin(time * 0.28 + 1) * 0.08;
      foreground.position.x = Math.sin(time * 0.34 + 2) * 0.1;
      waveLines.forEach((wave, index) => {
        wave.position.x = -2.2 + index * 1.22 + Math.sin(time * 1.3 + index) * 0.14;
      });
      sunHalo.scale.setScalar(1 + Math.sin(time * 1.4) * 0.035);
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className={`scene-card ${moodApplied ? 'scene-applied' : ''} ${activeMood === 'beach' ? 'scene-beach' : 'scene-mountain'}`} ref={host} aria-label={`Prompt animation adding a ${activeMood} background behind a walking person`}>
      <div className="scene-head"><span>SCENE / {String(['mountain', 'beach', 'forest', 'desert', 'city', 'snow'].indexOf(activeMood) + 1).padStart(2, '0')}</span><span><i /> {({ mountain: 'DREAM MODE', beach: 'COAST MODE', forest: 'FOREST MODE', desert: 'DESERT MODE', city: 'CITY LIGHTS', snow: 'SNOW MODE' })[activeMood]}</span></div>
      <div className="scene-prompt-box"><Sparkles size={13} /><span>{typedPrompt}<i className="typing-caret" /></span></div>
      <button className={`scene-action-chip ${cursorState === 'clicking' ? 'is-clicked' : ''}`} tabIndex={-1} aria-pressed={moodApplied}>Apply mood <ArrowRight size={13} /></button>
      <span className={`scene-cursor cursor-${cursorState}`} aria-hidden="true"><svg viewBox="0 0 24 28"><path d="M3 2.5v17.8l4.8-4.5 3.5 8.1 3.1-1.4-3.5-8.1h6.8L3 2.5Z" fill="#171916" stroke="#fffdf5" strokeWidth="1.4" strokeLinejoin="round" /></svg></span>
      <div className="scene-caption"><span>{({ mountain: 'TAKE THE SCENIC ROUTE', beach: 'TAKE THE COASTAL ROUTE', forest: 'FIND YOUR WAY THROUGH', desert: 'FOLLOW THE DUNE LINE', city: 'CHASE THE CITY LIGHTS', snow: 'WANDER INTO WINTER' })[activeMood]}</span><span>● ● ●</span></div>
    </div>
  );
}

function BrandMark() {
  return <span className="logo-icon" aria-hidden="true"><span className="pixel-grid"><i /><i /><i /><i /></span><svg className="logo-cursor" viewBox="0 0 24 28"><path d="M3 2.5v17.8l4.8-4.5 3.5 8.1 3.1-1.4-3.5-8.1h6.8L3 2.5Z" fill="#181a17" stroke="#f2f0e9" strokeWidth="1.3" strokeLinejoin="round" /></svg><span className="logo-click" /></span>;
}

function StorefrontLoadingScene({ walkerWaiting }) {
  return (
    <div className={`walk-scene${walkerWaiting ? ' walker-waiting' : ''}`} aria-hidden="true">
      <div className="street-sky"><span className="street-sun" /><i className="street-star street-star-one" /><i className="street-star street-star-two" /><i className="street-star street-star-three" /></div>
      <div className="street-caption"><span>THE LITTLE CREATIVE STREET</span><span>ONE LAST STOP BEFORE YOUR IDEAS</span></div>
      <div className="shop-row">
        <div className="storefront shop-objects"><span className="shop-sign">FRESH VEGETABLES</span><div className="shop-awning"><i /><i /><i /><i /><i /></div><div className="shop-window market-window"><span className="produce produce-one" /><span className="produce produce-two" /><span className="produce produce-three" /><span className="produce produce-four" /><span className="produce produce-five" /></div><div className="shop-door" /></div>
        <div className="storefront shop-flora"><span className="shop-sign">THE BARBER SHOP</span><div className="shop-awning"><i /><i /><i /><i /><i /></div><div className="shop-window barber-window"><span className="barber-pole"><i /></span><span className="barber-chair"><i /></span></div><div className="shop-door" /></div>
        <div className="storefront shop-photo"><span className="shop-sign">FLOWERS & STEMS</span><div className="shop-awning"><i /><i /><i /><i /><i /></div><div className="shop-window"><span className="flower-pot">✿</span><span className="flower-pot flower-two">✿</span></div><div className="shop-door" /></div>
        <div className="storefront pixel-store"><span className="shop-sign pixel-sign"><b>pixelroom<span>.</span></b><small>IMAGE STUDIO</small></span><div className="shop-awning"><i /><i /><i /><i /><i /><i /></div><div className="shop-window pixel-window"><span className="window-art" /><span className="window-spark">✳</span></div><div className="shop-door pixel-door"><span className="gate-bars"><i /><i /><i /><i /><i /></span><i className="gate-handle" /></div></div>
        <div className="street-walker"><span className="walker-shadow" /><span className="walker-person"><i className="walker-hair" /><i className="walker-head" /><i className="walker-scarf" /><i className="walker-coat" /><i className="walker-arm walker-arm-left" /><i className="walker-arm walker-arm-right" /><i className="walker-leg walker-leg-left" /><i className="walker-leg walker-leg-right" /></span></div>
      </div>
      <div className="street-ground"><span className="street-line" /><span className="street-glow" /></div>
    </div>
  );
}

function LoadingScreen({ visible, typedCreator, walkerWaiting }) {
  return (
    <div className={`loading-screen${visible ? '' : ' loading-exit'}`} aria-hidden={!visible}>
      <div className="loading-card" role={visible ? 'status' : undefined} aria-live="polite">
        <div className="loading-brand"><BrandMark /><span>pixelroom<span>.</span></span></div>
        <StorefrontLoadingScene walkerWaiting={walkerWaiting} />
        <div className="loading-credit-row">
          <p className="loading-credit"><span>{typedCreator}</span><i aria-hidden="true" /></p>
          <a className={`loading-link${typedCreator.length > 23 ? ' loading-link-visible' : ''}`} href="https://www.linkedin.com/in/sukhilaal/" target="_blank" rel="noreferrer" tabIndex={visible && typedCreator.length > 23 ? 0 : -1}>
            <span className="linkedin-mark">in</span> Follow on LinkedIn <ArrowUpRight size={14} />
          </a>
        </div>
        <div className="loading-track" aria-hidden="true"><i /></div>
      </div>
    </div>
  );
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [typedCreator, setTypedCreator] = useState('');
  const [walkerWaiting, setWalkerWaiting] = useState(false);
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState('');
  const [result, setResult] = useState('');
  const [tool, setTool] = useState('Background remover');
  const [filterPreset, setFilterPreset] = useState('Original');
  const [format, setFormat] = useState('png');
  const [busy, setBusy] = useState(false);
  const [credits, setCredits] = useState(() => Number(localStorage.getItem('pixelroomCredits') || 10));
  const [notice, setNotice] = useState('');
  const [editPrompt, setEditPrompt] = useState('');
  const [googleClientId, setGoogleClientId] = useState('');
  const [user, setUser] = useState(null);
  const input = useRef(null);

  useEffect(() => {
    const credit = 'Made By Om Aman Srivastava';
    let index = 0;
    const typing = window.setInterval(() => {
      index += 1;
      setTypedCreator(credit.slice(0, index));
      if (index >= credit.length) window.clearInterval(typing);
    }, 62);
    const arrive = window.setTimeout(() => setWalkerWaiting(true), 4900);
    const enter = window.setTimeout(() => setWalkerWaiting(false), 6000);
    const dismiss = window.setTimeout(() => setLoading(false), 10200);
    return () => {
      window.clearInterval(typing);
      window.clearTimeout(arrive);
      window.clearTimeout(enter);
      window.clearTimeout(dismiss);
    };
  }, []);

  useEffect(() => {
    fetch('/api/auth/config').then((response) => response.json())
      .then((data) => setGoogleClientId(data.googleClientId || ''))
      .catch(() => {});
  }, []);

  function upload(nextFile) {
    if (!nextFile) return;
    if (!nextFile.type.startsWith('image/')) {
      setNotice('Choose an image file to continue.');
      return;
    }
    if (nextFile.size > 15 * 1024 * 1024) {
      setNotice('Maximum upload size is 15 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFile(nextFile);
      setUrl(String(reader.result));
      setResult('');
      setNotice('Image ready to edit.');
    };
    reader.onerror = () => setNotice('This image could not be opened. Try a JPG, PNG, or WEBP file.');
    reader.readAsDataURL(nextFile);
  }

  function download() {
    if (!result && !url) return;
    const anchor = document.createElement('a');
    anchor.href = result || url;
    anchor.download = `pixelroom-${tool.toLowerCase().replaceAll(' ', '-')}.${tool === 'Format converter' ? 'png' : file?.name.split('.').pop() || 'png'}`;
    anchor.click();
  }

  async function apply() {
    if (!file) {
      input.current?.click();
      return;
    }
    setBusy(true);
    setNotice('');
    try {
      if (tool === 'Prompt edit' || tool === 'Background remover') {
        if (tool === 'Prompt edit' && !editPrompt.trim()) throw new Error('Describe the edit you want first.');
        const body = new FormData();
        body.append('image', file);
        if (tool === 'Prompt edit') body.append('prompt', editPrompt.trim());
        else body.append('mode', 'remove-background');
        const response = await fetch(tool === 'Prompt edit' ? '/api/image/prompt-edit' : '/api/image/transform', { method: 'POST', body });
        if (!response.ok) {
          let message = tool === 'Prompt edit' ? 'AI image edit failed. Try again.' : 'Background removal failed. Try again.';
          try { message = (await response.json()).error || message; } catch {}
          throw new Error(message);
        }
        setResult(await blobToDataUrl(await response.blob()));
        setNotice(tool === 'Prompt edit' ? 'Your AI image edit is ready to download.' : 'Background removed. Your transparent PNG is ready.');
        return;
      }

      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      let width = image.naturalWidth;
      let height = image.naturalHeight;
      if (tool === 'Image resizer') {
        width = Math.max(1, Number(document.querySelector('#width')?.value) || width);
        height = Math.max(1, Number(document.querySelector('#height')?.value) || height);
      }
      if (tool === 'Smart compressor') {
        width = Math.max(1, Math.round(width * 0.82));
        height = Math.max(1, Math.round(height * 0.82));
      }
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Image processing is unavailable in this browser.');
      if (tool === 'Creative filters') {
        context.filter = {
          Original: 'none',
          'Soft light': 'brightness(1.08) contrast(.94) saturate(.88)',
          Studio: 'contrast(1.12) saturate(.78)',
          Warmth: 'sepia(.18) saturate(1.16)',
        }[filterPreset];
      }
      context.drawImage(image, 0, 0, width, height);
      const mimeType = tool === 'Format converter' ? (format === 'jpeg' ? 'image/jpeg' : 'image/png') : 'image/jpeg';
      setResult(canvas.toDataURL(mimeType, tool === 'Smart compressor' ? 0.72 : 0.92));
      setNotice('Your edit is ready to download.');
    } catch (error) {
      setNotice(error.message || 'This image could not be processed. Try another file.');
    } finally {
      setBusy(false);
    }
  }

  function startGoogle() {
    if (!googleClientId) {
      setNotice('Google sign-in is not configured yet. Add GOOGLE_CLIENT_ID in Vercel Environment Variables.');
      return;
    }
    const launch = () => {
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          try {
            const resultResponse = await fetch('/api/auth/google', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ credential: response.credential }),
            });
            const data = await resultResponse.json();
            if (!resultResponse.ok) throw new Error(data.error || 'Sign in failed.');
            setUser(data.user);
            setCredits(data.user.credits ?? 10);
            setNotice(`Welcome, ${data.user.name || 'there'}!`);
          } catch (error) {
            setNotice(error.message);
          }
        },
      });
      window.google.accounts.id.prompt();
    };
    if (window.google?.accounts?.id) {
      launch();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = launch;
    script.onerror = () => setNotice('Google sign-in could not load. Check the browser connection and try again.');
    document.head.appendChild(script);
  }

  const scrollToEditor = () => document.querySelector('#editor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <>
      <LoadingScreen visible={loading} typedCreator={typedCreator} walkerWaiting={walkerWaiting} />
      <header className="nav">
        <a className="logo" href="#top" aria-label="Pixelroom home"><BrandMark />pixelroom<span className="logo-dot">.</span></a>
        <nav className="nav-links" aria-label="Main navigation"><a href="#features">Features</a><a href="#how">Our process</a><a href="#pricing">Plans</a></nav>
        <div className="nav-actions"><span className="credit-pill"><Sparkles size={14} />{credits} credits</span><button className="signin" onClick={startGoogle}>{user ? user.name || 'Signed in' : 'Sign in'} <ArrowUpRight size={14} /></button><button className="mobile-menu" onClick={scrollToEditor} aria-label="Go to editor"><Menu /></button></div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="live-dot" /> AN IMAGE WORKSPACE FOR EVERY IDEA</div>
            <h1>A new place<br />for <i>your images.</i></h1>
            <p className="hero-text">An image workspace made for the ideas that take you somewhere. Start with a photo; shape the scene around it.</p>
            <div className="hero-ctas"><button className="primary" onClick={scrollToEditor}>Start creating <ArrowRight size={16} /></button><span className="free-note"><Check size={13} /> 10 complimentary credits</span></div>
            <div className="moon-caption"><Sparkles size={16} /><span>MAKE ROOM FOR A NEW POINT OF VIEW</span></div>
          </div>
          <div className="hero-visual"><MountainScene /></div>
          <a className="scroll-cue" href="#editor"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} /></a>
        </section>

        <section className="stack-section" aria-labelledby="stack-title">
          <h2 className="stack-title" id="stack-title">A little creativity, <i>built with great tools.</i></h2>
          <p className="stack-subtitle">A small studio for images, powered by a thoughtful stack.</p>
          <div className="project-links">
            <a className="project-link live-link" href="https://ai-image-editor-inky.vercel.app/" target="_blank" rel="noreferrer"><span><ArrowUpRight size={15} /> LIVE APP</span><strong>AI-IMAGE-EDITOR-INKY.VERCEL.APP</strong></a>
            <a className="project-link github-link" href="https://github.com/sukhilaal/ai-image-editor" target="_blank" rel="noreferrer"><span><img src="https://cdn.simpleicons.org/github/ffffff" alt="" /> GITHUB</span><strong>AI-IMAGE-EDITOR</strong></a>
          </div>
          <h3 className="stack-label">Tech stack</h3>
          <div className="stack-grid">{techStack.map(([name, icon, logoColor, background, foreground]) => <div className="stack-card" key={name} style={{ '--badge-bg': background, '--badge-fg': foreground }}><img src={`https://cdn.simpleicons.org/${icon}/${logoColor}`} alt="" loading="lazy" /><span>{name}</span></div>)}</div>
        </section>

        <section className="editor-section" id="editor">
          <div className="editor-heading"><div><div className="section-tag">YOUR CREATIVE DESK / 01</div><h2>A good place to <i>begin.</i></h2></div><span className="editor-sub">Your images stay yours.<br />Upload one to try the tools.</span></div>
          <div className="editor">
            <aside className="tool-rail" aria-label="Image tools">{features.map(([number, name]) => <button key={number} className={`tool ${tool === name ? 'tool-active' : ''}`} onClick={() => setTool(name)}><span>{number}</span>{name}</button>)}</aside>
            <div className="canvas-area">
              {url ? <div className="preview"><img src={result || url} alt="Image preview" /><button className="replace" onClick={() => input.current?.click()}><Upload size={14} /> Replace image</button></div> : <button className="dropzone" onClick={() => input.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); upload(event.dataTransfer.files[0]); }}><div className="upload-symbol"><ImagePlus size={24} /></div><b>Drop a photo to get started</b><span>or choose a file from your device</span><small>JPG, PNG or WEBP · up to 15 MB</small><em><Upload size={15} /> Choose image</em></button>}
              <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => upload(event.target.files[0])} />
            </div>
            <aside className="edit-panel"><div className="panel-top"><span>ADJUST / SELECT A TOOL</span><span>{features.findIndex((entry) => entry[1] === tool) + 1} / 06</span></div><h3>{tool}</h3><p>{features.find((entry) => entry[1] === tool)?.[2]}</p>
              {tool === 'Prompt edit' && <textarea className="edit-prompt" value={editPrompt} onChange={(event) => setEditPrompt(event.target.value)} placeholder="Describe the change you imagine..." rows={4} />}
              {tool === 'Image resizer' && <div className="dimensions"><label>Width<input id="width" type="number" min="1" max="8000" defaultValue="1200" /></label><MoveRight size={15} /><label>Height<input id="height" type="number" min="1" max="8000" defaultValue="800" /></label></div>}
              {tool === 'Creative filters' && <div className="filter-swatches">{['Original', 'Soft light', 'Studio', 'Warmth'].map((name, index) => <button className={filterPreset === name ? 'filter-selected' : ''} key={name} onClick={() => setFilterPreset(name)}><span style={{ background: ['#343836', '#b6a78d', '#6e7775', '#b88462'][index] }} />{name}</button>)}</div>}
              {tool === 'Format converter' && <select className="format" aria-label="Choose output format" value={format} onChange={(event) => setFormat(event.target.value)}><option value="png">PNG · crisp details</option><option value="jpeg">JPEG · compact photos</option></select>}
              <div className="panel-spacer" /><button className="apply" disabled={busy} onClick={apply}>{busy ? 'Working…' : tool === 'Background remover' ? 'Remove background' : tool === 'Prompt edit' ? 'Generate edit' : 'Apply changes'}<ArrowRight size={15} /></button>{result && <button className="download" onClick={download}><Download size={15} /> Download image</button>}<div className="panel-foot"><ShieldCheck size={14} /> Private by design</div>
            </aside>
          </div>
          {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message"><X size={14} /></button></div>}
        </section>

        <section className="features-section" id="features"><div className="feature-intro"><div className="section-tag">SMALL TOOLS, BETTER DAYS</div><h2>Everything you need<br />to <i>find the light.</i></h2><p>Make the edits that matter without opening five apps or losing the feel of your original.</p></div><div className="feature-list">{features.map(([number, name, description]) => <article key={number}><span>{number}</span><div><h3>{name}</h3><p>{description}</p></div><ArrowUpRight size={17} /></article>)}</div></section>

        <section className="steps" id="how"><div className="section-tag">A SIMPLE LITTLE FLOW</div><h2>From photo to <i>finished.</i></h2><div className="step-grid"><article><b>01</b><Upload /><h3>Bring your image</h3><p>Upload a photo from your device. No complicated setup, no fuss.</p></article><article><b>02</b><Expand /><h3>Make it yours</h3><p>Choose a tool, tune the details, and watch your idea come together.</p></article><article><b>03</b><Download /><h3>Take it with you</h3><p>Download a crisp, ready-to-share result whenever it feels right.</p></article></div></section>

        <section className="pricing" id="pricing"><div><div className="section-tag">ROOM TO KEEP CREATING</div><h2>Stay in your <i>flow.</i></h2><p>Start with 10 free credits. Add more only when you need them.</p></div><div className="price-cards">{[['Little extra', '50', '₹99'], ['Studio days', '150', '₹249'], ['Make a lot', '500', '₹699']].map(([name, count, price]) => <article key={name}><span>{name}</span><b>{count}<small> credits</small></b><strong>{price}</strong><button onClick={() => setNotice('Payments are not active until Razorpay test keys are configured.')}>Choose pack <ArrowRight size={14} /></button></article>)}</div></section>

        <section className="faq"><div className="section-tag">A FEW THINGS YOU MIGHT WONDER</div><h2>Good questions.</h2>{[['Are my images private?', 'Uploads are processed for your edit and are not publicly shared.'], ['How do credits work?', 'New accounts receive 10 credits. Paid packs are planned; no payment is accepted in this scaffold.'], ['Can I undo an edit?', 'Your original upload stays available in the editor so you can start over at any time.']].map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={16} /></summary><p>{answer}</p></details>)}</section>
      </main>
      <footer><a className="logo" href="#top"><BrandMark />pixelroom<span className="logo-dot">.</span></a><span>Made for the love of a good image.</span><a href="#top">Back to top ↑</a></footer>
    </>
  );
}
