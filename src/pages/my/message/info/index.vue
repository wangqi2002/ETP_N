<script setup lang="ts">
import { getMessageDetail, markMessageRead } from '@/api/xzs/message'
import type { MessageVm } from '@/api/xzs/types'
import { onLoad } from '@dcloudio/uni-app'
import { ref } from 'vue'

definePage({
  style: {
    navigationBarTitleText: '消息详情',
  },
})

const messageId = ref('')
const message = ref<MessageVm | null>(null)
const spinShow = ref(false)

async function loadDetail() {
  spinShow.value = true
  try {
    message.value = await getMessageDetail(messageId.value)
    // 打开即标记已读，不阻塞页面展示
    markMessageRead(messageId.value).catch(() => {})
  }
  catch {
    // 请求层已 toast
  }
  finally {
    spinShow.value = false
  }
}

onLoad((options) => {
  messageId.value = options?.id ?? ''
  if (!messageId.value) {
    uni.showToast({ title: '缺少消息参数', icon: 'none' })
    return
  }
  loadDetail()
})
</script>

<template>
  <view class="xzs-page">
    <view class="msg-card">
      <view class="msg-card__title">
        {{ message?.title ?? '' }}
      </view>
      <view class="msg-card__row">
        发送人：{{ message?.sendUserName ?? '' }}
      </view>
      <view class="msg-card__row">
        发送时间：{{ message?.createTime ?? '' }}
      </view>
      <view class="msg-card__content">
        {{ message?.content ?? '' }}
      </view>
    </view>

    <fg-spin :show="spinShow" />
  </view>
</template>

<style scoped lang="scss">
.msg-card {
  padding: 16px 15px;
  background-color: #fff;
  border-radius: 8px;
}

.msg-card__title {
  font-size: 17px;
  font-weight: 600;
  line-height: 1.5;
  color: #303133;
}

.msg-card__row {
  margin-top: 8px;
  font-size: 13px;
  color: #909399;
}

.msg-card__content {
  margin-top: 12px;
  padding-top: 12px;
  font-size: 15px;
  line-height: 1.7;
  color: #303133;
  border-top: 1px solid #f0f0f0;
}
</style>
