<script setup lang="ts">
import { buildAnswerSubmitData, flattenQuestions, submitAnswer } from '@/api/xzs/answer'
import { getExamPaperDetail } from '@/api/xzs/exampaper'
import type { ExamPaperVm, QuestionAnswerValue, QuestionVm } from '@/api/xzs/types'
import { formatSeconds } from '@/utils/xzs'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { ref } from 'vue'

definePage({
  style: {
    navigationBarTitleText: '答题',
  },
})

const paperId = ref('')
const paper = ref<ExamPaperVm | null>(null)
const spinShow = ref(false)
const submitting = ref(false)
const remainTimeStr = ref('00:00:00')
const doTime = ref(0)

/** 单选 / 判断：题 id → 选项 prefix */
const choiceAnswers = ref<Record<number, string>>({})
/** 多选：题 id → 选中的 prefix 数组 */
const multipleAnswers = ref<Record<number, string[]>>({})
/** 填空：`题id_空序号` → 内容 */
const fillAnswers = ref<Record<string, string>>({})
/** 简答：题 id → 内容 */
const shortAnswers = ref<Record<number, string>>({})

function getFillValue(id: number, index: number) {
  return fillAnswers.value[`${id}_${index}`] ?? ''
}

function setFillValue(id: number, index: number, event: unknown) {
  const detail = (event as { detail?: { value?: string } }).detail
  fillAnswers.value[`${id}_${index}`] = detail?.value ?? ''
}

function getShortValue(id: number) {
  return shortAnswers.value[id] ?? ''
}

function setShortValue(id: number, event: unknown) {
  const detail = (event as { detail?: { value?: string } }).detail
  shortAnswers.value[id] = detail?.value ?? ''
}

/** 倒计时用时间戳推进，切后台再回来也不会少算（原实现按 setInterval 次数累加） */
let deadline = 0
let totalSeconds = 0
let timer: ReturnType<typeof setInterval> | null = null

function stopTimer() {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

function tick() {
  const left = Math.max(0, Math.round((deadline - Date.now()) / 1000))
  remainTimeStr.value = formatSeconds(left)
  doTime.value = Math.min(Math.max(totalSeconds - left, 0), totalSeconds)
  if (left <= 0) {
    stopTimer()
    handleTimeOut()
  }
}

function startTimer() {
  stopTimer()
  totalSeconds = (paper.value?.suggestTime ?? 0) * 60
  deadline = Date.now() + totalSeconds * 1000
  tick()
  timer = setInterval(tick, 1000)
}

/** 倒计时结束后强提示交卷 */
function handleTimeOut() {
  uni.showModal({
    title: '考试结束',
    content: '考试时间到，请提交试卷。',
    showCancel: false,
    confirmText: '提交',
    success: (res) => {
      if (res.confirm) {
        handleSubmit()
      }
    },
  })
}

function isChoiceSelected(question: QuestionVm, prefix: string) {
  return choiceAnswers.value[question.id] === prefix
}

function selectChoice(question: QuestionVm, prefix: string) {
  choiceAnswers.value[question.id] = prefix
}

function isMultipleSelected(question: QuestionVm, prefix: string) {
  return (multipleAnswers.value[question.id] ?? []).includes(prefix)
}

function toggleMultiple(question: QuestionVm, prefix: string) {
  const current = [...(multipleAnswers.value[question.id] ?? [])]
  const index = current.indexOf(prefix)
  if (index >= 0) {
    current.splice(index, 1)
  }
  else {
    current.push(prefix)
  }
  multipleAnswers.value[question.id] = current
}

/** 把四种作答状态合并成提交层认识的统一结构 */
function collectAnswers(questions: QuestionVm[]): Record<number, QuestionAnswerValue> {
  const result: Record<number, QuestionAnswerValue> = {}
  questions.forEach((question) => {
    if (question.questionType === 4) {
      result[question.id] = (question.items ?? []).map((_, index) => {
        return fillAnswers.value[`${question.id}_${index}`] ?? ''
      })
    }
    else if (question.questionType === 2) {
      result[question.id] = multipleAnswers.value[question.id] ?? []
    }
    else if (question.questionType === 5) {
      result[question.id] = shortAnswers.value[question.id] ?? ''
    }
    else {
      result[question.id] = choiceAnswers.value[question.id] ?? ''
    }
  })
  return result
}

async function handleSubmit() {
  if (submitting.value || !paper.value) {
    return
  }
  submitting.value = true
  stopTimer()
  uni.showLoading({ title: '提交中', mask: true })

  const questions = flattenQuestions(paper.value)
  const data = buildAnswerSubmitData(paper.value.id, Math.max(doTime.value, 1), questions, collectAnswers(questions))

  try {
    const score = await submitAnswer(data)
    uni.hideLoading()
    uni.showModal({
      title: '考试结果',
      content: `得分：${score}`,
      showCancel: false,
      confirmText: '查看记录',
      success: () => {
        uni.reLaunch({ url: '/pages/record/index' })
      },
    })
  }
  catch {
    // 提交失败（如重复作答）要允许用户继续修改，因此恢复计时
    uni.hideLoading()
    if (totalSeconds > 0) {
      timer = setInterval(tick, 1000)
    }
  }
  finally {
    submitting.value = false
  }
}

async function loadPaper() {
  spinShow.value = true
  try {
    paper.value = await getExamPaperDetail(paperId.value)
    startTimer()
  }
  catch {
    // 请求层已 toast
  }
  finally {
    spinShow.value = false
  }
}

onLoad((options) => {
  paperId.value = options?.id ?? ''
  if (!paperId.value) {
    uni.showToast({ title: '缺少试卷参数', icon: 'none' })
    return
  }
  loadPaper()
})

// 小程序端切后台会暂停定时器，回到前台立即用时间戳校正一次
onShow(() => {
  if (deadline > 0) {
    tick()
  }
})

onUnload(() => {
  stopTimer()
})
</script>

<template>
  <view class="xzs-page">
    <view class="exam-count-down">
      剩余时间 {{ remainTimeStr }}
    </view>

    <view class="exam-header">
      <view class="exam-header__title">
        {{ paper?.name ?? '' }}
      </view>
      <view class="exam-header__meta">
        共 {{ paper?.score ?? 0 }} 分 · 建议 {{ paper?.suggestTime ?? 0 }} 分钟
      </view>
    </view>

    <fg-panel
      v-for="titleItem in paper?.titleItems ?? []"
      :key="titleItem.name"
      :title="titleItem.name"
      no-padding
    >
      <view v-for="question in titleItem.questionItems" :key="question.id" class="exam-question">
        <rich-text class="exam-question__title" :nodes="`${question.itemOrder}. ${question.title}`" />

        <!-- 单选题 -->
        <view v-if="question.questionType === 1" class="exam-options">
          <view
            v-for="item in question.items"
            :key="item.prefix"
            class="exam-option"
            @click="selectChoice(question, item.prefix)"
          >
            <view class="exam-option__dot" :class="{ 'exam-option__dot--active': isChoiceSelected(question, item.prefix) }">
              <text v-if="isChoiceSelected(question, item.prefix)" class="exam-option__tick">
                ✓
              </text>
            </view>
            <rich-text
              class="exam-option__text"
              :class="{ 'exam-option__text--selected': isChoiceSelected(question, item.prefix) }"
              :nodes="`${item.prefix}. ${item.content}`"
            />
          </view>
        </view>

        <!-- 多选题 -->
        <view v-else-if="question.questionType === 2" class="exam-options">
          <view
            v-for="item in question.items"
            :key="item.prefix"
            class="exam-option"
            @click="toggleMultiple(question, item.prefix)"
          >
            <view
              class="exam-option__dot exam-option__dot--square"
              :class="{ 'exam-option__dot--active': isMultipleSelected(question, item.prefix) }"
            >
              <text v-if="isMultipleSelected(question, item.prefix)" class="exam-option__tick">
                ✓
              </text>
            </view>
            <rich-text
              class="exam-option__text"
              :class="{ 'exam-option__text--selected': isMultipleSelected(question, item.prefix) }"
              :nodes="`${item.prefix}. ${item.content}`"
            />
          </view>
        </view>

        <!-- 判断题：只展示选项内容，不带 prefix -->
        <view v-else-if="question.questionType === 3" class="exam-options">
          <view
            v-for="item in question.items"
            :key="item.prefix"
            class="exam-option"
            @click="selectChoice(question, item.prefix)"
          >
            <view class="exam-option__dot" :class="{ 'exam-option__dot--active': isChoiceSelected(question, item.prefix) }">
              <text v-if="isChoiceSelected(question, item.prefix)" class="exam-option__tick">
                ✓
              </text>
            </view>
            <rich-text
              class="exam-option__text"
              :class="{ 'exam-option__text--selected': isChoiceSelected(question, item.prefix) }"
              :nodes="item.content"
            />
          </view>
        </view>

        <!-- 填空题：每个空一个输入框 -->
        <view v-else-if="question.questionType === 4">
          <view v-for="(item, index) in question.items" :key="item.prefix" class="exam-blank">
            <text class="exam-blank__prefix">
              {{ item.prefix }}
            </text>
            <input
              :value="getFillValue(question.id, index)"
              class="exam-blank__input"
              :maxlength="-1"
              placeholder="请填写答案"
              @input="setFillValue(question.id, index, $event)"
            >
          </view>
        </view>

        <!-- 简答题 -->
        <view v-else>
          <textarea
            :value="getShortValue(question.id)"
            class="exam-textarea"
            :maxlength="-1"
            placeholder="请输入答案"
            @input="setShortValue(question.id, $event)"
          />
        </view>
      </view>
    </fg-panel>

    <view class="xzs-btn" :class="{ 'xzs-btn--disabled': submitting }" @click="handleSubmit">
      提交
    </view>

    <fg-spin :show="spinShow" />
  </view>
</template>

<style scoped lang="scss">
.exam-count-down {
  position: sticky;
  top: 0;
  z-index: 10;
}

.exam-option__dot {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-top: 2px;
  border: 1px solid #c0c4cc;
  border-radius: 50%;
}

.exam-option__dot--square {
  border-radius: 4px;
}

.exam-option__dot--active {
  background-color: #ff9966;
  border-color: #ff9966;
}

.exam-option__tick {
  font-size: 12px;
  color: #fff;
}
</style>
