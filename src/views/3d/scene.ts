import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Float32BufferAttribute,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshPhongMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  Shape,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  createBaubles,
  createLights,
  createStillGeometry,
  SCENE_HEIGHT,
  SCENE_RADIUS,
  STAR_HEIGHT,
  type Dot,
} from "./model";
import { createQualityControl } from "./quality";
import { createSnow } from "./snow";

const FIELD_OF_VIEW = 32;

export type TreeScene = {
  setDark(dark: boolean): void;
  setSnow(on: boolean): void;
  dispose(): void;
};

/** A soft round glow, drawn once and shared: far cheaper than a bloom pass. */
function createGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d")!;
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,0.9)");
  gradient.addColorStop(0.35, "rgba(255,255,255,0.3)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

function createInstances(
  dots: Dot[],
  radius: number,
  material: MeshBasicMaterial | MeshPhongMaterial,
) {
  const geometry = new SphereGeometry(radius, 14, 10);
  const mesh = new InstancedMesh(geometry, material, dots.length);
  const matrix = new Matrix4();
  dots.forEach(({ position, color }, i) => {
    mesh.setMatrixAt(i, matrix.setPosition(position));
    mesh.setColorAt(i, color);
  });
  return mesh;
}

function createStar() {
  const shape = new Shape();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? 0.17 : 0.38;
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i) shape.lineTo(x, y);
    else shape.moveTo(x, y);
  }
  shape.closePath();
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  }).translate(0, 0, -0.04);
  const material = new MeshPhongMaterial({
    color: "#ffd45e",
    emissive: "#b97a10",
    shininess: 60,
  });
  const star = new Mesh(geometry, material);
  star.position.y = STAR_HEIGHT;
  return star;
}

/** Throws when the browser can't provide WebGL. */
export function createTreeScene(container: HTMLElement): TreeScene {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  const canvas = renderer.domElement;
  canvas.style.display = "block";
  container.append(canvas);

  const scene = new Scene();
  scene.add(new HemisphereLight("#ffffff", "#8fa3b5", 2));
  const sun = new DirectionalLight("#fff4e0", 2.2);
  sun.position.set(3, 6, 5);
  scene.add(sun);

  const still = new Mesh(
    createStillGeometry(),
    new MeshLambertMaterial({ vertexColors: true }),
  );
  scene.add(still);
  scene.add(
    createInstances(createBaubles(), 0.115, new MeshPhongMaterial({ shininess: 90 })),
  );
  scene.add(createStar());

  const lights = createLights();
  const bulbs = createInstances(lights, 0.062, new MeshBasicMaterial());
  scene.add(bulbs);

  const glowTexture = createGlowTexture();
  const glow = {
    map: glowTexture,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  };
  const haloGeometry = new BufferGeometry().setFromPoints(
    lights.map(({ position }) => position),
  );
  // Fades with alpha: a black halo would leave a dark smudge on the white page.
  const haloColors = new Float32BufferAttribute(
    lights.flatMap(({ color }) => [color.r, color.g, color.b, 1]),
    4,
  );
  haloGeometry.setAttribute("color", haloColors);
  const haloMaterial = new PointsMaterial({ ...glow, size: 0.55, vertexColors: true });
  // Compare depth as if the halo were a little nearer, or the slope of the tree
  // would cut it in half.
  haloMaterial.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <project_vertex>",
      `#include <project_vertex>
      vec4 nearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, 0.35, 0.0));
      gl_Position.z = nearer.z / nearer.w * gl_Position.w;`,
    );
  };
  scene.add(new Points(haloGeometry, haloMaterial));

  const starGlow = new Sprite(new SpriteMaterial({ ...glow, color: "#ffc94d" }));
  starGlow.position.y = STAR_HEIGHT;
  scene.add(starGlow);

  const camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 100);
  // In front of the star, almost level with the middle of the tree.
  camera.position.set(0, 3.5, 10);
  const snow = createSnow(camera);
  scene.add(snow.points);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, SCENE_HEIGHT / 2 - 0.1, 0);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.minPolarAngle = 0.6;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let dirty = true;
  let snowTarget = 1;
  controls.addEventListener("change", () => {
    dirty = true;
    snow.viewChanged();
  });

  const halfAngle = Math.tan((FIELD_OF_VIEW * Math.PI) / 360);
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    // Far enough away for the whole tree to fit, on wide and on tall screens.
    const distance =
      Math.max(SCENE_HEIGHT / 2, (SCENE_RADIUS + 0.1) / camera.aspect) / halfAngle + 4;
    controls.minDistance = distance * 0.55;
    controls.maxDistance = distance * 1.3;
    camera.position
      .sub(controls.target)
      .setLength(distance)
      .add(controls.target);
    snow.resize(distance);
    snow.setResolution(canvas.height);
    dirty = true;
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  const measure = createQualityControl(({ pixelRatio, snow: share }) => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, pixelRatio));
    snow.setShare(share);
    snow.setResolution(canvas.height);
    dirty = true;
  });

  const color = new Color();
  const twinkle = (time: number) => {
    lights.forEach((light, i) => {
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.2 + i * 2.4);
      bulbs.setColorAt(i, color.copy(light.color).multiplyScalar(0.3 + 0.7 * pulse));
      haloColors.setW(i, pulse * 0.8);
    });
    bulbs.instanceColor!.needsUpdate = true;
    haloColors.needsUpdate = true;
    starGlow.scale.setScalar(2 + 0.25 * Math.sin(time * 1.6));
  };

  let last = 0;
  let time = 0;
  renderer.setAnimationLoop((now: number) => {
    const elapsed = now - last;
    // 60 frames a second are enough; faster displays would only drain the battery.
    if (elapsed < 13) return;
    last = now;
    const delta = Math.min(elapsed, 50) / 1000;
    const moving = !reducedMotion.matches;

    // Look up at the tree from as low as just above the snow, however far away.
    const lowest = (controls.target.y - 0.25) / controls.getDistance();
    controls.maxPolarAngle = Math.PI / 2 + Math.asin(Math.min(lowest, 0.35));
    controls.update(delta);
    if (snow.fade(snowTarget, moving ? delta : 1)) dirty = true;
    if (!moving && !dirty) return;

    if (moving) time += delta;
    snow.update(time, controls.getDistance());
    twinkle(time);
    renderer.render(scene, camera);
    dirty = false;
    if (moving) measure(elapsed);
  });

  return {
    setDark(dark) {
      snow.setColor(dark ? "#ffffff" : "#8dbbe2");
      dirty = true;
    },
    setSnow(on) {
      snowTarget = on ? 1 : 0;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      controls.dispose();
      scene.traverse((object) => {
        if (object instanceof InstancedMesh) object.dispose();
        if (object instanceof Mesh || object instanceof Points || object instanceof Sprite) {
          object.geometry.dispose();
          object.material.dispose();
        }
      });
      glowTexture.dispose();
      snow.dispose();
      renderer.dispose();
      // Browsers allow only a few contexts at once; don't wait for garbage collection.
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
