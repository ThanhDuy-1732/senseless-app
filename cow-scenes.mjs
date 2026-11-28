import * as THREE from './assets/three-r187.min.mjs';
import { createMascotStage } from './mascot.mjs';
import { contactShadow, floor, furTufts, lightScene, modelParts, paint, texturedPaint, turn, vector } from './scene-parts.mjs';

const cycle = 2.4;

function makeCow(parent, parts, helmet = false) {
  const { mesh, oval, pointLimb, arm, poseArm } = parts;
  const cocoa = texturedPaint('#884931');
  const cream = texturedPaint('#f5dfc0');
  const coat = texturedPaint('#9e5f40', (ctx) => {
    ctx.fillStyle = '#f3e0c5';
    ctx.beginPath();
    ctx.moveTo(.150, .09);
    ctx.bezierCurveTo(.27, .14, .18, .32, .313, .30);
    ctx.bezierCurveTo(.425, .29, .384, .53, .366, .64);
    ctx.bezierCurveTo(.352, .79, .283, .72, .279, .98);
    ctx.lineTo(.09, 1);
    ctx.bezierCurveTo(.15, .78, .072, .68, .113, .53);
    ctx.bezierCurveTo(.173, .39, .113, .24, .150, .09);
    ctx.fill();
  });
  const face = texturedPaint('#a76648', (ctx) => {
    ctx.fillStyle = '#f2dfc5';
    ctx.beginPath();
    ctx.moveTo(.191, 0);
    ctx.bezierCurveTo(.235, .23, .169, .34, .195, .47);
    ctx.bezierCurveTo(.204, .63, .143, .63, .107, .80);
    ctx.lineTo(.10, 1);
    ctx.lineTo(.40, 1);
    ctx.bezierCurveTo(.384, .73, .324, .64, .323, .52);
    ctx.bezierCurveTo(.328, .39, .279, .29, .298, .23);
    ctx.lineTo(.312, 0);
    ctx.fill();
  });
  const horn = paint(0xffd99b);
  const pink = new THREE.MeshPhysicalMaterial({
    color: 0xd58c91, roughness: .40, clearcoat: .58, clearcoatRoughness: .37,
  });
  const ink = paint(0x412538);
  const pupil = new THREE.MeshBasicMaterial({ color: 0x271735 });
  const glint = new THREE.MeshBasicMaterial({ color: 0xfffaed });
  const cow = new THREE.Group();
  parent.add(cow);
  const torso = oval(cow, coat, 0, -.30, -.02, .516, .61, .43);
  oval(cow, coat, .25, -.55, .07, .231, .246, .25);
  const head = new THREE.Group();
  head.position.set(0, .39, .045);
  cow.add(head);
  const headShape = new THREE.SphereGeometry(1, 56, 38);
  const vertices = headShape.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const vertical = vertices.getY(i);
    vertices.setX(i, vertices.getX(i) * (1 + .11 * vertical));
    const x = vertices.getX(i);
    const z = vertices.getZ(i);
    const jaw = Math.exp(-(x ** 2 * 4.5 + (vertical + .46) ** 2 * 6));
    const socket = Math.exp(-((Math.abs(x) - .51) ** 2 * 31 + (vertical - .10) ** 2 * 25));
    vertices.setZ(i, z * (1 - .24 * vertical) + Math.max(0, z) ** 3 * (.37 * jaw - .14 * socket));
  }
  headShape.computeVertexNormals();
  const skull = mesh(head, headShape, face, 0, -.015, .038);
  skull.scale.set(.485, .464, .371);
  furTufts(skull, ({x, y, z}) => (Math.abs(x) > .59 && z < .53) || (y > .50 && z < .48) || z < -.10, 1480, .048);
  furTufts(torso, ({x, z}) => Math.abs(x) > .65 || z < -.20, 870, .031);
  const snout = oval(head, pink, 0, -.220, .436, .310, .157, .173);
  oval(head, ink, .012, -.302, .552, .116, .019, .016).rotation.z = .04;
  const eyes = [];
  const ears = [];
  for (const side of [-1, 1]) {
    oval(head, ink, side * .135, -.177, .586, .049, .029, .014).rotation.z = side * .23;
    oval(head, pink, side * .142, -.202, .590, .039, .010, .008);
    for (let i = 0; i < 3; i++) {
      oval(head, ink, side * (.166 + i * .031), -.242 - (i % 2) * .016, .553 - i * .019, .007, .006, .004);
    }
    const eye = new THREE.Group();
    eye.position.set(side * .239, .065, .351);
    eye.rotation.y = side * .34;
    head.add(eye);
    oval(eye, cocoa, 0, 0, 0, .109, .113, .044);
    oval(eye, cream, 0, 0, .015, .097, .099, .044);
    const gaze = new THREE.Group();
    eye.add(gaze);
    oval(gaze, paint(0x814c33, .24), 0, -.010, .048, .073, .083, .021);
    oval(gaze, pupil, .004, -.007, .063, .053, .071, .018);
    oval(gaze, glint, -.017, .026, .077, .017, .018, .008);
    oval(gaze, glint, .029, -.030, .078, .008, .009, .004);
    const brow = oval(head, cocoa, side * .235, .205, .351, .104, .023, .034);
    brow.rotation.z = side * -.15;
    eyes.push({ eye, gaze, brow });

    const ear = new THREE.Group();
    ear.position.set(side * .394, .215, -.015);
    head.add(ear);
    oval(ear, cocoa, side * .186, -.019, -.009, .248, .123, .103);
    oval(ear, pink, side * .190, -.021, .066, .171, .073, .044);
    oval(ear, cocoa, side * .106, -.031, .090, .077, .039, .034);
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
    oval(head, paint(0xd1ded1, .32), 0, .318, .290, .440, .013, .213);
    oval(head, paint(0x315a65, .24), 0, .336, .287, .407, .021, .229);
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

  const forelegs = [-1, 1].map(() => {
    const hoof = new THREE.Group();
    cow.add(hoof);
    for (const x of [-.049, .049]) oval(hoof, ink, x, 0, 0, .066, .077, .125);
    return { hoof, arm: arm(cow, cocoa) };
  });

  function reach(index, shoulder, target) {
    const { arm, hoof } = forelegs[index];
    poseArm(arm, shoulder, target, index ? .064 : -.064, .113);
    hoof.position.copy(target);
    hoof.rotation.z = (target.y - shoulder.y) * (index ? -.32 : .32);
  }

  function expression(seconds, pitch, yaw, earLift = 0, stress = 0) {
    const movement = Math.sin(seconds * turn / cycle);
    head.rotation.set(pitch, yaw, movement * .028 + .05 * stress * Math.sin(seconds * 19));
    torso.scale.y = .61 + movement * .014;
    snout.scale.y = .157 + .006 * Math.sin(seconds * 3.8) + .012 * stress;
    const blink = Math.max(0, 1 - Math.abs(seconds % cycle - 1.56) / .116);
    for (const [index, { eye, gaze, brow }] of eyes.entries()) {
      eye.scale.y = (1 - .94 * blink) * (1 + .17 * stress);
      gaze.position.x = .014 * Math.sin(seconds * 2.62 + .7);
      gaze.position.y = -.008 * Math.sin(seconds * 3.1) - .008 * stress;
      brow.rotation.z = (index ? -1 : 1) * (.14 + .26 * stress);
    }
    for (const [index, ear] of ears.entries()) {
      ear.rotation.z = (index ? 1 : -1) * (.17 + earLift + .08 * Math.sin(seconds * turn / cycle));
    }
  }

  return { cow, head, reach, expression };
}

export function createCommuteScene(canvas) {
  const { scene, resize, render } = createMascotStage(canvas, 1.65, true);
  lightScene(scene, 0xffedac);
  const parts = modelParts();
  const { oval, profile, box, cylinder, pointLimb } = parts;
  floor(scene, parts, 0x617779, 0x386866, 1.11);
  const asphalt = paint(0x4b676e);
  const warm = paint(0xffd978);
  const pearl = paint(0xfff2d9);
  const shadow = new THREE.MeshBasicMaterial({ color: 0x354d55, transparent: true, opacity: .30 });
  oval(scene, shadow, 0, -1.645, .08, 1.68, .01, .34);

  contactShadow(scene, 0, -1.638, .11, 3.66, .85);
  const roadMarkers = Array.from({ length: 7 }, () => box(scene, warm, 0, -1.632, .63, .30, .012, .095));
  const blocks = [];
  for (const [index, color] of [0x75a49d, 0x97c0a6, 0x8cb0b4, 0x81a39f, 0x9bbcc3].entries()) {
    const block = new THREE.Group();
    block.position.z = -.95;
    scene.add(block);
    const height = .72 + (index % 3) * .33;
    const wall = paint(color);
    box(block, wall, 0, -1.63 + height / 2, 0, .46, height, .29);
    box(block, wall, 0, -1.62 + height, 0, .505, .045, .34);
    for (const dx of [-.110, .110]) {
      for (const row of [.30, .56, .79]) {
        box(block, index % 2 ? pearl : warm, dx, -1.62 + height * row, .155, .081, .112, .016);
      }
    }
    blocks.push(block);
  }

  const bike = new THREE.Group();
  scene.add(bike);
  const cherry = new THREE.MeshPhysicalMaterial({
    color: 0xb82c34, roughness: .29, metalness: .33, clearcoat: .88, clearcoatRoughness: .26,
  });
  const brick = paint(0xab332e, .34);
  const tire = paint(0x242b37);
  const metal = paint(0xb4ced1, .28);
  const seat = texturedPaint('#392a33', null, 'fabric', .63);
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
  oval(bike, metal, -1.041, -.941, .235, .414, .04, .019).rotation.z = -.02;
  oval(bike, seat, -1.14, -1.031, .222, .393, .055, .077).rotation.z = -.15;
  oval(bike, metal, -1.17, -1.063, .258, .285, .026, .041).rotation.z = -.15;
  oval(bike, pearl, 1.088, -.115, .191, .048, .206, .046).rotation.z = -.21;
  oval(bike, paint(0xf49d4f, .22), .92, -.165, .247, .046, .087, .014).rotation.z = -.21;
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
    const roadPitch = Math.sin(rhythm * 2) * .023 + Math.sin(rhythm * 5) * .014;
    bike.position.set(riding ? .15 * Math.sin(rhythm) : arrival * .16,
      riding ? .034 * (1 + Math.sin(rhythm * 5)) : 0, riding ? .09 * Math.sin(rhythm + .6) : 0);
    bike.rotation.z = riding ? roadPitch : -.025 * Math.sin(arrival * Math.PI);
    for (const wheel of wheels) wheel.rotation.z = riding ? -rhythm * 3 : -arrival * .75;
    fairing.rotation.y = riding ? .04 * Math.sin(rhythm * 2) : 0;
    lamp.emissiveIntensity = riding ? .47 : .25;
    scarf.rotation.z = riding ? .16 + .24 * Math.sin(rhythm * 4) : -.30;
    bike.rotation.y = riding ? .096 * Math.sin(rhythm) : -.038 * arrival;
    bike.rotation.x = riding ? .075 * Math.sin(rhythm + .4) : .02 * arrival;
    rider.expression(riding ? seconds : .22,
      riding ? .05 * Math.sin(rhythm * 2) + .028 * Math.sin(rhythm * 5) : -.025,
      riding ? .08 + .25 * Math.sin(rhythm + .38) : .08, riding ? .10 : .02);
    finish.visible = done;
    finish.scale.setScalar(Math.min(1, arrival * 1.50));
    finish.rotation.y = .36 * (1 - arrival);
    render(seconds);
  }

  return { resize, draw };
}

export function createWorkScene(canvas, readCycle) {
  const { scene, resize, render } = createMascotStage(canvas, -1.6, true);
  lightScene(scene, 0xf6b9ff);
  const parts = modelParts();
  const { oval, box, cylinder } = parts;
  floor(scene, parts, 0xae85bc, 0x76558d, 1.04);
  const wood = texturedPaint('#d39560', null, 'wood', .48);
  const edge = paint(0xa4594f);
  const lilac = texturedPaint('#795c95', null, 'fabric');
  const dark = paint(0x352a49);
  const silver = new THREE.MeshPhysicalMaterial({ color: 0xa9b9cb, metalness: .38, roughness: .28, clearcoat: .32 });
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

  contactShadow(scene, 0, -1.652, .24, 3.52, 1.63);
  for (const x of [-1.38, 1.38]) {
    box(scene, lilac, x, -1.16, .40, .17, .92, .65, .07);
  }
  box(scene, edge, 0, -.683, .39, 3.15, .16, 1.48, .095);
  box(scene, wood, 0, -.584, .39, 3.17, .095, 1.5, .092);
  for (const z of [-.13, .14, .44, .82, 1.06]) {
    box(scene, paint(0xe0a371), 0, -.534, z, 2.98, .007, .012, .006);
  }
  const laptop = new THREE.Group();
  laptop.position.set(.46, -.51, .37);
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

  const ember = new THREE.MeshBasicMaterial({ color: 0xffa34b });
  const flameGeometry = new THREE.PlaneGeometry(1, 1);
  const flameSkin = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      time: { value: 0 },
      heat: { value: 0 },
      seed: { value: 0 },
    },
    vertexShader: `
      varying vec2 uvAt;
      void main() {
        uvAt = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform float heat;
      uniform float seed;
      varying vec2 uvAt;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 cell = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
          mix(hash(cell + vec2(0.0, 1.0)), hash(cell + 1.0), f.x), f.y);
      }

      void main() {
        float y = uvAt.y;
        float sway = (noise(vec2(y * 4.2 - time * 3.1, seed)) - .5) * (.12 + y * .50);
        float width = .44 * pow(max(.001, 1.0 - y), .86);
        float x = abs(uvAt.x - .5 - sway);
        float eddy = noise(uvAt * vec2(6.8, 7.6) - vec2(seed, time * 5.2));
        float curl = .14 * (eddy - .50)
          + .053 * (noise(uvAt * vec2(15.0, 12.0) - vec2(seed, time * 8.2)) - .50) * y;
        float tongue = width - x + curl;
        float alpha = smoothstep(-.016, .085, tongue) * smoothstep(0.0, .23, y)
          * (1.0 - smoothstep(.80, 1.0, y)) * heat;
        float core = clamp(.17 + tongue * 2.15 - y * .47 + .28 * eddy, 0.0, 1.0);
        vec3 color = mix(vec3(.83, .025, .005), vec3(2.65, .49, .025), smoothstep(.10, .50, core));
        color = mix(color, vec3(3.25, 1.44, .28), smoothstep(.47, .93, core));
        gl_FragColor = vec4(color, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const fireEffect = new THREE.Group();
  scene.add(fireEffect);
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 128;
  const glowContext = glowCanvas.getContext('2d');
  const gradient = glowContext.createRadialGradient(64, 69, 3, 64, 64, 61);
  gradient.addColorStop(0, '#ffa345cb');
  gradient.addColorStop(.38, '#e4492685');
  gradient.addColorStop(1, '#df431a00');
  glowContext.fillStyle = gradient;
  glowContext.fillRect(0, 0, 128, 128);
  const glowTexture = new THREE.CanvasTexture(glowCanvas);
  glowTexture.colorSpace = THREE.SRGBColorSpace;
  const glowPaint = new THREE.MeshBasicMaterial({ map: glowTexture, transparent: true, depthWrite: false });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.52, 2.48), glowPaint);
  glow.position.set(-.53, .54, -.56);
  fireEffect.add(glow);

  // Head, shoulders, back, chest, and both moving forelegs supply separate flame roots.
  const flameSites = [
    ['head', -.39, .04, -.17, .61, 1.05, .97],
    ['head', -.22, .27, -.19, .63, 1.03, .97],
    ['head', .02, .40, -.22, .59, 1.06, .97],
    ['head', .25, .27, -.18, .57, 1.06, .96],
    ['head', .39, .02, -.10, .60, 1.02, .94],
    ['body', -.48, -.52, -.14, .64, 1.22, .98],
    ['body', -.49, -.32, .26, .59, 1.08, .94],
    ['body', -.45, -.09, .07, .50, .98, .95],
    ['body', .41, -.60, -.10, .65, 1.06, .98],
    ['body', .46, -.33, .10, .55, 1.12, .96],
    ['body', .42, -.10, .08, .53, 1.01, .95],
    ['body', -.28, -.73, .40, .50, .91, .80],
    ['body', -.02, -.77, .42, .48, .73, .72],
    ['body', .24, -.72, .38, .50, .88, .78],
    ['left', .31, -.10, .12, .43, .68, .84],
    ['left', .65, -.12, .14, .46, .77, .90],
    ['left', .98, -.09, .13, .39, .65, .88],
    ['right', .38, -.10, -.04, .49, .78, .92],
    ['right', .73, -.10, .02, .43, .70, .91],
    ['right', .98, -.10, .06, .42, .71, .84],
  ];
  const flames = flameSites.map((site, i) => {
    const shader = flameSkin.clone();
    shader.uniforms.seed.value = i * 2.13;
    const plume = new THREE.Mesh(flameGeometry, shader);
    plume.rotation.y = .52 * Math.sin(i * 2.1);
    fireEffect.add(plume);
    return { site, plume };
  });
  const embers = Array.from({ length: 30 }, () => oval(fireEffect, ember, 0, 0, 0, 1, 1, 1));
  const metal = new THREE.MeshPhysicalMaterial({
    color: 0xdfa747, roughness: .29, metalness: .52, clearcoat: .36, emissive: 0x3c210b,
  });
  const mint = texturedPaint('#9fc289', (ctx) => {
    ctx.lineWidth = .045;
    ctx.strokeStyle = '#507b5c';
    ctx.strokeRect(.055, .075, .89, .85);
    ctx.beginPath();
    ctx.ellipse(.50, .50, .19, .26, 0, 0, turn);
    ctx.stroke();
    ctx.fillStyle = '#739e6e';
    ctx.fillRect(.12, .3, .15, .1);
    ctx.fillRect(.74, .6, .14, .1);
  }, 'fabric');
  const rain = Array.from({ length: 20 }, (_, i) => {
    const piece = new THREE.Group();
    scene.add(piece);
    if (i % 3 === 0) {
      box(piece, mint, 0, 0, 0, .297, .144, .009, .013);
    } else {
      const coin = cylinder(piece, metal, 0, 0, 0, .092, .092, .035);
      coin.rotation.x = Math.PI / 2;
      for (const side of [-1, 1]) {
        oval(piece, ember, 0, 0, .016 * side, .069, .068, .008);
        box(piece, metal, 0, 0, .025 * side, .024, .071, .006, .006);
      }
    }
    return piece;
  });
  const heatLight = new THREE.PointLight(0xff652a, 0, 4.6);
  heatLight.position.set(-.66, 1.14, .60);
  const deskLight = new THREE.PointLight(0xff8a3c, 0, 3.2);
  deskLight.position.set(-.36, -.17, .85);
  scene.add(heatLight, deskLight);
  const root = new THREE.Vector3();

  function fireRoot(site) {
    const [zone, x, y, z] = site;
    if (zone === 'left' || zone === 'right') {
      const left = zone === 'left';
      root.copy(left ? leftShoulder : rightShoulder).lerp(left ? hoofLeft : hoofRight, x);
      root.y += y;
      root.z += z;
      return root.applyMatrix4(worker.cow.matrixWorld);
    }
    const anchor = zone === 'head' ? worker.head : worker.cow;
    return root.set(x, y, z).applyMatrix4(anchor.matrixWorld);
  }

  function workEffects(seconds, heat, paid) {
    heatLight.intensity = (4.7 + 1.2 * Math.sin(seconds * 13)) * heat;
    deskLight.intensity = (2.2 + .72 * Math.sin(seconds * 9 + .6)) * heat;
    fireEffect.visible = heat > .02;
    glowPaint.opacity = heat * (.54 + .12 * Math.sin(seconds * 12));
    glow.scale.set(.91 + .09 * heat, .64 + .36 * heat, 1);
    if (fireEffect.visible) {
      worker.cow.updateMatrixWorld(true);
      for (const [i, { site, plume }] of flames.entries()) {
        const [, , , , width, height, opacity] = site;
        const pulse = .68 * Math.sin(seconds * (8.3 + i % 4) + i * 1.59)
          + .32 * Math.sin(seconds * 5.5 + i);
        const jet = height * (.94 + .23 * pulse) * heat;
        plume.position.copy(fireRoot(site));
        plume.position.y += jet * .41;
        plume.scale.set(width * (1 + .19 * pulse) * (.43 + .57 * heat), jet, 1);
        plume.rotation.z = .23 * Math.sin(seconds * 5.7 + i);
        plume.material.uniforms.time.value = seconds;
        plume.material.uniforms.heat.value = Math.min(1, heat * 1.32) * opacity;
      }
      for (const [i, spark] of embers.entries()) {
        const age = (seconds * (.71 + i % 5 * .11) + i * .167) % 1;
        spark.visible = heat > .10;
        spark.position.copy(fireRoot(flameSites[i % flameSites.length]));
        spark.position.x += Math.sin(i * 4.7 + age * 2.1) * (.06 + .43 * age);
        spark.position.y += age * (1.10 + i % 3 * .24) * heat;
        spark.position.z += .08 + .21 * age;
        const sparkSize = (.013 + i % 4 * .007) * (1 - age) * heat;
        spark.scale.set(sparkSize * .62, sparkSize * (2.15 + age), sparkSize * .69);
        spark.rotation.z = .22 + .52 * Math.sin(i + seconds * 2.1);
      }
    }
    for (const [i, piece] of rain.entries()) {
      const age = (seconds * (.68 + i % 4 * .055) + i * .117) % 1;
      piece.visible = paid;
      piece.position.set((i % 7 - 3) * .49 + .23 * Math.sin(age * turn + i), 1.94 - 3.36 * age,
        -.38 + (i % 4) * .30);
      piece.rotation.set(.31 + .48 * Math.sin(age * 9 + i), age * turn * 1.5 + i, i * .76 + age * 3);
      piece.scale.setScalar(paid ? Math.min(1, age * 18, (1 - age) * 13) : 0);
    }
  }

  function draw(state, seconds, effectsOnly = false) {
    const working = state === 'running' || state === 'paused';
    const done = state === 'done';
    const beat = seconds * turn / cycle;
    const clock = (readCycle?.() ?? seconds % 60) || 0;
    const burning = working && clock >= 30 && clock < 40;
    const paid = working && clock >= 40;
    const cooling = paid ? Math.max(0, 1 - (clock - 40) / 20) : 0;
    const heat = burning ? Math.min(1, .52 + (clock - 30) * 1.12) : cooling;
    const finished = done ? THREE.MathUtils.smoothstep(seconds, .22, 1.18) : 0;
    const typingBreak = .65 + .35 * Math.cos(beat * 2 + 1.6);
    const gesture = paid ? Math.max(0, Math.sin(beat - .31)) ** 2 : 0;
    const tapping = beat * 6 + .29 * Math.sin(beat * 2) + .44 * heat * Math.sin(beat * 5);
    const leftTap = working ? Math.max(0, Math.sin(tapping)) * (.09 + .15 * heat) * typingBreak : 0;
    const rightTap = working ? Math.max(0, Math.sin(tapping + 2.7)) * (.093 + .14 * heat) * typingBreak : 0;
    worker.expression(working ? seconds : .24,
      working ? .16 + .10 * Math.sin(beat * 2) + .18 * heat - .29 * gesture : -.05 - .12 * finished,
      working ? .32 + .10 * Math.sin(beat) - .20 * heat : .14 - .18 * finished,
      finished * .16 + .12 * heat, heat);

    hoofLeft.copy(keyLeft);
    hoofLeft.x += .037 * Math.sin(tapping) * Number(working) - .43 * finished;
    hoofLeft.y += leftTap + .08 * finished + .49 * gesture;
    hoofLeft.z -= .16 * finished + .23 * gesture;
    hoofRight.copy(keyRight);
    hoofRight.x -= .12 * finished;
    hoofRight.y += rightTap + .38 * finished;
    hoofRight.z += .05 * Math.cos(tapping + 2) * Number(working) - .17 * finished;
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
    workEffects(seconds, heat, paid);
    const hidden = effectsOnly
      ? scene.children.filter((object) => object !== fireEffect && !object.isLight && object.visible)
      : [];
    for (const object of hidden) object.visible = false;
    render(seconds);
    for (const object of hidden) object.visible = true;
  }

  return { resize, draw, drawFire: (seconds) => draw('running', seconds, true) };
}
