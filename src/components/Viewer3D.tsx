"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type ViewerProps = {
  kind: "mug" | "bottle" | "thermos";
  bodyColor: string;
  innerColor: string;
  handleColor: string;
  lidColor: string;
  magic: boolean;
  hot: boolean;
  canvas: HTMLCanvasElement | null;
  version: number;
};

type Pts = [number, number][];

function lathe(points: Pts, mat: THREE.Material, seg = 128) {
  const g = new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), seg);
  return new THREE.Mesh(g, mat);
}

function printMesh(rTop: number, rBot: number, h: number, y: number, arcDeg: number, mat: THREE.Material) {
  const arc = (arcDeg * Math.PI) / 180;
  const g = new THREE.CylinderGeometry(rTop, rBot, h, 128, 1, true, -arc / 2, arc);
  const m = new THREE.Mesh(g, mat);
  m.position.y = y;
  return m;
}

export default function Viewer3D(props: ViewerProps) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(props);

  useEffect(() => {
    latest.current = props;
  });

  const { kind, canvas } = props;

  useEffect(() => {
    const el = host.current;
    if (!el || !canvas) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    const dist = kind === "mug" ? 7.2 : 9.6;
    camera.position.set(0, kind === "mug" ? 1.4 : 1.6, dist);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minDistance = dist * 0.55;
    controls.maxDistance = dist * 1.4;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.minPolarAngle = Math.PI * 0.2;

    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(4, 6, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 0.6);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const isMug = kind === "mug";
    const body = new THREE.MeshPhysicalMaterial({
      color: props.bodyColor,
      roughness: isMug ? 0.14 : kind === "bottle" ? 0.38 : 0.3,
      metalness: isMug ? 0 : kind === "bottle" ? 0.05 : 0.45,
      clearcoat: isMug ? 1 : 0.4,
      clearcoatRoughness: 0.08,
    });
    const inner = new THREE.MeshPhysicalMaterial({
      color: props.innerColor,
      roughness: isMug ? 0.15 : 0.35,
      metalness: isMug ? 0 : 0.6,
      clearcoat: isMug ? 1 : 0,
      side: THREE.DoubleSide,
    });
    const handle = new THREE.MeshPhysicalMaterial({
      color: props.handleColor,
      roughness: 0.14,
      clearcoat: 1,
    });
    const lid = new THREE.MeshPhysicalMaterial({
      color: props.lidColor,
      roughness: 0.45,
      metalness: 0.05,
    });
    const print = new THREE.MeshPhysicalMaterial({
      map: tex,
      transparent: true,
      roughness: isMug ? 0.2 : 0.4,
      clearcoat: isMug ? 0.8 : 0.2,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    const group = new THREE.Group();
    let H = 2.2;

    if (kind === "mug") {
      H = 2.2;
      group.add(
        lathe(
          [
            [0.001, 0],
            [0.85, 0],
            [0.95, 0.03],
            [0.99, 0.09],
            [1, 0.16],
            [1, 2.1],
            [0.995, 2.17],
            [0.975, 2.21],
            [0.95, 2.22],
            [0.93, 2.2],
          ],
          body,
        ),
      );
      group.add(
        lathe(
          [
            [0.93, 2.2],
            [0.915, 2.1],
            [0.915, 0.2],
            [0.88, 0.13],
            [0.001, 0.1],
          ],
          inner,
        ),
      );
      const h = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.1, 24, 64, Math.PI), handle);
      h.rotation.z = -Math.PI / 2;
      h.scale.set(1.0, 0.85, 1);
      h.position.set(0.93, 1.1, 0);
      group.add(h);
      // little end caps for the handle
      for (const s of [-1, 1]) {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), handle);
        cap.position.set(0.93, 1.1 + s * 0.58 * 0.85, 0);
        group.add(cap);
      }
      group.add(printMesh(1.004, 1.004, 1.3, 1.1, 160, print));
      group.rotation.y = 0.5;
    } else if (kind === "bottle") {
      H = 3.7;
      group.add(
        lathe(
          [
            [0.001, 0],
            [0.42, 0],
            [0.51, 0.04],
            [0.55, 0.12],
            [0.55, 2.55],
            [0.53, 2.75],
            [0.45, 2.95],
            [0.33, 3.1],
            [0.28, 3.2],
            [0.28, 3.25],
          ],
          body,
        ),
      );
      group.add(
        lathe(
          [
            [0.001, 3.2],
            [0.31, 3.2],
            [0.335, 3.24],
            [0.335, 3.58],
            [0.31, 3.64],
            [0.001, 3.66],
          ],
          lid,
        ),
      );
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 12, 32, Math.PI * 1.6), lid);
      ring.position.set(0, 3.68, 0);
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
      group.add(printMesh(0.554, 0.554, 1.6, 1.4, 190, print));
    } else {
      H = 3.7;
      group.add(
        lathe(
          [
            [0.001, 0],
            [0.45, 0],
            [0.52, 0.04],
            [0.56, 0.14],
            [0.73, 3.1],
            [0.745, 3.2],
          ],
          body,
        ),
      );
      group.add(
        lathe(
          [
            [0.745, 3.2],
            [0.78, 3.24],
            [0.78, 3.42],
            [0.72, 3.56],
            [0.58, 3.64],
            [0.35, 3.68],
            [0.001, 3.68],
          ],
          lid,
        ),
      );
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.1, 40), inner);
      spout.position.set(0.2, 3.7, 0);
      group.add(spout);
      group.add(printMesh(0.705, 0.608, 2.0, 1.6, 190, print));
    }

    group.position.y = -H / 2;
    scene.add(group);

    // soft contact shadow
    const sc = document.createElement("canvas");
    sc.width = sc.height = 128;
    const sctx = sc.getContext("2d")!;
    const grd = sctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grd.addColorStop(0, "rgba(0,0,0,0.5)");
    grd.addColorStop(0.55, "rgba(0,0,0,0.18)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    sctx.fillStyle = grd;
    sctx.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 4.2),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -H / 2 - 0.005;
    scene.add(shadow);

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const tmpA = new THREE.Color();
    const white = new THREE.Color("#fbfbfb");
    let heat = 1;
    let lastVersion = -1;
    renderer.setAnimationLoop(() => {
      const p = latest.current;
      if (p.magic) {
        heat += ((p.hot ? 1 : 0) - heat) * 0.07;
        tmpA.set(p.bodyColor).lerp(white, heat);
        body.color.copy(tmpA);
        print.opacity = heat;
      } else {
        body.color.set(p.bodyColor);
        print.opacity = 1;
      }
      inner.color.set(p.innerColor);
      handle.color.set(p.handleColor);
      lid.color.set(p.lidColor);
      if (p.version !== lastVersion) {
        lastVersion = p.version;
        tex.needsUpdate = true;
      }
      controls.update();
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
      });
      [body, inner, handle, lid, print].forEach((m) => m.dispose());
      tex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, canvas]);

  return <div ref={host} className="h-full w-full cursor-grab active:cursor-grabbing" />;
}
