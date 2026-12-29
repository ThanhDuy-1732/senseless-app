import { Group, Shape } from './assets/three-r187.min.mjs';
import { createMascotStage } from './mascot.mjs';
import { lightScene, modelParts, paint, turn } from './scene-parts.mjs';

export function createSnackScene(canvas) {
  const { scene, resize, render } = createMascotStage(canvas, 0);
  const { oval, profile, cylinder, box } = modelParts();
  lightScene(scene, 0xb7cbff);
  const fur = paint(0xba653a);
  const peach = paint(0xffab81);
  const vanilla = paint(0xffe4bc);
  const ink = paint(0x291626);
  const white = paint(0xffffff);
  const orange = paint(0xff9337);
  const stripe = paint(0xb74421);
  const pillow = paint(0x56bcb9);
  const bear = new Group();
  const cat = new Group();
  scene.add(bear, cat);
  bear.position.set(-.62, -.12, .4);
  cat.position.set(1.09, .53, -.55);
  box(scene, pillow, -.56, -1.27, 0, 3.35, .42, 1.65, .2);
  box(scene, paint(0xa1f0d8), -.56, -1.24, 0, 3.4, .06, 1.7);
  oval(scene, orange, 1.21, -.54, -.65, .64, .94, .55);
  oval(scene, vanilla, 1.21, -.68, -.24, .46, .68, .22);
  const tail = new Group();
  scene.add(tail);
  tail.position.set(1.46, -1.2, -.63);
  oval(tail, orange, .38, .5, 0, .16, .69, .17).rotation.z = -.43;
  oval(tail, vanilla, .62, 1, 0, .16, .23, .16).rotation.z = -.43;
  oval(cat, orange, 0, 0, 0, .92, .76, .73);
  const ear = new Shape();
  ear.moveTo(-.2, 0);
  ear.quadraticCurveTo(0, .92, .2, 0);
  const face = new Group();
  cat.add(face);
  for (const side of [-1, 1]) {
    profile(cat, orange, ear, side * .53, .44, 0, .22, .11).rotation.z = -side * .33;
    profile(cat, peach, ear, side * .58, .53, .24, .02, .02).scale.setScalar(.65);
    oval(scene, vanilla, 1.21 + side * .34, -1.31, -.28, .25, .17, .29);
    oval(face, white, side * .34, .08, .65, .194, .217, .1);
    oval(face, ink, side * .34 - .06, .08, .723, .118, .155, .055);
    oval(face, white, side * .34 - .085, .13, .771, .035, .035, .019);
    oval(face, vanilla, side * .13, -.17, .71, .18, .14, .08);
    for (const y of [-.03, -.16]) {
      oval(face, ink, side * .62, y, .56, .21, .016, .018).rotation.z = side * (y + .1) * 2;
    }
  }
  for (const x of [-.19, 0, .19]) oval(cat, stripe, x, .54, .465, .057, .17, .06);
  oval(face, ink, 0, -.09, .797, .074, .052, .045);

  oval(bear, fur, 0, 0, 0, 1.19, 1, .85);
  oval(bear, vanilla, 0, -.26, .78, .49, .37, .14);
  oval(bear, ink, 0, -.13, .925, .133, .089, .069);
  const mouth = oval(bear, ink, 0, -.35, .92, .104, .055, .033);
  const eyes = new Group();
  const lids = new Group();
  bear.add(eyes, lids);
  for (const side of [-1, 1]) {
    oval(bear, fur, side * .84, .75, 0, .4, .4, .23);
    oval(bear, peach, side * .84, .75, .17, .241, .241, .112);
    oval(eyes, ink, side * .46, .1, .785, .098, .133, .079);
    oval(eyes, white, side * .46 - .02, .144, .859, .03, .03, .018);
    oval(lids, ink, side * .46, .09, .795, .14, .029, .035).rotation.z = side * .23;
    oval(bear, peach, side * .72, -.13, .679, .173, .088, .043).rotation.y = side * .52;
  }
  const paws = new Group();
  bear.add(paws);
  const cookie = cylinder(paws, paint(0xf7ae4a), 0, 0, 0, .48, .48, .16);
  cookie.rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    const a = i * turn / 7;
    const r = i ? .32 : .05;
    oval(cookie, ink, r * Math.cos(a), .08, r * Math.sin(a), .058, .036, .06);
  }
  for (const side of [-1, 1]) oval(paws, fur, side * .49, -.04, .06, .28, .29, .25);
  const crumbs = new Group();
  bear.add(crumbs);
  for (let i = 0; i < 5; i++) oval(crumbs, cookie.material, (i - 2) * .15, 0, 1.1, .04, .04, .04);

  function draw(state, seconds) {
    const eating = state === 'running' || state === 'alert';
    const watching = state === 'watch' || state === 'caught';
    const warning = state === 'alert' || state === 'sleepy';
    const won = state === 'done';
    const chew = Math.sin(turn * seconds / .56);
    const bounce = won ? Math.abs(Math.sin(seconds * 7)) * .27 : 0;
    bear.position.y = -.12 + bounce + (eating ? .04 * chew : 0);
    bear.rotation.z = eating ? .055 * chew : watching ? -.18 : .045;
    eyes.visible = eating || state === 'caught';
    lids.visible = !eyes.visible;
    mouth.scale.y = won || state === 'caught' ? .14 : eating ? .09 + .06 * chew : .035;
    cookie.visible = !watching && !won;
    paws.position.set(0, won ? .34 : eating ? -.57 + .09 * chew : -.82, 1);
    paws.scale.x = won ? 1.75 : 1;
    crumbs.visible = eating || state === 'caught';
    crumbs.position.y = eating ? -.36 - .32 * (seconds % .56) : -.51;
    cat.rotation.y = watching ? -.44 : warning ? .23 : 1.16;
    cat.rotation.z = warning ? .18 : -.08;
    tail.rotation.z = .16 * Math.sin(seconds * 5);
    render();
  }
  return { resize, draw };
}
