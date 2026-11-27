import * as THREE from './assets/three-r187.min.mjs';

export const vector = (x, y, z) => new THREE.Vector3(x, y, z);
export const turn = Math.PI * 2;
export const paint = (color, roughness = .53) => new THREE.MeshStandardMaterial({ color, roughness });

export function modelParts() {
  const sphere = new THREE.SphereGeometry(1, 24, 16);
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

  return { mesh, oval, profile, box, cylinder, pointLimb };
}

export function lightScene(scene, rimColor) {
  scene.add(new THREE.HemisphereLight(0xfff8eb, 0xbfa6f7, 1.73));
  for (const [color, power, position] of [
    [0xfff3de, 2.18, [-4, 5, 6]], [rimColor, 1.46, [3, 3, -4]],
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
