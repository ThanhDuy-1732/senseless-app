import * as THREE from './assets/three-r187.min.mjs';
import { createMascotStage } from './mascot.mjs';
import { contactShadow, lightScene, modelParts, texturedPaint } from './scene-parts.mjs';

export function createFaceMaskScene(canvas) {
  const { scene, resize, render } = createMascotStage(canvas, .6, true);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  lightScene(scene, 0x9ce9ce);

  const character = new THREE.Group();
  scene.add(character);
  const material = (color, roughness = .52) => new THREE.MeshStandardMaterial({ color, roughness });
  const skin = new THREE.MeshPhysicalMaterial({
    color: 0xb87861, roughness: .58, sheen: .14, clearcoat: .14, clearcoatRoughness: .64,
  });
  const faceSkin = texturedPaint('#af6c56', (ctx) => {
    for (const x of [.139, .356]) {
      ctx.save();
      ctx.translate(x, .592);
      ctx.scale(1, 1.55);
      const blush = ctx.createRadialGradient(0, 0, 0, 0, 0, .066);
      blush.addColorStop(0, '#bc645c');
      blush.addColorStop(1, '#bc645c00');
      ctx.fillStyle = blush;
      ctx.fillRect(-.07, -.07, .14, .14);
      ctx.restore();
    }
  }, 'skin', .54);
  const hair = texturedPaint('#291d32', (ctx) => {
    ctx.lineWidth = .004;
    for (let i = 0; i <= 60; i++) {
      const x = i / 60;
      ctx.strokeStyle = i % 2 ? '#4a3048' : '#39273e';
      ctx.beginPath();
      ctx.moveTo(x - .09, 0);
      ctx.bezierCurveTo(x + .05, .28, x - .06, .74, x + .03, 1);
      ctx.stroke();
    }
  }, 'fabric', .47);
  const robe = texturedPaint('#836da9', null, 'fabric');
  const trim = texturedPaint('#c0a1c9', null, 'fabric');
  const band = texturedPaint('#bf7398', (ctx) => {
    ctx.strokeStyle = '#d28aaf';
    ctx.lineWidth = .007;
    for (let i = 0; i <= 20; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i / 20);
      ctx.lineTo(1, i / 20);
      ctx.stroke();
    }
  }, 'fabric');
  const blush = material(0xb2616c);
  const lip = new THREE.MeshPhysicalMaterial({ color: 0x955368, roughness: .51, clearcoat: .35 });
  const ink = new THREE.MeshBasicMaterial({ color: 0x38162a });
  const shine = new THREE.MeshBasicMaterial({ color: 0xfff5e9 });
  const ball = new THREE.SphereGeometry(1, 48, 32);
  function oval(paint, x, y, z, sx, sy, sz, parent = character) {
    const object = new THREE.Mesh(ball, paint);
    object.position.set(x, y, z);
    object.scale.set(sx, sy, sz);
    parent.add(object);
    return object;
  }

  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.48, .15, 56), material(0x4e9c88));
  base.position.y = -1.7;
  base.scale.z = .73;
  scene.add(base);
  contactShadow(scene, 0, -1.624, .12, 2.51, 1.48);
  const { cylinder, box } = modelParts();
  const ceramic = material(0xdedccd, .36);
  const jade = material(0x5b9784, .31);
  const tray = texturedPaint('#b18e68', null, 'wood', .46);
  box(scene, tray, 1.12, -1.541, .59, .75, .09, .55, .09).rotation.y = -.12;
  cylinder(scene, jade, 1.23, -1.30, .62, .14, .16, .43);
  cylinder(scene, ceramic, 1.23, -1.063, .62, .075, .075, .08);
  box(scene, ceramic, 1.26, -1.004, .64, .22, .031, .10, .023);
  box(scene, ceramic, 1.23, -1.304, .761, .161, .126, .014, .032);
  cylinder(scene, ceramic, .91, -1.419, .74, .135, .127, .14);
  cylinder(scene, jade, .91, -1.338, .74, .142, .142, .035);
  oval(robe, 0, -1.2, 0, 1.03, .47, .58);
  oval(trim, -.62, -1.36, .42, .09, .15, .043).rotation.z = -.24;
  oval(trim, .61, -1.38, .41, .13, .055, .04).rotation.z = .35;
  oval(skin, 0, -.88, .04, .36, .38, .33);
  oval(trim, -.31, -1.17, .47, .14, .37, .10).rotation.z = .56;
  oval(trim, .31, -1.17, .47, .14, .37, .10).rotation.z = -.56;
  oval(hair, 0, .39, -.25, 1.07, 1.16, .74);
  oval(hair, -.62, 1.22, -.24, .51, .46, .46);
  oval(hair, .62, 1.22, -.24, .51, .46, .46);
  oval(skin, -.91, .27, .02, .18, .26, .17);
  oval(skin, .91, .27, .02, .18, .26, .17);
  const faceShape = new THREE.SphereGeometry(1, 64, 42);
  const faceVertices = faceShape.attributes.position;
  for (let i = 0; i < faceVertices.count; i++) {
    const x = faceVertices.getX(i);
    const y = faceVertices.getY(i);
    const z = faceVertices.getZ(i);
    const front = Math.max(0, z);
    const socket = Math.exp(-((Math.abs(x) - .34) ** 2 * 32 + (y - .16) ** 2 * 43));
    const cheeks = Math.exp(-((Math.abs(x) - .49) ** 2 * 15 + (y + .11) ** 2 * 21));
    faceVertices.setX(i, x * (y < -.27 ? 1 + .17 * (y + .27) : 1));
    faceVertices.setZ(i, z + front ** 3 * (.077 * cheeks - .094 * socket));
  }
  faceShape.computeVertexNormals();
  const skinMesh = new THREE.Mesh(faceShape, faceSkin);
  skinMesh.position.set(0, .35, 0);
  skinMesh.scale.set(.97, 1.06, .73);
  character.add(skinMesh);
  for (const side of [-1, 1]) {
    oval(robe, side * .942, -.005, .129, .050, .054, .033);
    oval(shine, side * .943, -.040, .154, .032, .033, .019);
    const sweep = oval(hair, side * .68, .96, .382, .108, .37, .169);
    sweep.rotation.z = side * -.37;
  }
  oval(band, 0, 1.12, -.015, .86, .30, .57).rotation.z = -.045;
  oval(band, -.30, 1.38, .45, .28, .15, .14).rotation.z = -.36;
  oval(band, .22, 1.40, .45, .27, .15, .14).rotation.z = .40;
  oval(blush, -.04, 1.39, .55, .14, .12, .11);

  const eyes = [-.34, .34].map((x) => {
    const eye = new THREE.Group();
    eye.position.set(x, .52, .615);
    eye.rotation.y = Math.sign(x) * .28;
    character.add(eye);
    oval(ink, 0, 0, 0, .134, .101, .045, eye);
    oval(shine, 0, -.010, .033, .106, .078, .020, eye);
    oval(material(0x73534c), .005, -.014, .047, .073, .075, .024, eye);
    oval(ink, .007, -.012, .062, .053, .067, .022, eye);
    oval(shine, -.019, .027, .083, .018, .023, .009, eye);
    oval(shine, .028, -.035, .080, .010, .012, .006, eye);
    const brow = oval(hair, x - .018, .740, .617, .160, .026, .035);
    oval(hair, -.117 * Math.sign(x), .032, .016, .036, .013, .010, eye);
    brow.rotation.z = -.20 * Math.sign(x);
    return { eye, brow };
  });
  oval(skin, 0, .249, .715, .088, .146, .091);
  oval(skin, 0, .202, .766, .110, .066, .072);
  for (const x of [-.084, .084]) oval(blush, x, .166, .801, .024, .010, .017);
  const mouth = oval(lip, 0, -.141, .653, .147, .053, .048);
  const smile = oval(ink, 0, -.149, .687, .111, .012, .018);

  const width = 1.74;
  const height = 1.82;
  const sheetTextureCanvas = document.createElement('canvas');
  sheetTextureCanvas.width = sheetTextureCanvas.height = 512;
  const paint = sheetTextureCanvas.getContext('2d');
  paint.translate(256, 256);
  paint.scale(512 / width, -512 / height);
  const sheetPath = new Path2D(
    'M 0 .86 C -.56 .86 -.84 .62 -.84 .15 C -.84 -.40 -.49 -.86 0 -.86 ' +
    'C .49 -.86 .84 -.40 .84 .15 C .84 .62 .56 .86 0 .86 Z',
  );
  for (const [x, y, rx, ry] of [[-.34, .17, .20, .14], [.34, .17, .20, .14], [0, -.12, .13, .08], [0, -.49, .23, .12]]) {
    sheetPath.moveTo(x + rx, y);
    sheetPath.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    sheetPath.closePath();
  }
  paint.fillStyle = '#d2f4d8';
  paint.fill(sheetPath, 'evenodd');
  paint.save();
  paint.clip(sheetPath, 'evenodd');
  paint.strokeStyle = '#f7fff2a8';
  paint.lineWidth = .0025;
  for (let i = -45; i <= 45; i++) {
    paint.beginPath();
    paint.moveTo(i * .055 - .35, -1);
    paint.lineTo(i * .055 + .35, 1);
    paint.stroke();
  }
  paint.restore();
  paint.strokeStyle = '#9dd5b4';
  paint.lineWidth = .019;
  paint.stroke(sheetPath);
  paint.strokeStyle = '#b6e2c4';
  paint.lineWidth = .012;
  for (const side of [-1, 1]) {
    paint.beginPath();
    paint.moveTo(side * .80, -.12);
    paint.quadraticCurveTo(side * .65, -.04, side * .56, -.13);
    paint.moveTo(side * .49, -.67);
    paint.quadraticCurveTo(side * .41, -.55, side * .40, -.45);
    paint.stroke();
  }
  const sheetTexture = new THREE.CanvasTexture(sheetTextureCanvas);
  sheetTexture.colorSpace = THREE.SRGBColorSpace;
  const sheetGeometry = new THREE.PlaneGeometry(width, height, 36, 36);
  const vertices = sheetGeometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const curve = Math.sqrt(Math.max(0, 1 - (x / .97) ** 2 - (y / 1.06) ** 2));
    vertices.setZ(i, .73 * curve + .046 + .011 * Math.sin(x * 18 + y * 4) * Math.abs(y) ** 2);
  }
  sheetGeometry.computeVertexNormals();
  const sheet = new THREE.Mesh(sheetGeometry, new THREE.MeshStandardMaterial({
    map: sheetTexture, alphaTest: .5, roughness: .7, side: THREE.DoubleSide,
  }));
  character.add(sheet);

  const axis = new THREE.Vector3(0, 1, 0);
  const elbow = new THREE.Vector3();
  const handTarget = new THREE.Vector3();
  const direction = new THREE.Vector3();
  function connect(segment, from, to) {
    direction.subVectors(to, from);
    segment.position.copy(from).lerp(to, .5);
    const length = direction.length();
    segment.quaternion.setFromUnitVectors(axis, direction.divideScalar(length));
    segment.scale.y = length / 2 + .10;
  }
  const arms = [-1, 1].map((side) => {
    const hand = new THREE.Group();
    character.add(hand);
    oval(skin, 0, 0, 0, .116, .124, .074, hand);
    for (const [index, x] of [-.073, -.024, .024, .072].entries()) {
      const height = .105 - Math.abs(x) * .37;
      oval(skin, x, .112, .015, .036, height, .041, hand).rotation.z = (1.5 - index) * .11;
      oval(band, x, .151, .047, .022, .035, .009, hand);
    }
    oval(skin, -side * .101, -.03, .019, .060, .096, .041, hand).rotation.z = side * -.44;
    return {
      side, hand,
      shoulder: new THREE.Vector3(side * .78, -1.04, .14),
      sleeve: oval(robe, 0, 0, 0, .17, 1, .16),
      forearm: oval(skin, 0, 0, 0, .111, 1, .106),
    };
  });

  function draw(state, seconds) {
    const active = state === 'running' || state === 'paused';
    const done = state === 'done';
    const applied = active ? (reducedMotion.matches ? 1 : THREE.MathUtils.smoothstep(seconds, 0, .8))
      : done ? 1 - THREE.MathUtils.smoothstep(seconds, .12, 1.15) : 0;
    const phase = Math.max(0, seconds - .8) * (2 * Math.PI / 3.2);
    const breath = Math.sin(phase);
    character.position.y = active ? .049 * applied * breath : 0;
    character.rotation.y = active ? .15 * applied * breath : .045 * Math.sin(seconds * 3);
    character.rotation.z = active ? .053 * applied * Math.sin(phase + .5) : done ? -.059 * (1 - applied) : 0;
    sheet.position.set(done ? .29 * (1 - applied) : 0, -.82 + 1.17 * applied, .66 * (1 - applied));
    sheet.rotation.set(.25 * (1 - applied), 0, done ? -.25 * (1 - applied) : 0);
    sheet.scale.setScalar(.69 + .31 * applied);
    sheet.updateMatrix();

    for (const { side, shoulder, sleeve, forearm, hand } of arms) {
      const pat = applied * (active ? (.5 - .5 * Math.cos(phase + (side === 1 ? Math.PI : 0))) : 0);
      handTarget.set(side * (.86 - .12 * pat), -.11 + .30 * pat, .35 + .13 * pat);
      handTarget.applyMatrix4(sheet.matrix);
      elbow.set(side * (1.04 + .12 * applied), -.95 + .20 * applied, .35);
      connect(sleeve, shoulder, elbow);
      connect(forearm, elbow, handTarget);
      hand.position.copy(handTarget);
      hand.rotation.x = -.15 + .21 * pat;
      hand.rotation.y = side * (.17 + .20 * pat);
      hand.rotation.z = side * (.46 - .25 * applied - .13 * pat);
    }

    const blink = active ? Math.max(0, 1 - Math.abs(phase % (2 * Math.PI) - 3.4) / .24) : 0;
    for (const [index, { eye, brow }] of eyes.entries()) {
      eye.scale.y = 1 - .9 * blink;
      brow.position.y = .740 + (active ? .018 * Math.sin(phase + index * .6) : .014 * (1 - applied));
    }
    mouth.scale.y = done ? .064 + .025 * (1 - applied) : .053;
    smile.scale.x = done ? .121 : .106;
    render(seconds);
  }

  return { resize, draw };
}
