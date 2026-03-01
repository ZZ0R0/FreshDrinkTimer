<script lang="ts">
  import * as THREE from 'three';

  interface Props {
    builder: () => THREE.Object3D;
    size?: number;
    rotateSpeed?: number;
    cameraDistance?: number;
    cameraY?: number;
  }

  let {
    builder,
    size = 200,
    rotateSpeed = 0.008,
    cameraDistance = 3.5,
    cameraY = 1.0,
  }: Props = $props();

  let canvasRef = $state<HTMLCanvasElement | null>(null);

  $effect(() => {
    const canvas = canvasRef;
    if (!canvas) return;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, cameraY, cameraDistance);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    // Lighting — subtle ambient + directional for depth
    const ambient = new THREE.AmbientLight(0xFF8C00, 0.3);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xFF8C00, 0.6);
    dirLight.position.set(3, 5, 4);
    scene.add(dirLight);

    // Build the 3D model
    const model = builder();
    scene.add(model);

    // Animation loop
    let animId: number;
    function animate() {
      model.rotation.y += rotateSpeed;
      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      cancelAnimationFrame(animId);
      renderer.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach(m => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
        if (obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach(m => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
    };
  });
</script>

<canvas
  bind:this={canvasRef}
  width={size}
  height={size}
  class="model3d-canvas"
></canvas>

<style>
  .model3d-canvas {
    display: block;
    filter: drop-shadow(0 0 15px rgba(255, 140, 0, 0.35));
  }
</style>
