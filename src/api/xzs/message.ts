import { xzsPost } from '@/http/xzs'
import type { MessageVm, PageInfo, PageQuery } from './types'

/** 站内消息分页 */
export function getMessagePage(query: PageQuery): Promise<PageInfo<MessageVm>> {
  return xzsPost<PageInfo<MessageVm>>('/api/wx/student/user/message/page', {
    pageIndex: query.pageIndex,
    pageSize: query.pageSize,
  })
}

/** 消息详情 */
export function getMessageDetail(id: number | string): Promise<MessageVm> {
  return xzsPost<MessageVm>(`/api/wx/student/user/message/detail/${id}`)
}

/** 标记已读 */
export function markMessageRead(id: number | string): Promise<void> {
  return xzsPost<void>(`/api/wx/student/user/message/read/${id}`)
}
