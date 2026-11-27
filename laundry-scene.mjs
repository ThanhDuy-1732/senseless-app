import * as THREE from './assets/three-r187.min.mjs';
import { createMascotStage } from './mascot.mjs';

export function createLaundryScene(canvas) {
  const { scene, resize, render } = createMascotStage(canvas, -2.75);
  scene.add(new THREE.HemisphereLight(0xfffaf5, 0xc7abff, 1.68));
  for (const [color, strength, position] of [
    [0xfff5e6, 2.35, [-4, 5, 6]], [0x96fff2, 1.75, [3, 4, -5]],
  ]) {
    const light = new THREE.DirectionalLight(color, strength);
    light.position.set(...position);
    scene.add(light);
  }

  const paint = (color, roughness = .43) => new THREE.MeshStandardMaterial({ color, roughness });
  const mint = paint(0xa9eee0, .31);
  const ivory = paint(0xfff4e2, .34);
  const lavender = paint(0xbba2ed, .39);
  const purple = paint(0x7456b9);
  const teal = paint(0x39778c, .31);
  const navy = paint(0x27385d);
  const pink = paint(0xff8db7);
  const lime = paint(0xc9f256);
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const statusLight = new THREE.MeshStandardMaterial({ color: 0xcafa64, emissive: 0x8bef2d });

  function mesh(geometry, material, parent, x = 0, y = 0, z = 0) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }

  const sphere = new THREE.SphereGeometry(1, 20, 14);
  function oval(material, parent, x, y, z, sx, sy, sz) {
    const object = mesh(sphere, material, parent, x, y, z);
    object.scale.set(sx, sy, sz);
    return object;
  }

  function extrude(shape, depth, bevel) {
    const raw = new THREE.ExtrudeGeometry(shape, {
      depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 22,
    });
    raw.deleteAttribute('normal');
    raw.deleteAttribute('uv');
    const geometry = THREE.mergeVertices(raw);
    geometry.computeVertexNormals();
    raw.dispose();
    return geometry;
  }

  function box(material, parent, x, y, z, w, h, depth, corner, bevel) {
    const a = w / 2;
    const b = h / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-a + corner, -b);
    shape.lineTo(a - corner, -b);
    shape.quadraticCurveTo(a, -b, a, -b + corner);
    shape.lineTo(a, b - corner);
    shape.quadraticCurveTo(a, b, a - corner, b);
    shape.lineTo(-a + corner, b);
    shape.quadraticCurveTo(-a, b, -a, b - corner);
    shape.lineTo(-a, -b + corner);
    shape.quadraticCurveTo(-a, -b, -a + corner, -b);
    return mesh(extrude(shape, depth, bevel), material, parent, x, y, z - depth / 2);
  }

  function disk(material, parent, x, y, z, radius, depth) {
    const object = mesh(new THREE.CylinderGeometry(radius, radius, depth, 48), material, parent, x, y, z);
    object.rotation.x = Math.PI / 2;
    return object;
  }

  const base = mesh(new THREE.CylinderGeometry(1.68, 1.81, .20, 60), lavender, scene, 0, -1.63);
  base.scale.z = .77;
  const rim = mesh(new THREE.CylinderGeometry(1.84, 1.77, .15, 60), purple, scene, 0, -1.80);
  rim.scale.z = .77;
  const shadow = mesh(new THREE.CircleGeometry(1, 48),
    new THREE.MeshBasicMaterial({ color: 0x5d4a93, transparent: true, opacity: .33 }), scene, 0, -1.527, .03);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.16, .69, 1);

  const washer = new THREE.Group();
  scene.add(washer);
  box(mint, washer, 0, -.03, -.10, 2.14, 2.45, .98, .17, .13);
  box(ivory, washer, 0, -.04, .49, 2.09, 2.37, .15, .15, .07);
  box(lavender, washer, 0, .87, .637, 1.98, .45, .07, .095, .034);
  box(navy, washer, -.42, .88, .70, .70, .22, .035, .05, .019);
  const indicator = box(statusLight, washer, -.55, .88, .74, .25, .048, .009, .016, .007);
  oval(ivory, washer, -.11, .88, .736, .036, .036, .015);
  disk(ivory, washer, .57, .88, .78, .156, .11);
  const dialMark = oval(teal, washer, .57, .962, .838, .025, .040, .007);
  oval(lime, washer, .86, .88, .732, .049, .049, .036);
  for (const x of [-.76, .76]) {
    box(purple, washer, x, -1.41, .18, .37, .18, .43, .04, .04);
  }

  const drumY = -.32;
  disk(navy, washer, 0, drumY, .65, .788, .10);
  disk(teal, washer, 0, drumY, .727, .682, .095);
  const drum = new THREE.Group();
  drum.position.set(0, drumY, .785);
  washer.add(drum);
  for (let index = 0; index < 16; index++) {
    const a = index * Math.PI / 8;
    oval(navy, drum, Math.cos(a) * .604, Math.sin(a) * .604, .019, .026, .026, .01);
  }

  const shirt = new THREE.Shape();
  shirt.moveTo(-.15, .26);
  shirt.lineTo(-.35, .12);
  shirt.lineTo(-.25, -.04);
  shirt.lineTo(-.15, .01);
  shirt.lineTo(-.14, -.24);
  shirt.quadraticCurveTo(0, -.27, .16, -.23);
  shirt.lineTo(.16, .02);
  shirt.lineTo(.27, -.04);
  shirt.lineTo(.35, .12);
  shirt.lineTo(.15, .26);
  shirt.quadraticCurveTo(0, .11, -.15, .26);
  const laundry = [
    mesh(extrude(shirt, .09, .036), pink, drum, -.18, -.10, .035),
    oval(lime, drum, .21, -.20, .10, .30, .16, .095),
    oval(lavender, drum, .15, .18, .112, .22, .14, .080),
  ];
  laundry[0].rotation.z = -.47;
  laundry[1].rotation.z = .48;
  laundry[2].rotation.z = -.4;

  const doorHinge = new THREE.Group();
  doorHinge.position.set(-.74, drumY, .86);
  washer.add(doorHinge);
  const ringShape = new THREE.Shape();
  ringShape.absarc(0, 0, .757, 0, Math.PI * 2, false);
  const hole = new THREE.Shape();
  hole.absarc(0, 0, .658, 0, Math.PI * 2, true);
  ringShape.holes.push(hole);
  mesh(extrude(ringShape, .095, .045), ivory, doorHinge, .74, 0, -.024);
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x8cf5ef, roughness: .22, transparent: true, opacity: .27, depthWrite: false, clearcoat: .6,
  });
  oval(glass, doorHinge, .74, 0, .091, .676, .676, .138);
  const reflection = new THREE.MeshBasicMaterial({
    color: 0xe3ffff, transparent: true, opacity: .45, depthWrite: false,
  });
  oval(reflection, doorHinge, .52, .39, .188, .16, .029, .009).rotation.z = .49;
  oval(reflection, doorHinge, 1.09, -.38, .185, .08, .020, .007).rotation.z = .65;
  box(lavender, doorHinge, 1.44, .026, .107, .115, .27, .044, .04, .027);
  const bubbles = Array.from({ length: 13 }, (_, index) => oval(index % 3 ? mint : white, drum, 0, 0, 0, .06, .06, .06));
  const confetti = Array.from({ length: 10 }, (_, index) => {
    const geometry = new THREE.IcosahedronGeometry(.10, 0);
    return mesh(geometry, [lime, pink, mint][index % 3], scene);
  });

  function draw(state, seconds) {
    const running = state === 'running' || state === 'paused';
    const done = state === 'done';
    const turn = seconds * Math.PI * 2 / 1.4;
    const wobble = Math.sin(turn * 4);
    const opening = done ? Math.min(seconds * 1.75, 1) : 0;
    washer.position.y = running ? .028 * (1 + Math.cos(turn * 4)) : 0;
    washer.rotation.z = running ? .030 * wobble : (done ? .041 * Math.sin(seconds * 11) * (1 - opening) : 0);
    washer.rotation.y = .04 + (running ? .038 * Math.sin(turn * 2) : 0);
    drum.rotation.z = running ? -turn : 0;
    indicator.material.emissiveIntensity = running ? .56 + .21 * wobble : (done ? .9 : .13);
    const dialAngle = running ? turn : 0;
    dialMark.position.set(.57 - .082 * Math.sin(dialAngle), .88 + .082 * Math.cos(dialAngle), .838);
    dialMark.rotation.z = dialAngle;
    laundry[0].rotation.z = -.47 + (running ? .14 * wobble : 0);
    laundry[1].rotation.z = .48 + (running ? .13 * Math.cos(turn * 3) : 0);
    laundry[2].rotation.z = -.4 + (running ? .20 * Math.sin(turn * 2) : 0);
    doorHinge.rotation.y = -1.96 * (1 - (1 - opening) ** 3);

    for (const [index, bubble] of bubbles.entries()) {
      const progress = (seconds / 1.4 + index / bubbles.length) % 1;
      const angle = index * 2.4 + turn;
      bubble.visible = running;
      bubble.position.set(Math.cos(angle) * progress * .58, Math.sin(angle) * progress * .58, .21);
      bubble.scale.setScalar((.04 + index % 4 * .016) * Math.sin(progress * Math.PI));
    }
    for (const [index, piece] of confetti.entries()) {
      const angle = index * Math.PI * 2 / confetti.length;
      const radius = 1.1 + (index % 3 * .22) + opening * .35;
      piece.visible = done;
      piece.position.set(Math.cos(angle) * radius, .62 + Math.sin(angle) * radius * .72, .91);
      piece.rotation.set(seconds * 2, angle + seconds * 4, angle);
      piece.scale.setScalar(index % 2 ? .63 : .88);
    }
    render();
  }

  return { resize, draw };
}
