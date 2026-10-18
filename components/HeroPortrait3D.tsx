"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "motion/react";

type Props = {
  src: string;
  /** Grayscale depth map, same framing as `src` (white = closer). */
  depthSrc: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
};

const VERT = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uDisp;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    float d = texture2D(uDepth, uv).r;
    vDepth = d;
    vec3 p = position;
    p.z += d * uDisp;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uDepth;
  uniform vec2 uTexel;
  uniform vec2 uSplit;
  uniform vec2 uLight;
  uniform float uTime;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    // RGB split (the cyan / red fringe from the artwork), stronger while the pointer moves
    vec4 c = texture2D(uMap, vUv);
    vec4 r = texture2D(uMap, vUv + uSplit);
    vec4 b = texture2D(uMap, vUv - uSplit);
    vec3 col = vec3(r.r, c.g, b.b);
    float a = max(max(r.a, c.a), b.a);
    if (a < 0.02) discard;

    // surface slope from the depth map -> a light that follows the cursor
    vec2 s = uTexel * 4.0;
    float dl = texture2D(uDepth, vUv - vec2(s.x, 0.0)).r;
    float dr = texture2D(uDepth, vUv + vec2(s.x, 0.0)).r;
    float dd = texture2D(uDepth, vUv - vec2(0.0, s.y)).r;
    float du = texture2D(uDepth, vUv + vec2(0.0, s.y)).r;
    vec3 n = normalize(vec3((dl - dr) * 7.0, (dd - du) * 7.0, 1.0));
    vec3 L = normalize(vec3(uLight * 1.6, 0.7));
    float spec = pow(max(dot(n, L), 0.0), 5.0);
    vec3 tint = mix(vec3(0.10, 0.89, 1.0), vec3(1.0, 0.27, 0.33), smoothstep(-0.6, 0.6, uLight.x));
    col += tint * spec * 0.28;

    // neon edge where the body meets the background
    float edge = 1.0 - smoothstep(0.0, 0.22, vDepth);
    float pulse = 0.85 + 0.15 * sin(uTime * 1.6);
    col += mix(vec3(0.10, 0.89, 1.0), vec3(1.0, 0.27, 0.33), vUv.x) * edge * 0.55 * pulse;

    gl_FragColor = vec4(col * a, a); // premultiplied alpha
  }
`;

/**
 * Turns the flat portrait into a 3D relief with three.js: a displaced mesh driven by a depth map,
 * tilting with the cursor, with neon edge light, orbit rings and floating dust in real 3D.
 * The normal <Image> shows first and is the fallback (no WebGL, reduced motion).
 */
export default function HeroPortrait3D({ src, depthSrc, alt, width, height, className }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || reduced) return;

    let disposed = false;
    let cleanup: () => void = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
      } catch {
        return; // no WebGL: keep the static image
      }
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // shader passes sRGB values straight through
      renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
      mount.appendChild(renderer.domElement);

      const loader = new THREE.TextureLoader();
      let map: import("three").Texture;
      let depth: import("three").Texture;
      try {
        [map, depth] = await Promise.all([loader.loadAsync(src), loader.loadAsync(depthSrc)]);
      } catch {
        renderer.dispose();
        renderer.domElement.remove();
        return;
      }
      if (disposed) {
        map.dispose();
        depth.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        return;
      }
      map.anisotropy = renderer.capabilities.getMaxAnisotropy();

      const FOV = 30;
      const DIST = 6;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
      camera.position.set(0, 0, DIST);

      const pivot = new THREE.Group(); // rotates with the cursor
      const stage = new THREE.Group(); // scaled / placed to fit the box
      pivot.add(stage);
      scene.add(pivot);

      // portrait mesh
      const PH = 3;
      const PW = PH * (width / height);
      const uniforms = {
        uMap: { value: map },
        uDepth: { value: depth },
        uTexel: { value: new THREE.Vector2(1 / depth.image.width, 1 / depth.image.height) },
        uDisp: { value: 0.6 },
        uSplit: { value: new THREE.Vector2(0.0015, 0) },
        uLight: { value: new THREE.Vector2(0.3, 0.3) },
        uTime: { value: 0 },
      };
      const geometry = new THREE.PlaneGeometry(PW, PH, 160, 150);
      const material = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.renderOrder = 1;
      stage.add(mesh);

      // rings behind the figure
      const ringMats: import("three").MeshBasicMaterial[] = [];
      const ringGeos: import("three").TorusGeometry[] = [];
      const rings = [
        { r: 1.75, color: 0xff4654, tilt: [1.15, 0.2], speed: 0.25 },
        { r: 2.05, color: 0x19e3ff, tilt: [1.0, -0.35], speed: -0.18 },
      ].map(({ r, color, tilt, speed }) => {
        const g = new THREE.TorusGeometry(r, 0.006, 8, 200);
        const m = new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.6,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        ringGeos.push(g);
        ringMats.push(m);
        const ring = new THREE.Mesh(g, m);
        ring.rotation.set(tilt[0], tilt[1], 0);
        ring.position.set(0, 0.45, -0.5);
        ring.renderOrder = 0;
        stage.add(ring);
        return { ring, speed };
      });

      // dust: round points scattered in front of and behind the figure
      const dot = document.createElement("canvas");
      dot.width = dot.height = 64;
      const dctx = dot.getContext("2d");
      if (dctx) {
        const grad = dctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, "rgba(255,255,255,1)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        dctx.fillStyle = grad;
        dctx.fillRect(0, 0, 64, 64);
      }
      const dotTex = new THREE.CanvasTexture(dot);
      const COUNT = 220;
      const pos = new Float32Array(COUNT * 3);
      const col = new Float32Array(COUNT * 3);
      const speeds = new Float32Array(COUNT);
      const palette = [new THREE.Color(0xff4654), new THREE.Color(0x19e3ff), new THREE.Color(0xffffff)];
      for (let i = 0; i < COUNT; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 5;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 4.2;
        pos[i * 3 + 2] = -1.4 + Math.random() * 3.2;
        speeds[i] = 0.08 + Math.random() * 0.22;
        const c = palette[Math.floor(Math.random() * palette.length)];
        col.set([c.r, c.g, c.b], i * 3);
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      dustGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const dustMat = new THREE.PointsMaterial({
        size: 0.07,
        map: dotTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      });
      const dust = new THREE.Points(dustGeo, dustMat);
      dust.renderOrder = 2;
      stage.add(dust);

      // fit: contain the portrait in the box, bottom-aligned (its torso is cut by the frame)
      const fit = () => {
        const w = mount.clientWidth || 1;
        const h = mount.clientHeight || 1;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        const vh = 2 * Math.tan((FOV * Math.PI) / 360) * DIST;
        const vw = vh * camera.aspect;
        const s = Math.min(vw / PW, vh / PH);
        stage.scale.setScalar(s);
        stage.position.y = -vh / 2 + (PH * s) / 2 - 0.07 * PH * s; // hide the bottom edge when tilting
      };
      fit();
      const ro = new ResizeObserver(fit);
      ro.observe(mount);

      // pointer: window-wide so the portrait reacts anywhere in the hero
      const target = { x: 0, y: 0 };
      const smooth = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        target.x = (e.clientX / window.innerWidth) * 2 - 1;
        target.y = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      // only draw while the hero is on screen
      let visible = true;
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
      });
      io.observe(mount);

      const clock = new THREE.Clock();
      let raf = 0;
      let first = true;
      const frame = () => {
        raf = requestAnimationFrame(frame);
        if (!visible) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;

        // idle sway keeps it alive on touch screens / without a mouse
        const tx = target.x + Math.sin(t * 0.6) * 0.18;
        const ty = target.y * 0.6 + Math.cos(t * 0.45) * 0.1;
        const vx = tx - smooth.x;
        const vy = ty - smooth.y;
        smooth.x += vx * Math.min(1, dt * 4);
        smooth.y += vy * Math.min(1, dt * 4);

        pivot.rotation.y = smooth.x * 0.32;
        pivot.rotation.x = smooth.y * 0.16;

        const speed = Math.min(1, Math.hypot(vx, vy) * 4);
        uniforms.uSplit.value.set(0.0012 + speed * 0.006 * Math.sign(vx || 1), speed * 0.002 * Math.sign(vy || 1));
        uniforms.uLight.value.set(smooth.x, -smooth.y);
        uniforms.uTime.value = t;

        for (const { ring, speed: sp } of rings) ring.rotation.z += sp * dt;

        for (let i = 0; i < COUNT; i++) {
          let y = pos[i * 3 + 1] + speeds[i] * dt;
          if (y > 2.4) y = -2.2;
          pos[i * 3 + 1] = y;
          pos[i * 3] += Math.sin(t * 0.7 + i) * 0.0012;
        }
        dustGeo.attributes.position.needsUpdate = true;

        renderer.render(scene, camera);
        if (first) {
          first = false;
          setReady(true);
        }
      };
      frame();

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        geometry.dispose();
        material.dispose();
        ringGeos.forEach((g) => g.dispose());
        ringMats.forEach((m) => m.dispose());
        dustGeo.dispose();
        dustMat.dispose();
        dotTex.dispose();
        map.dispose();
        depth.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [src, depthSrc, width, height, reduced]);

  return (
    <div className="relative h-full w-full">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority
        sizes="(min-width: 1024px) 55vw, 100vw"
        className={`${className ?? ""} transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
      />
      <div
        ref={mountRef}
        aria-hidden
        className={`absolute inset-0 drop-shadow-[0_20px_60px_rgba(0,0,0,0.5)] transition-opacity duration-700 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
}
