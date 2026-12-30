let supported: boolean | undefined

// Probe once, before loading either of the two Three.js scenes.
export function supportsWebGL() {
  if (supported === undefined) {
    const context = document.createElement('canvas').getContext('webgl2')
    supported = Boolean(context)
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return supported
}
