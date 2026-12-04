import { DoubleSide, Group, IcosahedronGeometry, PlaneGeometry } from './assets/three-r187.min.mjs';
import { createMascotStage } from './mascot.mjs';
import { contactShadow, floor, lightScene, modelParts, paint, turn } from './scene-parts.mjs';

export const cheerCycle = 2.8;

export function createCheerScene(canvas) {
  const { scene, resize, render } = createMascotStage(canvas, .8);
  const parts = modelParts();
  const { oval, box, mesh } = parts;
  lightScene(scene, 0x9ed4ff);
  floor(scene, parts, '#7867ae', '#34285b', 1.18);
  contactShadow(scene, 0, -1.65, .13, 3.7, 1.7, .72);

  const shell = paint('#fff0ce');
  const peach = paint('#ffcf9a');
  const ink = paint('#2a183f');
  const gold = paint('#ffac2c');
  const coral = paint('#ec4266');
  const mint = paint('#40caba');
  const violet = paint('#7754c0');
  const colors = [gold, coral, mint, violet, peach];

  const chicken = new Group();
  scene.add(chicken);
  oval(chicken, shell, 0, -.17, 0, .58, .65, .47);
  oval(chicken, violet, 0, -.31, .32, .48, .32, .21);
  oval(chicken, gold, 0, -.24, .525, .13, .12, .033);
  for (const [index, length] of [.37, .49, .39].entries()) {
    const tail = oval(chicken, peach, (index - 1) * .16, -.14, -.41, .12, length, .16);
    tail.rotation.x = -.77;
    tail.rotation.z = (1 - index) * .33;
  }
  const head = new Group();
  head.position.set(0, .53, .04);
  chicken.add(head);
  oval(head, shell, 0, 0, 0, .55, .48, .44);
  for (const [index, height] of [.16, .24, .18].entries()) {
    oval(head, coral, (index - 1) * .14, .45, -.045, .095, height, .11);
  }
  oval(head, violet, 0, .24, .045, .5, .078, .414);
  oval(head, mint, .31, .25, .36, .12, .055, .04).rotation.z = .34;
  const jaw = oval(head, gold, 0, -.19, .48, .17, .068, .14);
  oval(head, ink, 0, -.139, .43, .16, .077, .12);
  oval(head, gold, 0, -.086, .49, .21, .096, .18);
  const eyes = [-1, 1].map((side) => {
    oval(head, coral, side * .35, -.131, .349, .072, .041, .026);
    const eye = new Group();
    eye.position.set(side * .216, .066, .392);
    head.add(eye);
    oval(eye, ink, 0, 0, 0, .061, .097, .038);
    oval(eye, shell, -.014, .032, .033, .018, .022, .011);
    return eye;
  });

  const tuft = new IcosahedronGeometry(.14, 0);
  const wings = [-1, 1].map((side) => {
    const wing = new Group();
    wing.position.set(side * .42, .02, .08);
    chicken.add(wing);
    oval(wing, shell, side * .26, 0, .03, .34, .126, .137);
    const pom = new Group();
    pom.position.set(side * .62, 0, .06);
    wing.add(pom);
    oval(pom, side < 0 ? coral : mint, 0, 0, 0, .247, .247, .247);
    for (let i = 0; i < 19; i++) {
      const y = 1 - 2 * (i + .5) / 19;
      const angle = i * 2.4;
      const band = .26 * Math.sqrt(1 - y * y);
      const strip = mesh(pom, tuft, colors[(i + (side > 0 ? 2 : 0)) % colors.length],
        Math.cos(angle) * band, y * .26, Math.sin(angle) * band);
      strip.scale.set(.66, 1.45, .7);
      strip.rotation.set(y, angle, i);
    }
    return { side, wing, pom };
  });
  const legs = [-1, 1].map((side) => {
    const leg = new Group();
    chicken.add(leg);
    leg.position.set(side * .23, -.58, .04);
    oval(leg, gold, 0, -.13, 0, .061, .22, .063);
    oval(leg, gold, 0, -.31, .09, .12, .074, .185);
    return leg;
  });

  const eggs = [-1, 1].map((side) => {
    const egg = new Group();
    scene.add(egg);
    const band = side < 0 ? coral : mint;
    oval(egg, shell, 0, 0, 0, .33, .44, .3);
    oval(egg, band, 0, .145, 0, .318, .054, .291);
    for (const eyeX of [-.099, .099]) {
      oval(egg, ink, eyeX, .029, .286, .026, .047, .02);
      oval(egg, gold, eyeX * 1.65, -.055, .267, .034, .025, .017);
    }
    oval(egg, ink, 0, -.078, .298, .043, .029, .021);
    const flag = new Group();
    flag.position.set(side * .23, .01, .06);
    egg.add(flag);
    box(flag, peach, 0, .12, 0, .037, .47, .035, .008);
    box(flag, band, side * .13, .28, 0, .24, .16, .044, .018);
    return { side, egg, flag };
  });

  const paper = new PlaneGeometry(.11, .05);
  const paperColors = colors.map((color) => {
    const material = color.clone();
    material.side = DoubleSide;
    return material;
  });
  const confetti = Array.from({ length: 36 }, (_, i) => {
    const piece = mesh(scene, paper, paperColors[i % paperColors.length], 0, 0, 0);
    return { piece, angle: i * 2.4, delay: (i % 5) * .045, spread: 1.1 + (i % 7) * .14 };
  });

  function draw(state, seconds) {
    const active = state === 'running' || state === 'paused';
    const done = state === 'done';
    const phase = (seconds % cheerCycle) / cheerCycle;
    const beat = phase * turn;
    const spin = Math.min(1, Math.max(0, (phase - .58) / .28));
    const finale = Math.min(seconds / 1.8, 1);
    const jump = active ? .48 * Math.abs(Math.sin(beat * 2)) ** 1.5 :
      done ? .62 * Math.sin(Math.PI * Math.min(finale * 1.8, 1)) : 0;
    const wiggle = active ? Math.sin(beat * 2) : 0;
    const sway = active ? Math.sin(beat) : 0;
    const bow = done ? .36 * Math.sin(Math.PI * Math.min(finale, 1)) : 0;
    chicken.position.set(.38 * sway, -.68 + jump, .12);
    chicken.rotation.set(bow, active ? turn * spin * spin * (3 - 2 * spin) + .30 * sway : 0, -.18 * wiggle);
    chicken.scale.set(1 + .06 * wiggle, 1 - .045 * wiggle, 1);
    head.rotation.set(-.10 * wiggle, .16 * sway, .12 * wiggle);
    jaw.position.y = -.19 - .047 * Math.abs(wiggle);
    const blink = active ? Math.max(.12, Math.min(1, Math.abs(phase - .47) * 65)) : 1;
    for (const eye of eyes) eye.scale.y = blink;
    for (const [i, { side, wing, pom }] of wings.entries()) {
      const shake = Math.sin(beat * 4 + i * 1.6);
      wing.rotation.set(active ? .50 * Math.sin(beat * 3 + i) : 0, -.12 * side,
        side * (active ? .54 + .70 * shake : done ? 1.02 - bow : -.43));
      pom.rotation.z = active ? side * beat * 2 : done ? side * finale * turn : 0;
      legs[i].rotation.x = active ? -.86 * Math.max(0, side * wiggle) : 0;
      legs[i].rotation.z = side * (jump * .36 + .08);
    }
    for (const { side, egg, flag } of eggs) {
      const skip = active ? Math.sin((side < 0 ? 3 : 2) * beat + side * .9) : 0;
      egg.position.set(side * 1.39 + .12 * skip, -1.16 + .38 * Math.abs(skip) + jump * .32, -.16);
      egg.rotation.set(done ? bow : 0, -.15 * side, side * (.12 + .39 * skip));
      egg.scale.set(1 - .045 * skip, 1 + .095 * skip, 1);
      flag.rotation.z = side * (done ? .42 : .42 + .75 * skip);
    }
    for (const { piece, angle, delay, spread } of confetti) {
      const age = done ? Math.max(0, seconds - delay) : phase * cheerCycle;
      const drift = done ? Math.min(age / 1.55, 1) : ((age / .7 + delay * 4 + spread) % 1);
      piece.visible = done ? age > 0 && drift < 1 : active && (phase < .22 || phase > .58);
      if (!piece.visible) continue;
      piece.position.set(Math.cos(angle) * (.52 + spread * drift),
        -.18 + (done ? 5.7 : 3.6) * drift - (done ? 6.1 : 2.9) * drift ** 2,
        Math.sin(angle) * (.45 + drift));
      piece.rotation.set(angle + turn * drift, 2 * turn * drift, angle - turn * drift);
    }
    render();
  }

  return { resize, draw };
}
