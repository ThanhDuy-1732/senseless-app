import * as THREE from './assets/three-r187.min.mjs';

export function createToothScene(canvas) {
  const vector = (x, y, z) => new THREE.Vector3(x, y, z);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera();
  camera.position.set(2.1, 1.3, 9);
  camera.lookAt(0, -.08, 0);
  scene.add(new THREE.HemisphereLight(0xfff9eb, 0xa58bd7, 1.65));

  const light = (color, intensity, x, y, z) => {
    const key = new THREE.DirectionalLight(color, intensity);
    key.position.set(x, y, z);
    scene.add(key);
  };
  light(0xfff3e3, 2.2, -3, 5, 6);
  light(0xf6aeff, 1.4, 4, 3, -4);

  const material = (color, roughness = .46) => new THREE.MeshStandardMaterial({ color, roughness });
  const enamel = new THREE.MeshPhysicalMaterial({ color: 0xfff6e6, roughness: .27, clearcoat: .6 });
  const ink = material(0x2c2145);
  const dark = new THREE.MeshBasicMaterial({ color: 0x251831 });
  const pink = material(0xf08cb7);
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lime = material(0xbfec48, .32);
  const grip = material(0x7545cd);
  const bristles = material(0x5adfbd);
  const foamMaterial = new THREE.MeshPhysicalMaterial({ color: 0xdffcf6, roughness: .24, clearcoat: .7 });
  const sphere = new THREE.SphereGeometry(1, 24, 16);
  const mesh = (geometry, paint, parent, x = 0, y = 0, z = 0) => {
    const object = new THREE.Mesh(geometry, paint);
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  };
  const oval = (paint, parent, x, y, z, sx, sy, sz) => {
    const object = mesh(sphere, paint, parent, x, y, z);
    object.scale.set(sx, sy, sz);
    return object;
  };
  const rounded = (paint, parent, radius, length, x, y, z) =>
    mesh(new THREE.CapsuleGeometry(radius, length, 6, 12), paint, parent, x, y, z);

  const platform = mesh(new THREE.CylinderGeometry(1.82, 1.91, .19, 64), material(0xaa8bf1), scene, 0, -1.65, 0);
  platform.scale.z = .73;
  const rim = mesh(new THREE.CylinderGeometry(1.92, 1.84, .14, 64), material(0x633cc1), scene, 0, -1.81, 0);
  rim.scale.z = .73;
  const shadow = mesh(new THREE.CircleGeometry(1, 48),
    new THREE.MeshBasicMaterial({ color: 0x7153b0, transparent: true, opacity: .28 }), scene, 0, -1.549, .13);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.28, .6, 1);

  const character = new THREE.Group();
  scene.add(character);
  const tooth = new THREE.Shape();
  tooth.moveTo(0, 1.16);
  tooth.bezierCurveTo(-.33, 1.14, -.83, 1.57, -1.11, 1.15);
  tooth.bezierCurveTo(-1.42, .7, -1.17, .25, -.97, -.08);
  tooth.bezierCurveTo(-.79, -.38, -.85, -.98, -.65, -1.18);
  tooth.bezierCurveTo(-.46, -1.37, -.30, -1.00, -.23, -.76);
  tooth.bezierCurveTo(-.08, -.29, .08, -.29, .23, -.76);
  tooth.bezierCurveTo(.30, -1.00, .46, -1.37, .65, -1.18);
  tooth.bezierCurveTo(.85, -.98, .79, -.38, .97, -.08);
  tooth.bezierCurveTo(1.17, .25, 1.42, .7, 1.11, 1.15);
  tooth.bezierCurveTo(.83, 1.57, .33, 1.14, 0, 1.16);
  mesh(new THREE.ExtrudeGeometry(tooth, {
    depth: .48, bevelThickness: .29, bevelSize: .16, bevelSegments: 9, curveSegments: 14,
  }), enamel, character, 0, .12, -.29);

  const eyes = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(side * .43, .51, .50);
    character.add(eye);
    oval(dark, eye, 0, 0, 0, .095, .146, .071);
    oval(white, eye, -.023, .046, .064, .031, .038, .018);
    eyes.push(eye);
    oval(pink, character, side * .73, .23, .47, .158, .086, .033);
    oval(grip, character, side * .57, -1.35, .10, .096, .19, .093);
    const shoe = oval(lime, character, side * .59, -1.43, .29, .27, .127, .33);
    shoe.rotation.y = side * .23;
  }

  const smile = new THREE.Shape();
  smile.moveTo(-.27, .05);
  smile.quadraticCurveTo(0, -.065, .27, .05);
  smile.bezierCurveTo(.24, -.28, .11, -.36, 0, -.36);
  smile.bezierCurveTo(-.11, -.36, -.24, -.28, -.27, .05);
  const mouth = new THREE.Group();
  mouth.position.set(0, .22, .52);
  character.add(mouth);
  mesh(new THREE.ExtrudeGeometry(smile, { depth: .014, bevelEnabled: false }), dark, mouth);
  oval(pink, mouth, 0, -.267, .015, .115, .056, .020);

  const brush = new THREE.Group();
  character.add(brush);
  rounded(lime, brush, .088, 1.25, .50, 0, 0).rotation.z = Math.PI / 2;
  rounded(grip, brush, .093, .41, .87, 0, .012).rotation.z = Math.PI / 2;
  const head = oval(lime, brush, -.20, .015, 0, .265, .091, .13);
  head.rotation.z = -.08;
  for (let column = 0; column < 5; column++) {
    for (const depth of [-.065, .065]) {
      const paint = column % 2 ? enamel : bristles;
      rounded(paint, brush, .042, .094, -.36 + column * .077, .118, depth);
    }
  }
  oval(enamel, brush, .89, -.035, .013, .16, .14, .12);
  for (const dx of [-.08, .01, .09]) {
    oval(enamel, brush, .89 + dx, .016, .13, .051, .085, .053);
  }

  const leftHand = oval(enamel, character, 0, 0, 0, .16, .175, .13);
  const thumb = oval(enamel, leftHand, .66, .28, .05, .48, .46, .65);
  thumb.rotation.z = -.48;
  const limbGeometry = new THREE.CylinderGeometry(.060, .070, 1, 10);
  const makeArm = () => [
    mesh(limbGeometry, ink, character), mesh(limbGeometry, ink, character),
    oval(ink, character, 0, 0, 0, .067, .067, .067),
  ];
  const leftArm = makeArm();
  const rightArm = makeArm();
  const up = vector(0, 1, 0);
  const direction = vector(0, 0, 0);
  function connect(part, start, end) {
    direction.subVectors(end, start);
    part.position.copy(start).addScaledVector(direction, .5);
    part.scale.y = direction.length();
    part.quaternion.setFromUnitVectors(up, direction.normalize());
  }
  function poseArm(parts, shoulder, elbow, hand) {
    connect(parts[0], shoulder, elbow);
    connect(parts[1], elbow, hand);
    parts[2].position.copy(elbow);
  }

  const foam = Array.from({ length: 11 }, () => oval(foamMaterial, character, 0, 0, 0, .10, .10, .10));
  const sparkleMaterial = material(0xe4ff76);
  const sparkles = Array.from({ length: 6 }, () => {
    const star = new THREE.Group();
    character.add(star);
    const points = new THREE.IcosahedronGeometry(1, 0);
    mesh(points, sparkleMaterial, star).scale.set(.09, .27, .075);
    mesh(points, sparkleMaterial, star).scale.set(.23, .075, .075);
    return star;
  });

  const leftShoulder = vector(-1.01, .19, .06);
  const rightShoulder = vector(1.01, .19, .06);
  const leftElbow = vector(0, 0, 0);
  const rightElbow = vector(0, 0, 0);
  const brushHand = vector(0, 0, 0);
  const brushHead = vector(0, 0, 0);
  const fullTurn = Math.PI * 2;

  function resize(width, height, pixelRatio) {
    renderer.setPixelRatio(Math.min(pixelRatio, 1.75));
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const halfHeight = Math.max(2.12, 2.18 / aspect);
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.updateProjectionMatrix();
  }

  function draw(state, seconds) {
    const brushing = state === 'running' || state === 'paused';
    const cheering = state === 'done';
    const phase = seconds * fullTurn;
    const scrub = Math.sin(phase * 2.6);
    const groove = Math.sin(phase * .8);
    const bounce = Math.min(1, seconds / .2) * Math.max(0, 1 - seconds / 1.65);
    character.position.y = brushing ? .035 + .024 * Math.cos(phase * 5.2)
      : cheering ? .48 * bounce * Math.abs(Math.sin(phase * 1.45)) : .025 * groove;
    character.rotation.y = brushing ? -.10 + .15 * groove : -.13 + .075 * groove;
    character.rotation.z = brushing ? .055 * scrub : cheering ? .16 * bounce * scrub : -.035;
    const blink = Math.max(0, 1 - Math.abs(seconds % 3.3 - 2.1) / .11);
    for (const eye of eyes) eye.scale.y = 1 - .92 * blink;
    mouth.scale.y = brushing ? .72 + .15 * scrub : 1;

    if (brushing) {
      brush.position.set(.15 + .31 * scrub, -.025 + .07 * groove, .76 + .05 * groove);
      brush.rotation.set(.17 + .24 * groove, .12 * groove, -.025 + .14 * scrub);
      leftHand.position.set(-1.22, -.16 + .13 * groove, .16);
      leftElbow.set(-1.31, -.39, .13);
    } else {
      brush.position.set(1.00, -.21, .18);
      brush.rotation.set(.16, -.21, (cheering ? .65 : .45) + .10 * groove);
      leftHand.position.set(-1.54, .49 + (cheering ? .31 : .20) * scrub + (cheering ? .30 : 0), .20);
      leftElbow.set(-1.48, .09, .08);
    }
    brushHand.set(.89, -.035, .013).applyEuler(brush.rotation).add(brush.position);
    rightElbow.set(Math.max(1.10, brushHand.x - .12), brushHand.y - .38, brushHand.z * .50);
    poseArm(rightArm, rightShoulder, rightElbow, brushHand);
    poseArm(leftArm, leftShoulder, leftElbow, leftHand.position);
    leftHand.rotation.z = -.48 + .36 * scrub;

    brushHead.set(-.20, .17, .055).applyEuler(brush.rotation).add(brush.position);
    for (const [index, bubble] of foam.entries()) {
      const age = (seconds * 1.65 + index / foam.length) % 1;
      bubble.visible = brushing;
      bubble.position.copy(brushHead);
      bubble.position.x += Math.sin(index * 2.4) * age * .48;
      bubble.position.y += age * (.15 + index % 4 * .09);
      bubble.position.z += .07 + age * .15;
      bubble.scale.setScalar((.05 + index % 3 * .021) * (1.0 - .64 * age));
    }
    for (const [index, star] of sparkles.entries()) {
      star.visible = cheering;
      const angle = index * fullTurn / sparkles.length + seconds * .9;
      star.position.set(Math.cos(angle) * 1.67, .38 + Math.sin(angle) * 1.34, .85);
      star.rotation.set(.3, seconds * 2.6 + index, angle);
      star.scale.setScalar(.56 + .54 * bounce + .20 * Math.sin(angle + phase));
    }
    renderer.render(scene, camera);
  }

  return { resize, draw };
}
