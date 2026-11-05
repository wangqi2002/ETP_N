<script setup lang="ts">
import { getExamPaperPage } from '@/api/xzs/exampaper'
import type { ExamPaperPageVm } from '@/api/xzs/types'
import { useXzsPager } from '@/hooks/useXzsPager'
import { onLoad, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app'
import { ref } from 'vue'

definePage({
  style: {
    navigationBarTitleText: '试卷',
    enablePullDownRefresh: true,
  },
})

/** 1 固定试卷 / 4 时段试卷，与后端 paperType 一致 */
const paperType = ref<number>(1)
const tabItems = [
  { key: 1, title: '固定试卷' },
  { key: 4, title: '时段试卷' },
]

const { list, loading, tip, load } = useXzsPager<ExamPaperPageVm>(
  query => getExamPaperPage({ ...query, paperType: paperType.value }),
)

async function refresh() {
  await load(true)
  uni.stopPullDownRefresh()
}

function handleTabChange(key: number | string) {
  paperType.value = Number(key)
  refresh()
}

onLoad(() => {
  refresh()
})

onPullDownRefresh(() => {
  refresh()
})

onReachBottom(() => {
  load(false)
})
</script>

<template>
  <view class="xzs-page">
    <fg-tabs :items="tabItems" :model-value="paperType" @change="handleTabChange" />

    <view class="paper-list">
      <fg-cell
        v-for="paper in list"
        :key="paper.id"
        :title="paper.name"
        :value="paper.subjectName"
        :label="`${paper.questionCount} 题 · ${paper.score} 分`"
        is-link
        :url="`/pages/exam/do/index?id=${paper.id}`"
      />
      <view v-if="list.length === 0 && !loading" class="xzs-empty">
        暂无试卷
      </view>
    </view>

    <fg-load-more :tip="tip" :loading="loading" />
    <fg-spin :show="loading && list.length === 0" />
  </view>
</template>

<style scoped lang="scss">
.paper-list {
  background-color: #fff;
}
</style>
