import * as THREE from './assets/three-r187.min.mjs';
import { createMascotStage } from './mascot.mjs';

const vector = (x, y, z) => new THREE.Vector3(x, y, z);
const turn = Math.PI * 2;
const cycle = 2.4;
const paint = (color, roughness = .53) => new THREE.MeshStandardMaterial({ color, roughness });

function modelParts() {
  const sphere = new THREE.SphereGeometry(1, 24, 16);
  const up = vector(0, 1, 0);
  const direction = new THREE.Vector3();

  function mesh(parent, geometry, material, x, y, z) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }

  function oval(parent, material, x, y, z, sx, sy, sz) {
    const object = mesh(parent, sphere, material, x, y, z);
    object.scale.set(sx, sy, sz);
    return object;
  }

  function profile(parent, material, shape, x, y, z, depth, bevel) {
    const raw = new THREE.ExtrudeGeometry(shape, {
      depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 16,
    });
    raw.deleteAttribute('normal');
    raw.deleteAttribute('uv');
    const geometry = THREE.mergeVertices(raw);
    raw.dispose();
    geometry.computeVertexNormals();
    return mesh(parent, geometry, material, x, y, z - depth / 2);
  }

  function box(parent, material, x, y, z, width, height, depth, corner = .035) {
    const w = width / 2;
    const h = height / 2;
    const c = Math.min(corner, w, h);
    const s = new THREE.Shape();
    s.moveTo(-w + c, -h);
    s.lineTo(w - c, -h);
    s.quadraticCurveTo(w, -h, w, -h + c);
    s.lineTo(w, h - c);
    s.quadraticCurveTo(w, h, w - c, h);
    s.lineTo(-w + c, h);
    s.quadraticCurveTo(-w, h, -w, h - c);
    s.lineTo(-w, -h + c);
    s.quadraticCurveTo(-w, -h, -w + c, -h);
    return profile(parent, material, s, x, y, z, depth, Math.min(c * .4, .035));
  }

  function cylinder(parent, material, x, y, z, top, bottom, length) {
    return mesh(parent, new THREE.CylinderGeometry(top, bottom, length, 32), material, x, y, z);
  }

  function pointLimb(part, from, to, radius) {
    part.position.copy(from).lerp(to, .5);
    direction.subVectors(to, from);
    part.scale.set(radius, direction.length() * .5 + .055, radius);
    part.quaternion.setFromUnitVectors(up, direction.normalize());
  }

  return { mesh, oval, profile, box, cylinder, pointLimb };
}

function makeCow(parent, parts, helmet = false) {
  const { mesh, oval, pointLimb } = parts;
  const cocoa = paint(0x945338);
  const caramel = paint(0xb8754c);
  const cream = paint(0xffe9ca);
  const horn = paint(0xffd99b);
  const pink = paint(0xec9a9e, .42);
  const ink = paint(0x412538);
  const pupil = new THREE.MeshBasicMaterial({ color: 0x271735 });
  const glint = new THREE.MeshBasicMaterial({ color: 0xfffaed });
  const cow = new THREE.Group();
  parent.add(cow);
  oval(cow, cocoa, 0, -.30, -.02, .54, .61, .39);
  oval(cow, cream, -.09, -.24, .25, .35, .46, .18).rotation.z = -.20;
  oval(cow, caramel, .28, -.57, .16, .24, .22, .23);
  const head = new THREE.Group();
  head.position.set(0, .39, .045);
  cow.add(head);
  oval(head, cocoa, 0, 0, 0, .47, .45, .36);
  oval(head, cream, 0, 0, .13, .393, .392, .29);
  oval(head, cream, -.045, .296, .254, .114, .124, .093).rotation.z = -.26;
  oval(head, cream, .08, .28, .254, .086, .123, .093).rotation.z = .27;
  oval(head, caramel, -.306, .10, .274, .138, .215, .081).rotation.z = .37;
  oval(head, caramel, .323, .116, .274, .095, .126, .074).rotation.z = -.30;
  oval(head, pink, 0, -.212, .355, .327, .185, .223);
  oval(head, ink, 0, -.268, .55, .105, .023, .009);
  const eyes = [];
  const ears = [];
  for (const side of [-1, 1]) {
    oval(head, ink, side * .132, -.172, .548, .036, .023, .016).rotation.z = side * .27;
    oval(head, pink, side * .329, -.067, .348, .065, .040, .014);
    const eye = new THREE.Group();
    eye.position.set(side * .219, .072, .381);
    eye.rotation.y = side * .34;
    head.add(eye);
    oval(eye, cream, 0, 0, 0, .108, .119, .056);
    oval(eye, pupil, .016, .005, .046, .066, .087, .038);
    oval(eye, glint, -.003, .036, .077, .022, .026, .012);
    eyes.push(eye);

    const ear = new THREE.Group();
    ear.position.set(side * .394, .215, -.015);
    head.add(ear);
    oval(ear, cocoa, side * .207, 0, 0, .264, .104, .104);
    oval(ear, pink, side * .222, .006, .071, .172, .058, .045);
    ears.push(ear);

    const smallHorn = mesh(head, new THREE.CapsuleGeometry(.061, .155, 5, 12),
      horn, side * .222, .41, -.06);
    smallHorn.rotation.z = -side * .31;
  }
  const badge = paint(0xf6b94f, .31);
  if (helmet) {
    const teal = paint(0x4ca99d, .31);
    mesh(head, new THREE.SphereGeometry(1, 32, 18, 0, turn, 0, Math.PI * .525), teal, 0, .295, -.034)
      .scale.set(.488, .284, .398);
    oval(head, teal, 0, .308, .281, .439, .042, .216);
    oval(head, badge, 0, .412, .33, .096, .047, .016);
    for (const side of [-1, 1]) {
      const strap = oval(head, ink, 0, 0, 0, 1, 1, 1);
      pointLimb(strap, vector(side * .425, .229, .018), vector(side * .335, -.202, .092), .027);
    }
  } else {
    oval(cow, paint(0x368f89), 0, .006, .05, .348, .085, .24);
    const tie = oval(cow, paint(0x368f89), .047, -.128, .402, .083, .154, .040);
    tie.rotation.z = .18;
  }

  const forelegs = [-1, 1].map(() => ({
    arm: oval(cow, cocoa, 0, 0, 0, 1, 1, 1),
    hoof: oval(cow, ink, 0, 0, 0, .132, .086, .136),
  }));

  function reach(index, shoulder, target) {
    const { arm, hoof } = forelegs[index];
    pointLimb(arm, shoulder, target, .105);
    hoof.position.copy(target);
  }

  function expression(seconds, pitch, yaw, earLift = 0) {
    head.rotation.set(pitch, yaw, Math.sin(seconds * turn / cycle) * .028);
    const blink = Math.max(0, 1 - Math.abs(seconds % cycle - 1.56) / .116);
    for (const eye of eyes) eye.scale.y = 1 - .94 * blink;
    for (const [index, ear] of ears.entries()) {
      ear.rotation.z = (index ? 1 : -1) * (.17 + earLift + .08 * Math.sin(seconds * turn / cycle));
    }
  }

  return { cow, reach, expression };
}

function lightScene(scene, rimColor) {
  scene.add(new THREE.HemisphereLight(0xfff8eb, 0xbfa6f7, 1.73));
  for (const [color, power, position] of [
    [0xfff3de, 2.18, [-4, 5, 6]], [rimColor, 1.46, [3, 3, -4]],
  ]) {
    const light = new THREE.DirectionalLight(color, power);
    light.position.set(...position);
    scene.add(light);
  }
}

function floor(scene, { cylinder }, surface, rim, xScale = 1) {
  cylinder(scene, paint(surface), 0, -1.73, 0, 1.86, 1.92, .15).scale.set(xScale, 1, .67);
  cylinder(scene, paint(rim), 0, -1.84, 0, 1.92, 1.86, .10).scale.set(xScale, 1, .67);
}

export function createCommuteScene(canvas) {
  const { scene, resize, render } = createMascotStage(canvas, 1.65);
  lightScene(scene, 0xffedac);
  const parts = modelParts();
  const { oval, profile, box, cylinder, pointLimb } = parts;
  floor(scene, parts, 0x617779, 0x386866, 1.11);
  const asphalt = paint(0x4b676e);
  const warm = paint(0xffd978);
  const pearl = paint(0xfff2d9);
  const shadow = new THREE.MeshBasicMaterial({ color: 0x354d55, transparent: true, opacity: .30 });
  oval(scene, shadow, 0, -1.645, .08, 1.68, .01, .34);

  const roadMarkers = Array.from({ length: 5 }, () => box(scene, warm, 0, -1.632, .63, .30, .012, .095));
  const blocks = [];
  for (const [index, color] of [0x75a49d, 0x97c0a6, 0x8cb0b4, 0x81a39f, 0x9bbcc3].entries()) {
    const block = new THREE.Group();
    block.position.z = -.95;
    scene.add(block);
    const height = .57 + (index % 3) * .23;
    box(block, paint(color), 0, -1.63 + height / 2, 0, .35, height, .26);
    for (const dx of [-.078, .078]) {
      box(block, pearl, dx, -1.54 + height * .66, .139, .045, .094, .016);
    }
    blocks.push(block);
  }

  const bike = new THREE.Group();
  scene.add(bike);
  const cherry = paint(0xd84a44, .30);
  const brick = paint(0xab332e, .34);
  const tire = paint(0x242b37);
  const metal = paint(0xb4ced1, .28);
  const seat = paint(0x3e2b3b);
  const lamp = new THREE.MeshStandardMaterial({ color: 0xffecd0, emissive: 0xffaf65, emissiveIntensity: .20 });

  const wheels = [-1.15, 1.18].map((x) => {
    const wheel = new THREE.Group();
    bike.add(wheel);
    wheel.position.set(x, -1.228, 0);
    const disc = (material, radius, depth, z) => {
      const part = cylinder(wheel, material, 0, 0, z, radius, radius, depth);
      part.rotation.x = Math.PI / 2;
    };
    disc(tire, .40, .235, 0);
    for (const side of [-1, 1]) {
      disc(asphalt, .315, .025, .125 * side);
      disc(metal, .260, .022, .144 * side);
      disc(asphalt, .217, .020, .158 * side);
      for (let spoke = 0; spoke < 5; spoke++) {
        const a = spoke * turn / 5;
        const bar = box(wheel, metal, Math.cos(a) * .116, Math.sin(a) * .116, .171 * side, .195, .035, .012);
        bar.rotation.z = a;
      }
      disc(metal, .081, .035, .185 * side);
    }
    return wheel;
  });

  const body = new THREE.Shape();
  body.moveTo(-1.60, -.89);
  body.bezierCurveTo(-1.63, -.58, -1.41, -.46, -1.02, -.46);
  body.bezierCurveTo(-.80, -.49, -.48, -.48, -.42, -.68);
  body.lineTo(-.22, -.91);
  body.lineTo(.43, -.91);
  body.bezierCurveTo(.59, -.90, .57, -.62, .60, -.45);
  body.lineTo(.73, .095);
  body.bezierCurveTo(.83, .20, 1.11, .14, 1.21, -.015);
  body.bezierCurveTo(1.22, -.24, 1.05, -.65, .92, -.86);
  body.bezierCurveTo(.76, -1.03, .53, -1.115, .22, -1.11);
  body.lineTo(-.73, -1.11);
  body.quadraticCurveTo(-1.15, -1.04, -1.60, -.89);
  profile(bike, cherry, body, 0, 0, 0, .43, .065);
  box(bike, tire, .10, -.918, .04, .88, .075, .50, .04);
  oval(bike, brick, -1.06, -.738, .234, .48, .133, .054);
  oval(bike, seat, -.87, -.442, 0, .544, .115, .272).rotation.z = -.05;
  oval(bike, pearl, -1.545, -.674, .08, .101, .043, .208);
  oval(bike, cherry, 1.18, -.847, 0, .394, .126, .209);
  oval(bike, pearl, .961, -.225, .194, .145, .38, .089).rotation.z = -.24;

  const shaft = oval(bike, metal, 0, 0, 0, 1, 1, 1);
  pointLimb(shaft, vector(1.17, -1.19, .02), vector(.811, .253, .02), .08);
  const fairing = oval(bike, cherry, .797, .244, 0, .276, .14, .268);
  fairing.rotation.z = -.15;
  oval(bike, lamp, .944, .246, .041, .147, .074, .233);
  oval(bike, seat, .545, .265, 0, .173, .065, .432);
  for (const side of [-1, 1]) {
    const stalk = oval(bike, metal, 0, 0, 0, 1, 1, 1);
    pointLimb(stalk, vector(.650, .288, side * .22), vector(.682, .585, side * .42), .027);
    oval(bike, seat, .685, .598, side * .42, .086, .083, .119).rotation.x = .21 * side;
  }

  const sticker = document.createElement('canvas');
  sticker.width = 320;
  sticker.height = 80;
  const ctx = sticker.getContext('2d');
  ctx.font = 'italic 800 50px Arial, sans-serif';
  ctx.fillStyle = '#ffe8c7';
  ctx.textAlign = 'center';
  ctx.fillText('VISION', 160, 58);
  const badge = new THREE.CanvasTexture(sticker);
  badge.colorSpace = THREE.SRGBColorSpace;
  const logo = parts.mesh(bike, new THREE.PlaneGeometry(.66, .165),
    new THREE.MeshBasicMaterial({ map: badge, transparent: true, depthWrite: false }), -1.045, -.733, .294);
  logo.rotation.z = -.042;

  const rider = makeCow(bike, parts, true);
  rider.cow.position.set(-.56, .285, .014);
  rider.cow.rotation.y = .67;
  rider.cow.scale.setScalar(.90);
  rider.reach(0, vector(-.26, -.14, .13), rider.cow.worldToLocal(vector(.535, .275, .37)));
  rider.reach(1, vector(.30, -.16, .12), rider.cow.worldToLocal(vector(.535, .275, -.37)));
  oval(bike, seat, -.284, -.79, .304, .20, .085, .123).rotation.z = -.12;
  oval(bike, paint(0x97543a), -.48, -.556, .284, .116, .245, .119).rotation.z = .41;
  const scarf = oval(bike, warm, -.91, .383, .055, .44, .068, .090);
  oval(bike, warm, -.56, .413, .10, .278, .064, .226);

  const finish = new THREE.Group();
  finish.position.set(1.12, .82, .18);
  scene.add(finish);
  oval(finish, pearl, 0, 0, 0, .278, .278, .063);
  oval(finish, paint(0x469382), 0, 0, .046, .227, .227, .038);
  const short = oval(finish, pearl, -.067, -.028, .083, .033, .086, .018);
  short.rotation.z = .76;
  const long = oval(finish, pearl, .045, .017, .083, .032, .132, .018);
  long.rotation.z = -.66;

  function draw(state, seconds) {
    const riding = state === 'running' || state === 'paused';
    const done = state === 'done';
    const rhythm = seconds * turn / cycle;
    const arrival = done ? Math.min(1, seconds / .68) : 0;
    const offset = riding ? (seconds % cycle) / cycle : done ? arrival * .11 : 0;
    for (const [index, item] of roadMarkers.entries()) {
      item.position.x = -1.91 + ((index / roadMarkers.length + 1 - offset) % 1) * 3.82;
    }
    for (const [index, item] of blocks.entries()) {
      item.position.x = -1.65 + ((index / blocks.length + 1 - (riding ? offset : 0)) % 1) * 3.30;
    }
    bike.position.set(riding ? .07 * Math.sin(rhythm) : arrival * .16,
      riding ? .022 * Math.sin(rhythm * 6) : 0, 0);
    bike.rotation.z = riding ? .025 * Math.sin(rhythm * 2) : 0;
    for (const wheel of wheels) wheel.rotation.z = riding ? -rhythm * 3 : -arrival * .75;
    fairing.rotation.y = riding ? .04 * Math.sin(rhythm * 2) : 0;
    lamp.emissiveIntensity = riding ? .47 : .25;
    scarf.rotation.z = riding ? .16 + .24 * Math.sin(rhythm * 4) : -.30;
    rider.expression(riding ? seconds : .22, riding ? .042 * Math.sin(rhythm * 2) : -.025, .08);
    finish.visible = done;
    finish.scale.setScalar(Math.min(1, arrival * 1.50));
    finish.rotation.y = .36 * (1 - arrival);
    render();
  }

  return { resize, draw };
}

export function createWorkScene(canvas) {
  const { scene, resize, render } = createMascotStage(canvas, -1.6);
  lightScene(scene, 0xf6b9ff);
  const parts = modelParts();
  const { oval, box, cylinder } = parts;
  floor(scene, parts, 0xae85bc, 0x76558d, 1.04);
  const wood = paint(0xe8a972);
  const edge = paint(0xa4594f);
  const lilac = paint(0x785d92);
  const dark = paint(0x352a49);
  const silver = paint(0xb0bdd8, .34);
  const light = paint(0xe4e4fa, .37);
  const ivory = paint(0xffe9d0);
  const coral = paint(0xde736c, .32);
  const jade = paint(0x5bac91);
  const coffee = paint(0x74483b);

  const chair = new THREE.Group();
  chair.position.set(-.60, -.055, -.49);
  scene.add(chair);
  box(chair, dark, 0, .16, -.10, .86, 1.16, .18, .19);
  box(chair, lilac, 0, .275, .005, .72, .76, .11, .135);
  box(chair, dark, 0, -.76, .145, .80, .13, .64, .08);
  cylinder(chair, dark, 0, -1.15, .105, .071, .071, .55);

  const worker = makeCow(scene, parts);
  worker.cow.position.set(-.61, .355, -.085);
  worker.cow.rotation.y = .245;
  worker.cow.scale.setScalar(.96);

  for (const x of [-1.38, 1.38]) {
    box(scene, lilac, x, -1.16, .40, .17, .92, .65, .07);
  }
  box(scene, edge, 0, -.683, .39, 3.15, .16, 1.48, .095);
  box(scene, wood, 0, -.584, .39, 3.17, .095, 1.5, .092);
  for (const z of [-.13, .14, .44, .82, 1.06]) {
    box(scene, paint(0xe0a371), 0, -.534, z, 2.98, .007, .012, .006);
  }
  const laptop = new THREE.Group();
  laptop.position.set(.535, -.51, .45);
  laptop.rotation.y = .62;
  scene.add(laptop);
  box(laptop, silver, 0, 0, .01, 1.20, .071, .83, .055);
  box(laptop, dark, 0, .043, -.072, 1.02, .012, .515, .070);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 7; col++) {
      box(laptop, light, (col - 3) * .125, .055, -.28 + row * .141, .096, .012, .105, .015);
    }
  }
  box(laptop, light, 0, .044, .23, .34, .012, .11);
  const keyLeft = worker.cow.worldToLocal(laptop.localToWorld(vector(-.38, .105, -.05)));
  const keyRight = worker.cow.worldToLocal(laptop.localToWorld(vector(-.15, .105, -.19)));
  const leftShoulder = vector(-.28, -.25, .15);
  const rightShoulder = vector(.29, -.25, .16);
  const hoofLeft = new THREE.Vector3();
  const hoofRight = new THREE.Vector3();
  const lid = new THREE.Group();
  lid.position.set(0, .04, .411);
  laptop.add(lid);
  box(lid, silver, 0, .428, 0, 1.21, .85, .063, .066);
  box(lid, light, 0, .428, .035, 1.13, .77, .019, .050);
  const badge = oval(lid, jade, 0, .413, .056, .097, .097, .016);
  oval(lid, ivory, 0, .411, .072, .042, .045, .009);
  badge.rotation.z = .21;
  box(lid, dark, 0, .431, -.037, 1.10, .72, .016, .050);

  cylinder(scene, ivory, -1.11, -.522, .715, .235, .247, .041);
  cylinder(scene, coral, -1.11, -.339, .715, .145, .11, .328);
  cylinder(scene, ivory, -1.11, -.174, .715, .153, .153, .040);
  cylinder(scene, coffee, -1.11, -.149, .715, .114, .114, .009);
  oval(scene, coral, -1.258, -.327, .71, .100, .110, .068);
  oval(scene, wood, -1.277, -.327, .747, .049, .052, .023);

  const steamMaterial = new THREE.MeshBasicMaterial({
    color: 0xfff3e2, transparent: true, opacity: .39, depthWrite: false,
  });
  const steam = Array.from({ length: 5 }, () => oval(scene, steamMaterial, 0, 0, 0, 1, 1, 1));
  const notebook = box(scene, jade, 1.31, -.505, .647, .32, .045, .57, .025);
  notebook.rotation.y = -.18;
  const paper = box(scene, ivory, 1.313, -.474, .647, .29, .016, .50, .016);
  paper.rotation.y = -.18;
  const pencil = box(scene, coral, 1.33, -.447, .647, .026, .027, .39, .011);
  pencil.rotation.y = -.52;

  const doneMark = new THREE.Group();
  doneMark.position.set(.78, .81, .34);
  scene.add(doneMark);
  oval(doneMark, jade, 0, 0, 0, .244, .244, .090);
  const short = oval(doneMark, ivory, -.062, -.035, .082, .031, .070, .018);
  short.rotation.z = .78;
  const long = oval(doneMark, ivory, .038, .015, .082, .031, .119, .018);
  long.rotation.z = -.64;

  function draw(state, seconds) {
    const working = state === 'running' || state === 'paused';
    const done = state === 'done';
    const beat = seconds * turn / cycle;
    const finished = done ? THREE.MathUtils.smoothstep(seconds, .22, 1.18) : 0;
    const leftTap = working ? Math.max(0, Math.sin(beat * 6)) * .122 : 0;
    const rightTap = working ? Math.max(0, -Math.sin(beat * 6)) * .114 : 0;
    worker.expression(working ? seconds : .24,
      working ? .15 + .052 * Math.sin(beat * 2) : -.05 - .12 * finished,
      working ? .32 + .075 * Math.sin(beat) : .14 - .18 * finished, finished * .16);
    hoofLeft.copy(keyLeft);
    hoofLeft.x -= .43 * finished;
    hoofLeft.y += leftTap + .08 * finished;
    hoofLeft.z -= .16 * finished;
    hoofRight.copy(keyRight);
    hoofRight.x -= .12 * finished;
    hoofRight.y += rightTap + .38 * finished;
    hoofRight.z -= .17 * finished;
    worker.reach(0, leftShoulder, hoofLeft);
    worker.reach(1, rightShoulder, hoofRight);
    lid.rotation.x = .24 - 1.78 * finished;
    for (const [index, puff] of steam.entries()) {
      const age = ((working ? seconds / cycle : .12) + index * .21) % 1;
      const scale = Math.sin(age * Math.PI);
      puff.position.set(-1.11 + .095 * age * Math.sin(age * 6 + index), -.125 + .49 * age, .72 + .052 * Math.cos(index));
      puff.scale.set(.047 * scale, .075 * scale, .042 * scale);
    }
    doneMark.visible = done;
    doneMark.scale.setScalar(finished);
    doneMark.rotation.z = -.18 * (1 - finished);
    render();
  }

  return { resize, draw };
}
