import { defaultMenuId, menuName, theme } from './menus/menus'
import { sessions } from './rum/roadmap'

export const siteUrl = 'https://bison.place'
export const siteName = 'BISON Place'

export type PageMeta = {
  // route id, which is also the public path
  path: string
  // file name of the generated social card
  slug: string
  title: string
  description: string
  // text drawn on the social card
  heading: string
  subheading: string
  imageAlt: string
}

const currentMenu = menuName(defaultMenuId)
const rumCount = sessions.reduce((sum, { rums }) => sum + rums.length, 0)

const pages: PageMeta[] = [
  {
    path: '/',
    slug: 'home',
    title: siteName,
    description: 'The place of the Bisons.',
    heading: siteName,
    subheading: 'The place of the Bisons.',
    imageAlt: `${siteName} bison logo`,
  },
  {
    path: '/menus',
    slug: 'menus',
    title: `Menus | ${siteName}`,
    description: `The ${currentMenu} BISON Bistro menu, and every menu before it.`,
    heading: 'Menus',
    subheading: currentMenu,
    imageAlt: `The ${currentMenu} BISON Bistro menu`,
  },
  {
    path: '/rum',
    slug: 'rum',
    title: `Shameful Rum Roadmap | ${siteName}`,
    description: `${rumCount} rums across ${sessions.length} tasting sessions.`,
    heading: 'Shameful Rum Roadmap',
    subheading: `${rumCount} rums, ${sessions.length} sessions`,
    imageAlt: `Shameful Rum Roadmap on ${siteName}`,
  },
]

export const pageMeta: Record<string, PageMeta> = Object.fromEntries(
  pages.map((page) => [page.path, page]),
)

// crawlers cache card images by url, so the url changes with what is drawn
const version = [theme.fg, theme.bg, defaultMenuId]
  .join('-')
  .replaceAll('#', '')

export const socialCard = {
  width: 1200,
  height: 630,
  path: (slug: string) => `/og/${slug}.png?v=${version}`,
}
