import {
  AmbientLight, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, Scene, Shape, WebGLRenderer,
} from './assets/three-r187.min.mjs';

const pixelWidth = 192;
const pixelHeight = 160;
const cycle = 15;
const turn = 2 * Math.PI;

export function createGrazingScene(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  scene.background = new Color('#a4d5b5');
  const camera = new OrthographicCamera(-5.1, 5.1, 4.25, -4.25, .1, 90);
  camera.position.set(-5, 6.5, 12);
  camera.lookAt(0, .65, 0);

  const sunlight = new DirectionalLight('#fff1ce', 2.1);
  sunlight.position.set(-5, 9, 3);
  scene.add(sunlight, new AmbientLight('#d2e3ff', 1.18));

  const square = new Shape();
  square.moveTo(-.5, -.5);
  square.lineTo(.5, -.5);
  square.lineTo(.5, .5);
  square.lineTo(-.5, .5);
  square.closePath();
  const cube = new ExtrudeGeometry(square, { depth: 1, bevelEnabled: false }).translate(0, 0, -.5);
  const disc = new CylinderGeometry(1, 1, 1, 16);
  const materials = new Map();

  function block(parent, color, width, height, depth, x, y, z, { flat = false, shape = cube } = {}) {
    const key = color + (flat ? '-flat' : '');
    if (!materials.has(key)) {
      const Material = flat ? MeshBasicMaterial : MeshStandardMaterial;
      materials.set(key, new Material({ color }));
    }
    const mesh = new Mesh(shape, materials.get(key));
    mesh.scale.set(width, height, depth);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  // Keep the distant shapes on the same pixel grid as the pasture.
  const horizon = new Group();
  horizon.position.set(0, 0, -30);
  camera.add(horizon);
  scene.add(camera);
  const backdrop = { flat: true };
  block(horizon, '#fbeaab', .83, .83, .05, -3.85, 3, 0, backdrop);
  block(horizon, '#fff3cb', .6, .6, .05, -3.85, 3, .08, backdrop);
  for (const [x, y, w] of [[-2, 2.65, 1.25], [1.7, 3.42, 1.38], [3.8, 2.82, .85]]) {
    block(horizon, '#e1eed0', w, .2, .05, x, y, 0, backdrop);
    block(horizon, '#e1eed0', w * .58, .27, .05, x - .11, y + .14, 0, backdrop);
  }
  for (const [x, y, w] of [[-4.6, 1.23, 2.4], [-2.8, 1.4, 2.5], [-.6, 1.12, 2.8], [2, 1.52, 3], [4.4, 1.3, 2.4]]) {
    block(horizon, '#82b58b', w, 1.5, .05, x, y, .15, backdrop);
    block(horizon, '#82b58b', w * .6, .27, .05, x, y + .81, .15, backdrop);
  }

  block(scene, '#6b9554', 27, .18, 17, 0, -.13, 2.8, backdrop).rotation.y = Math.atan2(-5, 12);
  block(scene, '#8dac61', 4.9, .018, 3.35, -.1, -.03, .1, { flat: true, shape: disc });
  block(scene, '#769754', 1.76, .021, .88, .15, -.012, .1, { flat: true, shape: disc });

  function tuft(x, z, flower) {
    const green = '#476e45';
    block(scene, green, .078, .21, .07, x, .105, z);
    block(scene, '#a7b85f', .078, .13, .07, x + .081, .065, z + .02);
    block(scene, green, .075, .12, .075, x - .075, .06, z);
    if (flower) block(scene, flower, .125, .095, .09, x, .225, z);
  }

  for (let i = 0; i < 89; i++) {
    const x = (i * 3.71 % 12) - 6;
    const z = (i * 2.19 % 9) - 4.5;
    if (Math.abs(x) < 1.65 && Math.abs(z) < .85) continue;
    block(scene, i % 3 ? '#7ca15a' : '#5e8a4e', .12 + .09 * (i % 4), .014, .075,
      x, -.025, z, backdrop);
    if (i % 3 === 0) tuft(x, z, i % 2 ? '#f2ce73' : '#fff4d0');
  }
  for (const [x, z] of [[-1.7, .2], [-1.83, .39], [-1.58, .55]]) tuft(x, z);

  const cow = new Group();
  scene.add(cow);
  const coat = '#fff0cc';
  const dark = '#3e3334';
  const muzzle = '#d89488';
  for (const x of [-.62, .81]) {
    for (const z of [-.45, .45]) {
      block(cow, coat, .27, .6, .27, x, .43, z);
      block(cow, dark, .3, .2, .31, x - .025, .13, z);
    }
  }
  block(cow, coat, 2.06, 1.13, 1.17, .12, 1.05, 0);
  block(cow, '#d2b6a3', 1.72, .19, .99, .22, .48, 0);
  for (const [x, y, w, h] of [[-.42, 1.26, .46, .53], [-.17, 1.4, .2, .31], [.67, .95, .55, .58], [.46, .67, .34, .2]]) {
    block(cow, dark, w, h, .035, x, y, .587);
  }
  block(cow, dark, .53, .025, .54, -.44, 1.62, .32);
  block(cow, dark, .63, .025, .66, .55, 1.62, -.16);
  const tail = new Group();
  tail.position.set(1.12, 1.35, -.08);
  cow.add(tail);
  block(tail, dark, .13, .61, .13, .15, -.21, 0).rotation.z = .38;
  block(tail, '#604448', .24, .24, .2, .25, -.53, 0);

  const head = new Group();
  head.position.set(-.78, .98, .1);
  cow.add(head);
  block(head, coat, .84, .72, .84, -.35, 0, 0);
  block(head, dark, .35, .36, .035, -.13, .15, .422);
  block(head, muzzle, .42, .4, .89, -.8, -.19, 0);
  block(head, '#a86567', .095, .08, .035, -.93, -.12, .453);
  block(head, '#a86567', .035, .08, .11, -1.016, -.12, -.24);
  for (const z of [-.53, .53]) {
    block(head, dark, .34, .18, .39, -.04, .18, z).rotation.x = Math.sign(z) * -.32;
    block(head, muzzle, .205, .08, .22, -.08, .277, z);
    block(head, '#b6996b', .17, .27, .15, -.24, .423, .75 * z);
    block(head, '#ead9a5', .14, .17, .13, -.16, .57, .81 * z);
  }
  block(head, '#fff7df', .19, .18, .026, -.305, .078, .449);
  const eye = block(head, '#252630', .116, .13, .03, -.34, .077, .468);
  const jaw = block(head, '#bd7c75', .34, .14, .75, -.79, -.36, 0);
  const tears = Array.from({ length: 3 }, () => {
    const drop = new Group();
    cow.add(drop);
    block(drop, '#538bcd', .143, .16, .105, 0, 0, 0, backdrop);
    block(drop, '#9ee8fa', .102, .12, .035, -.024, .048, .055, backdrop);
    return drop;
  });

  const snakes = [
    ['#80589b', '#d7aae2', 3.22, 2.05, 0],
    ['#aa673a', '#f5bd64', 3.7, 2.55, 1.26],
    ['#326c58', '#a3ca71', 3.12, 2.45, 2.51],
    ['#51578d', '#92acd7', 3.48, 2.2, 3.77],
    ['#9a4858', '#ed9a90', 3.7, 2.65, 5.03],
  ].map(([skin, stripe, radius, depth, phase]) => {
    const sections = Array.from({ length: 10 }, (_, index) => {
      const joint = new Group();
      const size = index === 0 ? .32 : .27 - index * .011;
      block(joint, skin, size, index === 0 ? .19 : .13, .27, 0, 0, 0);
      block(joint, stripe, size * .74, .018, index === 0 ? .13 : .087, 0, index === 0 ? .104 : .074, -.015);
      if (index === 0) {
        for (const x of [-.109, .109]) {
          block(joint, '#272436', .046, .035, .047, x, .102, .078);
        }
      }
      scene.add(joint);
      return joint;
    });
    return { sections, radius, depth, phase };
  });

  let lastStep = -1;

  function resize() {
    renderer.setSize(pixelWidth, pixelHeight, false);
    lastStep = -1;
  }

  function draw(state, seconds) {
    const active = state === 'running' || state === 'paused';
    const time = active ? seconds % cycle : 0;
    const step = Math.floor(time * 10) / 10;
    if (step === lastStep) return;
    lastStep = step;
    const crying = step >= 10;
    head.rotation.z = .44 + .085 * Math.cos(step * turn * 2);
    jaw.position.y = -.37 + .06 * Math.cos(step * turn * 2);
    tail.rotation.x = .35 * Math.sin(step * turn * .6);
    eye.scale.y = crying ? .052 : .13;
    for (const [index, drop] of tears.entries()) {
      const fall = (step * 2 + index / tears.length) % 1;
      drop.visible = crying;
      drop.position.set(-1.12 - .18 * fall, .94 - .71 * fall, .6 + .12 * fall);
    }

    for (const { sections, radius, depth, phase } of snakes) {
      for (const [index, joint] of sections.entries()) {
        const angle = phase + step * turn / cycle - index * .068;
        const slither = .155 * Math.sin(step * turn * .8 - index * .69 + phase);
        joint.position.set((radius + slither) * Math.cos(angle), index === 0 ? .15 : .087,
          (depth + slither) * Math.sin(angle));
        joint.rotation.y = Math.atan2(-radius * Math.sin(angle), depth * Math.cos(angle));
      }
    }
    renderer.render(scene, camera);
  }

  return { resize, draw };
}
