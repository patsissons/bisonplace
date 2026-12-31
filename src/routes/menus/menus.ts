import data from './menus.json'

export type Menu = {
  fg?: string
  bg?: string
  name?: string
  path?: string
  sheetPath?: string
  sheet?: boolean
}
export type MenuId = keyof typeof data.menus

export const theme = data.colors.bison.theme

export const menuIds = Object.keys(data.menus).sort().reverse() as MenuId[]

export const defaultMenuId = (data.current || menuIds[0]) as MenuId

export function menuById(id: MenuId) {
  return data.menus[id] as Menu
}

export function menuPath(id: MenuId) {
  return menuById(id).path || `${id}.png`
}

export function menuSheetPath(id: MenuId) {
  const menu = menuById(id)
  return menu.sheet ? `${id}-sheet.png` : menu.sheetPath
}

export function menuName(menuId: MenuId) {
  const menu = menuById(menuId)
  if (menu.name) return menu.name

  const m = /^(\d+)([WS])$/.exec(menuId)
  if (!m) return menuId

  return `${m[1]} ${menuSuffix(m[2])}`

  function menuSuffix(suffix: string) {
    switch (suffix) {
      case 'S':
        return 'Summer'
      case 'W':
      default:
        return 'Winter'
    }
  }
}
