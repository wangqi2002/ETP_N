import { checkBindByWx, fetchCurrentUser, getWxLoginCode, loginByAccount, unbindAccount } from '@/api/xzs/auth'
import type { XzsApiError } from '@/http/xzs'
import type { UserVm } from '@/api/xzs/types'
import { defineStore } from 'pinia'
import { ref } from 'vue'

/** 绑定页路径 */
const BIND_PAGE = '/pages/user/bind/index'
/** 首页路径 */
const HOME_PAGE = '/pages/index/index'

/**
 * 学之思登录态。
 *
 * 与原小程序一致：令牌是后端 UserToken 的 UUID（36 位），放在请求头 `token` 里。
 * 差异点：原实现直接读写 wx Storage，这里改为 pinia + persistedstate，并把平台差异收敛在 bootstrap 中。
 */
export const useAuthStore = defineStore(
  'xzsAuth',
  () => {
    const token = ref('')
    const userInfo = ref<UserVm | null>(null)

    function setToken(value: string) {
      token.value = typeof value === 'string' ? value : ''
    }

    function setUserInfo(value: UserVm | null) {
      userInfo.value = value
    }

    function clearAuth() {
      token.value = ''
      userInfo.value = null
    }

    /** 拉取当前用户信息，失败不阻塞页面 */
    async function fetchUserInfo(): Promise<UserVm | null> {
      const info = await fetchCurrentUser()
      setUserInfo(info)
      return info
    }

    /** 账号密码登录（小程序端会自动带上 wx code） */
    async function login(form: { userName: string, password: string }) {
      let code = ''
      // #ifdef MP-WEIXIN
      code = await getWxLoginCode()
      // #endif
      console.log(form, code)
      const newToken = await loginByAccount(form, code)
      console.log(newToken)
      setToken(newToken)
      await fetchUserInfo()
      return newToken
    }

    /** 退出登录：先解绑服务端令牌，再清本地态 */
    async function logout() {
      try {
        await unbindAccount()
      }
      catch {
        // 服务端解绑失败也要清本地态，避免卡在已登录状态
      }
      clearAuth()
      uni.reLaunch({ url: BIND_PAGE })
    }

    /** 跳到绑定页（延后一拍，避开 onLaunch 阶段路由未就绪） */
    function goBindPage() {
      setTimeout(() => {
        uni.reLaunch({ url: BIND_PAGE })
      }, 0)
    }

    /**
     * 冷启动鉴权：
     * - 本地已有令牌：直接放行，后台静默刷新用户信息
     * - 微信小程序：wx.login → checkBind，已绑定则拿令牌进首页，未绑定去绑定页
     * - H5 / App：没有 wx code，去绑定页走账号密码登录
     */
    async function bootstrap() {
      // Storage 读出的数据是真边界，先做一次类型校正
      if (typeof token.value !== 'string') {
        token.value = ''
      }

      if (token.value) {
        fetchUserInfo().catch(() => {
          // 令牌失效由请求层统一处理（400 换票 / 401 回绑定页）
        })
        return
      }

      // #ifdef MP-WEIXIN
      try {
        const code = await getWxLoginCode()
        const newToken = await checkBindByWx(code)
        setToken(newToken)
        await fetchUserInfo().catch(() => null)
        uni.reLaunch({ url: HOME_PAGE })
      }
      catch (error) {
        const code = (error as XzsApiError)?.code
        // 2=未绑定、3=获取 openid 失败，其余（网络异常等）同样落到绑定页，由用户手动登录
        console.log('checkBind 未通过，进入绑定页，code=', code)
        goBindPage()
      }
      // #endif

      // #ifndef MP-WEIXIN
      goBindPage()
      // #endif
    }

    return {
      token,
      userInfo,
      setToken,
      setUserInfo,
      fetchUserInfo,
      clearAuth,
      login,
      logout,
      bootstrap,
    }
  },
  {
    persist: true,
  },
)
