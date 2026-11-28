import { Group, MeshBasicMaterial } from './assets/three-r187.min.mjs';
import { paint, turn } from './scene-parts.mjs';

// The order also determines the action rows in the offline sprite atlas.
export const emotionActions = [
  'Làm việc', 'Nấu cơm', 'Lặt rau', 'Đọc sách', 'Vẽ tranh',
  'Tưới cây', 'Đánh trống', 'Uống nước', 'Lau bàn', 'Xếp khối gỗ',
];

export function createEmotionTasks(scene, { oval, box, cylinder }) {
  const set = new Group();
  scene.add(set);
  const wood = paint(0xa66a49);
  const edge = paint(0x73484b);
  const ivory = paint(0xffedce);
  const coral = paint(0xd65d67);
  const teal = paint(0x438982);
  const ink = paint(0x4c3c56);
  const gold = paint(0xf0b654);
  const leaf = paint(0x709c58);
  const lime = paint(0xb1c464);
  const paper = paint(0xfff4db);
  const water = paint(0x81d7e0, .32);
  const pearl = new MeshBasicMaterial({ color: 0xffece1, transparent: true, opacity: .69, depthWrite: false });

  for (const side of [-1, 1]) {
    box(set, edge, side * .94, -1.32, .86, .17, .65, .62, .051);
  }
  box(set, edge, 0, -1.04, .90, 2.18, .21, .88, .054);
  box(set, wood, 0, -.94, .90, 2.30, .083, .92, .062);

  const scenes = emotionActions.map(() => {
    const props = new Group();
    set.add(props);
    return props;
  });

  const work = scenes[0];
  box(work, ink, -.22, -.855, .87, .91, .072, .58, .045);
  const monitor = new Group();
  work.add(monitor);
  monitor.position.set(-.22, -.845, 1.13);
  monitor.rotation.x = -.20;
  box(monitor, teal, 0, .238, 0, .89, .49, .065, .046);
  oval(monitor, ivory, 0, .24, .043, .066, .066, .012);
  oval(monitor, gold, .032, .267, .049, .025, .035, .008);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 6; col++) {
      box(work, ivory, -.53 + col * .124, -.809, .65 + row * .13, .091, .014, .079, .014);
    }
  }
  box(work, coral, .55, -.875, 1.06, .34, .045, .42, .034);
  box(work, paper, .55, -.848, 1.06, .31, .018, .38, .027);

  const cook = scenes[1];
  const cooker = box(cook, ivory, .34, -.745, .86, .65, .32, .68, .125);
  cooker.rotation.y = -.065;
  cylinder(cook, ink, .34, -.567, .86, .32, .29, .071);
  cylinder(cook, paper, .34, -.533, .86, .274, .263, .025);
  box(cook, teal, .34, -.731, 1.208, .31, .103, .027, .025);
  oval(cook, gold, .34, -.725, 1.228, .035, .035, .012);
  const lid = cylinder(cook, teal, .33, -.402, .565, .32, .32, .066);
  lid.rotation.x = -.94;
  const paddle = new Group();
  cook.add(paddle);
  oval(paddle, wood, 0, -.27, 0, .095, .127, .040);
  oval(paddle, wood, 0, -.018, 0, .031, .222, .030);
  const steam = Array.from({ length: 3 }, () => oval(cook, pearl, 0, 0, 0, .049, .059, .046));

  function bowl(parent, x, z, color) {
    cylinder(parent, color, x, -.814, z, .276, .155, .169);
    cylinder(parent, ink, x, -.724, z, .249, .249, .010);
  }

  const prep = scenes[2];
  bowl(prep, -.54, .86, gold);
  bowl(prep, .45, .99, teal);
  for (let i = 0; i < 6; i++) {
    const x = -.55 + .127 * Math.cos(i);
    const z = .88 + .135 * Math.sin(i);
    const green = oval(prep, i % 2 ? lime : leaf, x, -.696 + (i % 3) * .035, z, .082, .030, .150);
    green.rotation.set(.32, i * 1.7, -.30);
    if (i < 4) oval(prep, leaf, .41 + .10 * Math.cos(i), -.715, 1 + .13 * Math.sin(i), .064, .027, .089);
  }
  const sprig = new Group();
  prep.add(sprig);
  oval(sprig, lime, 0, -.052, .005, .025, .107, .021);
  oval(sprig, leaf, -.047, -.111, .018, .088, .041, .056).rotation.z = -.40;
  oval(sprig, lime, .036, -.076, .008, .072, .037, .047).rotation.z = .48;
  const pickedLeaf = oval(prep, lime, 0, 0, 0, .080, .027, .087);

  const read = scenes[3];
  box(read, coral, 0, -.871, .88, 1.18, .057, .65, .043);
  for (const side of [-1, 1]) {
    const pages = box(read, paper, side * .277, -.823, .88, .555, .041, .59, .028);
    pages.rotation.z = side * .083;
    for (let row = 0; row < 5; row++) {
      box(read, leaf, side * .275, -.789, .67 + row * .089, .31 - (row % 3) * .036, .007, .017, .006);
    }
  }
  const page = new Group();
  read.add(page);
  page.position.set(0, -.784, .88);
  box(page, paper, .254, 0, 0, .51, .014, .57, .026);
  for (let row = 0; row < 5; row++) {
    box(page, teal, .26, .010, -.19 + row * .092, .30 - (row % 2) * .047, .006, .016, .005);
  }

  const draw = scenes[4];
  box(draw, paper, .10, -.87, .89, .91, .043, .65, .024);
  for (const [x, z, color] of [[-.17, 1.04, gold], [.12, .98, coral], [.23, .82, teal]]) {
    oval(draw, color, x, -.843, z, .092, .007, .106);
  }
  for (const [i, color] of [teal, coral, gold].entries()) {
    box(draw, color, -.64 + i * .081, -.855, 1.06, .042, .050, .34, .015).rotation.y = -.34;
  }
  const crayon = oval(draw, coral, 0, 0, 0, .037, .186, .038);
  const drawing = Array.from({ length: 28 }, (_, index) => {
    const step = index / 28 * turn;
    return oval(draw, coral, .16 + .20 * Math.cos(step * 2), -.842, .86 + .17 * Math.sin(step), .027, .006, .027);
  });

  const gardening = scenes[5];
  cylinder(gardening, coral, -.44, -.739, .88, .254, .182, .317);
  cylinder(gardening, edge, -.44, -.568, .88, .227, .227, .027);
  oval(gardening, leaf, -.44, -.397, .879, .030, .179, .031);
  for (const side of [-1, 1]) {
    oval(gardening, lime, -.44 + side * .135, -.346 + side * .057, .879, .171, .062, .067)
      .rotation.z = side * .61;
  }
  const can = new Group();
  gardening.add(can);
  oval(can, teal, .15, -.14, 0, .221, .158, .175);
  oval(can, teal, -.123, -.073, .01, .206, .042, .045).rotation.z = -.30;
  oval(can, gold, -.318, -.017, .01, .047, .057, .066).rotation.z = -.22;
  oval(can, teal, .15, .019, 0, .115, .041, .053);
  const drops = Array.from({ length: 3 }, () => oval(gardening, water, 0, 0, 0, .025, .049, .025));

  const music = scenes[6];
  for (const [x, radius, color] of [[-.35, .28, coral], [.31, .25, teal]]) {
    cylinder(music, color, x, -.77, .92, radius, radius * .8, .247);
    cylinder(music, ivory, x, -.636, .92, radius * 1.06, radius * 1.06, .047);
    cylinder(music, gold, x, -.881, .92, radius, radius, .038);
  }
  const sticks = [-1, 1].map(() => oval(music, wood, 0, 0, 0, .029, .24, .029));

  const drink = scenes[7];
  const cup = new Group();
  drink.add(cup);
  cylinder(cup, teal, 0, -.044, 0, .15, .113, .236);
  cylinder(cup, ivory, 0, .073, 0, .156, .156, .023);
  cylinder(cup, water, 0, .087, 0, .129, .129, .007);
  oval(cup, teal, .15, -.042, 0, .092, .076, .049);
  oval(cup, ink, .174, -.037, .015, .048, .039, .038);

  const cleaning = scenes[8];
  box(cleaning, ivory, .68, -.704, 1.09, .23, .38, .23, .049);
  box(cleaning, teal, .68, -.654, 1.217, .19, .097, .019, .016);
  box(cleaning, teal, .66, -.464, 1.07, .23, .10, .14, .028);
  box(cleaning, teal, .69, -.533, 1.069, .083, .085, .10, .020);
  const cloth = box(cleaning, coral, 0, -.875, .87, .34, .044, .235, .038);
  const bubbles = [0, 1, 2].map(() => oval(cleaning, pearl, 0, 0, 0, .038, .044, .036));

  const building = scenes[9];
  box(building, gold, .47, -.788, .94, .38, .21, .33, .050);
  box(building, teal, .47, -.590, .94, .27, .187, .26, .043);
  box(building, leaf, -.65, -.821, 1.09, .21, .155, .21, .032).rotation.y = -.20;
  const block = box(building, coral, 0, 0, 0, .24, .19, .24, .039);

  const poses = [
    (phase, left, right) => {
      left.set(-.40, -.802 + .069 * (.5 + .5 * Math.sin(phase * 4)), .67);
      right.set(-.085, -.802 + .078 * (.5 + .5 * Math.cos(phase * 4)), .69);
    },
    (phase, left, right) => {
      left.set(-.25, -.87, .71);
      right.set(.34 + .153 * Math.cos(phase), -.294, .86 + .137 * Math.sin(phase));
      paddle.position.copy(right);
      paddle.rotation.set(-.19 * Math.cos(phase), phase, .24 * Math.sin(phase));
      steam.forEach((puff, i) => {
        const rise = (phase / turn + i / 3) % 1;
        puff.position.set(.34 + .08 * Math.sin(phase + i), -.52 + rise * .67, .82);
        puff.scale.setScalar(.025 + rise * .051);
      });
    },
    (phase, left, right) => {
      const transfer = (1 - Math.cos(phase)) / 2;
      left.set(-.54, -.49, .85);
      right.set(-.49 + .94 * transfer, -.58 + .32 * Math.sin(Math.PI * transfer), .89);
      sprig.position.copy(left);
      sprig.rotation.z = -.18 + .13 * Math.sin(phase);
      pickedLeaf.position.set(right.x, right.y - .049, right.z);
      pickedLeaf.rotation.z = .44 * Math.sin(phase);
    },
    (phase, left, right) => {
      page.rotation.z = .14 + 2.85 * (.5 - .5 * Math.cos(phase));
      left.set(-.49, -.775, .79);
      right.set(.41 * Math.cos(page.rotation.z), -.765 + .42 * Math.sin(page.rotation.z), .75);
    },
    (phase, left, right) => {
      left.set(-.30, -.79, .80);
      right.set(.16 + .20 * Math.cos(phase * 2), -.60, .86 + .17 * Math.sin(phase));
      crayon.position.copy(right);
      crayon.position.y -= .067;
      crayon.rotation.z = -.28 + .10 * Math.sin(phase);
      drawing.forEach((dot, index) => { dot.visible = index < phase / turn * drawing.length; });
    },
    (phase, left, right) => {
      const tilt = .5 - .5 * Math.cos(phase);
      left.set(-.25, -.84, .68);
      right.set(.34 - .24 * tilt, -.60 + .23 * tilt, .84);
      can.position.copy(right);
      can.rotation.z = .15 + .46 * tilt;
      drops.forEach((drop, i) => {
        const fall = (phase * 3 / turn + i / 3) % 1;
        drop.visible = tilt > .57;
        drop.position.set(right.x - .32 - .20 * fall, -.40 - .19 * fall, .85);
      });
    },
    (phase, left, right) => {
      left.set(-.34, -.40 + .14 * Math.sin(phase * 2), .69);
      right.set(.30, -.40 - .14 * Math.sin(phase * 2), .69);
      for (const [index, grip] of [left, right].entries()) {
        sticks[index].position.copy(grip);
        sticks[index].position.z += .114;
        sticks[index].position.y -= .068;
        sticks[index].rotation.x = -.95 + (index ? -1 : 1) * .31 * Math.sin(phase * 2);
      }
    },
    (phase, left, right, mouth) => {
      const sip = .5 - .5 * Math.cos(phase);
      left.set(-.39, -.83, .73);
      right.set(.35, -.71, .90).lerp(mouth, sip);
      right.y -= .095 * sip;
      right.x += .11 * sip;
      cup.position.copy(right);
      cup.rotation.x = -.43 * sip;
    },
    (phase, left, right) => {
      left.set(-.56, -.84, .69);
      right.set(-.30 + .44 * Math.sin(phase), -.827, .88 + .115 * Math.cos(phase));
      cloth.position.x = right.x;
      cloth.position.z = right.z;
      cloth.rotation.y = .28 * Math.sin(phase);
      bubbles.forEach((bubble, i) => {
        bubble.position.set(right.x + (i - 1) * .14, -.79 + .04 * Math.sin(phase + i), right.z + .14);
      });
    },
    (phase, left, right) => {
      const move = .5 - .5 * Math.cos(phase);
      left.set(-.64, -.82, .77);
      right.set(-.40 + .87 * move, -.785 + .41 * Math.sin(Math.PI * move) + .410 * move, .95);
      block.position.copy(right);
      block.position.y -= .028;
      block.rotation.y = .35 * (1 - move);
    },
  ];

  return {
    draw(action, phase, left, right, mouth) {
      set.visible = action >= 0;
      if (action < 0) return;
      scenes.forEach((props, index) => { props.visible = index === action; });
      poses[action](phase, left, right, mouth);
    },
  };
}
