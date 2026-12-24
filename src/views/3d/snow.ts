import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  Float32BufferAttribute,
  Points,
  ShaderMaterial,
  Vector3,
  type PerspectiveCamera,
} from "three";
import { SCENE_HEIGHT } from "./model";

const MAX_FLAKES = 2400;
const NEAR = 3; // flakes closer to the camera than this are not drawn
const SWAY = 0.25;
const CRYSTAL_SHARE = 0.25; // the other flakes are plain dots
const CRYSTAL_SCALE = 2.6; // larger than a dot, or the shape would not be seen

/** A six-armed snow crystal. */
function createCrystalTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d")!;
  context.strokeStyle = "#ffffff";
  context.lineWidth = 8;
  context.lineCap = "round";
  context.translate(64, 64);
  for (let arm = 0; arm < 6; arm++) {
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(0, -56);
    for (const [from, length] of [[24, 14], [40, 13]]) {
      context.moveTo(-length, -from - length * 0.7);
      context.lineTo(0, -from);
      context.lineTo(length, -from - length * 0.7);
    }
    context.stroke();
    context.rotate(Math.PI / 3);
  }
  return new CanvasTexture(canvas);
}

function createGeometry() {
  const positions: number[] = [];
  const seeds: number[] = [];
  for (let i = 0; i < MAX_FLAKES; i++) {
    // Even over a round area of size 1; the shader scales it to fit the screen.
    // Round, so that it reaches as far whichever way the camera is turned.
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.sqrt(Math.random());
    positions.push(Math.cos(angle) * radius, Math.random(), Math.sin(angle) * radius);
    seeds.push(Math.random());
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("seed", new Float32BufferAttribute(seeds, 1));
  // Lists the flakes to draw; selectFlakes fills in the ones that are in view.
  geometry.setIndex(new BufferAttribute(new Uint16Array(MAX_FLAKES), 1));
  geometry.setDrawRange(0, 0);
  return geometry;
}

/** The graphics chip moves the flakes itself; no positions are sent per frame. */
function createMaterial(crystalMap: CanvasTexture) {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      time: { value: 0 },
      scale: { value: 1 },
      radius: { value: 1 },
      height: { value: 1 },
      far: { value: 1 },
      opacity: { value: 0 },
      color: { value: new Color() },
      crystalMap: { value: crystalMap },
    },
    vertexShader: `
      attribute float seed;
      uniform float time;
      uniform float scale;
      uniform float radius;
      uniform float height;
      uniform float far;
      varying float visibility;
      varying float crystal;
      varying vec2 turn;
      void main() {
        // A second random number, unrelated to the size and speed.
        float kind = fract(seed * 57.0);
        crystal = step(kind, ${CRYSTAL_SHARE});
        float angle = seed * 40.0 + time * (seed - 0.5) * 1.2;
        turn = vec2(cos(angle), sin(angle));
        vec3 p = position * vec3(radius, height, radius);
        p.y = mod(p.y - time * (0.45 + seed * 0.5), height)
          + ${(SCENE_HEIGHT / 2).toFixed(1)} - height / 2.0;
        p.x += sin(time * 0.6 + seed * 40.0) * ${SWAY};
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * view;
        // Flakes right in front of the camera would be huge: fade them out.
        // Fade the farthest ones too. The round area is deeper in the middle of the
        // screen, which would otherwise show more snow than the sides.
        visibility = smoothstep(${NEAR.toFixed(1)}, 7.0, -view.z)
          * (1.0 - smoothstep(far * 0.85, far, -view.z));
        float size = (0.035 + seed * 0.05) * mix(1.0, ${CRYSTAL_SCALE.toFixed(1)}, crystal);
        gl_PointSize = max(1.5, size * scale / -view.z);
        // Fully faded: move it off the screen, so that no pixels are worked out.
        if (visibility <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 color;
      uniform float opacity;
      uniform sampler2D crystalMap;
      varying float visibility;
      varying float crystal;
      varying vec2 turn;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float disc = 1.0 - smoothstep(0.35, 0.5, length(c));
        vec2 turned = vec2(c.x * turn.x - c.y * turn.y, c.x * turn.y + c.y * turn.x);
        float shape = mix(disc, texture2D(crystalMap, turned + 0.5).a, step(0.5, crystal));
        float edge = shape * visibility;
        if (edge * opacity < 0.01) discard;
        gl_FragColor = vec4(color, edge * opacity * 0.9);
        #include <colorspace_fragment>
      }`,
  });
}

/** Snow around the tree, spread to fill the screen of `camera` at any size. */
export function createSnow(camera: PerspectiveCamera) {
  const crystalMap = createCrystalTexture();
  const geometry = createGeometry();
  const material = createMaterial(crystalMap);
  const { uniforms } = material;
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  points.visible = false; // until it fades in

  const halfAngle = Math.tan((camera.fov * Math.PI) / 360);
  const ahead = new Vector3();
  let share = 1;
  let outdated = true; // the list of flakes in view

  /** How far ahead the snow reaches at the left and right edges of the screen. */
  function depthAtEdge(distance: number) {
    const edge = Math.atan(halfAngle * camera.aspect);
    const beyond = uniforms.radius.value ** 2 - (distance * Math.sin(edge)) ** 2;
    return Math.cos(edge) * (distance * Math.cos(edge) + Math.sqrt(Math.max(0, beyond)));
  }

  /**
   * Picks the flakes between the left and right edges of the screen, so the rest
   * cost nothing. They only fall and sway, so this has to run only when the view
   * changes, not on every frame.
   */
  function selectFlakes(distance: number) {
    const flake = geometry.getAttribute("position");
    const index = geometry.getIndex()!;
    const radius = uniforms.radius.value;
    const height = uniforms.height.value;
    const far = depthAtEdge(distance);
    uniforms.far.value = far;

    camera.getWorldDirection(ahead);
    const level = Math.hypot(ahead.x, ahead.z);
    // A flake passes every height, so take the depth halfway and allow for the rest.
    const middle = (SCENE_HEIGHT / 2 - camera.position.y) * ahead.y;
    const slack = (height / 2) * Math.abs(ahead.y) + SWAY;
    const edge = halfAngle * camera.aspect;
    const wanted = 0.6 * radius ** 2 * height;
    const count = Math.round(Math.min(MAX_FLAKES, wanted) * share);
    let shown = 0;
    for (let i = 0; i < count; i++) {
      const x = flake.getX(i) * radius - camera.position.x;
      const z = flake.getZ(i) * radius - camera.position.z;
      const depth = x * ahead.x + z * ahead.z + middle;
      if (depth + slack < NEAR || depth - slack > far) continue;
      const side = Math.abs(z * ahead.x - x * ahead.z) / level;
      // The last part is half the size of the largest flake.
      if (side > (depth + slack) * edge + SWAY + 0.12) continue;
      index.setX(shown++, i);
    }
    index.needsUpdate = true;
    geometry.setDrawRange(0, shown);
    outdated = false;
  }

  return {
    points,
    setColor(color: string) {
      uniforms.color.value.set(color);
    },
    /** Share of the flakes to draw, from 0 to 1. */
    setShare(value: number) {
      share = value;
      outdated = true;
    },
    /** Spreads the snow past the edges of the view, with more flakes to keep it dense. */
    resize(distance: number) {
      const edge = halfAngle * camera.aspect;
      uniforms.radius.value = Math.max(8, (1.6 * distance * edge) / Math.hypot(1, edge));
      uniforms.height.value = 3 * distance * halfAngle;
      outdated = true;
    },
    /** Keeps the flakes the same size whatever the resolution, in pixels. */
    setResolution(height: number) {
      uniforms.scale.value = height / (2 * halfAngle);
    },
    /** To be called whenever the camera has moved. */
    viewChanged() {
      outdated = true;
    },
    /** Moves the opacity towards `target`. Returns whether it changed. */
    fade(target: number, step: number) {
      const opacity = uniforms.opacity.value;
      if (opacity === target) return false;
      uniforms.opacity.value =
        opacity < target
          ? Math.min(target, opacity + step)
          : Math.max(target, opacity - step);
      points.visible = uniforms.opacity.value > 0;
      return true;
    },
    /** `distance` is how far the camera is from the middle of the tree. */
    update(time: number, distance: number) {
      uniforms.time.value = time;
      if (points.visible && outdated) selectFlakes(distance);
    },
    /** Only the texture: the scene disposes of everything that was added to it. */
    dispose() {
      crystalMap.dispose();
    },
  };
}
