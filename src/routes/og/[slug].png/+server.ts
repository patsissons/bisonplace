import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { Resvg } from '@resvg/resvg-js'
import { error } from '@sveltejs/kit'
import satori from 'satori'
import { face, features, viewBox } from '../../bison-shape'
import { defaultMenuId, menuPath, theme } from '../../menus/menus'
import { pageMeta, siteUrl, socialCard, type PageMeta } from '../../site'
import type { EntryGenerator, RequestHandler } from './$types'

// the cards are drawn once at build time from the theme colours and the
// current menu, so this never runs (or reads from disk) in production
export const prerender = true

export const entries: EntryGenerator = () =>
  Object.values(pageMeta).map(({ slug }) => ({ slug }))

type Node = { type: string; props: Record<string, unknown> }

function el(
  type: string,
  style: Record<string, unknown>,
  children?: Node | string | (Node | string)[],
  props: Record<string, unknown> = {},
): Node {
  return { type, props: { style, children, ...props } }
}

function rgb(hex: string) {
  const full =
    hex.length === 4 ? hex.replace(/[^#]/g, (c) => c + c) : hex.slice(0, 7)
  const n = parseInt(full.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}

function rgba(hex: string, alpha: number) {
  return `rgba(${rgb(hex).join(',')},${alpha})`
}

// same as the brightness-50 filter the page headings use
function darken(hex: string) {
  return `rgb(${rgb(hex)
    .map((c) => Math.round(c / 2))
    .join(',')})`
}

function dataUri(type: string, body: Buffer | string) {
  return `data:${type};base64,${Buffer.from(body).toString('base64')}`
}

function bison() {
  const svg = `<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg"><polygon fill="${
    theme.bg
  }" points="${face}"/>${features
    .map((points) => `<polygon fill="${theme.fg}" points="${points}"/>`)
    .join('')}</svg>`

  return el('img', { width: 440, height: 440, flexShrink: 0 }, undefined, {
    src: dataUri('image/svg+xml', svg),
    width: 440,
    height: 440,
  })
}

async function menu() {
  const file = menuPath(defaultMenuId)
  const type = file.endsWith('.png') ? 'image/png' : 'image/jpeg'
  const image = await readFile(path.resolve('static/menus', file))

  // menus are letter-ish portrait pages, so fit one to the card height
  return el(
    'img',
    {
      width: 413,
      height: 550,
      flexShrink: 0,
      borderRadius: 12,
      boxShadow: `0 8px 32px ${rgba(theme.bg, 0.6)}`,
    },
    undefined,
    { src: dataUri(type, image), width: 413, height: 550 },
  )
}

async function card(meta: PageMeta) {
  const art = meta.slug === 'menus' ? await menu() : bison()

  return el(
    'div',
    {
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 40,
      padding: '40px 60px',
      boxSizing: 'border-box',
      backgroundColor: '#fff',
      // the same gradient the site layout draws
      backgroundImage: `radial-gradient(circle at center, ${rgba(
        theme.bg,
        0.5,
      )} 25%, ${rgba(theme.fg, 0.5)} 100%)`,
      fontFamily: 'Libre Baskerville',
      fontWeight: 600,
      color: theme.bg,
    },
    [
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minWidth: 0,
          height: '100%',
          justifyContent: 'center',
          gap: 20,
        },
        [
          el(
            'div',
            {
              fontSize: meta.heading.length > 12 ? 72 : 92,
              lineHeight: 1.1,
              color: darken(theme.bg),
            },
            meta.heading,
          ),
          el('div', { fontSize: 40, lineHeight: 1.3 }, meta.subheading),
          el(
            'div',
            { fontSize: 28, marginTop: 24, opacity: 0.8 },
            new URL(siteUrl).host,
          ),
        ],
      ),
      art,
    ],
  )
}

export const GET: RequestHandler = async ({ params }) => {
  const meta = Object.values(pageMeta).find(({ slug }) => slug === params.slug)
  if (!meta) error(404, 'Not found')

  const font = await readFile(
    path.resolve(
      'node_modules/@fontsource/libre-baskerville/files/libre-baskerville-latin-600-normal.woff',
    ),
  )

  const svg = await satori(
    (await card(meta)) as unknown as Parameters<typeof satori>[0],
    {
      width: socialCard.width,
      height: socialCard.height,
      fonts: [
        { name: 'Libre Baskerville', data: font, weight: 600, style: 'normal' },
      ],
    },
  )

  const png = new Resvg(svg).render().asPng()

  return new Response(new Uint8Array(png), {
    headers: { 'content-type': 'image/png' },
  })
}
