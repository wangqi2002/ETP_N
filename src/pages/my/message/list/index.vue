<script setup lang="ts">
import { getMessagePage } from '@/api/xzs/message'
import type { MessageVm } from '@/api/xzs/types'
import { useXzsPager } from '@/hooks/useXzsPager'
import { readText } from '@/utils/xzs'
import { onLoad, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app'

definePage({
  style: {
    navigationBarTitleText: '消息',
    enablePullDownRefresh: true,
  },
})

const { list, loading, tip, load } = useXzsPager<MessageVm>(query => getMessagePage(query))

async function refresh() {
  await load(true)
  uni.stopPullDownRefresh()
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
    <view class="message-list">
      <fg-cell
        v-for="item in list"
        :key="item.id"
        :title="item.title"
        :label="item.content"
        :value="readText(item.readed)"
        is-link
        :url="`/pages/my/message/info/index?id=${item.id}`"
      />
      <view v-if="list.length === 0 && !loading" class="xzs-empty">
        暂无消息
      </view>
    </view>

    <fg-load-more :tip="tip" :loading="loading" />
    <fg-spin :show="loading && list.length === 0" />
  </view>
</template>

<style scoped lang="scss">
.message-list {
  overflow: hidden;
  background-color: #fff;
  border-radius: 8px;
}
</style>
