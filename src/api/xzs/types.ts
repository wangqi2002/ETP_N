/**
 * 学之思后端（/api/wx/student）的响应与数据结构。
 * 与 Java 端 viewmodel 一一对应，字段名保持后端原名，不做二次命名。
 */

/** 统一响应包：{ code, message, response } */
export interface XzsResponse<T> {
  code: number
  message: string
  response: T
}

/** PageHelper 分页结果 */
export interface PageInfo<T> {
  pageNum: number
  pageSize: number
  size: number
  total: number
  pages: number
  list: T[]
}

/** 首页固定/推送试卷的条目 */
export interface PaperInfo {
  id: number
  name: string
  score?: number
  suggestTime?: number
  paperType?: number
  questionCount?: number
  subjectId?: number
  createTime?: string
}

/** 时段试卷：额外带起止时间（后端已格式化） */
export interface TimeLimitPaperInfo extends PaperInfo {
  startTime: string
  endTime: string
}

/** 首页看板 */
export interface DashboardIndexVm {
  fixedPaper: PaperInfo[]
  pushPaper: PaperInfo[]
  timeLimitPaper: TimeLimitPaperInfo[]
}

/** 任务中心里的单张试卷 */
export interface TaskPaperVm {
  examPaperId: number
  examPaperName: string
  examPaperAnswerId: number | null
  status: number | null
}

/** 任务中心的一组任务 */
export interface TaskItemVm {
  id: number
  title: string
  paperItems: TaskPaperVm[]
}

/** 试卷列表页条目 */
export interface ExamPaperPageVm {
  id: number
  name: string
  questionCount: number
  score: number
  createTime: string
  subjectId: number
  subjectName: string
  paperType: number
}

/** 题目选项（单选/多选/判断共用） */
export interface QuestionItemVm {
  prefix: string
  content: string
}

/** 题目 */
export interface QuestionVm {
  id: number
  questionType: number
  title: string
  itemOrder: number
  score: string
  difficult: number
  analyze: string
  correct: string
  correctArray: string[]
  items: QuestionItemVm[]
}

/** 大题（标题分组） */
export interface TitleItemVm {
  name: string
  questionItems: QuestionVm[]
}

/** 试卷详情（答题页 / 答卷回看共用） */
export interface ExamPaperVm {
  id: number
  name: string
  score: number
  suggestTime: number
  paperType?: number
  titleItems: TitleItemVm[]
}

/** 单题作答结果 */
export interface AnswerItemVm {
  id?: number
  questionId: number
  itemOrder: number
  doRight: boolean | null
  content: string
  contentArray?: string[]
  score: string
  questionScore?: string
}

/** 整卷作答结果 */
export interface AnswerVm {
  id: number
  doTime: number
  score: string
  answerItems: AnswerItemVm[]
}

/** 答卷回看响应 */
export interface ExamPaperReadVm {
  paper: ExamPaperVm
  answer: AnswerVm
}

/** 答题记录条目 */
export interface AnswerPageVm {
  id: number
  createTime: string
  userScore: string
  subjectName: string
  subjectId: number
  questionCount: number
  questionCorrect: number
  paperScore: string
  doTime: string
  paperType: number
  systemScore: string
  status: number
  paperName: string
  userName: string
}

/** 当前用户信息 */
export interface UserVm {
  id: number
  userUuid: string
  userName: string
  realName: string
  age: number | null
  role: number
  sex: number | null
  birthDay: string | null
  phone: string | null
  lastActiveTime: string
  createTime: string
  modifyTime: string
  status: number
  userLevel: number | null
  imagePath: string
}

/** 个人动态 */
export interface UserEventLogVm {
  id: number
  userName: string
  realName: string
  content: string
  createTime: string
}

/** 站内消息 */
export interface MessageVm {
  id: number
  messageId: number
  title: string
  content: string
  readed: boolean
  createTime: string
  sendUserName: string
}

/** 分页查询入参 */
export interface PageQuery {
  pageIndex: number
  pageSize: number
}

/** 试卷列表查询入参 */
export interface ExamPaperPageQuery extends PageQuery {
  paperType: number
}

/** 答题提交的外层参数（题目答案以扁平参数名提交，见 buildSubmitPayload） */
export interface AnswerSubmitForm {
  id: number
  doTime: number
}

/** 题目作答的原始值：单选/判断为字符串，多选为数组，填空为数组，简答为字符串 */
export type QuestionAnswerValue = string | string[]

/** 用户资料更新入参 */
export interface UserUpdateForm {
  realName: string
  age: string
  sex: number
  birthDay: string
  phone: string
  userLevel: number
}
