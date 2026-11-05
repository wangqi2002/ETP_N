import { xzsPost } from '@/http/xzs'
import type { DashboardIndexVm, TaskItemVm } from './types'

/** 首页看板：固定试卷、时段试卷、推送试卷 */
export function getDashboardIndex(): Promise<DashboardIndexVm> {
  return xzsPost<DashboardIndexVm>('/api/wx/student/dashboard/index')
}

/** 任务中心：按年级下发的任务及其试卷 */
export function getTaskList(): Promise<TaskItemVm[]> {
  return xzsPost<TaskItemVm[]>('/api/wx/student/dashboard/task')
}
