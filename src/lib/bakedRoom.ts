import * as THREE from "three";

/** Lights to reflect, blurred in advance (tools/studio-env.mjs, tools/cover-rooms.mjs); `most` is the brightest value it holds. */
export async function bakedRoom(src: string, most: number) {
  const img = await new THREE.ImageLoader().loadAsync(src);
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, c.width, c.height).data;
  const half = Uint16Array.from({ length: 256 }, (_, v) => THREE.DataUtils.toHalfFloat((v / 255) ** 2 * most));
  const data = new Uint16Array(px.length);
  for (let i = 0; i < px.length; i++) data[i] = i % 4 === 3 ? 15360 : half[px[i]];
  const t = new THREE.DataTexture(data, c.width, c.height, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.CubeUVReflectionMapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
