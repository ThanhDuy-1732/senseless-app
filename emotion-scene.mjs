import * as THREE from './assets/three-r187.min.mjs';
import { createMascotStage } from './mascot.mjs';
import { contactShadow, floor, lightScene, modelParts, paint, texturedPaint, turn, vector } from './scene-parts.mjs';
import { createEmotionTasks } from './emotion-tasks.mjs';

export const animals = ['cat', 'dog', 'cow', 'snake', 'chicken'];
export const emotions = {
  joy: { eyes: .85, brow: -.06, mouth: .17, pitch: -.08, energy: 1 },
  sadness: { eyes: .66, brow: .47, mouth: -.15, pitch: .22, energy: .43 },
  anger: { eyes: .51, brow: -.59, mouth: -.09, pitch: .12, energy: .83 },
  fear: { eyes: 1.20, brow: .38, mouth: 0, pitch: -.07, energy: .61 },
  surprise: { eyes: 1.34, brow: .04, mouth: 0, pitch: -.18, energy: .91 },
  disgust: { eyes: .53, brow: -.26, mouth: -.09, pitch: -.07, energy: .52 },
};
export const emotionCycle = 2.5;

const designs = {
  cat: { coat: '#df8d46', accent: '#9e4c31', iris: 0x986432, head: [0, .40, .19], face: [.73, .56, .52], eye: [.30, .075, .443], mouth: [-.225, .675] },
  dog: { coat: '#bc784d', accent: '#723f32', iris: 0x6e4934, head: [0, .24, .36], face: [.66, .57, .54], eye: [.285, .077, .469], mouth: [-.247, .77] },
  cow: { coat: '#f0dbc3', accent: '#69463e', iris: 0x815537, head: [0, .38, .24], face: [.61, .64, .51], eye: [.28, .128, .454], mouth: [-.345, .759] },
  snake: { coat: '#6fa56b', accent: '#367a65', iris: 0x997544, head: [0, .36, .19], face: [.74, .43, .58], eye: [.38, .111, .474], mouth: [-.135, .731] },
  chicken: { coat: '#ffe5af', accent: '#cd5351', iris: 0x805034, head: [0, .28, .16], face: [.53, .53, .47], eye: [.235, .064, .416], mouth: [-.181, .733] },
};
const reach = { cat: .46, dog: .78, cow: .46, chicken: .36 };

function group(parent, x, y, z) {
  const part = new THREE.Group();
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

function tube(path, radius, rings = 26) {
  const points = [];
  const uv = [];
  const faces = [];
  const sides = 14;
  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    const point = path(t);
    const tangent = path(Math.min(t + .001, 1)).sub(path(Math.max(t - .001, 0))).normalize();
    const across = vector(tangent.z, 0, -tangent.x).normalize();
    const normal = tangent.clone().cross(across);
    for (let j = 0; j <= sides; j++) {
      const angle = j / sides * turn;
      const position = point.clone()
        .addScaledVector(across, radius(t) * Math.cos(angle))
        .addScaledVector(normal, radius(t) * Math.sin(angle));
      points.push(position.x, position.y, position.z);
      uv.push(t, j / sides);
      if (i && j) {
        const index = i * (sides + 1) + j;
        const previous = index - sides - 1;
        faces.push(index, index - 1, previous, previous, index - 1, previous - 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

function makeAnimal(parent, kind, { oval, mesh, profile, arm }) {
  const design = designs[kind];
  const coat = texturedPaint(design.coat, null, 'fabric');
  const accent = texturedPaint(design.accent, null, 'fabric');
  const ivory = paint(kind === 'snake' ? 0xe8cb79 : 0xffeac8, .83);
  const rose = paint(0xd78480, .72);
  const dark = paint(0x2d1c23, .34);
  const bill = paint(0xed9a48, .58);
  const body = group(parent, 0, 0, 0);
  const head = group(body, ...design.head);
  const limbs = [];
  const ears = [];
  const tail = group(body, 0, -.86, -.22);
  let workingTail;
  oval(head, coat, 0, 0, 0, ...design.face);

  if (kind === 'snake') {
    const coilPaint = texturedPaint(design.coat, (ctx) => {
      ctx.strokeStyle = '#417f62';
      ctx.lineWidth = .036;
      for (let i = 1; i < 15; i++) {
        const x = i / 15;
        ctx.beginPath();
        ctx.moveTo(x, -.02);
        ctx.quadraticCurveTo(x + .035, .5, x, 1.02);
        ctx.stroke();
      }
    }, 'fabric');
    mesh(body, tube((t) => {
      const angle = -.34 * turn + 1.27 * turn * t;
      const radius = .98 * (1 - t) + .10;
      return vector(Math.cos(angle) * radius, -1.44 + 1.63 * t ** 3.6, Math.sin(angle) * radius * .76);
    }, (t) => Math.min(.20 + .065 * t, .018 + t * 2.2), 62), coilPaint, 0, 0, 0);
    workingTail = {
      root: vector(-.56, -1.40, .14),
      coil: arm(body, coilPaint),
      tip: oval(body, coat, 0, 0, 0, .077, .075, .080),
    };
    oval(head, ivory, 0, -.148, .28, .59, .25, .44);
    oval(head, accent, -.35, .30, .02, .145, .027, .105).rotation.z = .33;
    oval(head, accent, .26, .35, -.02, .098, .026, .082).rotation.z = -.3;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        oval(head, accent, side * (.31 + i * .054), -.115 + i * .017, .624 - i * .030,
          .024 - i * .004, .016, .009);
      }
    }
  } else if (kind === 'chicken') {
    oval(body, coat, 0, -.79, -.15, .60, .68, .67).rotation.x = .25;
    oval(body, ivory, 0, -.69, .33, .39, .51, .27);
    for (let i = 0; i < 4; i++) {
      oval(tail, coat, .31 + i * .11, .23 + i * .09, -.30, .16, .38, .14).rotation.z = -.60 + i * .12;
    }
    for (const side of [-1, 1]) {
      const wing = group(body, side * .49, -.51, .00);
      oval(wing, coat, side * .094, -.16, .02, .205, .35, .31).rotation.z = side * -.34;
      for (let i = 0; i < 3; i++) {
        oval(wing, ivory, side * (.17 - i * .018), -.19 - i * .093, .16 - i * .105,
          .088, .155, .13).rotation.z = side * -.64;
      }
      limbs.push(wing);
      for (let i = -1; i <= 1; i++) {
        oval(body, bill, side * .27 + i * .102, -1.515, .28, .068, .060, .171).rotation.y = i * .23;
      }
    }
    const comb = group(head, 0, .385, -.04);
    for (const [x, y, z, height] of [[-.14, .09, .03, .22], [.035, .15, -.02, .28], [.20, .065, -.09, .19]]) {
      oval(comb, accent, x, y, z, .131, height, .135).rotation.z = -.30;
    }
    oval(head, accent, -.065, -.365, .365, .078, .145, .082);
    oval(head, accent, .061, -.34, .382, .072, .129, .081);
    const beak = new THREE.Shape();
    beak.moveTo(-.245, -.055);
    beak.quadraticCurveTo(-.235, .024, -.087, .13);
    beak.quadraticCurveTo(0, .20, .087, .13);
    beak.quadraticCurveTo(.235, .024, .245, -.055);
    beak.quadraticCurveTo(0, -.132, -.245, -.055);
    profile(head, bill, beak, 0, -.13, .52, .20, .055);
    oval(head, bill, 0, -.238, .525, .177, .073, .128);
  } else if (kind === 'dog') {
    const collar = paint(0x396f69, .73);
    const brass = paint(0xe7b369, .38);
    oval(body, coat, .15, -.91, -.10, .57, .66, .64).rotation.z = .29;
    oval(body, ivory, -.04, -.72, .38, .292, .43, .20).rotation.z = -.21;
    oval(body, collar, 0, -.335, .27, .405, .09, .328).rotation.z = -.05;
    oval(body, brass, -.033, -.448, .59, .085, .101, .032).rotation.z = -.15;
    for (const side of [-1, 1]) {
      const leg = group(body, side * .268, -.651, .33);
      oval(leg, coat, 0, -.383, .015, .145, .45, .155).rotation.z = side * .11;
      oval(leg, ivory, side * .029, -.781, .091, .171, .120, .229);
      limbs.push(leg);
    }
    oval(body, coat, .44, -1.24, .064, .295, .319, .335);
    oval(body, coat, .50, -1.454, .216, .224, .126, .28);
    tail.position.set(.47, -1.20, -.34);
    mesh(tail, tube((t) => vector(.47 * t, -.18 * t + .62 * t * t, .11 + .26 * t * t),
      (t) => .118 * (1 - .96 * t ** 1.7)), accent, 0, 0, 0);
  } else {
    const cow = kind === 'cow';
    oval(body, coat, 0, -.77, -.07, cow ? .68 : .58, .68, cow ? .51 : .46);
    oval(body, ivory, .035, -.76, .31, .37, .47, .185);
    if (cow) {
      oval(body, accent, -.38, -.53, .280, .23, .27, .18).rotation.z = -.29;
      oval(body, accent, .31, -.94, .330, .23, .25, .16).rotation.z = -.46;
    }
    for (const side of [-1, 1]) {
      oval(body, coat, side * .39, -1.226, .033, cow ? .235 : .255, .29, .27);
      oval(body, cow ? accent : ivory, side * .33, -1.426, .30, .236, .16, .30);
      const paw = group(body, side * (cow ? .53 : .43), -.50, .15);
      oval(paw, coat, side * .048, -.21, 0, .163, .35, .17).rotation.z = side * .18;
      oval(paw, cow ? accent : ivory, side * .044, -.453, .06, .151, .131, .163);
      const seam = oval(paw, cow ? dark : coat, side * .044, -.46, .209, .012, .066, .013);
      seam.rotation.z = side * -.13;
      limbs.push(paw);
    }
    tail.position.x = .38;
    mesh(tail, tube((t) => vector(t * .69, cow ? -.41 * t + .14 * t * t : .11 * t + .61 * t * t,
      -.28 + Math.sin(t * 1.8) * .14), (t) => (cow ? .064 : .127) * Math.max(.025, Math.sin((.18 + t * .82) * Math.PI) ** .49)),
    cow ? accent : coat, 0, 0, 0);
    if (cow) oval(tail, accent, .66, -.27, -.14, .148, .100, .105).rotation.z = -.28;
  }

  if (kind === 'cat') {
    const shape = new THREE.Shape();
    shape.moveTo(-.24, -.15);
    shape.quadraticCurveTo(-.24, .19, -.071, .37);
    shape.quadraticCurveTo(-.005, .44, .069, .32);
    shape.lineTo(.26, -.115);
    shape.quadraticCurveTo(.075, -.245, -.24, -.15);
    for (const side of [-1, 1]) {
      const ear = group(head, side * .48, .362, .015);
      ear.rotation.z = side * -.25;
      profile(ear, coat, shape, 0, 0, 0, .16, .056);
      profile(ear, rose, shape, 0, .012, .116, .016, .021).scale.set(.67, .68, 1);
      ears.push(ear);
      for (let i = 0; i < 3; i++) {
        const whisker = oval(head, ivory, side * (.55 + i * .017), -.154 - .055 * i, .463, .233, .010, .013);
        whisker.rotation.z = side * (.23 - .22 * i);
      }
      oval(head, ivory, side * .176, -.156, .444, .245, .168, .191);
    }
    for (let i = -1; i <= 1; i++) {
      oval(head, accent, i * .151, .432 + .020 * i * i, .258, .052, .118, .027).rotation.x = -.62;
    }
    oval(head, rose, 0, -.122, .641, .104, .057, .059);
  } else if (kind === 'dog') {
    for (const side of [-1, 1]) {
      const ear = group(head, side * .49, .26 + side * .028, -.022);
      oval(ear, accent, side * .117, -.187, .027, .233, .389, .181).rotation.z = side * (.32 + side * .10);
      oval(ear, coat, side * .160, -.230, .154, .126, .261, .073).rotation.z = side * .31;
      ears.push(ear);
    }
    const patch = oval(head, accent, -.262, .090, .406, .217, .233, .112);
    patch.rotation.set(-.17, -.29, -.33);
    oval(head, ivory, 0, -.151, .477, .367, .223, .267);
    oval(head, dark, 0, -.100, .725, .151, .093, .093);
    oval(head, rose, -.045, -.063, .795, .045, .015, .011);
  } else if (kind === 'cow') {
    oval(head, accent, -.236, .288, .364, .222, .223, .135).rotation.z = -.29;
    for (const side of [-1, 1]) {
      const ear = group(head, side * .489, .236, -.023);
      oval(ear, accent, side * .23, -.006, 0, .303, .143, .139).rotation.z = side * .19;
      oval(ear, rose, side * .226, -.008, .100, .203, .090, .058).rotation.z = side * .19;
      ears.push(ear);
      mesh(head, tube((t) => vector(side * (.37 + .17 * t * t), .43 + .39 * t, -.10 + .035 * t),
        (t) => .142 * (1 - .97 * t), 18), ivory, 0, 0, 0);
    }
    oval(head, rose, 0, -.25, .466, .499, .264, .288);
  }
  if (kind === 'cow' || kind === 'snake') {
    for (const side of [-1, 1]) {
      oval(head, dark, side * (kind === 'cow' ? .197 : .129), kind === 'cow' ? -.205 : -.049,
        kind === 'cow' ? .727 : .693, .047, .027, .020).rotation.z = side * .35;
    }
  }

  const iris = paint(design.iris, .29);
  const pearl = new THREE.MeshBasicMaterial({ color: 0xfff4de });
  const tearPaint = paint(0x76c4dc, .23);
  const [eyeX, eyeY, eyeZ] = design.eye;
  const eyes = [-1, 1].map((side) => {
    const eye = group(head, side * eyeX, eyeY, eyeZ);
    eye.rotation.y = side * .27;
    const gaze = group(eye, 0, 0, 0);
    oval(eye, dark, 0, 0, 0, .139, .145, .047);
    oval(eye, ivory, 0, .003, .019, .129, .132, .043);
    oval(gaze, iris, .006, .001, .051, .097, .115, .034);
    oval(gaze, dark, .004, .005, .074, kind === 'snake' ? .037 : .076, .093, .026);
    oval(gaze, pearl, -.022, .049, .096, .024, .024, .009);
    oval(gaze, pearl, .041, -.024, .096, .009, .009, .006);
    const brow = oval(head, accent, side * eyeX, eyeY + .196, eyeZ - .031, .126, .036, .035);
    const tear = oval(eye, tearPaint, side * .112, -.128, .054, .038, .064, .031);
    return { eye, gaze, brow, tear, side };
  });
  const mouths = Object.fromEntries(Object.entries(emotions).map(([emotion, face]) => {
    const [y, z] = design.mouth;
    const mouth = group(head, 0, y, z);
    if (!face.mouth) {
      const surprise = emotion === 'surprise';
      oval(mouth, dark, 0, 0, 0, surprise ? .092 : .119, surprise ? .089 : .049, .026);
      oval(mouth, rose, 0, surprise ? -.047 : -.025, .021, .051, .018, .010);
    } else {
      const line = new THREE.Shape();
      line.moveTo(-.148, 0);
      line.quadraticCurveTo(0, -face.mouth + .037, .148, 0);
      line.quadraticCurveTo(0, -face.mouth - .043, -.148, 0);
      profile(mouth, dark, line, 0, 0, 0, .013, .010);
      if (emotion === 'disgust') mouth.rotation.z = -.23;
    }
    return [emotion, mouth];
  }));
  return { body, head, tail, limbs, ears, eyes, mouths, workingTail };
}

export function createEmotionScene(canvas) {
  const { scene, resize, render } = createMascotStage(canvas, 1.25);
  const parts = modelParts();
  lightScene(scene, 0xe5c8ff);
  floor(scene, parts, 0x91627a, 0x583747);
  contactShadow(scene, 0, -1.648, .01, 2.65, 1.63, .67);
  const actors = Object.fromEntries(animals.map((animal) => [animal, makeAnimal(scene, animal, parts)]));
  const tasks = createEmotionTasks(scene, parts);
  const hands = [vector(0, 0, 0), vector(0, 0, 0)];
  const mouth = vector(0, 0, 0);
  const direction = vector(0, 0, 0);
  const down = vector(0, -1, 0);

  function draw(state, seconds, animal, emotion, action) {
    for (const [kind, actor] of Object.entries(actors)) actor.body.visible = kind === animal;
    const { body, head, tail, limbs, ears, eyes, mouths, workingTail } = actors[animal];
    const face = emotions[emotion];
    const phase = seconds % emotionCycle * turn / emotionCycle;
    const wave = Math.sin(phase);
    const pulse = (1 - Math.cos(phase * 2)) / 2;
    const active = action >= 0 && (state === 'running' || state === 'paused');
    const movement = active ? wave * face.energy : 0;
    const shiver = active && emotion === 'fear' ? .035 * Math.sin(phase * 10) : 0;
    const bow = state === 'done' ? Math.sin(Math.min(seconds / 1.7, 1) * Math.PI) : 0;
    const blink = active ? Math.max(0, 1 - Math.abs(seconds % emotionCycle - 1.89) / .15) : 0;

    body.position.x = movement * .055 + shiver;
    body.rotation.set(bow * .24, movement * .07 + (animal === 'dog' ? -.18 : 0), -movement * .055 + shiver);
    head.rotation.set(face.pitch + (active ? .075 : 0) + movement * .063 + bow * .37,
      movement * .11 + (emotion === 'disgust' ? .25 : 0), movement * .08);
    tail.rotation.y = movement * .26;
    tail.rotation.z = movement * .12;
    const [mouthY, mouthZ] = designs[animal].mouth;
    head.localToWorld(mouth.set(0, mouthY, mouthZ));
    tasks.draw(active ? action : -1, phase, ...hands, mouth);
    for (const [index, limb] of limbs.entries()) {
      if (active) {
        body.worldToLocal(direction.copy(hands[index])).sub(limb.position);
        limb.scale.y = Math.min(1.68, direction.length() / reach[animal]);
        limb.quaternion.setFromUnitVectors(down, direction.normalize());
      } else {
        limb.rotation.set(-bow * .28, 0, 0);
        limb.scale.y = 1;
      }
    }
    if (workingTail) {
      workingTail.coil.visible = workingTail.tip.visible = active;
      if (active) {
        body.worldToLocal(workingTail.tip.position.copy(hands[1]));
        parts.poseArm(workingTail.coil, workingTail.root, workingTail.tip.position, -.26, .078);
      }
    }
    for (const [index, ear] of ears.entries()) {
      const side = index ? 1 : -1;
      ear.rotation.z = side * ((animal === 'cat' ? -.25 : 0) + movement * .18);
      ear.rotation.x = (emotion === 'sadness' || emotion === 'fear' ? -.23 : 0) + movement * .14;
    }
    for (const { eye, gaze, brow, tear, side } of eyes) {
      eye.scale.y = face.eyes * (1 - .91 * blink) * (emotion === 'disgust' && side === 1 ? .59 : 1);
      gaze.position.x = movement * .029;
      gaze.position.y = active || emotion === 'sadness' ? -.023 : .004 * pulse;
      brow.position.y = designs[animal].eye[1] + .177 + face.eyes * .048;
      brow.rotation.z = -side * face.brow;
      tear.visible = emotion === 'sadness';
      tear.position.y = -.140 - (active ? pulse * .065 : 0);
    }
    for (const [name, mouth] of Object.entries(mouths)) mouth.visible = name === emotion;
    render();
  }

  return { resize, draw };
}
