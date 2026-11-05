<script setup lang="ts">
interface Props {
  /** 面板标题，为空时不渲染标题栏 */
  title?: string
  /** 内容区是否去掉默认内边距（cell 列表通常需要去掉） */
  noPadding?: boolean
}

withDefaults(defineProps<Props>(), {
  title: '',
  noPadding: false,
})
</script>

<template>
  <view class="fg-panel">
    <view v-if="title" class="fg-panel__title">
      {{ title }}
    </view>
    <view class="fg-panel__body" :class="{ 'fg-panel__body--flush': noPadding }">
      <slot />
    </view>
  </view>
</template>

<style scoped lang="scss">
.fg-panel {
  margin-bottom: 10px;
  background-color: #fff;
  border-radius: 8px;
  overflow: hidden;
}

.fg-panel__title {
  padding: 12px 15px 8px;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.fg-panel__body {
  padding: 10px 15px;
}

.fg-panel__body--flush {
  padding: 0;
}
</style>
