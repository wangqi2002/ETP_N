/**
 * 学之思的枚举字典。
 * 原实现放在 `wxs/enumItem.wxs`（WXS 只能在小程序端渲染），转成 TS 后三端共用。
 */

export interface OptionItem<T = number> {
  value: T
  label: string
}

/** 性别：1 男 / 2 女 */
export const SEX_OPTIONS: OptionItem[] = [
  { value: 1, label: '男' },
  { value: 2, label: '女' },
]

/** 年级：1-6 小学，7-9 初中，10-12 高中 */
export const LEVEL_OPTIONS: OptionItem[] = [
  { value: 1, label: '一年级' },
  { value: 2, label: '二年级' },
  { value: 3, label: '三年级' },
  { value: 4, label: '四年级' },
  { value: 5, label: '五年级' },
  { value: 6, label: '六年级' },
  { value: 7, label: '初一' },
  { value: 8, label: '初二' },
  { value: 9, label: '初三' },
  { value: 10, label: '高一' },
  { value: 11, label: '高二' },
  { value: 12, label: '高三' },
]

/** 角色：1 学生 / 2 教师 / 3 管理员 */
export const ROLE_TEXT: Record<number, string> = {
  1: '学生',
  2: '教师',
  3: '管理员',
}

/** 试卷类型：1 固定试卷 / 4 时段试卷 */
export const PAPER_TYPE_TEXT: Record<number, string> = {
  1: '固定试卷',
  4: '时段试卷',
}

/** 答卷状态：1 待批改 / 2 完成 */
export const ANSWER_STATUS_TEXT: Record<number, string> = {
  1: '待批改',
  2: '完成',
}

/** 题型：1 单选 / 2 多选 / 3 判断 / 4 填空 / 5 简答 */
export const QUESTION_TYPE_TEXT: Record<number, string> = {
  1: '单选题',
  2: '多选题',
  3: '判断题',
  4: '填空题',
  5: '简答题',
}

/** 判题结果文案：true 正确 / false 错误 / null 待批改 */
export function doRightText(doRight: boolean | null | undefined): string {
  if (doRight === true) {
    return '正确'
  }
  if (doRight === false) {
    return '错误'
  }
  return '待批改'
}

/** 判题结果对应的主题色 */
export function doRightColor(doRight: boolean | null | undefined): string {
  if (doRight === true) {
    return '#19be6b'
  }
  if (doRight === false) {
    return '#ed4014'
  }
  return '#ff9900'
}

/** 消息已读状态文案 */
export function readText(readed: boolean | null | undefined): string {
  return readed ? '已读' : '未读'
}

/** 难度星级：1-5 星 */
export function difficultStars(difficult: number): string {
  const value = Math.min(Math.max(Number(difficult) || 0, 0), 5)
  return '★'.repeat(value) + '☆'.repeat(5 - value)
}

/** 年级文案 */
export function levelText(level: number | null | undefined): string {
  const hit = LEVEL_OPTIONS.find(item => item.value === level)
  return hit ? hit.label : '未设置'
}

/** 性别文案 */
export function sexText(sex: number | null | undefined): string {
  const hit = SEX_OPTIONS.find(item => item.value === sex)
  return hit ? hit.label : '未设置'
}

/** 秒数转 HH:mm:ss */
export function formatSeconds(total: number): string {
  const seconds = Math.max(total, 0)
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const leftSeconds = seconds % 60
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(hours)}:${pad(minutes)}:${pad(leftSeconds)}`
}

/** 秒数转“x 分 x 秒” */
export function formatDoTime(total: number | string): string {
  const seconds = Math.max(Number(total) || 0, 0)
  return `${Math.floor(seconds / 60)} 分 ${seconds % 60} 秒`
}

/** 把接口给的日期字符串裁成 yyyy-MM-dd */
export function toDateOnly(value: string | null | undefined): string {
  if (!value) {
    return ''
  }
  return value.slice(0, 10)
}

/** 首页轮播（原小程序的 4 张本地图） */
export const HOME_CAROUSEL = [
  '/static/images/carousel/1.png',
  '/static/images/carousel/2.png',
  '/static/images/carousel/3.png',
  '/static/images/carousel/4.png',
]
