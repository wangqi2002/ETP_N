import { xzsPost } from '@/http/xzs'
import type { ExamPaperPageQuery, ExamPaperPageVm, ExamPaperVm, PageInfo } from './types'

/** 试卷列表（paperType：1 固定试卷、4 时段试卷） */
export function getExamPaperPage(query: ExamPaperPageQuery): Promise<PageInfo<ExamPaperPageVm>> {
  return xzsPost<PageInfo<ExamPaperPageVm>>('/api/wx/student/exampaper/pageList', {
    paperType: query.paperType,
    pageIndex: query.pageIndex,
    pageSize: query.pageSize,
  })
}

/** 试卷详情（取卷即开始计时） */
export function getExamPaperDetail(id: number | string): Promise<ExamPaperVm> {
  return xzsPost<ExamPaperVm>(`/api/wx/student/exampaper/select/${id}`)
}
