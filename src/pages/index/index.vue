<script setup lang="ts">
import { getDashboardIndex, getTaskList } from '@/api/xzs/dashboard'
import type { PaperInfo, TaskItemVm, TaskPaperVm, TimeLimitPaperInfo } from '@/api/xzs/types'
import { ANSWER_STATUS_TEXT, HOME_CAROUSEL } from '@/utils/xzs'
import { onLoad, onPullDownRefresh } from '@dcloudio/uni-app'
import { ref } from 'vue'

definePage({
  type: 'home',
  style: {
    navigationBarTitleText: '学之思',
    enablePullDownRefresh: true,
  },
})

const spinShow = ref(false)
const fixedPaper = ref<PaperInfo[]>([])
const timeLimitPaper = ref<TimeLimitPaperInfo[]>([])
const taskList = ref<TaskItemVm[]>([])
/** 任务中心同时只展开一组，与原 i-collapse accordion 一致 */
const openIndex = ref(-1)

function statusText(status: number | null) {
  return status === null ? '' : ANSWER_STATUS_TEXT[status] ?? ''
}

function toggleTask(index: number) {
  openIndex.value = openIndex.value === index ? -1 : index
}

/** 任务中心的试卷：未作答进答题页，已作答进答卷详情 */
function openTaskPaper(paper: TaskPaperVm) {
  const url = paper.examPaperAnswerId === null
    ? `/pages/exam/do/index?id=${paper.examPaperId}`
    : `/pages/exam/read/index?id=${paper.examPaperAnswerId}`
  uni.navigateTo({ url })
}

async function loadData() {
  spinShow.value = true
  try {
    const [index, tasks] = await Promise.all([
      getDashboardIndex(),
      getTaskList(),
    ])
    fixedPaper.value = index?.fixedPaper ?? []
    timeLimitPaper.value = index?.timeLimitPaper ?? []
    taskList.value = tasks ?? []
    openIndex.value = taskList.value.length > 0 ? 0 : -1
  }
  catch {
    // 请求层已 toast
  }
  finally {
    spinShow.value = false
    uni.stopPullDownRefresh()
  }
}

onLoad(() => {
  loadData()
})

onPullDownRefresh(() => {
  loadData()
})
</script>

<template>
  <view class="xzs-page">
    <swiper
      class="banner"
      :indicator-dots="false"
      :autoplay="true"
      :interval="5000"
      :duration="1000"
      circular
    >
      <swiper-item v-for="item in HOME_CAROUSEL" :key="item">
        <image class="banner__image" :src="item" mode="aspectFill" />
      </swiper-item>
    </swiper>

    <fg-panel title="任务中心" no-padding>
      <view v-if="taskList.length === 0" class="xzs-empty">
        暂无任务
      </view>
      <view v-for="(task, index) in taskList" :key="task.id" class="task">
        <view class="task__hd" hover-class="task__hd--active" @click="toggleTask(index)">
          <text class="task__title">
            {{ task.title }}
          </text>
          <text class="task__arrow" :class="{ 'task__arrow--open': openIndex === index }">
            ›
          </text>
        </view>
        <view v-if="openIndex === index" class="task__bd">
          <fg-cell
            v-for="paper in task.paperItems"
            :key="paper.examPaperId"
            :title="paper.examPaperName"
            :value="statusText(paper.status)"
            is-link
            @click="openTaskPaper(paper)"
          />
        </view>
      </view>
    </fg-panel>

    <fg-panel title="固定试卷" no-padding>
      <view v-if="fixedPaper.length === 0" class="xzs-empty">
        暂无固定试卷
      </view>
      <fg-cell
        v-for="paper in fixedPaper"
        :key="paper.id"
        :title="paper.name"
        is-link
        :url="`/pages/exam/do/index?id=${paper.id}`"
      />
    </fg-panel>

    <fg-panel title="时段试卷" no-padding>
      <view v-if="timeLimitPaper.length === 0" class="xzs-empty">
        暂无时段试卷
      </view>
      <fg-cell
        v-for="paper in timeLimitPaper"
        :key="paper.id"
        :title="paper.name"
        :label="`${paper.startTime} 至 ${paper.endTime}`"
        is-link
        :url="`/pages/exam/do/index?id=${paper.id}`"
      />
    </fg-panel>

    <fg-spin :show="spinShow" />
  </view>
</template>

<style scoped lang="scss">
.banner {
  height: 160px;
  background-color: #fff;
}

.banner__image {
  width: 100%;
  height: 100%;
}

.task__hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 15px;
  border-bottom: 1px solid #f0f0f0;
}

.task__hd--active {
  background-color: #f7f8fa;
}

.task__title {
  font-size: 15px;
  color: #303133;
}

.task__arrow {
  font-size: 16px;
  color: #c0c4cc;
  transition: transform 0.2s;
}

.task__arrow--open {
  transform: rotate(90deg);
}

.task__bd {
  background-color: #fafbfc;
}
</style>
