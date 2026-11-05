<script setup lang="ts">
interface Props {
  /** 主标题 */
  title?: string
  /** 副标题 */
  label?: string
  /** 右侧文本 */
  value?: string
  /** 是否显示右箭头 */
  isLink?: boolean
  /** 点击后跳转的目标页面，留空则由外部监听 click */
  url?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  label: '',
  value: '',
  isLink: false,
  url: '',
})

const emit = defineEmits<{
  click: []
}>()

function handleClick() {
  emit('click')
  if (props.url) {
    uni.navigateTo({ url: props.url })
  }
}
</script>

<template>
  <view class="fg-cell" hover-class="fg-cell--active" @click="handleClick">
    <view class="fg-cell__bd">
      <text class="fg-cell__title">
        {{ title }}
      </text>
      <text v-if="label" class="fg-cell__label">
        {{ label }}
      </text>
    </view>
    <view class="fg-cell__ft">
      <slot>
        <text v-if="value" class="fg-cell__value">
          {{ value }}
        </text>
      </slot>
      <text v-if="isLink" class="fg-cell__arrow">
        ›
      </text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.fg-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 15px;
  background-color: #fff;
  border-bottom: 1px solid #f0f0f0;
}

.fg-cell:last-child {
  border-bottom: none;
}

.fg-cell--active {
  background-color: #f7f8fa;
}

.fg-cell__bd {
  flex: 1;
  min-width: 0;
}

.fg-cell__title {
  display: block;
  font-size: 15px;
  color: #303133;
  word-break: break-all;
}

.fg-cell__label {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
}

.fg-cell__ft {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  margin-left: 10px;
}

.fg-cell__value {
  font-size: 13px;
  color: #909399;
}

.fg-cell__arrow {
  margin-left: 6px;
  font-size: 16px;
  color: #c0c4cc;
}
</style>
