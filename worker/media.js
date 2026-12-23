// Safari plays video only from servers that answer byte ranges, and
// Cloudflare's static files always answer in full. This serves /media/ alone.

// Inside a Worker the file arrives without its length, so it is listed here.
// test/hosting.test.js compares this with the files.
export const sizes = { '/media/arrival.mp4': 21522654 }

/** The bytes a Range header asks for, null for the whole file, or false if there are none. */
export function range(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header ?? '')
  if (!match || (!match[1] && !match[2])) return null
  const [, from, to] = match
  const start = from ? Number(from) : Math.max(0, size - Number(to))
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1
  if (from && to && Number(to) < start) return null
  return start < size && (from || Number(to) > 0) ? { start, end } : false
}

/** Pass on only the bytes from start to end, then stop reading the file. */
export function slice(body, { start, end }) {
  const reader = body.getReader()
  let at = 0
  return new ReadableStream({
    async pull(controller) {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) return controller.close()
        const first = at
        at += value.length
        if (at <= start) continue
        controller.enqueue(value.subarray(Math.max(0, start - first), end + 1 - first))
        if (at > end) {
          controller.close()
          await reader.cancel()
        }
        return
      }
    },
    cancel: (reason) => reader.cancel(reason),
  })
}

export default {
  async fetch(request, env) {
    const asked = request.headers.get('Range')
    const plain = new Request(request)
    plain.headers.delete('Range')
    const file = await env.ASSETS.fetch(plain)
    const size = sizes[new URL(request.url).pathname]
    if (file.status !== 200 || !size) return file
    const headers = new Headers(file.headers)
    headers.set('Accept-Ranges', 'bytes')
    // If-Range guards against joining two versions of a file.
    const guard = request.headers.get('If-Range')
    const part =
      request.method === 'GET' && (!guard || guard === headers.get('ETag'))
        ? range(asked, size)
        : null
    if (part === null) return new Response(file.body, { headers })
    if (!part) {
      await file.body.cancel()
      headers.set('Content-Range', `bytes */${size}`)
      headers.delete('Content-Length')
      return new Response(null, { status: 416, headers })
    }
    headers.set('Content-Range', `bytes ${part.start}-${part.end}/${size}`)
    headers.set('Content-Length', String(part.end - part.start + 1))
    return new Response(slice(file.body, part), { status: 206, headers })
  },
}
