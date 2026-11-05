/**
 * 学之思后端的请求适配层。
 *
 * 与框架自带的 `src/http/http.ts` 并存：后者面向 `{ code, data, msg }` 契约（code=0 成功），
 * 学之思后端是 `{ code, message, response }`（code=1 成功、400/401 走令牌语义），
 * 因此这里按同一分层（页面 → api → http → uni.request）单独实现一份，业务层仍不直接调 uni.request。
 *
 * 约定：
 * - 全部接口都是 POST + application/x-www-form-urlencoded，鉴权头为小写 `token`（不是 Authorization）
 * - 基础地址由 `src/http/interceptor.ts` 统一拼接（H5 可走 devServer 代理）
 * - code=400 表示令牌失效，后端在 response 里给出新令牌，这里换票后重放一次
 * - code=401 表示未登录，清理登录态并回到绑定页
 */
import type { XzsResponse } from '@/api/xzs/types'
import { useAuthStore } from '@/store/auth'

/** 绑定页路径：未登录、令牌失效时的统一落点 */
const BIND_PAGE = '/pages/user/bind/index'

export class XzsApiError extends Error {
  /** 后端业务码：1 成功、2/3/4 业务失败、400 令牌失效、401 未登录、500/501 系统或参数错误 */
  code: number

  constructor(code: number, message: string) {
    super(message)
    this.name = 'XzsApiError'
    this.code = code
  }
}

interface XzsPostOptions {
  /** 出错时不弹默认 toast，由调用方自行处理 */
  hideErrorToast?: boolean
}

type FormPayload = Record<string, string | number>

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/**
 * 发送一次 POST 请求，令牌失效时自动换票重放一次。
 */
export function xzsPost<T>(
  url: string,
  data?: FormPayload,
  options: XzsPostOptions = {},
): Promise<T> {
  const authStore = useAuthStore()

  return new Promise<T>((resolve, reject) => {
    const send = (token: string, retried: boolean) => {
      uni.request({
        url,
        method: 'POST',
        data: data ?? {},
        header: {
          'content-type': 'application/x-www-form-urlencoded',
          'token': token,
        },
        dataType: 'json',
        success: (res) => {
          const body: unknown = res.data
          if (res.statusCode !== 200 || !isObject(body)) {
            reject(new XzsApiError(0, '网络出错'))
            return
          }

          const payload = body as Partial<XzsResponse<T>>
          const code = typeof payload.code === 'number' ? payload.code : 0

          // 成功：直接吐出业务数据
          if (code === 1) {
            resolve(payload.response as T)
            return
          }

          // 令牌失效：后端已经生成了新令牌，换票后重放一次
          if (code === 400 && !retried && typeof payload.response === 'string') {
            authStore.setToken(payload.response)
            send(payload.response, true)
            return
          }

          // 未登录：清态并回到绑定页
          if (code === 401) {
            authStore.clearAuth()
            uni.reLaunch({ url: BIND_PAGE })
          }

          const message = payload.message || '请求失败'
          if (!options.hideErrorToast) {
            uni.showToast({ title: message, icon: 'none' })
          }
          reject(new XzsApiError(code, message))
        },
        fail: (err) => {
          if (!options.hideErrorToast) {
            uni.showToast({ title: '网络错误，请稍后重试', icon: 'none' })
          }
          reject(new XzsApiError(0, err.errMsg || '网络错误'))
        },
      })
    }

    send(authStore.token, false)
  })
}
