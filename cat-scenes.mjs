import * as THREE from './assets/three-r187.min.mjs';
import { createMascotStage } from './mascot.mjs';
import { contactShadow, floor, furTufts, lightScene, modelParts, paint, texturedPaint, turn, vector } from './scene-parts.mjs';

function makeCat(parent, { oval, profile, mesh, arm, poseArm }) {
  const cream = texturedPaint('#fff1df');
  const apricot = texturedPaint('#ce935e');
  const coat = texturedPaint('#c28b60', (ctx) => {
    ctx.fillStyle = '#f9e9d5';
    ctx.beginPath();
    ctx.ellipse(.253, .53, .148, .46, -.045, 0, turn);
    ctx.fill();
  });
  const face = texturedPaint('#d5a277', (ctx) => {
    ctx.fillStyle = '#f9ecda';
    ctx.beginPath();
    ctx.moveTo(.209, 0);
    ctx.bezierCurveTo(.235, .16, .236, .30, .213, .40);
    ctx.bezierCurveTo(.18, .51, .117, .53, .080, .47);
    ctx.bezierCurveTo(.067, .65, .052, .84, .064, 1);
    ctx.lineTo(.458, 1);
    ctx.bezierCurveTo(.454, .84, .435, .62, .422, .47);
    ctx.bezierCurveTo(.373, .56, .329, .51, .290, .39);
    ctx.bezierCurveTo(.266, .29, .283, .13, .287, 0);
    ctx.fill();
    ctx.strokeStyle = '#9c653f65';
    ctx.lineWidth = .009;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const edge = .25 + side * (.055 + .028 * i);
        ctx.beginPath();
        ctx.moveTo(edge, .18 + i * .024);
        ctx.quadraticCurveTo(edge + side * .021, .29, edge + side * .010, .37 + i * .022);
        ctx.stroke();
      }
    }
  });
  const rosy = paint(0xf1adad, .68);
  const rose = new THREE.MeshPhysicalMaterial({
    color: 0xb96b7a, roughness: .39, clearcoat: .49, clearcoatRoughness: .45,
  });
  const ink = paint(0x5a353a);
  const iris = texturedPaint('#70553b', (ctx) => {
    ctx.fillStyle = '#a4854e';
    ctx.fillRect(.11, .31, .30, .41);
    for (let i = 0; i < 47; i++) {
      const x = .12 + i * .006;
      ctx.fillStyle = i % 3 ? '#6a57338f' : '#d0ad7490';
      ctx.fillRect(x, .31 + Math.sin(i) * .16, .004, .38);
    }
  }, 'skin', .28);
  const dark = new THREE.MeshPhysicalMaterial({ color: 0x221421, roughness: .16, clearcoat: .85 });
  const pearl = new THREE.MeshBasicMaterial({ color: 0xfff9ed });
  const cat = new THREE.Group();
  parent.add(cat);
  const body = oval(cat, coat, 0, -.37, -.04, .442, .57, .377);
  oval(cat, coat, .263, -.56, -.033, .207, .275, .247);

  const head = new THREE.Group();
  head.position.set(0, .385, .045);
  cat.add(head);
  const headShape = new THREE.SphereGeometry(1, 56, 38);
  const headVertices = headShape.attributes.position;
  for (let i = 0; i < headVertices.count; i++) {
    const x = headVertices.getX(i);
    const y = headVertices.getY(i);
    const z = headVertices.getZ(i);
    const cheek = Math.exp(-((Math.abs(x) - .33) ** 2 * 11 + (y + .30) ** 2 * 12));
    const orbit = Math.exp(-((Math.abs(x) - .46) ** 2 * 25 + (y - .18) ** 2 * 27));
    headVertices.setX(i, x * (1.04 - .075 * y - .074 * y ** 2));
    headVertices.setZ(i, z * (1 - .13 * y) + Math.max(0, z) ** 3 * (.31 * cheek - .17 * orbit));
  }
  headShape.computeVertexNormals();
  const skull = mesh(head, headShape, face, 0, .014, .049);
  skull.scale.set(.551, .463, .389);
  furTufts(skull, ({x, y, z}) => (Math.abs(x) > .60 && z < .69) || (y > .45 && z < .52) || z < -.07, 1800, .073);
  furTufts(body, ({x, y, z}) => Math.abs(x) > .60 || z < .33 || y > .30, 1150, .041);
  const cheeks = [];
  const ears = [];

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
    ears.push(earGroup);
    profile(earGroup, apricot, ear, 0, 0, 0, .086, .037);
    profile(earGroup, rosy, ear, .009, -.028, .055, .012, .018).scale.set(.68, .65, 1);

    const eye = new THREE.Group();
    eye.position.set(side * .243, .096, .363);
    eye.rotation.y = side * .31;
    head.add(eye);
    oval(eye, ink, 0, 0, -.015, .133, .120, .040);
    oval(eye, iris, 0, -.005, .004, .116, .108, .052);
    const pupil = oval(eye, dark, -.006, .008, .037, .082, .090, .039);
    oval(eye, pearl, -.021, .053, .066, .023, .024, .010);
    oval(eye, pearl, .044, -.021, .071, .010, .012, .006);
    const eyelid = oval(head, ink, side * .245, .082, .433, .109, .012, .010);
    eyelid.rotation.z = .12 * side;
    eyes.push({ eye, eyelid, pupil });

    const cheek = oval(head, cream, side * .127, -.151, .437, .131, .080, .071);
    cheek.rotation.z = side * .11;
    cheeks.push(cheek);
    for (let index = 0; index < 6; index++) {
      const pin = .23 + (index % 2) * .032;
      oval(head, rose, side * pin, -.111 - index * .021, .485 - (index % 2) * .024, .009, .008, .004);
      const whisker = oval(head, pearl, side * (.399 + .018 * index), -.103 - index * .026, .409,
        .230 - index * .016, .0035, .004);
      whisker.rotation.set(0, side * .19, side * (.27 - .175 * index));
    }
  }

  const noseShape = new THREE.SphereGeometry(1, 32, 24);
  const nosePoints = noseShape.attributes.position;
  for (let i = 0; i < nosePoints.count; i++) {
    const y = nosePoints.getY(i);
    nosePoints.setX(i, nosePoints.getX(i) * (.76 + .36 * y));
  }
  noseShape.computeVertexNormals();
  mesh(head, noseShape, rose, 0, -.058, .497).scale.set(.127, .070, .071);
  for (const x of [-.053, .053]) {
    oval(head, ink, x, -.070, .554, .025, .012, .010).rotation.z = Math.sign(x) * -.14;
  }
  oval(head, rosy, -.022, -.024, .551, .047, .012, .005);
  oval(head, ink, 0, -.129, .509, .008, .041, .010);
  const mouth = oval(head, ink, 0, -.215, .489, .108, .022, .027);
  const tongue = oval(head, rosy, 0, -.247, .503, .058, .019, .014);
  const tailShape = new THREE.SphereGeometry(1, 40, 28);
  const tailVertices = tailShape.attributes.position;
  for (let i = 0; i < tailVertices.count; i++) {
    const t = (tailVertices.getX(i) + 1) / 2;
    tailVertices.setXYZ(i, t * .59, tailVertices.getY(i) * .106 + t * t * .43,
      tailVertices.getZ(i) * .102 + Math.sin(t * Math.PI) * .08);
  }
  tailShape.computeVertexNormals();
  const tail = mesh(cat, tailShape, apricot, .25, -.69, -.18);

  const paws = [-1, 1].map(() => ({
    arm: arm(cat, apricot),
    paw: new THREE.Group(),
  }));

  for (const { paw } of paws) {
    cat.add(paw);
    oval(paw, cream, 0, 0, 0, .130, .087, .119);
    for (const x of [-.066, 0, .066]) oval(paw, cream, x, -.014, .074, .044, .054, .052);
  }

  function reach(index, shoulder, target) {
    const { arm, paw } = paws[index];
    poseArm(arm, shoulder, target, index ? .070 : -.070, .107);
    paw.position.copy(target);
    paw.rotation.z = (target.y - shoulder.y) * (index ? -.24 : .24);
  }

  function expression(seconds, pitch, yaw, earLift = 0, eyesClosed = false) {
    const pulse = Math.sin(seconds * turn / 3.2);
    head.rotation.set(pitch, yaw, pulse * .025);
    const blink = Math.max(0, 1 - Math.abs(seconds % 3.2 - 2.38) / .11);
    for (const { eye, eyelid, pupil } of eyes) {
      eye.visible = !eyesClosed;
      eye.scale.y = 1 - .91 * blink;
      eyelid.visible = eyesClosed;
      pupil.position.x = -.006 + .013 * Math.sin(seconds * 2.63 + yaw * 2);
      pupil.scale.x = .082 + .009 * pulse;
    }
    body.scale.y = .57 + .012 * pulse;
    tail.rotation.set(.05 * pulse, .16 * pulse, .16 + pulse * (.095 + earLift));
    for (const [index, ear] of ears.entries()) {
      ear.rotation.z = (index ? -1 : 1) * (.36 + .06 * pulse + earLift * .3);
      ear.rotation.x = .13 + .08 * Math.sin(seconds * 4.1 + index);
    }
  }

  function chew(amount) {
    mouth.position.z = .489 + .028 * amount;
    mouth.scale.y = .022 + .073 * amount;
    mouth.scale.x = .108 - .023 * amount;
    tongue.visible = amount > .32;
    tongue.position.z = mouth.position.z + .024;
    cheeks[0].scale.y = .080 + .014 * amount;
    cheeks[1].scale.y = .080 + .009 * amount;
  }

  return { cat, reach, expression, chew };
}

function createTableScene(canvas, eating) {
  const { scene, resize, render } = createMascotStage(canvas, -1.3, true);
  lightScene(scene, eating ? 0xffd092 : 0x9ef4ff);
  const parts = modelParts();
  const { oval, box, cylinder, mesh } = parts;
  floor(scene, parts, eating ? 0xe6a879 : 0x67a9c3, eating ? 0xa96359 : 0x426c9a);
  const ivory = paint(0xfff0cf);
  const wood = texturedPaint(eating ? '#cb955d' : '#97bebb', null, 'wood', .48);
  const frame = paint(eating ? 0xb06c50 : 0x548ea9);
  const napkin = texturedPaint(eating ? '#729d86' : '#d5a66b', null, 'fabric');
  contactShadow(scene, 0, -1.652, .27, 3.11, 1.48);
  for (const x of [-1.04, 1.04]) {
    box(scene, frame, x, -1.22, .26, .16, .82, .57, .055);
  }
  box(scene, frame, 0, -.78, .29, 2.64, .13, 1.31, .095);
  box(scene, wood, 0, -.686, .29, 2.66, .10, 1.33, .095);
  box(scene, napkin, .88, -.623, .48, .48, .019, .35, .018).rotation.y = -.25;
  cylinder(scene, ivory, -.09, -.617, .70, eating ? .64 : .34, eating ? .59 : .30, .040);
  cylinder(scene, paint(eating ? 0xffdeac : 0x99c4bc), -.09, -.593, .70,
    eating ? .52 : .27, eating ? .52 : .27, .014);

  const stool = paint(eating ? 0x967045 : 0x689296);
  const cushion = texturedPaint(eating ? '#809a75' : '#d6ad6e', null, 'fabric', .83);
  cylinder(scene, stool, -.18, -1.196, -.044, .072, .095, .93);
  cylinder(scene, stool, -.18, -1.607, -.044, .34, .39, .065);
  cylinder(scene, cushion, -.18, -.788, -.044, .47, .43, .116);
  const diner = makeCat(scene, parts);
  diner.cat.position.set(-.18, .40, .035);
  diner.cat.scale.setScalar(1.25);
  contactShadow(scene, -.09, -.582, .70, eating ? 1.20 : .60, .60);
  const food = new THREE.Group();
  scene.add(food);
  const drops = [];
  const ice = [];
  let water;
  if (eating) {
    const crust = texturedPaint('#d8863d', (ctx) => {
      for (let i = 1; i <= 700; i++) {
        const x = (i * .6180339) % 1;
        const y = (i * .4917) % 1;
        ctx.fillStyle = i % 3 ? '#8b482b7c' : '#ffdbab88';
        ctx.beginPath();
        ctx.ellipse(x, y, .001 + .0016 * (i % 3), .0018 + .0012 * (i % 4), 0, 0, turn);
        ctx.fill();
      }
    }, 'wood');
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
      oval(food, crumb, x, .260 - .36 * x ** 2, .062, .086, .012, .11).rotation.y = -.58;
      oval(food, toast, x + .021, .266 - .36 * x ** 2, .040, .064, .006, .047).rotation.y = -.61;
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
    const iceGlass = new THREE.MeshPhysicalMaterial({
      color: 0xd4f8ff, roughness: .24, clearcoat: .83, transparent: true, opacity: .62, depthWrite: false,
    });
    mesh(food, new THREE.CylinderGeometry(.258, .186, .53, 40, 1, true), wall, 0, .267, 0);
    cylinder(food, glassBase, 0, .025, 0, .188, .185, .05);
    water = cylinder(food, aqua, 0, .177, 0, .226, .186, .302);
    for (const x of [-.092, .082]) {
      ice.push(box(food, iceGlass, x, .314, x * .51, .147, .111, .119, .025));
    }
    oval(food, ivory, .175, .311, .151, .011, .102, .011).rotation.z = -.14;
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
    const chewing = active && eating
      ? THREE.MathUtils.smoothstep(phase, .84, 1.13) * (1 - THREE.MathUtils.smoothstep(phase, 2.4, 3.15)) : 0;
    const bite = (.46 + .41 * Math.cos(phase * 21)) * chewing;
    const sip = eating ? 0 : Math.sin(phase * 12) * lift;
    const anticipation = THREE.MathUtils.smoothstep(phase, .05, .26)
      * (1 - THREE.MathUtils.smoothstep(phase, .26, .70));
    const reach = .069 * lift + .036 * bite;
    diner.cat.position.set(-.18 - .042 * Math.sin(phase * 12) * chewing,
      .40 - .073 * anticipation + .023 * bite + .06 * cheer, .035 + reach);
    diner.cat.rotation.set(.12 * lift - .10 * cheer, .10 * lift, .050 * Math.sin(phase * 5.4) * (chewing + lift));
    diner.expression(seconds, eating ? .09 * lift + .15 * bite - .19 * cheer : -.32 * lift - .16 * cheer + .083 * sip,
      -.04 + .10 * lift + .075 * Math.sin(phase * 2), .13 * cheer,
      !eating && lift > .83);
    diner.chew(eating ? bite + .28 * cheer : .17 * lift + .67 * cheer);

    food.position.set(-.09 + (eating ? -.06 : .133) * lift,
      (eating ? -.408 : -.584) + (eating ? .96 : .807) * lift + .042 * bite - .018 * sip,
      .70 + (eating ? .075 : .25) * lift);
    food.rotation.set((eating ? -.14 : -.83) * lift + .05 * sip, eating ? -.12 + .09 * lift : 0,
      eating ? .07 * lift + .035 * bite : -.14 * lift);
    food.scale.setScalar(eating ? 1 - .09 * chewing : 1);
    food.visible = !eating || !done;
    if (water) {
      water.scale.y = 1 - .24 * cheer - .17 * lift;
      water.position.y = .03 + .149 * water.scale.y;
      water.rotation.z = .16 * lift * Math.sin(phase * 7);
      for (const [index, cube] of ice.entries()) {
        cube.position.y = .09 + .235 * water.scale.y + .016 * Math.sin(phase * 6 + index);
        cube.rotation.set(phase * .38 + index, .30, phase * .12);
      }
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
    render(seconds);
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
  const { scene, resize, render } = createMascotStage(canvas, -2.3, true);
  lightScene(scene, 0xbfa3ff);
  const parts = modelParts();
  const { oval, box, cylinder } = parts;
  floor(scene, parts, 0xa58ad3, 0x574887, 1.02);

  const dark = paint(0x5d477f);
  const wood = paint(0x93679c);
  const cream = paint(0xeee2ff);
  const mint = texturedPaint('#4b8991', null, 'fabric');
  const seam = texturedPaint('#94bbb6', null, 'fabric');
  const gold = paint(0xffdf96);
  const lilac = texturedPaint('#a78cc9', null, 'fabric');

  contactShadow(scene, .14, -1.653, .24, 3.62, 1.67);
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
  for (const x of [-.36, .05, .46]) {
    oval(blanket, seam, x, .015, .407, .012, .243, .012).rotation.z = -.14;
    for (const y of [-.174, -.064, .051, .165]) {
      const knot = oval(blanket, cream, x + .09 + y * .09, y, .409, .019, .014, .009);
      knot.rotation.z = -.27;
    }
  }
  for (const x of [-.43, -.17, .09, .35, .57]) {
    oval(blanket, seam, x, .29, .11, .010, .021, .243).rotation.y = -.09;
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
    const stretch = waking ? Math.sin(Math.PI * THREE.MathUtils.smoothstep(seconds, .25, 1.46)) : 0;
    const tuckingIn = asleep ? 1 - THREE.MathUtils.smoothstep(seconds, .05, .75) : 0;
    const awake = waking ? THREE.MathUtils.smoothstep(seconds, .12, 1.08)
      : state === 'ready' ? .28 : .28 * tuckingIn;
    sleeper.cat.position.set(-.43 - .12 * awake, -.20 + .45 * awake + (asleep ? breath * .035 : 0), .39);
    sleeper.cat.rotation.y = .07 + .045 * breath * Number(asleep) - .19 * stretch;
    sleeper.cat.rotation.z = 1.08 - .99 * awake - .11 * stretch;
    sleeper.expression(seconds, awake * -.09, -.10, .07 * awake, asleep || (waking && awake < .28));
    sleeper.chew(asleep ? .49 + .29 * breath : .22 * awake + .76 * stretch);
    leftHoof.y = -.56 + .17 * stretch + .035 * breath * Number(asleep);
    sleeper.reach(0, leftShoulder, leftHoof);
    rightHoof.set(.38 + .16 * awake, -.51 + .61 * awake + .32 * stretch, .28);
    sleeper.reach(1, rightShoulder, rightHoof);

    blanket.position.y = -.32 + (asleep ? .031 * breath : -.08 * awake);
    blanket.rotation.z = -.03 - .08 * awake + .021 * breath * Number(asleep);
    blanket.scale.y = 1 + .038 * breath * Number(asleep);
    light.emissiveIntensity = .20 + .65 * awake;
    for (const [index, dream] of dreams.entries()) {
      const age = (seconds / 3.6 + index / dreams.length) % 1;
      dream.visible = asleep;
      dream.position.set(-1.02 + age * .60, .49 + age * .93, .53);
      dream.rotation.z = -.22 + .45 * age;
      dream.scale.setScalar(Math.sin(age * Math.PI) * (.64 + .47 * age));
    }
    render(seconds);
  }

  return { resize, draw };
}

export function createChantScene(canvas, beatSeconds) {
  const { scene, resize, render } = createMascotStage(canvas, -1.2, true);
  const parts = modelParts();
  const { oval, box, cylinder } = parts;
  lightScene(scene, 0xffcb94);
  floor(scene, parts, 0x947453, 0x684337);

  const rosewood = texturedPaint('#663b2c', null, 'wood', .43);
  const lacquer = texturedPaint('#9a593d', null, 'wood', .36);
  const amber = texturedPaint('#be7d4b', (ctx) => {
    ctx.lineWidth = .006;
    ctx.strokeStyle = '#7a472b52';
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i / 12);
      ctx.bezierCurveTo(.2, i / 12 - .13, .6, i / 12 + .1, 1, i / 12);
      ctx.stroke();
    }
  }, 'wood', .39);
  const gold = paint(0xefcb87, .39);
  const paper = paint(0xffe8be, .66);
  const jade = paint(0x688d75);
  const bench = paint(0x87533a);

  contactShadow(scene, .10, -1.652, .25, 3.12, 1.38);
  for (const x of [-.96, .96]) {
    box(scene, bench, x, -1.19, .32, .19, .88, .50, .04);
  }
  box(scene, rosewood, 0, -.771, .37, 2.56, .16, 1.15, .075);
  box(scene, lacquer, 0, -.660, .37, 2.65, .11, 1.20, .080);
  box(scene, gold, 0, -.737, .957, 2.27, .026, .015, .009);

  const stool = texturedPaint('#6d8b75', null, 'fabric');
  cylinder(scene, rosewood, -.32, -1.201, -.091, .076, .099, .87);
  cylinder(scene, rosewood, -.32, -1.607, -.091, .32, .36, .065);
  cylinder(scene, stool, -.32, -.760, -.091, .46, .43, .114);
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
      box(cover, gold, side * .006, .125 - line * .077, .081, .29 - .022 * line, .012, .009);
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
  const leftShoulder = vector(-.33, -.25, .14);
  const grip = new THREE.Vector3();

  function draw(state, seconds) {
    const active = state === 'running' || state === 'paused';
    const finished = state === 'done' ? 1 - Math.exp(-6 * seconds) : 0;
    const phase = seconds % beatSeconds / beatSeconds;
    const lift = active
      ? THREE.MathUtils.smoothstep(phase, .02, .44) * (1 - THREE.MathUtils.smoothstep(phase, .67, 1))
      : .79;
    const rebound = active ? Math.sin(phase * 27) * Math.exp(-phase * 15) : 0;
    mallet.rotation.z = -Math.PI / 2 + lift * 1.06 + rebound * .19 - finished * .52;
    mallet.position.y = -.12 + .12 * lift - .062 * rebound - .16 * finished;
    cat.cat.rotation.z = -.035 * lift + .039 * rebound;
    cat.cat.position.y = .40 + .024 * lift - .036 * rebound;
    cat.reach(1, shoulder, cat.cat.worldToLocal(grip.copy(mallet.position)));
    cat.reach(0, leftShoulder, cat.cat.worldToLocal(grip.set(-.54 - .04 * lift, -.36 + .035 * lift, .65)));
    cat.expression(seconds, .09 + .11 * lift + .08 * rebound + .18 * finished, .12 + .09 * lift);
    cat.chew(active ? .35 + .34 * lift : 0);
    lotusCenter.scale.y = .073 + .021 * finished;
    block.scale.setScalar(1 + (active ? .009 * (1 - lift) : 0));
    render(seconds);
  }

  return { resize, draw };
}
