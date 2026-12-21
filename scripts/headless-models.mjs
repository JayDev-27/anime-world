// Exercise the real GLB skeletons and weights in Node. Texture decoding needs
// a browser and is covered by the two WebGL circuit runs.
import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Texture } from 'three'
import { prepareModel } from '../src/shared/morphora.js'

const loader = new GLTFLoader().register(() => ({
  name: 'headlessTextures',
  loadTexture: async () => new Texture(),
}))
export function loadRig(id) {
  return prepareModel(id, {
    read: async (url) => {
      const bytes = await readFile(url)
      return loader.parseAsync(
        bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
        '',
      )
    },
  })
}
