<script setup lang="ts">
interface Props {
  /** 分组标题，为空时不渲染 */
  title?: string
}

withDefaults(defineProps<Props>(), {
  title: '',
})
</script>

<template>
  <view class="fg-cell-group">
    <view v-if="title" class="fg-cell-group__title">
      {{ title }}
    </view>
    <slot />
  </view>
</template>

<style scoped lang="scss">
.fg-cell-group {
  margin-bottom: 10px;
  border-radius: 8px;
  overflow: hidden;
}

.fg-cell-group__title {
  padding: 12px 15px 8px;
  font-size: 13px;
  color: #909399;
}
</style>
