import * as THREE from './assets/three-r187.min.mjs';
import { createMascotStage } from './mascot.mjs';
import { floor, lightScene, modelParts, paint, turn } from './scene-parts.mjs';

export const animals = ['cat', 'dog', 'cow', 'snake', 'chicken'];
export const emotions = {
  joy: { eyes: .72, brow: .13, mouth: .15, pitch: -.10, energy: 1 },
  sadness: { eyes: .60, brow: .48, mouth: -.14, pitch: .24, energy: .43 },
  anger: { eyes: .50, brow: -.58, mouth: -.09, pitch: .15, energy: .83 },
  fear: { eyes: 1.26, brow: .40, mouth: 0, pitch: -.07, energy: .61 },
  surprise: { eyes: 1.38, brow: .04, mouth: 0, pitch: -.19, energy: .91 },
  disgust: { eyes: .48, brow: -.25, mouth: -.08, pitch: -.04, energy: .52 },
};
export const emotionCycle = 2.5;

function makeAnimal(parent, kind, { oval, mesh, profile }) {
  const coat = paint({ cat: 0xe8984f, dog: 0xb8704a, cow: 0xffe6c8, snake: 0x80bc78, chicken: 0xffecc5 }[kind]);
  const dark = paint(0x402638);
  const cream = paint(kind === 'snake' ? 0xe2e5a0 : 0xffecd0);
  const pink = paint(0xe68591);
  const orange = paint(0xeb9437);
  const white = paint(0xfff9ed);
  const glint = new THREE.MeshBasicMaterial({ color: 0xfff9ed });
  const body = new THREE.Group();
  const head = new THREE.Group();
  const limbs = [];
  parent.add(body);
  body.add(head);
  head.position.set(0, .37, .08);
  oval(head, coat, 0, 0, 0, .73, .59, .57);

  if (kind === 'snake') {
    oval(body, coat, 0, -1.40, -.06, .95, .22, .57);
    oval(body, coat, -.07, -1.15, -.03, .73, .20, .48);
    oval(body, coat, .76, -1.39, -.07, .36, .12, .16).rotation.y = .57;
    oval(body, coat, 0, -.63, -.10, .35, .70, .33);
    oval(body, cream, 0, -.60, .14, .25, .52, .17);
  } else {
    oval(body, coat, 0, -.78, -.07, .60, .67, .48);
    oval(body, cream, 0, -.77, .27, .40, .48, .24);
    if (kind === 'cow') {
      oval(body, dark, -.29, -.63, .35, .22, .24, .12).rotation.z = -.32;
      oval(body, dark, .32, -.96, .32, .23, .18, .14).rotation.z = -.27;
    }
    for (const side of [-1, 1]) {
      oval(body, kind === 'chicken' ? orange : kind === 'cow' ? dark : coat,
        side * .31, -1.44, .25, .23, .14, .30);
      const limb = new THREE.Group();
      limb.position.set(side * .46, -.54, .05);
      body.add(limb);
      oval(limb, coat, side * .09, -.20, .04, .17, .31, .18);
      limbs.push(limb);
    }
  }

  if (kind === 'cat') {
    const ear = new THREE.Shape();
    ear.moveTo(-.23, -.12);
    ear.quadraticCurveTo(-.20, .05, -.02, .36);
    ear.quadraticCurveTo(.03, .42, .09, .29);
    ear.lineTo(.23, -.12);
    ear.closePath();
    for (const side of [-1, 1]) {
      profile(head, coat, ear, side * .49, .38, .01, .16, .075).rotation.z = side * -.24;
      profile(head, pink, ear, side * .49, .40, .13, .02, .025).scale.set(.59, .63, 1);
      for (const angle of [-.24, .17]) {
        oval(head, cream, side * .63, -.17 + angle * .22, .34, .19, .014, .014).rotation.z = side * angle;
      }
    }
  }
  if (kind === 'dog' || kind === 'cow') {
    for (const side of [-1, 1]) {
      const ear = oval(head, dark, side * .66, kind === 'dog' ? -.04 : .24, 0,
        kind === 'dog' ? .21 : .34, kind === 'dog' ? .43 : .15, .17);
      ear.rotation.z = side * (kind === 'dog' ? .38 : -.28);
      if (kind === 'cow') {
        oval(head, pink, side * .72, .21, .11, .22, .084, .10).rotation.z = side * -.28;
        const horn = mesh(head, new THREE.CylinderGeometry(0, .14, .39, 20), cream, side * .49, .60, -.03);
        horn.rotation.z = side * -.31;
      }
    }
  }
  if (kind === 'chicken') {
    const comb = paint(0xd95354);
    for (const [x, y, size] of [[-.18, .53, .18], [0, .60, .22], [.19, .55, .17]]) {
      oval(head, comb, x, y, 0, .13, size, .14);
    }
    oval(head, comb, -.06, -.46, .37, .12, .15, .13);
  }

  const muzzleHeight = kind === 'chicken' ? -.16 : -.21;
  oval(head, kind === 'cow' ? pink : kind === 'chicken' ? orange : cream,
    0, muzzleHeight, .44, kind === 'cow' ? .49 : .32, .22, .23);
  if (kind === 'cat' || kind === 'dog') {
    oval(head, dark, 0, -.13, .65, .105, .064, .06);
  } else if (kind !== 'chicken') {
    for (const side of [-1, 1]) oval(head, dark, side * .13, -.13, .64, .036, .022, .02);
  }

  const eyes = [-1, 1].map((side) => {
    const eye = new THREE.Group();
    eye.position.set(side * .30, .085, .48);
    eye.rotation.y = side * .26;
    head.add(eye);
    oval(eye, white, 0, 0, 0, .16, .17, .075);
    const pupil = oval(eye, dark, 0, 0, .063, kind === 'snake' ? .041 : .078, .102, .031);
    const shine = oval(eye, glint, -.024, .049, .087, .022, .024, .011);
    const brow = oval(head, dark, side * .30, .32, .46, .143, .033, .038);
    const tear = oval(head, paint(0x8cd7f1, .25), side * .39, -.11, .51, .033, .058, .03);
    return { eye, pupil, shine, brow, tear, side };
  });
  const mouths = Object.fromEntries(Object.entries(emotions).map(([emotion, face]) => {
    if (!face.mouth) {
      const surprise = emotion === 'surprise';
      return [emotion, oval(head, dark, 0, -.27, .663, surprise ? .085 : .105, surprise ? .084 : .055, .029)];
    }
    const curve = new THREE.Shape();
    curve.moveTo(-.145, 0);
    curve.quadraticCurveTo(0, -face.mouth + .024, .145, 0);
    curve.quadraticCurveTo(0, -face.mouth - .046, -.145, 0);
    return [emotion, profile(head, dark, curve, 0, -.274, .665, .008, .008)];
  }));
  return { body, head, limbs, eyes, mouths };
}

export function createEmotionScene(canvas) {
  const { scene, resize, render } = createMascotStage(canvas, .55);
  const parts = modelParts();
  lightScene(scene, 0xffc9a0);
  floor(scene, parts, 0xb47b73, 0x754359);
  const actors = Object.fromEntries(animals.map((animal) => [animal, makeAnimal(scene, animal, parts)]));

  function draw(state, seconds, animal, emotion, action) {
    for (const [kind, actor] of Object.entries(actors)) actor.body.visible = kind === animal;
    const { body, head, limbs, eyes, mouths } = actors[animal];
    const face = emotions[emotion];
    const phase = seconds * turn / emotionCycle;
    const wave = Math.sin(phase);
    const pulse = (1 - Math.cos(phase * 2)) / 2;
    const active = state === 'running' || state === 'paused';
    const bounce = active && action === 0 ? face.energy * pulse : 0;
    const look = active && action === 1 ? wave : 0;
    const lean = active && action === 2 ? wave : 0;
    const bow = state === 'done' ? Math.sin(Math.min(seconds / 1.7, 1) * Math.PI) : 0;

    body.position.set(lean * .16, bounce * .35, 0);
    body.rotation.set(bow * .24, look * .21, -lean * .15);
    body.scale.set(1 + bounce * .04, 1 - bounce * .08, 1);
    head.rotation.set(face.pitch + look * .05 + bounce * -.16 + bow * .37,
      look * .44 + (emotion === 'disgust' ? .25 : 0), lean * .21);
    for (const [index, limb] of limbs.entries()) {
      limb.rotation.x = -bounce * .58 - bow * .24;
      limb.rotation.z = (index ? 1 : -1) * (bounce * .46 + Math.max(0, (index ? 1 : -1) * lean) * .85);
    }
    for (const { eye, pupil, shine, brow, tear, side } of eyes) {
      eye.scale.y = face.eyes * (emotion === 'disgust' && side === 1 ? .6 : 1);
      pupil.position.x = look * .04;
      shine.position.x = pupil.position.x - .024;
      brow.position.y = .28 + (face.eyes - .6) * .11;
      brow.rotation.z = -side * face.brow;
      tear.visible = emotion === 'sadness';
      tear.position.y = -.10 - bounce * .13;
    }
    for (const [name, mouth] of Object.entries(mouths)) mouth.visible = name === emotion;
    render();
  }

  return { resize, draw };
}
