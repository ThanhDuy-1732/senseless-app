import * as THREE from './assets/three-r187.min.mjs';

export const vector = (x, y, z) => new THREE.Vector3(x, y, z);
export const turn = Math.PI * 2;
export const paint = (color, roughness = .53) => new THREE.MeshStandardMaterial({ color, roughness });

export function modelParts() {
  const sphere = new THREE.SphereGeometry(1, 32, 24);
  const up = vector(0, 1, 0);
  const direction = new THREE.Vector3();

  function mesh(parent, geometry, material, x, y, z) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }

  function oval(parent, material, x, y, z, sx, sy, sz) {
    const object = mesh(parent, sphere, material, x, y, z);
    object.scale.set(sx, sy, sz);
    return object;
  }

  function profile(parent, material, shape, x, y, z, depth, bevel) {
    const raw = new THREE.ExtrudeGeometry(shape, {
      depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 16,
    });
    raw.deleteAttribute('normal');
    raw.deleteAttribute('uv');
    const geometry = THREE.mergeVertices(raw);
    raw.dispose();
    geometry.computeVertexNormals();
    if (material.map) {
      geometry.computeBoundingBox();
      const bounds = geometry.boundingBox;
      const positions = geometry.attributes.position;
      const normals = geometry.attributes.normal;
      const uv = [];
      for (let i = 0; i < positions.count; i++) {
        const px = (positions.getX(i) - bounds.min.x) / (bounds.max.x - bounds.min.x || 1);
        const py = (positions.getY(i) - bounds.min.y) / (bounds.max.y - bounds.min.y || 1);
        const pz = (positions.getZ(i) - bounds.min.z) / (bounds.max.z - bounds.min.z || 1);
        const nx = Math.abs(normals.getX(i));
        const ny = Math.abs(normals.getY(i));
        const nz = Math.abs(normals.getZ(i));
        uv.push(nx > Math.max(ny, nz) ? pz : px, ny > Math.max(nx, nz) ? pz : py);
      }
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    }
    return mesh(parent, geometry, material, x, y, z - depth / 2);
  }

  function box(parent, material, x, y, z, width, height, depth, corner = .035) {
    const w = width / 2;
    const h = height / 2;
    const c = Math.min(corner, w, h);
    const s = new THREE.Shape();
    s.moveTo(-w + c, -h);
    s.lineTo(w - c, -h);
    s.quadraticCurveTo(w, -h, w, -h + c);
    s.lineTo(w, h - c);
    s.quadraticCurveTo(w, h, w - c, h);
    s.lineTo(-w + c, h);
    s.quadraticCurveTo(-w, h, -w, h - c);
    s.lineTo(-w, -h + c);
    s.quadraticCurveTo(-w, -h, -w + c, -h);
    return profile(parent, material, s, x, y, z, depth, Math.min(c * .4, .035));
  }

  function cylinder(parent, material, x, y, z, top, bottom, length) {
    return mesh(parent, new THREE.CylinderGeometry(top, bottom, length, 32), material, x, y, z);
  }

  function pointLimb(part, from, to, radius) {
    part.position.copy(from).lerp(to, .5);
    direction.subVectors(to, from);
    part.scale.set(radius, direction.length() * .5 + .055, radius);
    part.quaternion.setFromUnitVectors(up, direction.normalize());
  }

  const rings = 12;
  const sides = 12;
  const center = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  const elbow = new THREE.Vector3();
  const forward = vector(0, 0, 1);

  function arm(parent, material) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((rings + 1) * (sides + 1) * 3), 3));
    const uv = [];
    const indices = [];
    for (let ring = 0; ring <= rings; ring++) {
      for (let side = 0; side <= sides; side++) {
        uv.push(side / sides, 1 - ring / rings);
        if (!ring || !side) continue;
        const end = ring * (sides + 1) + side;
        indices.push(end - sides - 2, end - sides - 1, end, end - sides - 2, end, end - 1);
      }
    }
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.setIndex(indices);
    const part = mesh(parent, geometry, material, 0, 0, 0);
    part.frustumCulled = false;
    return part;
  }

  function poseArm(arm, shoulder, target, bend, width) {
    elbow.copy(shoulder).lerp(target, .48);
    elbow.x += bend * 1.7;
    elbow.y -= .15;
    elbow.z -= .10;
    const positions = arm.geometry.attributes.position;
    for (let ring = 0; ring <= rings; ring++) {
      const t = ring / rings;
      const rest = 1 - t;
      center.copy(shoulder).multiplyScalar(rest ** 2)
        .addScaledVector(elbow, 2 * t * rest).addScaledVector(target, t ** 2);
      tangent.copy(elbow).sub(shoulder).multiplyScalar(rest)
        .addScaledVector(target, t).addScaledVector(elbow, -t).normalize();
      normal.crossVectors(tangent, forward);
      if (normal.lengthSq() < .000001) normal.crossVectors(tangent, up);
      normal.normalize();
      binormal.crossVectors(tangent, normal).normalize();
      const radius = width * (.79 + .26 * rest + .13 * Math.sin(t * Math.PI));
      for (let side = 0; side <= sides; side++) {
        const angle = side * turn / sides;
        const u = radius * Math.cos(angle);
        const v = radius * Math.sin(angle);
        positions.setXYZ(ring * (sides + 1) + side,
          center.x + normal.x * u + binormal.x * v,
          center.y + normal.y * u + binormal.y * v,
          center.z + normal.z * u + binormal.z * v);
      }
    }
    positions.needsUpdate = true;
    arm.geometry.computeVertexNormals();
  }

  return { mesh, oval, profile, box, cylinder, pointLimb, arm, poseArm };
}

export function lightScene(scene, rimColor) {
  scene.add(new THREE.HemisphereLight(0xfff6e8, 0x8c7da9, 1.17));
  const key = new THREE.DirectionalLight(0xffe6c9, 3.15);
  key.position.set(-3.6, 5.4, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3.0, right: 3.0, top: 3.0, bottom: -3.0, near: .5, far: 14 });
  key.shadow.normalBias = .024;
  key.shadow.bias = -.00028;
  key.shadow.radius = 4.2;
  scene.add(key);
  for (const [color, power, position] of [
    [rimColor, 2.06, [3, 3, -4]], [0xc6dbff, .74, [5, .5, 3]],
  ]) {
    const light = new THREE.DirectionalLight(color, power);
    light.position.set(...position);
    scene.add(light);
  }
}

export function floor(scene, { cylinder }, surface, rim, xScale = 1) {
  cylinder(scene, paint(surface), 0, -1.73, 0, 1.86, 1.92, .15).scale.set(xScale, 1, .67);
  cylinder(scene, paint(rim), 0, -1.84, 0, 1.92, 1.86, .10).scale.set(xScale, 1, .67);
}

export function texturedPaint(base, decorate, grain = 'fur', roughness = .73) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (decorate) {
    ctx.save();
    ctx.scale(canvas.width, canvas.height);
    decorate(ctx);
    ctx.restore();
  }

  let seed = 42259;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const fur = grain === 'fur';
  const fiber = fur || grain === 'fabric';
  for (let i = 0; i < (fiber ? 22500 : 9000); i++) {
    const x = random() * canvas.width;
    const y = random() * canvas.height;
    const light = random() > .51;
    ctx.strokeStyle = light ? '#fff6dd' : '#382131';
    ctx.globalAlpha = (fur ? .11 : .07) * random();
    ctx.lineWidth = .55 + random() * .75;
    ctx.beginPath();
    ctx.moveTo(x, y);
    if (fur) {
      const lean = Math.sin((x / canvas.width - .25) * turn) * 3;
      ctx.quadraticCurveTo(x + lean, y + 2, x + lean * 1.8, y + 3 + random() * 6);
    } else {
      const span = grain === 'wood' ? 12 + random() * 68 : 2 + random() * 3;
      ctx.lineTo(x + span, y + (grain === 'wood' ? .65 * Math.sin(x) : random() * 2));
    }
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const surface = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, map, roughness,
    sheen: fiber ? .55 : 0, sheenRoughness: .75,
    clearcoat: grain === 'wood' ? .22 : 0, clearcoatRoughness: .38,
  });
  surface.sheenColor.setHex(0xe8c5aa);
  return surface;
}

let shadowMap;
export function contactShadow(parent, x, y, z, width, depth, opacity = .55) {
  if (!shadowMap) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(64, 64, 3, 64, 64, 62);
    gradient.addColorStop(0, '#281322c0');
    gradient.addColorStop(.48, '#32182775');
    gradient.addColorStop(1, '#32182700');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    shadowMap = new THREE.CanvasTexture(canvas);
    shadowMap.colorSpace = THREE.SRGBColorSpace;
  }
  const material = new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false, opacity });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(x, y, z);
  parent.add(shadow);
  return shadow;
}

export function furTufts(subject, coverage, count, length) {
  const source = subject.geometry.attributes;
  const canvas = subject.material.map.image;
  const rgba = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  const positions = [];
  const colors = [];
  const normals = [];
  const root = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const comb = vector(0, -1, .14);
  const side = new THREE.Vector3();
  const tip = new THREE.Vector3();
  const edge = new THREE.Vector3();
  const shade = new THREE.Color();
  let seed = 803318;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  for (let attempt = 0, tufts = 0; attempt < count * 7 && tufts < count; attempt++) {
    const index = Math.floor(random() * source.position.count);
    root.fromBufferAttribute(source.position, index);
    if (!coverage(root)) continue;
    normal.fromBufferAttribute(source.normal, index).normalize();
    const h = length * (.49 + .81 * random());
    side.crossVectors(normal, comb).normalize().multiplyScalar(.0045 + .006 * random());
    tip.copy(root).addScaledVector(normal, h).addScaledVector(comb, h * .8);
    const x = Math.round(source.uv.getX(index) * (canvas.width - 1));
    const y = Math.round((1 - source.uv.getY(index)) * (canvas.height - 1));
    const texel = (y * canvas.width + x) * 4;
    shade.setRGB(rgba[texel] / 255, rgba[texel + 1] / 255, rgba[texel + 2] / 255, THREE.SRGBColorSpace);
    shade.multiplyScalar(.92 + random() * .15);
    for (const offset of [-1, 1, 0]) {
      edge.copy(offset ? root : tip).addScaledVector(side, offset);
      positions.push(edge.x, edge.y, edge.z);
      normals.push(normal.x, normal.y, normal.z);
      colors.push(shade.r, shade.g, shade.b);
    }
    tufts++;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .86 });
  const tufts = new THREE.Mesh(geometry, material);
  tufts.userData.skipShadow = true;
  subject.add(tufts);
}
