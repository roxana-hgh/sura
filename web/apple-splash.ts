import type { Plugin } from 'vite'

// iPhone and iPad show a splash only from a picture with the exact size of their
// screen: [width, height, pixel ratio]. A new size needs its picture in
// public/splash/, named by its pixels. Without one, the start is plain
const iPhones = [
  [375, 667, 2],
  [375, 812, 3],
  [390, 844, 3],
  [393, 852, 3],
  [402, 874, 3],
  [414, 736, 3],
  [414, 896, 2],
  [414, 896, 3],
  [420, 912, 3],
  [428, 926, 3],
  [430, 932, 3],
  [440, 956, 3],
]
const iPads = [
  [744, 1133, 2],
  [768, 1024, 2],
  [810, 1080, 2],
  [820, 1180, 2],
  [834, 1112, 2],
  [834, 1194, 2],
  [834, 1210, 2],
  [1024, 1366, 2],
  [1032, 1376, 2],
]

function link([width, height, ratio]: number[], isLandscape = false) {
  const pixels = [width * ratio, height * ratio]
  if (isLandscape) pixels.reverse()

  return {
    tag: 'link',
    attrs: {
      rel: 'apple-touch-startup-image',
      // The width and height of the device stay the same when it is turned
      media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: ${isLandscape ? 'landscape' : 'portrait'})`,
      href: `/splash/${pixels.join('x')}.png`,
    },
  }
}

/** Adds the links of the splash pictures to index.html */
export function appleSplash(): Plugin {
  return {
    name: 'sura-apple-splash',
    transformIndexHtml: () => [
      ...iPhones.map((size) => link(size)),
      ...iPads.flatMap((size) => [link(size), link(size, true)]),
    ],
  }
}
