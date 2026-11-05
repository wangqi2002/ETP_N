import { xzsPost } from '@/http/xzs'
import type {
  AnswerPageVm,
  ExamPaperReadVm,
  ExamPaperVm,
  PageInfo,
  PageQuery,
  QuestionAnswerValue,
  QuestionVm,
} from './types'

/** 答题记录分页 */
export function getAnswerPage(query: PageQuery): Promise<PageInfo<AnswerPageVm>> {
  return xzsPost<PageInfo<AnswerPageVm>>('/api/wx/student/exampaper/answer/pageList', {
    pageIndex: query.pageIndex,
    pageSize: query.pageSize,
  })
}

/** 答卷回看：试卷 + 作答 */
export function getAnswerDetail(id: number | string): Promise<ExamPaperReadVm> {
  return xzsPost<ExamPaperReadVm>(`/api/wx/student/exampaper/answer/read/${id}`)
}

/** 把试卷的题目摊平成数组，保持大题顺序与题序 */
export function flattenQuestions(paper: ExamPaperVm | null | undefined): QuestionVm[] {
  if (!paper?.titleItems?.length) {
    return []
  }
  return paper.titleItems.reduce<QuestionVm[]>((list, title) => {
    return list.concat(title.questionItems ?? [])
  }, [])
}

/**
 * 组装交卷参数。
 *
 * 后端按“参数名以第一个下划线前的数字分组”的方式还原题目，参数名格式固定为
 * `题序_题id_题型`（填空题追加 `_空序号`），因此这里保持与原小程序完全一致的扁平键名，
 * 不能改成 JSON 数组，否则后端解析不到。
 */
export function buildAnswerSubmitData(
  paperId: number,
  doTime: number,
  questions: QuestionVm[],
  answers: Record<number, QuestionAnswerValue | undefined>,
): Record<string, string | number> {
  const data: Record<string, string | number> = {
    id: paperId,
    doTime,
  }

  questions.forEach((question) => {
    const key = `${question.itemOrder}_${question.id}_${question.questionType}`
    const value = answers[question.id]

    // 填空题：每个空一个参数，后端按末尾序号排序后组装 contentArray
    if (question.questionType === 4) {
      const blanks = Array.isArray(value) ? value : []
      blanks.forEach((blank, index) => {
        data[`${key}_${index}`] = blank ?? ''
      })
      return
    }

    // 多选题：后端只接受逗号拼接的单个字符串，再自己 split
    if (question.questionType === 2) {
      const picked = Array.isArray(value) ? value.filter(Boolean) : []
      if (picked.length > 0) {
        data[key] = picked.join(',')
      }
      return
    }

    // 单选 / 判断：未作答时不提交该参数（与原小程序 radio-group 的行为一致）
    if (question.questionType === 1 || question.questionType === 3) {
      if (typeof value === 'string' && value) {
        data[key] = value
      }
      return
    }

    // 简答：textarea 始终提交，空字符串也算一次作答
    data[key] = typeof value === 'string' ? value : ''
  })

  return data
}

/** 交卷，返回后端算出的分数字符串 */
export function submitAnswer(data: Record<string, string | number>): Promise<string> {
  return xzsPost<string>('/api/wx/student/exampaper/answer/answerSubmit', data)
}
