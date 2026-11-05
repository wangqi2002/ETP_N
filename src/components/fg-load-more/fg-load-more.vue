<script setup lang="ts">
interface Props {
  tip?: string
  loading?: boolean
}

withDefaults(defineProps<Props>(), {
  tip: '',
  loading: false,
})
</script>

<template>
  <view class="fg-load-more">
    <view v-if="loading" class="fg-load-more__spinner" />
    <text class="fg-load-more__text">
      {{ tip }}
    </text>
  </view>
</template>

<style scoped lang="scss">
.fg-load-more {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px 0;
}

.fg-load-more__spinner {
  width: 14px;
  height: 14px;
  margin-right: 6px;
  border: 2px solid #e4e7ed;
  border-top-color: #ff9966;
  border-radius: 50%;
  animation: fg-load-more-rotate 0.8s linear infinite;
}

.fg-load-more__text {
  font-size: 13px;
  color: #909399;
}

@keyframes fg-load-more-rotate {
  to {
    transform: rotate(360deg);
  }
}
</style>
