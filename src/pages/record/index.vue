<script setup lang="ts">
import { getAnswerPage } from '@/api/xzs/answer'
import type { AnswerPageVm } from '@/api/xzs/types'
import { useXzsPager } from '@/hooks/useXzsPager'
import { ANSWER_STATUS_TEXT } from '@/utils/xzs'
import { onLoad, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app'

definePage({
  style: {
    navigationBarTitleText: '考试记录',
    enablePullDownRefresh: true,
  },
})

const { list, loading, tip, load } = useXzsPager<AnswerPageVm>(query => getAnswerPage(query))

async function refresh() {
  await load(true)
  uni.stopPullDownRefresh()
}

function statusText(status: number) {
  return ANSWER_STATUS_TEXT[status] ?? ''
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
    <view class="record-list">
      <fg-cell
        v-for="item in list"
        :key="item.id"
        :title="item.paperName"
        :label="`${item.subjectName} · 对错：${item.questionCorrect}/${item.questionCount} · 时间：${item.createTime}`"
        :value="statusText(item.status)"
        is-link
        :url="`/pages/exam/read/index?id=${item.id}`"
      />
      <view v-if="list.length === 0 && !loading" class="xzs-empty">
        暂无考试记录
      </view>
    </view>

    <fg-load-more :tip="tip" :loading="loading" />
    <fg-spin :show="loading && list.length === 0" />
  </view>
</template>

<style scoped lang="scss">
.record-list {
  overflow: hidden;
  background-color: #fff;
  border-radius: 8px;
}
</style>
