import { Group, Shape } from './assets/three-r187.min.mjs';
import { createMascotStage } from './mascot.mjs';
import { lightScene, modelParts, paint } from './scene-parts.mjs';

export function createHammerScene(canvas) {
  const { scene, render, resize } = createMascotStage(canvas, 0);
  const { oval, profile, cylinder } = modelParts();
  lightScene(scene, 0xeaffff);
  const ink = paint(0x21192a, .22);
  const cream = paint(0xffdf88);
  const blush = paint(0xff869a);
  const white = paint(0xffffff);
  const hammer = new Group();
  scene.add(hammer);

  const toys = {};
  for (const [name, color] of Object.entries({ bear: 0x83ceff, bunny: 0xffabc8, cat: 0xb5a0fa, duck: 0xffd04e })) {
    const body = paint(color, .42);
    const toy = new Group();
    toys[name] = toy;
    hammer.add(toy);
    const head = new Group();
    toy.add(head);
    head.position.y = .59;
    cylinder(toy, body, 0, -.89, 0, .255, .34, 1.49);
    oval(toy, body, 0, -1.62, 0, .34, .26, .34);
    const shell = new Shape();
    shell.moveTo(-.79, -.37);
    shell.lineTo(.79, -.37);
    shell.quadraticCurveTo(1.04, -.37, 1.04, 0);
    shell.quadraticCurveTo(1.04, .37, .79, .37);
    shell.lineTo(-.79, .37);
    shell.quadraticCurveTo(-1.04, .37, -1.04, 0);
    shell.quadraticCurveTo(-1.04, -.37, -.79, -.37);
    profile(head, body, shell, 0, 0, 0, .57, .37);
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        oval(head, body, side * (1.37 + i * .085), 0, 0, .096, .53 - .025 * i, .51 - .025 * i);
      }
      if (name === 'cat') {
        const ear = new Shape();
        ear.moveTo(-.26, 0);
        ear.quadraticCurveTo(0, .98, .26, 0);
        profile(head, body, ear, side * .79, .62, 0, .15, .12).rotation.z = -side * .33;
        oval(head, blush, side * .85, .81, .19, .09, .17, .04).rotation.z = -side * .33;
      } else if (name === 'duck') {
        oval(head, body, side * .095, .79, 0, .12, .26, .12).rotation.z = -side * .48;
      } else {
        const bunny = name === 'bunny';
        const ear = oval(head, body, side * .76, .67, 0, bunny ? .23 : .34, bunny ? .62 : .34, .2);
        ear.rotation.z = -side * .23;
        oval(ear, bunny ? blush : cream, 0, .22, .64, .58, .62, .39);
      }
      oval(head, ink, side * .59, .04, .66, .13, .15, .09);
      oval(head, white, side * .59 - .028, .087, .745, .035, .035, .018);
      oval(head, blush, side * .86, -.145, .64, .142, .077, .035);
      if (name === 'cat') {
        for (const y of [-.06, .07]) oval(head, ink, side * 1.12, y, .565, .14, .019, .02).rotation.z = side * y * 2;
      }
    }
    if (name === 'duck') {
      const orange = paint(0xff8432);
      oval(head, orange, 0, -.24, .72, .35, .128, .23);
      oval(head, orange, 0, -.33, .69, .3, .094, .19);
    } else {
      oval(head, name === 'bear' ? cream : white, 0, -.23, .654, .45, .31, .09);
      oval(head, ink, 0, -.15, .747, .12, .078, .055);
      for (const side of [-1, 1]) {
        oval(head, ink, side * .075, -.294, .747, .092, .022, .016).rotation.z = -side * .36;
      }
      oval(head, ink, 0, -.214, .747, .02, .076, .02);
    }
  }

  function draw(state, seconds, choice, shaking) {
    for (const name in toys) toys[name].visible = name === choice;
    const t = state === 'running' ? Math.min(1, seconds / (shaking ? .66 : .36)) : 0;
    const swing = Math.sin(Math.PI * t);
    const angle = shaking ? Math.sin(6 * Math.PI * t) * .52 : swing * .54;
    hammer.rotation.set(-.14 + swing * .17, angle * .55, angle - .07);
    hammer.position.set(-.65 * angle, -.12 * swing, 0);
    hammer.scale.y = 1 - .09 * swing;
    render();
  }
  return { resize, draw };
}
