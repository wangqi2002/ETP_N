import { xzsPost } from '@/http/xzs'
import type { UserEventLogVm, UserUpdateForm } from './types'

/** 修改个人资料 */
export function updateUserProfile(form: UserUpdateForm): Promise<void> {
  return xzsPost<void>('/api/wx/student/user/update', {
    realName: form.realName,
    age: form.age,
    sex: form.sex,
    birthDay: form.birthDay,
    phone: form.phone,
    userLevel: form.userLevel,
  })
}

/** 个人动态（时间线） */
export function fetchUserLogs(): Promise<UserEventLogVm[]> {
  return xzsPost<UserEventLogVm[]>('/api/wx/student/user/log')
}

/** 注册账号 */
export function registerAccount(form: { userName: string, password: string, userLevel: number }): Promise<void> {
  return xzsPost<void>('/api/wx/student/user/register', {
    userName: form.userName,
    password: form.password,
    userLevel: form.userLevel,
  })
}
