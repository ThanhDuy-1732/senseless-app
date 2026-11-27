import * as THREE from './assets/three-r187.min.mjs';
import { createMascotStage } from './mascot.mjs';

export function createYouTubeScene(canvas) {
  const { scene, resize, render } = createMascotStage(canvas, 1.2);
  scene.add(new THREE.HemisphereLight(0xfff6eb, 0x9273a8, 2));
  const key = new THREE.DirectionalLight(0xffeee2, 2.6);
  key.position.set(-3, 5, 6);
  scene.add(key);

  const tv = new THREE.Group();
  scene.add(tv);
  function part(geometry, color, x, y, z) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color }));
    mesh.position.set(x, y, z);
    tv.add(mesh);
    return mesh;
  }

  function roundedBox(width, height, depth, color, x, y, z) {
    const w = width / 2;
    const h = height / 2;
    const bevel = .06;
    const shape = new THREE.Shape();
    shape.moveTo(-w, -h);
    shape.lineTo(w, -h);
    shape.lineTo(w, h);
    shape.lineTo(-w, h);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4 });
    part(geometry, color, x, y, z - depth / 2);
  }

  roundedBox(2.78, 1.75, .66, 0xffadca, 0, 0, 0);
  roundedBox(2.06, 1.31, .12, 0x33234e, -.15, .04, .36);
  roundedBox(1.82, 1.08, .10, 0x7454d9, -.15, .04, .45);
  part(new THREE.CylinderGeometry(.104, .104, .105, 24), 0xdffc82, 1.12, .38, .5).rotation.x = Math.PI / 2;
  part(new THREE.CylinderGeometry(.082, .082, .095, 24), 0xfff5df, 1.12, .08, .49).rotation.x = Math.PI / 2;
  roundedBox(.12, .12, .4, 0x33234e, -.99, -.96, 0);
  roundedBox(.12, .12, .4, 0x33234e, .99, -.96, 0);

  const triangle = new THREE.Shape();
  triangle.moveTo(-.24, -.34);
  triangle.lineTo(.32, 0);
  triangle.lineTo(-.24, .34);
  triangle.closePath();
  part(new THREE.ExtrudeGeometry(triangle, { depth: .05, bevelEnabled: false }), 0xe2ff88, -.15, .04, .54);

  return {
    resize,
    draw(_state, seconds) {
      const turn = 1 - Math.min(seconds / .9, 1);
      tv.rotation.set(.08, -.27 - .55 * turn * turn, -.075);
      tv.position.y = -.03 + .13 * Math.sin(turn * Math.PI);
      render();
    },
  };
}
