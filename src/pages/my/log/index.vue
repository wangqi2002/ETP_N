<script setup lang="ts">
import { fetchUserLogs } from '@/api/xzs/user'
import type { UserEventLogVm } from '@/api/xzs/types'
import { onLoad } from '@dcloudio/uni-app'
import { ref } from 'vue'

definePage({
  style: {
    navigationBarTitleText: '个人动态',
  },
})

const logs = ref<UserEventLogVm[]>([])
const spinShow = ref(false)

async function loadLogs() {
  spinShow.value = true
  try {
    logs.value = await fetchUserLogs() ?? []
  }
  catch {
    // 请求层已 toast
  }
  finally {
    spinShow.value = false
  }
}

onLoad(() => {
  loadLogs()
})
</script>

<template>
  <view class="xzs-page">
    <view class="log-list">
      <view v-for="(item, index) in logs" :key="item.id" class="log-item">
        <view class="log-item__dot" />
        <view v-if="index !== logs.length - 1" class="log-item__line" />
        <view class="log-item__time">
          {{ item.createTime }}
        </view>
        <view class="log-item__content">
          {{ item.content }}
        </view>
      </view>
      <view v-if="logs.length === 0 && !spinShow" class="xzs-empty">
        暂无动态
      </view>
    </view>

    <fg-spin :show="spinShow" />
  </view>
</template>

<style scoped lang="scss">
.log-list {
  overflow: hidden;
  background-color: #fff;
  border-radius: 8px;
}
</style>
