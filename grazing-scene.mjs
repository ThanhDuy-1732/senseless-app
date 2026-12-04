import {
  AmbientLight, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight,
  ExtrudeGeometry, Float32BufferAttribute, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OrthographicCamera, PlaneGeometry, Scene, Shape, SphereGeometry,
  SRGBColorSpace, WebGLRenderer,
} from './assets/three-r187.min.mjs';
import { contactShadow, turn, vector } from './scene-parts.mjs';

const cycle = 30;

function ease(progress) {
  const t = Math.min(1, Math.max(0, progress));
  return t * t * (3 - 2 * t);
}

function snakeTrail(waypoints) {
  const count = waypoints.length;
  const points = waypoints.map(([x, z]) => vector(x, 0, z));
  const path = [{ point: points[0], distance: 0 }];
  for (let i = 0; i < count; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map(offset => points[(i + offset + count) % count]);
    const startTangent = c.clone().sub(a).multiplyScalar(.5);
    const endTangent = d.clone().sub(b).multiplyScalar(.5);
    for (let j = 1; j <= 20; j++) {
      const t = j / 20;
      const t2 = t * t;
      const t3 = t2 * t;
      const point = b.clone().multiplyScalar(2 * t3 - 3 * t2 + 1)
        .addScaledVector(startTangent, t3 - 2 * t2 + t)
        .addScaledVector(c, -2 * t3 + 3 * t2)
        .addScaledVector(endTangent, t3 - t2);
      const previous = path[path.length - 1];
      path.push({ point, distance: previous.distance + point.distanceTo(previous.point) });
    }
  }

  // Keep the segments the same distance apart through both straights and bends.
  const length = path[path.length - 1].distance;
  let next = 1;
  const samples = Array.from({ length: 240 }, (_, i) => {
    const distance = i / 240 * length;
    while (path[next].distance < distance) next++;
    const [a, b] = [path[next - 1], path[next]];
    return a.point.clone().lerp(b.point, (distance - a.distance) / (b.distance - a.distance));
  });
  return { length, samples };
}

export function createGrazingScene(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  scene.background = new Color('#58b9e4');
  const camera = new OrthographicCamera(-6, 6, 5, -5, .1, 90);
  camera.position.set(-2.5, 5.4, 17);
  camera.lookAt(0, 1.78, 0);
  camera.zoom = 1.06;
  camera.updateProjectionMatrix();
  const sunlight = new DirectionalLight('#fff0d4', 2.45);
  sunlight.position.set(-5, 8, 4);
  scene.add(sunlight, new AmbientLight('#d5e7ff', 1.38));

  let seed = 20051;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function profile(points, depth) {
    const shape = new Shape();
    shape.moveTo(...points[0]);
    for (const point of points.slice(1)) shape.lineTo(...point);
    shape.closePath();
    return new ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
  }

  const box = profile([[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]], 1);
  const sphere = new SphereGeometry(1, 20, 12);
  const foliage = new IcosahedronGeometry(1, 1);
  const limb = new CylinderGeometry(.68, 1, 1, 8);
  const materials = new Map();

  function object(parent, geometry, paint, x, y, z, sx = 1, sy = 1, sz = 1, flat = false) {
    let material = paint;
    if (typeof paint === 'string') {
      const key = flat ? paint + '-flat' : paint;
      if (!materials.has(key)) {
        const Material = flat ? MeshBasicMaterial : MeshStandardMaterial;
        materials.set(key, new Material({ color: paint }));
      }
      material = materials.get(key);
    }
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    parent.add(mesh);
    return mesh;
  }

  function branch(parent, color, from, to, radius) {
    const start = vector(...from);
    const end = vector(...to);
    const direction = end.clone().sub(start);
    const middle = start.lerp(end, .5);
    const part = object(parent, limb, color, middle.x, middle.y, middle.z, radius, direction.length(), radius);
    part.quaternion.setFromUnitVectors(vector(0, 1, 0), direction.normalize());
  }

  function texture(width, height, draw) {
    const image = document.createElement('canvas');
    image.width = width;
    image.height = height;
    draw(image.getContext('2d'));
    const map = new CanvasTexture(image);
    map.colorSpace = SRGBColorSpace;
    return map;
  }

  const skyline = new Group();
  skyline.position.z = -38;
  camera.add(skyline);
  scene.add(camera);
  const ridges = [
    ['#65abc9', 1.23, [[-7, 0], [-5, .39], [-3.8, .31], [-2, .96], [-.4, .41], [1.1, .52], [2.8, 1.05], [4.3, .49], [5.5, .64], [7, .27]]],
    ['#3989a6', .91, [[-7, .26], [-5, .51], [-3.9, .93], [-2.2, .53], [-.6, .55], [.6, .34], [2.4, .73], [3.8, .89], [5.5, .48], [7, .62]]],
    ['#388478', .66, [[-7, .37], [-5.6, .58], [-4.7, .34], [-2.9, .62], [-1.3, .23], [.5, .48], [2, .29], [3.7, .59], [5.3, .39], [7, .73]]],
  ];
  ridges.forEach(([color, height, peaks], index) => {
    const outline = [[-7, -5], [7, -5], ...peaks.slice().reverse()];
    object(skyline, profile(outline, .02), color, 0, height, index * .14, 1, 1, 1, true);
  });
  for (const [x, y, size] of [[-2.3, 2.26, .65], [.9, 2.24, .8], [4.38, 2.19, .53]]) {
    const cloud = new Group();
    skyline.add(cloud);
    cloud.position.set(x, y, 1);
    cloud.scale.setScalar(size);
    object(cloud, foliage, '#ffedcf', 0, -.064, 0, 1.22, .22, .27, true);
    object(cloud, foliage, '#fff7df', -.28, .12, .11, .64, .33, .28, true);
    object(cloud, foliage, '#fff7df', .09, .27, .05, .48, .43, .31, true);
    object(cloud, foliage, '#fff7df', .55, .04, .06, .5, .26, .25, true);
  }

  function groundHeight(x, z) {
    if (z > -2.85) return 0;
    const distance = Math.min(1, (-z - 2.85) / 4);
    return distance * (.57 + .33 * Math.sin(x * .57 + z * .51) + .28 * Math.cos(x * .92 - z * .38));
  }

  const field = new PlaneGeometry(34, 35, 76, 92).rotateX(-Math.PI / 2).translate(0, 0, 5.3);
  const ground = field.attributes.position;
  for (let i = 0; i < ground.count; i++) {
    ground.setY(i, groundHeight(ground.getX(i), ground.getZ(i)));
  }
  field.computeVertexNormals();
  const fieldMap = texture(640, 512, (ctx) => {
    ctx.fillStyle = '#78a839';
    ctx.fillRect(0, 0, 640, 512);
    const shades = ['#86b53d', '#97bd43', '#6b9b37', '#78a239', '#9abe4a', '#659337'];
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = shades[i % shades.length];
      ctx.globalAlpha = .32;
      ctx.beginPath();
      ctx.ellipse(random() * 640, random() * 512, 15 + random() * 77, 5 + random() * 19,
        -.4 + random() * .8, 0, turn);
      ctx.fill();
    }
    ctx.globalAlpha = .48;
    for (let i = 0; i < 7800; i++) {
      ctx.fillStyle = shades[i % shades.length];
      ctx.fillRect(random() * 640, random() * 512, 1 + random() * 6, 1 + random() * 2);
    }
  });
  object(scene, field, new MeshStandardMaterial({ map: fieldMap }), 0, 0, 0);

  function tree(x, z, scale) {
    const trunk = new Group();
    trunk.position.set(x, groundHeight(x, z), z);
    trunk.scale.setScalar(scale);
    scene.add(trunk);
    branch(trunk, '#71452d', [0, 0, 0], [-.18, 1.18, .07], .36);
    branch(trunk, '#835333', [-.18, 1.1, .07], [.05, 2.64, 0], .25);
    branch(trunk, '#95613a', [-.12, 1.32, .06], [.84, 2.44, -.09], .19);
    branch(trunk, '#643c29', [-.13, 1.13, .07], [-.92, 2.21, -.16], .19);
    branch(trunk, '#a66a3f', [-.27, .19, .2], [-.36, 1.57, .22], .07);
    for (const [dx, dz] of [[-.67, .3], [.63, .28], [.11, .66]]) {
      branch(trunk, '#75472e', [dx, .05, dz], [0, .4, 0], .14);
    }
    const leaves = ['#366f3c', '#4c8439', '#649738', '#7dab43', '#8eba49'];
    for (const [dx, dy, dz, span] of [[-.92, 2.51, -.1, .91], [-.5, 2.87, .12, 1.06],
      [.22, 3.05, -.16, 1.25], [.95, 2.75, -.1, .91], [.57, 2.63, .42, .89]]) {
      object(trunk, foliage, leaves[0], dx, dy, dz, span, span * .59, span * .76);
      for (let i = 0; i < 9; i++) {
        const a = random() * turn;
        const r = random() * span * .84;
        const s = .2 + random() * .29;
        object(trunk, foliage, leaves[1 + i % 4], dx + r * Math.cos(a),
          dy + .33 + random() * .26, dz + r * Math.sin(a), s * 1.25, s * .64, s);
      }
    }
  }

  tree(-5.25, -.7, 1.35);
  tree(-3.72, -4.9, .57);
  tree(5.65, -8.9, .61);

  for (let i = 0; i < 47; i++) {
    const x = random() * 25 - 13;
    const z = -5.5 - random() * 6.3;
    const size = .2 + random() * .54;
    if (x > 2.7 && x < 5.5 && z > -8.8) continue;
    object(scene, foliage, i % 3 ? '#4c843f' : '#397341', x, groundHeight(x, z) + size * .32,
      z, size * 1.28, size * .68, size * .82);
  }

  const barn = new Group();
  barn.position.set(4.25, groundHeight(4.25, -7.55) - .08, -7.55);
  barn.rotation.y = -.18;
  barn.scale.setScalar(.85);
  scene.add(barn);
  object(barn, profile([[-.76, 0], [.76, 0], [.76, .91], [0, 1.43], [-.76, .91]], 1.15),
    '#b74637', 0, 0, 0);
  for (const sign of [-1, 1]) {
    object(barn, box, '#614c50', sign * .42, 1.2, 0, 1.04, .12, 1.37).rotation.z = sign * -.61;
    object(barn, box, '#fae1ad', sign * .41, 1.176, .65, 1.03, .07, .045).rotation.z = sign * -.61;
    object(barn, box, '#eeb98e', sign * .68, .43, .586, .047, .86, .045);
  }
  object(barn, box, '#ffe3b7', 0, .295, .588, .57, .59, .06);
  object(barn, box, '#8e3d33', 0, .27, .628, .49, .49, .04);
  for (const angle of [-.76, .76]) {
    object(barn, box, '#f6c89e', 0, .27, .651, .6, .042, .04).rotation.z = angle;
  }
  object(barn, box, '#eac9a5', 0, 1.01, .588, .28, .28, .06);
  object(barn, box, '#573a35', 0, 1.01, .624, .19, .19, .035);

  for (let i = 0; i < 12; i++) {
    const x = .85 + i * .61;
    const z = -3.2 - x * .35;
    const height = groundHeight(x, z);
    object(scene, box, '#d6af76', x, height + .28, z, .102, .62, .1);
    if (!i) continue;
    const previous = groundHeight(x - .61, z + .61 * .35);
    for (const rail of [.2, .44]) {
      branch(scene, '#dfb985', [x - .61, previous + rail, z + .61 * .35], [x, height + rail, z], .045);
    }
  }

  // Bake the grass blades and flower petals into one colored mesh.
  const vertices = [];
  const colors = [];
  function triangle(color, ...points) {
    for (const point of points) {
      vertices.push(...point);
      colors.push(color.r, color.g, color.b);
    }
  }
  function plant(x, z, height, petal) {
    const y = groundHeight(x, z) + .013;
    const green = new Color(height > .24 ? '#438633' : '#538f2c');
    for (const bend of [-.78, .05, .68]) {
      const root = x + bend * height * .24;
      const tip = [root + bend * height, y + height * (1 - Math.abs(bend) * .42), z - .045];
      const left = [root - height * .13, y, z];
      const right = [root + height * .13, y, z];
      triangle(green, left, right, tip);
      triangle(green, right, left, [root + bend * height, y + height * .62, z + .068]);
    }
    if (!petal) return;
    const flower = new Color(petal);
    const pollen = new Color('#eeb443');
    const bloom = y + height * .82;
    const size = height * .23;
    for (let i = 0; i < 5; i++) {
      const a = i * turn / 5;
      const point = (radius, offset) => [x + radius * Math.cos(a + offset), bloom + radius * Math.sin(a + offset) * .64, z + .06];
      triangle(flower, [x, bloom, z + .05], point(size * 1.68, -.34), point(size * 1.54, .45));
    }
    triangle(pollen, [x - size * .55, bloom - size * .32, z + .07], [x + size * .55, bloom - size * .32, z + .07],
      [x, bloom + size * .62, z + .08]);
  }

  for (let i = 0; i < 1350; i++) {
    const x = random() * 15 - 7.5;
    const z = random() * 16 - 7;
    if (Math.abs(x) < 2.2 && z > -1.2 && z < 1.25) continue;
    const meadow = z > 2.2 || Math.abs(x) > 2.6;
    const flower = meadow && i % 6 === 0 && (i % 4 ? '#fff4dc' : '#f5cb55');
    plant(x, z, flower ? .26 + random() * .18 : .08 + random() * .19, flower);
  }
  for (const [x, z] of [[-1.98, .17], [-2.1, .55], [-1.81, .68], [-2.22, .42]]) plant(x, z, .36);
  const grass = new BufferGeometry();
  grass.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  grass.setAttribute('color', new Float32BufferAttribute(colors, 3));
  scene.add(new Mesh(grass, new MeshBasicMaterial({ vertexColors: true })));

  const cow = new Group();
  scene.add(cow);
  contactShadow(scene, .05, .011, .08, 4.9, 2.05, .62);
  const cream = '#fff0ce';
  const dark = '#282831';
  const pink = '#df8c83';
  const coatMap = texture(512, 256, (ctx) => {
    ctx.scale(2, 2);
    ctx.fillStyle = cream;
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = dark;
    const patches = [
      [[0, 17], [24, 15], [36, 32], [33, 57], [25, 65], [18, 88], [0, 78]],
      [[48, 15], [83, 14], [91, 27], [88, 43], [94, 52], [84, 68], [71, 64], [64, 55], [54, 51], [46, 35]],
      [[109, 34], [127, 32], [142, 48], [144, 79], [128, 90], [121, 75], [110, 68], [106, 51]],
      [[39, 75], [49, 66], [62, 74], [61, 89], [49, 98], [40, 91]],
      [[169, 19], [189, 13], [210, 27], [215, 51], [206, 66], [191, 57], [176, 65], [165, 46]],
      [[242, 26], [256, 17], [256, 78], [242, 86], [230, 62], [227, 43]],
    ];
    for (const points of patches) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const point of points.slice(1)) ctx.lineTo(...point);
      ctx.closePath();
      ctx.fill();
    }
  });
  const coat = new MeshStandardMaterial({ map: coatMap, roughness: .94 });
  const barrel = new SphereGeometry(1, 32, 20);
  const barrelVertices = barrel.attributes.position;
  for (let i = 0; i < barrelVertices.count; i++) {
    const x = barrelVertices.getX(i);
    const y = barrelVertices.getY(i);
    barrelVertices.setXY(i, Math.sign(x) * Math.abs(x) ** .84, Math.sign(y) * Math.abs(y) ** .78);
  }
  barrel.computeVertexNormals();
  object(cow, barrel, coat, .27, 1.36, 0, 1.45, .87, .68);
  const legs = [[-.76, -.19, true], [1.16, .14, false]].flatMap(([x, bend, front]) =>
    [-.43, .44].map(z => {
      const shade = z < 0 ? '#ceb79a' : cream;
      const thigh = object(cow, sphere, shade, x, .93, z, .24, .52, .23);
      const joint = object(cow, sphere, shade, x, .7, z, .139, .139, .132);
      const shin = object(cow, limb, shade, x, .44, z, .14, .58, .14);
      const hoof = object(cow, box, dark, x + bend - .043, .095, z, .29, .19, .27);
      const side = Math.sign(z);
      return {
        thigh, joint, shin, hoof, front, side,
        hip: vector(x, 1.28, z),
        standingKnee: vector(x, .7, z),
        standingAnkle: vector(x + bend, .17, z),
        tuckedKnee: vector(x - (front ? .4 : .36), front ? .16 : .27, z + side * .035),
        tuckedAnkle: vector(x + (front ? .02 : .14), front ? .135 : .15, z - side * .125),
      };
    }));
  const up = vector(0, 1, 0);
  const knee = vector(0, 0, 0);
  const ankle = vector(0, 0, 0);
  const shoulder = vector(0, 0, 0);
  const axis = vector(0, 0, 0);

  const udder = new Group();
  cow.add(udder);
  object(udder, sphere, '#d89085', .75, .66, .13, .42, .26, .38);
  for (const x of [.53, .88]) {
    for (const z of [-.04, .36]) object(udder, sphere, pink, x, .45, z, .076, .14, .076);
  }

  const tail = new Group();
  tail.position.set(1.57, 1.57, -.07);
  cow.add(tail);
  branch(tail, '#cbba9e', [0, 0, 0], [.23, -.39, .035], .058);
  branch(tail, '#cbba9e', [.23, -.39, .035], [.28, -.8, .13], .039);
  object(tail, sphere, dark, .28, -.87, .13, .115, .22, .104).rotation.z = .16;

  const head = new Group();
  head.position.set(-.83, 1.47, .015);
  cow.add(head);
  object(head, sphere, cream, -.43, -.02, 0, .72, .48, .5);
  object(head, sphere, cream, -.92, -.09, 0, .59, .38, .365);
  object(head, sphere, dark, -.83, .012, .298, .416, .31, .13);
  object(head, sphere, dark, -.67, .025, -.29, .39, .315, .15);
  const hornHeight = .55;
  const hornMaterial = new MeshStandardMaterial({ vertexColors: true, roughness: .88 });
  const hornBase = new Color('#bf9c6d');
  const hornTip = new Color('#f9e7be');
  const hornShade = new Color();
  for (const sign of [-1, 1]) {
    const outer = object(head, sphere, dark, -.51, .24, sign * .54, .23, .116, .28);
    const inner = object(head, sphere, '#d98d83', -.53, .29, sign * .63, .139, .069, .174);
    outer.rotation.x = inner.rotation.x = sign * -.24;
    const horn = new CylinderGeometry(0, .132, hornHeight, 18, 12, true);
    const positions = horn.attributes.position;
    const colors = [];
    for (let i = 0; i < positions.count; i++) {
      const t = (positions.getY(i) + hornHeight / 2) / hornHeight;
      positions.setX(i, positions.getX(i) + t * (.56 * t - .26));
      positions.setZ(i, positions.getZ(i) + sign * t * (.18 + .11 * t));
      hornShade.copy(hornBase).lerp(hornTip, Math.min(1, Math.max(0, t * 1.35)));
      colors.push(hornShade.r, hornShade.g, hornShade.b);
    }
    horn.setAttribute('color', new Float32BufferAttribute(colors, 3));
    horn.computeVertexNormals();
    object(head, horn, hornMaterial, sign < 0 ? -1.06 : -.89, .485, sign * .255);
  }
  object(head, sphere, '#534649', -.958, .068, .414, .109, .104, .03);
  const eye = object(head, sphere, '#17151e', -.958, .068, .437, .09, .084, .032);
  const glint = object(head, sphere, '#fff4de', -.984, .098, .466, .024, .023, .014);
  const brow = object(head, sphere, '#655052', -.94, .194, .41, .077, .022, .021);
  brow.rotation.z = -.27;
  object(head, sphere, pink, -1.43, -.17, 0, .253, .249, .41);
  for (const sign of [-1, 1]) {
    object(head, sphere, '#703b48', -1.583, -.097, sign * .242, .052, .056, .071);
  }
  object(head, sphere, '#985962', -1.43, -.29, .342, .154, .022, .046);
  const jaw = object(head, sphere, '#bd7468', -1.28, -.31, 0, .303, .145, .317);

  const tears = Array.from({ length: 2 }, () => {
    const drop = new Group();
    scene.add(drop);
    object(drop, sphere, '#78aec4', 0, 0, 0, .048, .065, .034, true);
    object(drop, sphere, '#daedf1', -.013, .018, .027, .019, .028, .013, true);
    return drop;
  });
  const tearOrigin = vector(0, 0, 0);
  const bills = Array.from({ length: 45 }, (_, index) => {
    const note = new Group();
    scene.add(note);
    const size = .86 + random() * .44;
    note.scale.setScalar(size);
    object(note, box, '#47774f', 0, 0, 0, .43, .21, .022);
    object(note, box, index % 3 ? '#c3da9a' : '#e9d99a', 0, 0, 0, .382, .167, .027);
    object(note, sphere, '#649260', 0, 0, 0, .075, .058, .024);
    for (const x of [-.134, .134]) {
      object(note, box, '#719b64', x, 0, 0, .043, .057, .031);
    }
    return {
      note, delay: index * .071, lifetime: 1.55 + random() * .3, phase: random() * turn,
      x: random() * 10.1 - 5.05, z: random() * 4.5 - 2.15,
    };
  });
  const snakes = [
    ['#566232', '#b4a94b', .38, [
      [-4.4, .12], [-3.6, 1.58], [-2.1, 2.24], [-1.36, 1.87], [-2.7, 1.2],
      [-3.94, .92], [-4.37, -.65], [-3.64, -1.46], [-2.34, -1.06], [-3.7, -.53],
    ]],
    ['#8a6338', '#d2ac58', .63, [
      [-2.13, 2.98], [-.5, 2.64], [1.12, 2.38], [2.7, 2.95],
      [2.05, 3.61], [.52, 3.23], [-.72, 3.68], [-2.23, 3.7],
    ]],
    ['#376b51', '#9caf59', .34, [
      [3.95, -1.35], [3.11, -.54], [2.32, .15], [2.87, 1.03], [4.35, 1.37],
      [4.58, .46], [3.46, .35], [4.12, -.4], [4.55, -1.14],
    ]],
    ['#536379', '#adb77b', .02, [
      [-3.93, -1.72], [-2.37, -1.78], [-.95, -1.29], [.82, -1.93], [3.17, -2.36],
      [3.46, -1.6], [1.92, -1.44], [.51, -2.34], [-1.42, -2.38], [-3.1, -2.51],
    ]],
    ['#865244', '#cd9955', .68, [
      [1.83, 1.67], [.96, 1.94], [-.28, 2.09], [-1.2, 1.93], [-1.37, 1.47],
      [-.73, 1.39], [.45, 1.51], [1.47, 1.21], [2.15, 1.35],
    ]],
  ].map(([skin, stripe, phase, waypoints]) => {
    const sections = Array.from({ length: 13 }, (_, index) => {
      const joint = new Group();
      const size = index === 0 ? .156 : .113 - index * .005;
      object(joint, sphere, skin, 0, 0, 0, size, size * .65, index === 0 ? .205 : .163);
      if (index % 2 === 1) object(joint, sphere, stripe, 0, size * .51, 0, size * .67, size * .18, .075);
      if (index === 0) {
        for (const x of [-.125, .125]) {
          object(joint, sphere, '#f1d080', x, .064, .069, .032, .031, .03);
          object(joint, sphere, '#242623', x * 1.1, .069, .079, .018, .021, .019);
        }
      }
      scene.add(joint);
      return joint;
    });
    return { sections, phase, ...snakeTrail(waypoints) };
  });

  let lastStep = -1;
  function resize(width = 600) {
    const scale = Math.min(100, Math.max(70, Math.round(width / 6)));
    renderer.setSize(scale * 6, scale * 5, false);
    lastStep = -1;
  }

  function draw(state, seconds) {
    const active = state === 'running' || state === 'paused';
    const step = Math.floor((active ? seconds % cycle : 0) * 12) / 12;
    if (step === lastStep) return;
    lastStep = step;
    const crying = step >= 10 && step < 25;
    const lowering = ease((step - 15) / 1.45);
    const rising = ease((step - 25) / 1.35);
    const lying = lowering * (1 - rising);
    cow.position.y = -.47 * lying;
    udder.position.y = .16 * lying;
    for (const leg of legs) {
      const { thigh, joint, shin, hoof, front, side, hip, standingKnee, standingAnkle, tuckedKnee, tuckedAnkle } = leg;
      const tuck = lying + lying * (1 - lying) * (front ? .72 : -.53);
      knee.copy(standingKnee).lerp(tuckedKnee, tuck);
      ankle.copy(standingAnkle).lerp(tuckedAnkle, tuck);
      knee.y -= cow.position.y;
      ankle.y -= cow.position.y;
      joint.position.copy(knee);
      shoulder.copy(hip);
      shoulder.z -= side * .12 * tuck;
      thigh.position.copy(shoulder).lerp(knee, .56);
      axis.subVectors(shoulder, knee);
      thigh.scale.y = .23 + axis.length() * .5;
      thigh.quaternion.setFromUnitVectors(up, axis.normalize());
      shin.position.copy(ankle).lerp(knee, .5);
      axis.subVectors(knee, ankle);
      shin.scale.y = axis.length() + .057;
      shin.quaternion.setFromUnitVectors(up, axis.normalize());
      hoof.position.copy(ankle);
      hoof.position.x -= .043 - .09 * tuck;
      hoof.position.y -= .075 - .025 * tuck;
      hoof.rotation.x = side * .28 * tuck;
    }
    const chew = Math.cos(step * turn * 2);
    head.rotation.z = .75 - .38 * lying + (.07 - .021 * lying) * chew;
    jaw.position.y = -.31 + .043 * chew;
    tail.rotation.x = .31 * Math.sin(step * turn * .6);
    eye.scale.y = crying ? .049 : .084;
    eye.rotation.z = crying ? -.2 : 0;
    const glintSize = crying ? .65 : 1;
    glint.scale.set(.024 * glintSize, .023 * glintSize, .014 * glintSize);
    glint.position.y = crying ? .077 : .098;
    brow.visible = crying;
    tearOrigin.set(-.96, .01, .51);
    head.localToWorld(tearOrigin);
    for (const [index, drop] of tears.entries()) {
      const age = (step - 10) * 1.15 - index * .53 + .15;
      const fall = age - Math.floor(age);
      drop.visible = crying && age >= 0 && fall < .77;
      if (!drop.visible) continue;
      drop.position.set(tearOrigin.x - .068 * fall, tearOrigin.y - .065 - (.83 - .25 * lying) * fall ** 1.7,
        tearOrigin.z + .05 * fall);
      drop.scale.setScalar(Math.min(1, .52 + fall * 2.6, (.77 - fall) * 6));
    }

    for (const { note, delay, lifetime, phase, x, z } of bills) {
      const fall = (step - 20 - delay) / lifetime;
      note.visible = fall >= 0 && fall < 1;
      if (!note.visible) continue;
      const flutter = phase + fall * turn * 1.65;
      const drift = .22 * Math.sin(flutter);
      note.position.set(x + drift, .08 + 5.03 * (1 - .51 * fall - .49 * fall * fall), z + .18 * fall);
      note.rotation.set(.7 * Math.sin(flutter), flutter, .34 * Math.cos(flutter));
    }

    for (const { sections, phase, length, samples } of snakes) {
      for (const [index, joint] of sections.entries()) {
        const travel = phase + step / 15 - index * .124 / length;
        const sample = (travel - Math.floor(travel)) * samples.length;
        const i = Math.floor(sample);
        const a = samples[i];
        const b = samples[(i + 1) % samples.length];
        const heading = Math.atan2(b.x - a.x, b.z - a.z);
        const slither = .067 * Math.sin(step * turn * .8 - index * .64 + phase * turn);
        joint.position.copy(a).lerp(b, sample - i);
        joint.position.x += slither * Math.cos(heading);
        joint.position.z -= slither * Math.sin(heading);
        joint.position.y = index === 0 ? .13 : .081;
        joint.rotation.y = heading;
      }
    }
    renderer.render(scene, camera);
  }

  return { resize, draw };
}
