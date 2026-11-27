import * as THREE from './assets/three-r187.min.mjs';
import { createMascotStage } from './mascot.mjs';

export function createFaceMaskScene(canvas) {
  const { scene, resize, render } = createMascotStage(canvas, .6);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  scene.add(new THREE.HemisphereLight(0xfff9f3, 0x9f82b3, 1.65));
  const key = new THREE.DirectionalLight(0xfff3e5, 2.2);
  key.position.set(-3, 5, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xc3fff0, 2);
  rim.position.set(4, 3, -4);
  scene.add(rim);

  const character = new THREE.Group();
  scene.add(character);
  const material = (color, roughness = .52) => new THREE.MeshStandardMaterial({ color, roughness });
  const skin = material(0xad5d43);
  const hair = material(0x2b172c);
  const robe = material(0x9164ce);
  const trim = material(0xc495ea);
  const band = material(0xf286ae);
  const blush = material(0xd5676d);
  const ink = new THREE.MeshBasicMaterial({ color: 0x38162a });
  const shine = new THREE.MeshBasicMaterial({ color: 0xfff5e9 });
  const ball = new THREE.SphereGeometry(1, 36, 24);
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
  oval(robe, 0, -1.2, 0, 1.03, .47, .58);
  oval(skin, 0, -.88, .04, .36, .38, .33);
  oval(trim, -.31, -1.17, .47, .14, .37, .10).rotation.z = .56;
  oval(trim, .31, -1.17, .47, .14, .37, .10).rotation.z = -.56;
  oval(hair, 0, .39, -.25, 1.07, 1.16, .74);
  oval(hair, -.62, 1.22, -.24, .51, .46, .46);
  oval(hair, .62, 1.22, -.24, .51, .46, .46);
  oval(skin, -.91, .27, .02, .18, .26, .17);
  oval(skin, .91, .27, .02, .18, .26, .17);
  oval(skin, 0, .35, 0, .97, 1.06, .73);
  oval(band, 0, 1.12, -.015, .86, .30, .57).rotation.z = -.045;
  oval(band, -.30, 1.38, .45, .28, .15, .14).rotation.z = -.36;
  oval(band, .22, 1.40, .45, .27, .15, .14).rotation.z = .40;
  oval(blush, -.04, 1.39, .55, .14, .12, .11);

  const eyes = [-.34, .34].map((x) => {
    const eye = new THREE.Group();
    eye.position.set(x, .52, .667);
    character.add(eye);
    oval(ink, 0, 0, 0, .087, .122, .045, eye);
    oval(shine, -.022, .043, .039, .023, .027, .012, eye);
    return eye;
  });
  oval(blush, -.55, .23, .60, .145, .073, .032).rotation.y = -.38;
  oval(blush, .55, .23, .60, .145, .073, .032).rotation.y = .38;
  oval(skin, 0, .25, .73, .116, .095, .085);
  const mouth = oval(ink, 0, -.14, .643, .154, .073, .034);
  const smile = oval(blush, 0, -.17, .665, .086, .032, .02);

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
    vertices.setZ(i, .73 * curve + .036);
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
  const arms = [-1, 1].map((side) => ({
    side,
    shoulder: new THREE.Vector3(side * .78, -1.04, .14),
    sleeve: oval(robe, 0, 0, 0, .17, 1, .16),
    forearm: oval(skin, 0, 0, 0, .111, 1, .106),
    hand: oval(skin, 0, 0, 0, .13, .18, .085),
  }));

  function draw(state, seconds) {
    const active = state === 'running' || state === 'paused';
    const done = state === 'done';
    const applied = active ? (reducedMotion.matches ? 1 : THREE.MathUtils.smoothstep(seconds, 0, .8))
      : done ? 1 - THREE.MathUtils.smoothstep(seconds, .12, 1.15) : 0;
    const phase = Math.max(0, seconds - .8) * (2 * Math.PI / 3.2);
    character.position.y = active ? .035 * applied * Math.sin(phase) : 0;
    character.rotation.y = active ? .09 * applied * Math.sin(phase) : 0;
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
      hand.rotation.z = side * (.46 - .25 * applied);
    }

    const blink = active ? Math.max(0, 1 - Math.abs(phase % (2 * Math.PI) - 3.4) / .24) : 0;
    for (const eye of eyes) eye.scale.y = 1 - .9 * blink;
    mouth.scale.y = done ? .106 - .033 * applied : .073;
    smile.visible = done;
    render();
  }

  return { resize, draw };
}
