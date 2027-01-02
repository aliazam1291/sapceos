"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { perf } from "@/lib/perf";

/**
 * The sky (sky.ts), behind everything. Its clouds are by far the dearest thing in
 * a scene and have no hard edges, so they are drawn small and stretched, while the
 * jet and the mountains in front stay sharp.
 */
export default function SkyDome({ material }: { material: THREE.ShaderMaterial }) {
  const { gl, scene, camera } = useThree();
  const kit = useMemo(() => {
    const far = new THREE.Scene(), dome = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), material);
    dome.frustumCulled = false;
    far.add(dome);
    const small = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, type: THREE.HalfFloatType });
    const wall = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        depthWrite: false,
        depthTest: false,
        uniforms: { uSky: { value: small.texture } },
        vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }",
        // A grain too fine to see, so the small picture does not band.
        fragmentShader: "varying vec2 vU; uniform sampler2D uSky; void main(){ gl_FragColor = vec4(texture2D(uSky, vU).rgb, 1.0);\n#include <colorspace_fragment>\ngl_FragColor.rgb += (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) - 0.5) / 255.0; }",
      }),
    );
    wall.frustumCulled = false;
    wall.renderOrder = -1;
    const size = new THREE.Vector2(), part = perf.level === "high" ? 0.6 : perf.level === "medium" ? 0.45 : 0.45;
    wall.onBeforeRender = (r, _s, cam) => {
      r.getDrawingBufferSize(size);
      const w = Math.ceil(size.x * part), h = Math.ceil(size.y * part);
      if (small.width !== w || small.height !== h) small.setSize(w, h);
      const was = r.getRenderTarget();
      r.setRenderTarget(small);
      r.render(far, cam);
      r.setRenderTarget(was);
    };
    return { far, dome, small, wall };
  }, [material]);

  // `Warm` waits for this, so the first frame does not stop to prepare it.
  useEffect(() => {
    gl.setRenderTarget(kit.small);
    const ready = gl.compileAsync(kit.far, camera).catch(() => null);
    gl.setRenderTarget(null);
    scene.userData.env = Promise.all([scene.userData.env, ready]);
  }, [gl, scene, camera, kit]);
  useEffect(
    () => () => {
      kit.dome.geometry.dispose();
      kit.wall.geometry.dispose();
      kit.wall.material.dispose();
      kit.small.dispose();
    },
    [kit],
  );
  return <primitive object={kit.wall} />;
}
