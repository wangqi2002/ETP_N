import { xzsPost } from '@/http/xzs'
import type { UserVm } from './types'

export interface BindForm {
  userName: string
  password: string
}

/** 取微信登录凭证 code（仅微信小程序端可用） */
export function getWxLoginCode(): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    uni.login({
      provider: 'weixin',
      success: (res) => {
        if (res.code) {
          resolve(res.code)
        }
        else {
          reject(new Error('获取微信登录凭证失败'))
        }
      },
      fail: err => reject(new Error(err.errMsg || '获取微信登录凭证失败')),
    })
  })
}

/** 冷启动检查微信 openid 是否已绑定账号，返回令牌 */
export function checkBindByWx(code: string): Promise<string> {
  return xzsPost<string>('/api/wx/student/auth/checkBind', { code }, { hideErrorToast: true })
}

/**
 * 账号密码登录。
 * - 微信小程序端：账号密码 + wx code 一起提交，后端把 openid 绑到账号上
 * - H5 / App 端：没有 wx code，走后端的密码换令牌接口
 */
export function loginByAccount(form: BindForm, code?: string): Promise<string> {
  let url = '/api/wx/student/auth/bind'
  let payload: Record<string, string> = {
    userName: form.userName,
    password: form.password,
    code: code ?? '',
  }

  // #ifndef MP-WEIXIN
  url = '/api/wx/student/auth/passwordLogin'
  payload = {
    userName: form.userName,
    password: form.password,
  }
  // #endif

  return xzsPost<string>(url, payload)
}

/** 退出绑定：服务端删除令牌并清空 openid */
export function unbindAccount(): Promise<void> {
  return xzsPost<void>('/api/wx/student/auth/unBind')
}

/** 当前登录用户信息 */
export function fetchCurrentUser(): Promise<UserVm> {
  return xzsPost<UserVm>('/api/wx/student/user/current')
}
