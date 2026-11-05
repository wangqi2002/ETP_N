import type { TabBar } from '@uni-helper/vite-plugin-uni-pages'
import type { CustomTabBarItem, NativeTabBarItem } from './types'

/**
 * tabbar 选择的策略，更详细的介绍见 tabbar.md 文件
 * 0: 'NO_TABBAR' `无 tabbar`
 * 1: 'NATIVE_TABBAR'  `原生 tabbar`
 * 2: 'CUSTOM_TABBAR' `自定义 tabbar`
 *
 * 温馨提示：本文件的任何代码更改了之后，都需要重新运行，否则 pages.json 不会更新导致配置不生效
 */
export const TABBAR_STRATEGY_MAP = {
  NO_TABBAR: 0,
  NATIVE_TABBAR: 1,
  CUSTOM_TABBAR: 2,
}

// TODO: 1/3. 通过这里切换使用tabbar的策略
// 如果是使用 NO_TABBAR(0)，nativeTabbarList 和 customTabbarList 都不生效
// 如果是使用 NATIVE_TABBAR(1)，只需要配置 nativeTabbarList，customTabbarList 不生效
// 如果是使用 CUSTOM_TABBAR(2)，只需要配置 customTabbarList，nativeTabbarList 不生效
// 学之思固定 4 个 tab、不需要按角色动态显隐，因此使用原生 tabbar（三端一致，也不需要隐藏原生栏）
export const selectedTabbarStrategy = TABBAR_STRATEGY_MAP.NATIVE_TABBAR

// TODO: 2/3. 使用 NATIVE_TABBAR 时，更新下面的 tabbar 配置
// 图标来自原小程序 assets/tabBar，已拷贝到 src/static/tabbar
export const nativeTabbarList: NativeTabBarItem[] = [
  {
    iconPath: 'static/tabbar/index.png',
    selectedIconPath: 'static/tabbar/index-select.png',
    pagePath: 'pages/index/index',
    text: '首页',
  },
  {
    iconPath: 'static/tabbar/exam.png',
    selectedIconPath: 'static/tabbar/exam-select.png',
    pagePath: 'pages/exam/index/index',
    text: '试卷',
  },
  {
    iconPath: 'static/tabbar/record.png',
    selectedIconPath: 'static/tabbar/record-select.png',
    pagePath: 'pages/record/index',
    text: '记录',
  },
  {
    iconPath: 'static/tabbar/my.png',
    selectedIconPath: 'static/tabbar/my-select.png',
    pagePath: 'pages/my/index/index',
    text: '我的',
  },
]

// TODO: 3/3. 使用 CUSTOM_TABBAR 时，更新下面的 tabbar 配置
// 当前用原生 tabbar，这份配置仅作为切换策略时的备用，项与原生 tabbar 保持一致
export const customTabbarList: CustomTabBarItem[] = [
  {
    pagePath: 'pages/index/index',
    text: '首页',
    iconType: 'image',
    icon: '/static/tabbar/index.png',
    iconActive: '/static/tabbar/index-select.png',
  },
  {
    pagePath: 'pages/exam/index/index',
    text: '试卷',
    iconType: 'image',
    icon: '/static/tabbar/exam.png',
    iconActive: '/static/tabbar/exam-select.png',
  },
  {
    pagePath: 'pages/record/index',
    text: '记录',
    iconType: 'image',
    icon: '/static/tabbar/record.png',
    iconActive: '/static/tabbar/record-select.png',
  },
  {
    pagePath: 'pages/my/index/index',
    text: '我的',
    iconType: 'image',
    icon: '/static/tabbar/my.png',
    iconActive: '/static/tabbar/my-select.png',
  },
]

/**
 * 是否启用 tabbar 缓存
 * NATIVE_TABBAR(1) 和 CUSTOM_TABBAR(2) 时，需要tabbar缓存
 */
export const tabbarCacheEnable
  = [TABBAR_STRATEGY_MAP.NATIVE_TABBAR, TABBAR_STRATEGY_MAP.CUSTOM_TABBAR].includes(selectedTabbarStrategy)

/**
 * 是否启用自定义 tabbar
 * CUSTOM_TABBAR(2) 时，启用自定义tabbar
 */
export const customTabbarEnable = [TABBAR_STRATEGY_MAP.CUSTOM_TABBAR].includes(selectedTabbarStrategy)

/**
 * 是否需要隐藏原生 tabbar
 * CUSTOM_TABBAR(2) 时，需要隐藏原生tabbar
 */
export const needHideNativeTabbar = selectedTabbarStrategy === TABBAR_STRATEGY_MAP.CUSTOM_TABBAR

const _tabbarList = customTabbarEnable ? customTabbarList.map(item => ({ text: item.text, pagePath: item.pagePath })) : nativeTabbarList
export const tabbarList = customTabbarEnable ? customTabbarList : nativeTabbarList

const _tabbar: TabBar = {
  // 只有微信小程序支持 custom。App 和 H5 不生效
  custom: selectedTabbarStrategy === TABBAR_STRATEGY_MAP.CUSTOM_TABBAR,
  // 与原小程序 app.json 的 tabBar 配色一致
  color: '#6e6d6b',
  selectedColor: '#ff9966',
  backgroundColor: '#ffffff',
  borderStyle: 'black',
  height: '50px',
  fontSize: '10px',
  iconWidth: '24px',
  spacing: '3px',
  list: _tabbarList as unknown as TabBar['list'],
}

export const tabBar = tabbarCacheEnable ? _tabbar : {}
