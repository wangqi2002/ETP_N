import type { PageInfo, PageQuery } from '@/api/xzs/types'
import { computed, ref, shallowRef } from 'vue'

/**
 * 学之思分页列表的通用装载器。
 * 原小程序的 search(true/false) + onReachBottom 逻辑都收敛到这里，页面只关心渲染。
 */
export function useXzsPager<T>(
  fetcher: (query: PageQuery) => Promise<PageInfo<T>>,
  pageSize = 20,
) {
  // 列表只做整体替换（reset / concat），用 shallowRef 避免泛型 T 被 Vue 的深度解包改写
  const list = shallowRef<T[]>([])
  const pageIndex = ref(0)
  const pages = ref(0)
  const loading = ref(false)
  const tip = ref('暂无数据')

  const finished = computed(() => pages.value > 0 && pageIndex.value >= pages.value)

  async function load(reset = false) {
    if (loading.value) {
      return
    }
    if (!reset && finished.value) {
      return
    }

    loading.value = true
    tip.value = '正在加载'
    try {
      const res = await fetcher({
        pageIndex: reset ? 1 : pageIndex.value + 1,
        pageSize,
      })
      const data = res?.list ?? []
      list.value = reset ? data : list.value.concat(data)
      pageIndex.value = res?.pageNum ?? pageIndex.value
      pages.value = res?.pages ?? 0
      if (finished.value) {
        tip.value = list.value.length > 0 ? '没有更多了' : '暂无数据'
      }
      else {
        tip.value = '上拉加载更多'
      }
    }
    catch {
      // 错误提示由请求层统一 toast，这里只保证 loading 收敛
      tip.value = list.value.length > 0 ? '加载失败，上拉重试' : '暂无数据'
    }
    finally {
      loading.value = false
    }
  }

  return {
    list,
    loading,
    pages,
    pageIndex,
    finished,
    tip,
    load,
  }
}
