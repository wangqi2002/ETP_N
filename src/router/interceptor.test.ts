import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * store.ts 里的 tabbarList / curPath 是模块级状态，每个用例换一份新实例，
 * 避免上一个用例的高亮路径串到下一个用例。
 */
beforeEach(() => {
  vi.resetModules()
})

async function invoke(url: string) {
  const { navigateToInterceptor } = await import('./interceptor')
  return navigateToInterceptor.invoke({ url })
}

// 角色守卫（getTabbarRedirectPath）的行为在 src/tabbar/store.test.ts 中覆盖，
// 这里只验证拦截器本身的职责：放行策略、路由归一、tabbar 高亮同步。
describe('navigateToInterceptor', () => {
  it('url 为 undefined 时直接返回，不做任何跳转', async () => {
    const result = await invoke(undefined as unknown as string)

    expect(result).toBeUndefined()
    expect(uni.reLaunch).not.toHaveBeenCalled()
    expect(uni.navigateTo).not.toHaveBeenCalled()
  })

  it('黑名单策略为空时，业务页面直接放行', async () => {
    const result = await invoke('/pages/exam/index/index')

    expect(result).toBe(true)
    expect(uni.reLaunch).not.toHaveBeenCalled()
    expect(uni.navigateTo).not.toHaveBeenCalled()
  })

  it('进入 tabbar 页时同步当前高亮下标', async () => {
    await invoke('/pages/exam/index/index')

    const { tabbarStore } = await import('@/tabbar/store')
    expect(tabbarStore.curIdx).toBe(1)
  })

  it('相对路径按当前页面所在目录归一后再放行', async () => {
    const result = await invoke('do/index?paperId=1')

    expect(result).toBe(true)
    expect(uni.navigateTo).not.toHaveBeenCalled()
  })

  it('带 query 的 tabbar 页也能匹配高亮项', async () => {
    await invoke('/pages/record/index?from=share')

    const { tabbarStore } = await import('@/tabbar/store')
    expect(tabbarStore.curIdx).toBe(2)
  })
})
