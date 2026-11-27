import * as THREE from './assets/three-r187.min.mjs';
import { createMascotStage } from './mascot.mjs';
import { floor, lightScene, modelParts, paint, turn, vector } from './scene-parts.mjs';

function makeCat(parent, { oval, profile, pointLimb }) {
  const cream = paint(0xfff1dc, .75);
  const apricot = paint(0xe4b180, .76);
  const ginger = paint(0xc99165, .72);
  const rosy = paint(0xf1adad, .68);
  const rose = paint(0xcb7887, .57);
  const ink = paint(0x5a353a);
  const iris = paint(0x815c46, .38);
  const dark = new THREE.MeshBasicMaterial({ color: 0x241922 });
  const pearl = new THREE.MeshBasicMaterial({ color: 0xfff9ed });
  const cat = new THREE.Group();
  parent.add(cat);
  oval(cat, apricot, 0, -.37, -.055, .43, .57, .338);
  oval(cat, cream, -.045, -.33, .196, .324, .46, .182);
  oval(cat, ginger, .317, -.58, .021, .171, .24, .22);

  const head = new THREE.Group();
  head.position.set(0, .385, .045);
  cat.add(head);
  oval(head, apricot, 0, .013, 0, .554, .451, .374);
  oval(head, cream, 0, -.084, .124, .511, .338, .312);
  oval(head, cream, 0, .193, .318, .144, .228, .056).rotation.z = -.11;

  const eyes = [];
  for (const side of [-1, 1]) {
    const ear = new THREE.Shape();
    ear.moveTo(-.15, -.10);
    ear.quadraticCurveTo(-.13, .08, -.01, .18);
    ear.quadraticCurveTo(.064, .244, .085, .151);
    ear.quadraticCurveTo(.177, -.005, .131, -.10);
    ear.quadraticCurveTo(0, -.16, -.15, -.10);
    const earGroup = new THREE.Group();
    earGroup.position.set(side * .385, .27, -.008);
    earGroup.rotation.set(.12, side * -.30, side * -.36);
    head.add(earGroup);
    profile(earGroup, apricot, ear, 0, 0, 0, .086, .037);
    profile(earGroup, rosy, ear, .009, -.028, .055, .012, .018).scale.set(.68, .65, 1);

    const patch = oval(head, apricot, side * .276, .147, .299, .180, .134, .077);
    patch.rotation.z = -.18 * side;
    const eye = new THREE.Group();
    eye.position.set(side * .248, .096, .355);
    eye.rotation.y = side * .31;
    head.add(eye);
    oval(eye, iris, 0, 0, 0, .115, .126, .063);
    oval(eye, dark, .003, .010, .046, .091, .102, .038);
    oval(eye, pearl, -.021, .054, .078, .024, .027, .010);
    oval(eye, pearl, .044, -.021, .079, .010, .012, .006);
    const eyelid = oval(head, ink, side * .245, .082, .417, .103, .012, .010);
    eyelid.rotation.z = .12 * side;
    eyes.push({ eye, eyelid });

    oval(head, cream, side * .182, -.124, .347, .227, .146, .155);
    for (let index = 0; index < 3; index++) {
      const whisker = oval(head, pearl, side * (.436 + .016 * index), -.122 - index * .040, .389,
        .229, .008, .010);
      whisker.rotation.set(0, side * .10, side * (.18 - .20 * index));
    }
  }

  const nose = new THREE.Shape();
  nose.moveTo(-.11, .025);
  nose.bezierCurveTo(-.138, .093, .133, .093, .11, .025);
  nose.quadraticCurveTo(.06, -.026, .025, -.068);
  nose.quadraticCurveTo(0, -.092, -.025, -.068);
  nose.quadraticCurveTo(-.06, -.026, -.11, .025);
  profile(head, rose, nose, 0, -.034, .494, .040, .030);
  oval(head, rosy, -.023, .021, .544, .066, .015, .011);
  oval(head, ink, 0, -.12, .49, .012, .044, .013);
  const mouth = oval(head, ink, 0, -.220, .466, .123, .026, .027);
  const tongue = oval(head, rosy, 0, -.247, .485, .065, .021, .014);
  const tail = oval(cat, apricot, .51, -.68, -.17, .36, .115, .106);
  const tailTip = oval(cat, ginger, .76, -.57, -.171, .15, .11, .101);
  tailTip.rotation.z = .89;

  const paws = [-1, 1].map(() => ({
    arm: oval(cat, apricot, 0, 0, 0, 1, 1, 1),
    paw: oval(cat, cream, 0, 0, 0, .137, .091, .115),
  }));

  function reach(index, shoulder, target) {
    pointLimb(paws[index].arm, shoulder, target, .096);
    paws[index].paw.position.copy(target);
  }

  function expression(seconds, pitch, yaw, earLift = 0, eyesClosed = false) {
    const pulse = Math.sin(seconds * turn / 3.2);
    head.rotation.set(pitch, yaw, pulse * .025);
    const blink = Math.max(0, 1 - Math.abs(seconds % 3.2 - 2.38) / .11);
    for (const { eye, eyelid } of eyes) {
      eye.visible = !eyesClosed;
      eye.scale.y = 1 - .91 * blink;
      eyelid.visible = eyesClosed;
    }
    tail.rotation.z = .46 + pulse * (.045 + earLift);
    tailTip.position.y = -.57 + pulse * (.026 + earLift * .18);
  }

  function chew(amount) {
    mouth.position.z = .466 + .020 * amount;
    mouth.scale.y = .026 + .074 * amount;
    mouth.scale.x = .123 - .023 * amount;
    tongue.visible = amount > .32;
    tongue.position.z = mouth.position.z + .024;
  }

  return { cat, reach, expression, chew };
}

function createTableScene(canvas, eating) {
  const { scene, resize, render } = createMascotStage(canvas, -1.3);
  lightScene(scene, eating ? 0xffd092 : 0x9ef4ff);
  const parts = modelParts();
  const { oval, box, cylinder, mesh } = parts;
  floor(scene, parts, eating ? 0xe6a879 : 0x67a9c3, eating ? 0xa96359 : 0x426c9a);
  const ivory = paint(0xfff0cf);
  const wood = paint(eating ? 0xecb27c : 0xbbddd7);
  const frame = paint(eating ? 0xb06c50 : 0x548ea9);
  const napkin = paint(eating ? 0x78a688 : 0xf4bf83);
  for (const x of [-1.04, 1.04]) {
    box(scene, frame, x, -1.22, .26, .16, .82, .57, .055);
  }
  box(scene, frame, 0, -.78, .29, 2.64, .13, 1.31, .095);
  box(scene, wood, 0, -.686, .29, 2.66, .10, 1.33, .095);
  box(scene, napkin, .88, -.623, .48, .48, .019, .35, .018).rotation.y = -.25;
  cylinder(scene, ivory, -.09, -.617, .70, eating ? .64 : .34, eating ? .59 : .30, .040);
  cylinder(scene, paint(eating ? 0xffdeac : 0x99c4bc), -.09, -.593, .70,
    eating ? .52 : .27, eating ? .52 : .27, .014);

  const diner = makeCat(scene, parts);
  diner.cat.position.set(-.18, .40, .035);
  diner.cat.scale.setScalar(1.25);
  const food = new THREE.Group();
  scene.add(food);
  const drops = [];
  let water;
  if (eating) {
    const crust = paint(0xe69a46, .66);
    const toast = paint(0xac5534, .70);
    const crumb = paint(0xf9ca73, .74);
    const meat = paint(0xc25946);
    const cucumber = paint(0xb3cc66);
    const lettuce = paint(0x7baa45);
    oval(food, toast, 0, -.044, 0, .586, .163, .236);
    oval(food, crumb, 0, -.003, .035, .570, .130, .232);
    oval(food, meat, .01, .024, .092, .516, .080, .178);
    for (let i = 0; i < 7; i++) {
      oval(food, i % 2 ? lettuce : cucumber, (i - 3) * .142, .045, .214, .108, .046, .085)
        .rotation.z = .36 * Math.sin(i);
    }
    oval(food, crust, 0, .124, -.018, .603, .154, .246);
    for (const x of [-.27, -.095, .09, .28]) {
      oval(food, crumb, x, .248 - .21 * x ** 2, .091, .085, .016, .105).rotation.y = -.53;
    }
    for (let i = 0; i < 5; i++) {
      drops.push(oval(scene, i % 2 ? crust : crumb, 0, 0, 0, .033, .031, .033));
    }
  } else {
    const wall = new THREE.MeshPhysicalMaterial({
      color: 0xc4ebf7, roughness: .23, transparent: true, opacity: .28,
      side: THREE.DoubleSide, depthWrite: false, clearcoat: .64,
    });
    const aqua = new THREE.MeshPhysicalMaterial({
      color: 0x73c9ec, roughness: .27, transparent: true, opacity: .72,
    });
    const glassBase = paint(0xbfdeed, .26);
    mesh(food, new THREE.CylinderGeometry(.258, .186, .53, 40, 1, true), wall, 0, .267, 0);
    cylinder(food, glassBase, 0, .025, 0, .188, .185, .05);
    water = cylinder(food, aqua, 0, .177, 0, .226, .186, .302);
    const rimShape = new THREE.Shape();
    rimShape.absarc(0, 0, .259, 0, turn, false);
    const hole = new THREE.Shape();
    hole.absarc(0, 0, .236, 0, turn, true);
    rimShape.holes.push(hole);
    parts.profile(food, glassBase, rimShape, 0, .525, 0, .019, .004).rotation.x = -Math.PI / 2;
    oval(food, ivory, -.171, .276, .142, .018, .138, .014).rotation.z = .16;
    for (let i = 0; i < 5; i++) {
      drops.push(oval(scene, aqua, 0, 0, 0, .032, .047, .032));
    }
  }

  const shoulderLeft = vector(-.34, -.30, .17);
  const shoulderRight = vector(.33, -.30, .17);
  const gripLeft = new THREE.Vector3();
  const gripRight = new THREE.Vector3();

  function draw(state, seconds) {
    const active = state === 'running' || state === 'paused';
    const done = state === 'done';
    const phase = active ? seconds % 3.2 : 0;
    const lift = THREE.MathUtils.smoothstep(phase, .20, .95)
      * (1 - THREE.MathUtils.smoothstep(phase, 1.90, 2.80));
    const cheer = done ? THREE.MathUtils.smoothstep(seconds, .08, .66) : 0;
    diner.expression(seconds, eating ? .08 * lift - .13 * cheer : -.17 * lift - .12 * cheer,
      -.04 + .10 * lift, .13 * cheer);
    diner.chew(eating ? (.65 + .35 * Math.cos(phase * 19)) * lift : .18 * lift + .67 * cheer);

    food.position.set(-.09 + (eating ? -.06 : .133) * lift,
      (eating ? -.408 : -.584) + (eating ? .98 : .806) * lift,
      .70 + (eating ? .075 : .25) * lift);
    food.rotation.set((eating ? -.13 : -.66) * lift, eating ? -.12 : 0, eating ? .08 * lift : -.14 * lift);
    food.visible = !eating || !done;
    if (water) {
      water.scale.y = 1 - .24 * cheer - .17 * lift;
      water.position.y = .03 + .149 * water.scale.y;
    }

    food.updateMatrix();
    gripLeft.set(eating ? -.43 : -.19, eating ? -.04 : .19, .12).applyMatrix4(food.matrix);
    gripRight.set(eating ? .43 : .2, eating ? -.04 : .19, .12).applyMatrix4(food.matrix);
    const rest = 1 - lift;
    gripLeft.x -= .05 * rest;
    gripRight.x += .09 * rest;
    if (done) {
      gripLeft.set(-.66, -.54 + .17 * cheer, .66);
      gripRight.set(.34, -.54 + .22 * cheer, .66);
    }
    diner.reach(0, shoulderLeft, diner.cat.worldToLocal(gripLeft));
    diner.reach(1, shoulderRight, diner.cat.worldToLocal(gripRight));

    for (const [index, drop] of drops.entries()) {
      const age = (phase * 1.5 + index / drops.length) % 1;
      const celebration = done ? cheer : lift;
      drop.visible = celebration > .20;
      drop.position.set(-.18 + (index - 2) * (.11 + .1 * age) + (eating ? -.21 : .26),
        .58 + (eating ? -.43 * age : .42 * age) + .21 * cheer, .85 + .15 * age);
      drop.scale.setScalar(.035 * (1 - .60 * age) * celebration);
    }
    render();
  }

  return { resize, draw };
}

export function createEatScene(canvas) {
  return createTableScene(canvas, true);
}

export function createDrinkScene(canvas) {
  return createTableScene(canvas, false);
}

export function createSleepScene(canvas) {
  const { scene, resize, render } = createMascotStage(canvas, -2.3);
  lightScene(scene, 0xbfa3ff);
  const parts = modelParts();
  const { oval, box, cylinder } = parts;
  floor(scene, parts, 0xa58ad3, 0x574887, 1.02);

  const dark = paint(0x5d477f);
  const wood = paint(0x93679c);
  const cream = paint(0xeee2ff);
  const mint = paint(0x6dadb4);
  const seam = paint(0xa6d0d0);
  const gold = paint(0xffdf96);
  const lilac = paint(0xd8bcfa);

  box(scene, dark, .02, -.91, .29, 2.83, .32, 1.37, .12);
  box(scene, wood, -1.33, -.44, .20, .20, 1.12, 1.43, .09);
  for (const x of [-1.25, 1.22]) {
    box(scene, dark, x, -1.29, .54, .21, .62, .24);
  }
  box(scene, cream, .04, -.663, .29, 2.73, .23, 1.33, .10);
  const pillow = box(scene, lilac, -.79, -.399, .39, .94, .36, .87, .18);
  pillow.rotation.z = .09;
  box(scene, wood, 1.49, -.98, -.38, .48, .99, .46, .07);
  box(scene, dark, 1.49, -.47, -.38, .52, .09, .50, .055);
  cylinder(scene, gold, 1.49, -.37, -.38, .13, .15, .08);
  cylinder(scene, gold, 1.49, -.196, -.38, .035, .035, .29);
  const light = new THREE.MeshStandardMaterial({ color: 0xffe0a1, emissive: 0xe0a44e, roughness: .53 });
  cylinder(scene, light, 1.49, -.015, -.38, .19, .27, .26);

  const sleeper = makeCat(scene, parts);
  sleeper.cat.scale.setScalar(1.04);
  const blanket = new THREE.Group();
  scene.add(blanket);
  blanket.position.set(.56, -.32, .65);
  box(blanket, mint, 0, 0, 0, 1.57, .61, .74, .205).rotation.z = -.035;
  box(blanket, seam, -.59, .023, .369, .19, .55, .021, .066).rotation.z = -.06;
  for (const [x, y] of [[-.22, .11], [.10, -.10], [.46, .14], [.51, -.095]]) {
    oval(blanket, cream, x, y, .374, .048, .047, .014);
  }

  const dreams = Array.from({ length: 3 }, () => {
    const letter = new THREE.Group();
    scene.add(letter);
    box(letter, gold, 0, .108, 0, .22, .042, .048, .021);
    box(letter, gold, 0, -.108, 0, .22, .042, .048, .021);
    box(letter, gold, 0, 0, 0, .044, .29, .045, .022).rotation.z = -.69;
    return letter;
  });
  const leftShoulder = vector(-.32, -.25, .15);
  const rightShoulder = vector(.34, -.25, .18);
  const leftHoof = vector(-.46, -.56, .19);
  const rightHoof = new THREE.Vector3();

  function draw(state, seconds) {
    const asleep = state === 'running' || state === 'paused';
    const waking = state === 'done';
    const breath = Math.sin(seconds * turn / 3.6);
    const awake = waking ? THREE.MathUtils.smoothstep(seconds, .12, 1.08)
      : state === 'ready' ? .28 : 0;
    sleeper.cat.position.set(-.43 - .12 * awake, -.20 + .45 * awake + (asleep ? breath * .035 : 0), .39);
    sleeper.cat.rotation.z = 1.08 - .99 * awake;
    sleeper.expression(seconds, awake * -.09, -.10, .07 * awake, asleep || (waking && awake < .28));
    sleeper.chew(asleep ? .58 + .35 * breath : .36 * awake);
    sleeper.reach(0, leftShoulder, leftHoof);
    rightHoof.set(.38 + .16 * awake, -.51 + .61 * awake, .28);
    sleeper.reach(1, rightShoulder, rightHoof);

    blanket.position.y = -.32 + (asleep ? .031 * breath : -.08 * awake);
    blanket.rotation.z = -.03 - .08 * awake;
    light.emissiveIntensity = .20 + .65 * awake;
    for (const [index, dream] of dreams.entries()) {
      const age = (seconds / 3.6 + index / dreams.length) % 1;
      dream.visible = asleep;
      dream.position.set(-1.02 + age * .60, .49 + age * .93, .53);
      dream.rotation.z = -.22 + .45 * age;
      dream.scale.setScalar(Math.sin(age * Math.PI) * (.64 + .47 * age));
    }
    render();
  }

  return { resize, draw };
}

export function createChantScene(canvas, beatSeconds) {
  const { scene, resize, render } = createMascotStage(canvas, -1.2);
  const parts = modelParts();
  const { oval, box, cylinder } = parts;
  lightScene(scene, 0xffcb94);
  floor(scene, parts, 0x947453, 0x684337);

  const rosewood = paint(0x784631, .47);
  const lacquer = paint(0xa95e37, .41);
  const amber = paint(0xc88144, .36);
  const gold = paint(0xefcb87, .39);
  const paper = paint(0xffe8be, .66);
  const jade = paint(0x688d75);
  const bench = paint(0x87533a);

  for (const x of [-.96, .96]) {
    box(scene, bench, x, -1.19, .32, .19, .88, .50, .04);
  }
  box(scene, rosewood, 0, -.771, .37, 2.56, .16, 1.15, .075);
  box(scene, lacquer, 0, -.660, .37, 2.65, .11, 1.20, .080);
  box(scene, gold, 0, -.737, .957, 2.27, .026, .015, .009);

  const cat = makeCat(scene, parts);
  cat.cat.position.set(-.32, .40, .015);
  cat.cat.scale.setScalar(1.19);

  const book = new THREE.Group();
  book.position.set(-.65, -.50, .68);
  book.rotation.set(-.91, -.07, -.08);
  scene.add(book);
  box(book, jade, 0, 0, 0, 1.11, .55, .065, .043);
  for (const side of [-1, 1]) {
    const cover = box(book, paper, side * .246, .013, .047, .49, .48, .072, .034);
    cover.rotation.y = side * .14;
    for (let line = 0; line < 4; line++) {
      box(cover, gold, side * .006, .125 - line * .077, .042, .29 - .022 * line, .012, .009);
    }
  }

  const block = new THREE.Group();
  block.position.set(.92, -.385, .78);
  scene.add(block);
  oval(block, jade, 0, -.173, 0, .415, .060, .31);
  oval(block, amber, 0, 0, 0, .347, .185, .261);
  oval(block, rosewood, .008, -.043, .215, .258, .045, .055).rotation.z = -.09;
  oval(block, rosewood, -.104, .039, .245, .033, .031, .018);
  oval(block, gold, -.108, .048, .260, .009, .009, .006);
  oval(block, amber, .308, .019, -.037, .143, .086, .115).rotation.z = .57;
  for (const x of [.035, .12, .20]) {
    oval(block, gold, x, .062 - x * .15, .249 - x * .13, .016, .053, .013).rotation.z = -.29;
  }

  const mallet = new THREE.Group();
  mallet.position.set(.42, -.12, .73);
  scene.add(mallet);
  cylinder(mallet, rosewood, 0, .23, 0, .025, .037, .60);
  oval(mallet, lacquer, 0, .515, 0, .079, .081, .070);

  const lotus = new THREE.Group();
  lotus.position.set(-1.03, -.58, -.06);
  scene.add(lotus);
  cylinder(lotus, rosewood, 0, .018, 0, .21, .24, .066);
  for (let i = 0; i < 7; i++) {
    const angle = i * turn / 7;
    const petal = oval(lotus, paint(0xcd9a9c), Math.cos(angle) * .135, .113, Math.sin(angle) * .135,
      .066, .126, .041);
    petal.rotation.set(Math.sin(angle) * .65, 0, -Math.cos(angle) * .65);
  }
  const lotusCenter = oval(lotus, gold, 0, .111, 0, .104, .073, .104);
  const shoulder = vector(.33, -.25, .14);
  const grip = new THREE.Vector3();
  cat.reach(0, vector(-.33, -.25, .14), cat.cat.worldToLocal(vector(-.53, -.36, .65)));

  function draw(state, seconds) {
    const active = state === 'running' || state === 'paused';
    const finished = state === 'done' ? 1 - Math.exp(-6 * seconds) : 0;
    const lift = active ? Math.sin(Math.PI * (seconds % beatSeconds) / beatSeconds) : .79;
    mallet.rotation.z = -Math.PI / 2 + lift * 1.06 - finished * .52;
    mallet.position.y = -.12 - .18 * finished;
    cat.reach(1, shoulder, cat.cat.worldToLocal(grip.copy(mallet.position)));
    cat.expression(seconds, .09 + .045 * lift + .18 * finished, .12);
    cat.chew(active ? .35 + .34 * lift : 0);
    lotusCenter.scale.y = .073 + .021 * finished;
    block.scale.setScalar(1 + (active ? .009 * (1 - lift) : 0));
    render();
  }

  return { resize, draw };
}
