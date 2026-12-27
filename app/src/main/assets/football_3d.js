window.createFootball3D = function(container) {
  if (!container || !window.THREE) {
    console.error("Three.js أو مكان العرض غير متوفر");
    return null;
  }

  const THREE = window.THREE;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.Fog(0x87ceeb, 65, 150);

  const camera = new THREE.PerspectiveCamera(
    65,
    container.clientWidth / container.clientHeight,
    0.1,
    250
  );
  camera.position.set(0, 5, 11);
  camera.lookAt(0, 0, -8);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x426b35, 2));

  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(-15, 25, 10);
  scene.add(sun);

  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 100),
    new THREE.MeshStandardMaterial({ color: 0x27843a })
  );
  grass.rotation.x = -Math.PI / 2;
  scene.add(grass);

  const lineMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });

  function line(x1, z1, x2, z2, width = 0.12) {
    const length = Math.hypot(x2 - x1, z2 - z1);
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.025, length),
      lineMaterial
    );
    mesh.position.set((x1 + x2) / 2, 0.025, (z1 + z2) / 2);
    mesh.rotation.y = -Math.atan2(x2 - x1, z2 - z1);
    scene.add(mesh);
  }

  line(-25, -45, 25, -45);
  line(-25, 45, 25, 45);
  line(-25, -45, -25, 45);
  line(25, -45, 25, 45);
  line(-25, 0, 25, 0);

  const circle = new THREE.Mesh(
    new THREE.TorusGeometry(9.15, 0.08, 8, 100),
    lineMaterial
  );
  circle.rotation.x = Math.PI / 2;
  circle.position.y = 0.04;
  scene.add(circle);

  function goal(z) {
    const material = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const post = (x, y, depth) => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, y, 0.18),
        material
      );
      mesh.position.set(x, y / 2, depth);
      scene.add(mesh);
    };
    post(-4, 2.5, z);
    post(4, 2.5, z);
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(8, 0.18, 0.18),
      material
    );
    bar.position.set(0, 2.5, z);
    scene.add(bar);
  }

  goal(-45);
  goal(45);

  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  window.addEventListener("resize", resize);

  let running = true;
  function animate() {
    if (!running) return;
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
  }
  animate();

  return {
    scene,
    camera,
    renderer,
    stop() {
      running = false;
      window.removeEventListener("resize", resize);
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
};
