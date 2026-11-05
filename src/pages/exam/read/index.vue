<script setup lang="ts">
import { flattenQuestions, getAnswerDetail } from '@/api/xzs/answer'
import type { AnswerItemVm, AnswerVm, ExamPaperVm, QuestionVm } from '@/api/xzs/types'
import { difficultStars, doRightColor, doRightText, formatDoTime } from '@/utils/xzs'
import { onLoad } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'

definePage({
  style: {
    navigationBarTitleText: '答卷详情',
  },
})

const answerId = ref('')
const paper = ref<ExamPaperVm | null>(null)
const answer = ref<AnswerVm | null>(null)
const spinShow = ref(false)

const questions = computed(() => flattenQuestions(paper.value))

/** 逐题取作答记录：优先按题序匹配，兜底按数组下标 */
function getAnswerItem(question: QuestionVm): AnswerItemVm | undefined {
  const items = answer.value?.answerItems ?? []
  const hit = items.find(item => item.itemOrder === question.itemOrder)
  return hit ?? items[question.itemOrder - 1]
}

function isSelected(question: QuestionVm, prefix: string) {
  const item = getAnswerItem(question)
  const content = item?.content ?? ''
  if (question.questionType === 2) {
    return content.split(',').includes(prefix)
  }
  return content === prefix
}

function fillValue(question: QuestionVm, index: number) {
  return getAnswerItem(question)?.contentArray?.[index] ?? ''
}

/** 判断题的 correct 是选项 prefix，要翻译成“正确/错误”这类文案 */
function correctText(question: QuestionVm) {
  if (question.questionType === 3) {
    const hit = (question.items ?? []).find(item => item.prefix === question.correct)
    return hit?.content ?? ''
  }
  if (question.questionType === 4) {
    return (question.correctArray ?? []).join('，')
  }
  return question.correct
}

async function loadDetail() {
  spinShow.value = true
  try {
    const res = await getAnswerDetail(answerId.value)
    paper.value = res?.paper ?? null
    answer.value = res?.answer ?? null
  }
  catch {
    // 请求层已 toast
  }
  finally {
    spinShow.value = false
  }
}

onLoad((options) => {
  answerId.value = options?.id ?? ''
  if (!answerId.value) {
    uni.showToast({ title: '缺少答卷参数', icon: 'none' })
    return
  }
  loadDetail()
})
</script>

<template>
  <view class="xzs-page">
    <view class="result-card">
      <view class="result-card__name">
        {{ paper?.name ?? '' }}
      </view>
      <view class="result-card__score">
        试卷得分: {{ answer?.score ?? '-' }}
      </view>
      <view class="result-card__time">
        试卷耗时: {{ formatDoTime(answer?.doTime ?? 0) }}
      </view>
      <view class="result-card__time">
        题目数量: {{ questions.length }} 题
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

        <!-- 单选 / 判断：回显所选 -->
        <view v-if="question.questionType === 1 || question.questionType === 3" class="exam-options">
          <view v-for="item in question.items" :key="item.prefix" class="exam-option">
            <view class="exam-option__dot" :class="{ 'exam-option__dot--active': isSelected(question, item.prefix) }">
              <text v-if="isSelected(question, item.prefix)" class="exam-option__tick">
                ✓
              </text>
            </view>
            <rich-text
              class="exam-option__text"
              :class="{ 'exam-option__text--selected': isSelected(question, item.prefix) }"
              :nodes="question.questionType === 3 ? item.content : `${item.prefix}. ${item.content}`"
            />
          </view>
        </view>

        <!-- 多选 -->
        <view v-else-if="question.questionType === 2" class="exam-options">
          <view v-for="item in question.items" :key="item.prefix" class="exam-option">
            <view
              class="exam-option__dot exam-option__dot--square"
              :class="{ 'exam-option__dot--active': isSelected(question, item.prefix) }"
            >
              <text v-if="isSelected(question, item.prefix)" class="exam-option__tick">
                ✓
              </text>
            </view>
            <rich-text
              class="exam-option__text"
              :class="{ 'exam-option__text--selected': isSelected(question, item.prefix) }"
              :nodes="`${item.prefix}. ${item.content}`"
            />
          </view>
        </view>

        <!-- 填空 -->
        <view v-else-if="question.questionType === 4">
          <view v-for="(item, index) in question.items" :key="item.prefix" class="exam-blank">
            <text class="exam-blank__prefix">
              {{ item.prefix }}
            </text>
            <text class="exam-blank__readonly">
              {{ fillValue(question, index) || '未作答' }}
            </text>
          </view>
        </view>

        <!-- 简答 -->
        <view v-else>
          <view class="exam-textarea exam-textarea--readonly">
            {{ getAnswerItem(question)?.content || '未作答' }}
          </view>
        </view>

        <view class="exam-extend">
          <view>
            结果:
            <text :style="{ color: doRightColor(getAnswerItem(question)?.doRight) }">
              {{ doRightText(getAnswerItem(question)?.doRight) }}
            </text>
          </view>
          <view>得分: {{ getAnswerItem(question)?.score ?? '0' }}</view>
          <view>分数: {{ question.score }}</view>
          <view>难度: {{ difficultStars(question.difficult) }}</view>
          <view>
            <rich-text :nodes="`解析: ${question.analyze || '暂无'}`" />
          </view>
          <view>
            <rich-text :nodes="`正确答案: ${correctText(question)}`" />
          </view>
        </view>
      </view>
    </fg-panel>

    <fg-spin :show="spinShow" />
  </view>
</template>

<style scoped lang="scss">
.result-card {
  margin-bottom: 10px;
  padding: 16px 15px;
  background-color: #fff;
  border-radius: 8px;
}

.result-card__name {
  font-size: 17px;
  font-weight: 600;
  color: #303133;
}

.result-card__score {
  margin-top: 10px;
  font-size: 20px;
  font-weight: 600;
  color: #ff9966;
}

.result-card__time {
  margin-top: 6px;
  font-size: 13px;
  color: #909399;
}

.exam-blank__readonly {
  flex: 1;
  min-height: 36px;
  padding: 8px 10px;
  font-size: 14px;
  color: #303133;
  background-color: #f7f8fa;
  border-radius: 4px;
  box-sizing: border-box;
}

.exam-textarea--readonly {
  height: auto;
  min-height: 80px;
  color: #303133;
  background-color: #f7f8fa;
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
