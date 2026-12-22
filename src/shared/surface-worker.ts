import { texels, finishes } from './texels.ts'

// A one-shot worker. Transfer the scalar maps and release the worker when
// the last tile arrives. Texture objects and device ownership stay in the tab.
const worker = self as unknown as {
  postMessage: (message: unknown, transfer: ArrayBuffer[]) => void
}
for (const kind of finishes) {
  const data = texels(kind)
  worker.postMessage({ kind, data }, [data.buffer])
}
