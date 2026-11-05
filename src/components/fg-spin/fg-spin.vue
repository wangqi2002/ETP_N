<script setup lang="ts">
interface Props {
  /** 是否显示遮罩 */
  show?: boolean
  /** 遮罩文案 */
  tip?: string
}

withDefaults(defineProps<Props>(), {
  show: false,
  tip: '加载中...',
})
</script>

<template>
  <view v-if="show" class="fg-spin">
    <view class="fg-spin__box">
      <view class="fg-spin__ring" />
      <text class="fg-spin__tip">
        {{ tip }}
      </text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.fg-spin {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgb(255 255 255 / 0.6);
}

.fg-spin__box {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 18px 22px;
  background-color: rgb(0 0 0 / 0.72);
  border-radius: 8px;
}

.fg-spin__ring {
  width: 22px;
  height: 22px;
  border: 3px solid rgb(255 255 255 / 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: fg-spin-rotate 0.8s linear infinite;
}

.fg-spin__tip {
  margin-top: 8px;
  font-size: 13px;
  color: #fff;
}

@keyframes fg-spin-rotate {
  to {
    transform: rotate(360deg);
  }
}
</style>
