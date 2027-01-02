"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, type RefObject } from "react";
import * as THREE from "three";
import { peakGeometry, peakMaterial } from "@/components/fly/sky";
import { standing, type skies } from "@/content/skies";

/** How far the eye has turned from straight ahead, in radians. */
export type Lean = { x: number; y: number };
const half = (fov: number) => Math.tan(THREE.MathUtils.degToRad(fov) / 2);

/**
 * The mountains behind a page's title. They are far off and the view only leans,
 * so they are painted once, a little wider than the screen, and that picture is
 * slid about. Drawn every frame they took most of a laptop's time.
 */
export default function Mountains({ sky, lean }: { sky: (typeof skies)[keyof typeof skies]; lean: RefObject<Lean> }) {
  const { gl, scene, camera, size } = useThree();
  const wide = sky.fov + 14;
  const kit = useMemo(() => {
    const far = new THREE.Scene(), peak = peakGeometry(), rock = peakMaterial();
    for (const [x, z, k, turn] of standing(sky)) {
      const m = new THREE.Mesh(peak, rock);
      m.position.set(x, -25, z);
      m.scale.set(k, k * 0.85, k);
      m.rotation.y = turn;
      far.add(m);
    }
    const eye = new THREE.PerspectiveCamera(wide, 1, 1, 1200);
    eye.position.set(0, 2.6, 0);
    eye.rotation.set(sky.pitch, sky.yaw, 0, "YXZ");
    const picture = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType });
    const sheet = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        // Blended, yet drawn in turn with the solid things: the jet flies in front.
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        depthWrite: false,
        depthTest: false,
        uniforms: { uPicture: { value: picture.texture }, uPart: { value: 1 }, uShift: { value: new THREE.Vector2() } },
        vertexShader: "varying vec2 vU; uniform float uPart; uniform vec2 uShift; void main(){ vU = 0.5 + 0.5 * (position.xy * uPart + uShift); gl_Position = vec4(position.xy, 1.0, 1.0); }",
        fragmentShader: "varying vec2 vU; uniform sampler2D uPicture; void main(){ vec4 c = texture2D(uPicture, vU); gl_FragColor = vec4(c.rgb / max(c.a, 0.001), c.a);\n#include <colorspace_fragment>\ngl_FragColor.rgb *= c.a; }",
      }),
    );
    sheet.frustumCulled = false;
    sheet.renderOrder = -0.5;
    return { far, peak, rock, eye, picture, sheet, done: "" };
  }, [sky, wide]);

  // `Warm` waits for this, so the first frame does not stop to prepare it.
  useEffect(() => {
    gl.setRenderTarget(kit.picture);
    const ready = gl.compileAsync(kit.far, kit.eye).catch(() => null);
    gl.setRenderTarget(null);
    scene.userData.env = Promise.all([scene.userData.env, ready]);
  }, [gl, scene, kit]);
  useEffect(
    () => () => {
      kit.peak.dispose();
      kit.rock.dispose();
      kit.picture.dispose();
      kit.sheet.geometry.dispose();
      kit.sheet.material.dispose();
    },
    [kit],
  );

  useFrame(() => {
    const aspect = size.width / size.height, now = `${size.width} ${size.height}`, u = kit.sheet.material.uniforms, more = half(wide) / half(sky.fov);
    if (kit.done !== now) {
      kit.done = now;
      kit.eye.aspect = aspect;
      kit.eye.updateProjectionMatrix();
      const ratio = Math.min(1.5, gl.getPixelRatio()) * more;
      kit.picture.setSize(Math.round(size.width * ratio), Math.round(size.height * ratio));
      gl.setRenderTarget(kit.picture);
      gl.render(kit.far, kit.eye);
      gl.setRenderTarget(null);
    }
    u.uPart.value = half((camera as THREE.PerspectiveCamera).fov) / half(wide);
    u.uShift.value.set(-Math.tan(lean.current.x) / (half(wide) * aspect), Math.tan(lean.current.y) / half(wide));
  });
  return <primitive object={kit.sheet} />;
}
