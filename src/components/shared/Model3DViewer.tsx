import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader, GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Image as ImageIcon, Loader2, Rotate3d } from 'lucide-react';
import { VisualStyle } from '../../types/menu';
import { useStore } from '../../context/StoreContext';

// Shared in-memory GLTF promise cache so already-downloaded .glb assets instantiate instantaneously
const gltfCache = new Map<string, GLTF>();

// Cap simultaneous active WebGL contexts across catalog grids so Chromium never drops contexts
const MAX_ACTIVE_WEBGL = 8;
let activeWebGLCount = 0;
const waitingQueue: Array<() => void> = [];

function acquireWebGLSlot(): Promise<() => void> {
  return new Promise((resolve) => {
    const grant = () => {
      activeWebGLCount += 1;
      let released = false;
      resolve(() => {
        if (released) return;
        released = true;
        activeWebGLCount = Math.max(0, activeWebGLCount - 1);
        const next = waitingQueue.shift();
        if (next) next();
      });
    };

    if (activeWebGLCount < MAX_ACTIVE_WEBGL) {
      grant();
    } else {
      waitingQueue.push(grant);
    }
  });
}

interface Model3DViewerProps {
  modelUrl: string;
  fallbackImageUrl?: string;
  kind: VisualStyle['kind'];
  interactive?: boolean;
}

export const Model3DViewer: React.FC<Model3DViewerProps> = ({
  modelUrl,
  fallbackImageUrl,
  kind,
  interactive = false,
}) => {
  const { setProductViewMode } = useStore();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState<boolean>(interactive);
  const [progress, setProgress] = useState<number>(() => (gltfCache.has(modelUrl) ? 100 : 0));
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(() =>
    gltfCache.has(modelUrl) ? 'ready' : 'loading'
  );
  const [snapshotDataUrl, setSnapshotDataUrl] = useState<string | null>(null);
  const [takingLong, setTakingLong] = useState<boolean>(false);

  // Observe viewport visibility so off-screen catalog cards don't consume WebGL slots
  useEffect(() => {
    if (interactive) {
      setInView(true);
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: '100px', threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [interactive]);

  // Surface a helpful quick-switch hint if 3D loading takes > 900ms on slow connections
  useEffect(() => {
    if (status === 'ready') {
      setTakingLong(false);
      return;
    }
    const timer = window.setTimeout(() => setTakingLong(true), 900);
    return () => window.clearTimeout(timer);
  }, [status, modelUrl]);

  useEffect(() => {
    if (!inView) return;
    const host = containerRef.current;
    if (!host) return;

    let cancelled = false;
    let releaseSlot: (() => void) | null = null;
    let renderer: THREE.WebGLRenderer | null = null;
    let controls: OrbitControls | null = null;
    let envRenderTarget: THREE.WebGLRenderTarget | null = null;
    let rafId = 0;
    let resizeObserver: ResizeObserver | null = null;

    const isPlated =
      kind === 'pastry' ||
      kind === 'pasta' ||
      kind === 'fries' ||
      kind === 'snack' ||
      kind === 'ricemeal' ||
      kind === 'extra';

    (async () => {
      const release = await acquireWebGLSlot();
      if (cancelled) {
        release();
        return;
      }
      releaseSlot = release;

      const width = Math.max(host.clientWidth, 120);
      const height = Math.max(host.clientHeight, 120);

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(34, width / height, 0.05, 20);
      if (isPlated) {
        camera.position.set(0, 1.38, 1.72);
      } else {
        camera.position.set(0, 0.52, 2.15);
      }
      camera.lookAt(0, 0, 0);

      // Warm café 3-point studio lighting
      const hemi = new THREE.HemisphereLight(0xfff8ee, 0x3a2c22, 1.55);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
      keyLight.position.set(2.2, 3.6, 2.8);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xffd28a, 0.85);
      rimLight.position.set(-2.4, 1.8, -1.8);
      scene.add(rimLight);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: !interactive,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      // Studio PMREM environment map so clear plastic cups, lids, and ice catch realistic specular reflections
      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRenderTarget.texture;
      roomEnv.dispose();
      pmrem.dispose();

      host.innerHTML = '';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      host.appendChild(renderer.domElement);

      if (interactive) {
        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.07;
        controls.enablePan = false;
        controls.minDistance = 1.25;
        controls.maxDistance = 3.4;
        controls.minPolarAngle = 0.25;
        controls.maxPolarAngle = Math.PI * 0.52;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 2.0;
      }

      const pivot = new THREE.Group();
      scene.add(pivot);

      const mountGLTF = (gltf: GLTF) => {
        if (cancelled || !renderer) return;
        const root = gltf.scene.clone(true);

        // Clean alpha sorting & depthWrite for layered transparent drink cups (liquid/ice inside -> plastic shell -> decal/droplets)
        root.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return;
          const name = obj.name.toLowerCase();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((mat) => {
            if (!(mat instanceof THREE.MeshStandardMaterial)) return;
            if (name.includes('plastic_cup') || name.includes('plastic_lid') || name.includes('lid_ribs')) {
              mat.transparent = true;
              mat.depthWrite = false;
              mat.side = THREE.FrontSide;
              obj.renderOrder = 4;
            } else if (name.includes('droplet')) {
              mat.transparent = true;
              mat.depthWrite = false;
              obj.renderOrder = 5;
            } else if (name.includes('logo') || name.includes('decal')) {
              mat.transparent = true;
              mat.depthWrite = false;
              obj.renderOrder = 6;
            } else if (name.includes('ice')) {
              mat.transparent = true;
              mat.depthWrite = false;
              obj.renderOrder = 2;
            } else if (name.includes('liquid') || name.includes('drink')) {
              mat.transparent = true;
              mat.depthWrite = true;
              obj.renderOrder = 1;
            } else if (name.includes('foam')) {
              mat.transparent = true;
              mat.depthWrite = false;
              obj.renderOrder = 3;
            }
          });
        });

        // Normalize model center & scale so every cup/plate fills the frame consistently
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const targetSpan = isPlated ? 1.28 : 1.24;
        const scale = targetSpan / maxDim;

        root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
        root.scale.setScalar(scale);
        pivot.add(root);

        setProgress(100);
        setStatus('ready');

        const animate = () => {
          if (cancelled || !renderer) return;
          if (controls) {
            controls.update();
          } else {
            pivot.rotation.y += 0.011;
          }
          renderer.render(scene, camera);
          rafId = window.requestAnimationFrame(animate);
        };
        animate();

        // Capture a fallback snapshot frame after first render for smooth scroll recycling
        if (!interactive && renderer) {
          renderer.render(scene, camera);
          try {
            setSnapshotDataUrl(renderer.domElement.toDataURL('image/png'));
          } catch {
            // ignore SecurityError if any
          }
        }
      };

      const cached = gltfCache.get(modelUrl);
      if (cached) {
        mountGLTF(cached);
      } else {
        setStatus('loading');
        setProgress(8);
        const loader = new GLTFLoader();
        loader.load(
          modelUrl,
          (gltf) => {
            gltfCache.set(modelUrl, gltf);
            mountGLTF(gltf);
          },
          (evt) => {
            if (cancelled) return;
            if (evt.lengthComputable && evt.total > 0) {
              setProgress(Math.min(98, Math.max(10, Math.round((evt.loaded / evt.total) * 100))));
            } else {
              setProgress((p) => Math.min(92, p + 12));
            }
          },
          () => {
            if (!cancelled) setStatus('error');
          }
        );
      }

      resizeObserver = new ResizeObserver(() => {
        if (!renderer || !host) return;
        const nw = Math.max(host.clientWidth, 80);
        const nh = Math.max(host.clientHeight, 80);
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      });
      resizeObserver.observe(host);
    })();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      if (controls) controls.dispose();
      if (envRenderTarget) envRenderTarget.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
      }
      if (releaseSlot) releaseSlot();
    };
  }, [inView, modelUrl, kind, interactive]);

  return (
    <div
      className="relative w-full h-full flex items-center justify-center select-none"
      onClick={(e) => {
        if (interactive) e.stopPropagation();
      }}
    >
      {/* Preserved Product Drop Shadow Wrapper around the 3D Canvas */}
      <div
        ref={containerRef}
        className={`w-full h-full flex items-center justify-center ${
          interactive ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
        style={{
          filter:
            'drop-shadow(0 12px 14px rgba(0, 0, 0, 0.36)) drop-shadow(0 4px 6px rgba(0, 0, 0, 0.22))',
        }}
      >
        {!inView && snapshotDataUrl && (
          <img
            src={snapshotDataUrl}
            alt="3D preview"
            className="w-full h-full object-contain pointer-events-none"
          />
        )}
      </div>

      {/* Loading Progress Overlay with Quick Switch to Image View */}
      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-2 bg-black/20 backdrop-blur-[2px] rounded-2xl">
          {fallbackImageUrl && (
            <img
              src={fallbackImageUrl}
              alt=""
              className="absolute inset-2 w-[calc(100%-1rem)] h-[calc(100%-1rem)] object-contain opacity-30 blur-[1px] pointer-events-none"
            />
          )}
          <div className="relative z-10 flex flex-col items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-950/85 border border-white/15 text-white shadow-lg">
            <div className="flex items-center gap-1.5 text-[11px] font-bold">
              <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin shrink-0" />
              <span>3D {progress}%</span>
            </div>
            <div className="w-20 h-1 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
            {takingLong && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setProductViewMode('image');
                }}
                className="mt-0.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400 text-zinc-950 text-[10px] font-extrabold hover:bg-amber-300 cursor-pointer"
              >
                <ImageIcon className="w-2.5 h-2.5" />
                <span>Use Image</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Fallback to Image if GLB fails */}
      {status === 'error' && fallbackImageUrl && (
        <img
          src={fallbackImageUrl}
          alt=""
          className="w-[88%] h-[88%] object-contain"
          style={{
            filter:
              'drop-shadow(0 12px 14px rgba(0, 0, 0, 0.36)) drop-shadow(0 4px 6px rgba(0, 0, 0, 0.22))',
          }}
        />
      )}

      {/* Interactive 360° Badge on Detail / Hero View */}
      {interactive && status === 'ready' && (
        <div className="absolute bottom-2 right-2 pointer-events-none inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-950/75 backdrop-blur-md border border-white/15 text-[10px] font-bold text-amber-300 shadow-md">
          <Rotate3d className="w-3 h-3" />
          <span>Drag 360°</span>
        </div>
      )}
    </div>
  );
};

export default Model3DViewer;
