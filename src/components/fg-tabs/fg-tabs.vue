<script setup lang="ts">
interface TabItem {
  key: number | string
  title: string
}

interface Props {
  items: TabItem[]
  modelValue: number | string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [value: number | string]
  'change': [value: number | string]
}>()

function handleClick(key: number | string) {
  if (key === props.modelValue) {
    return
  }
  emit('update:modelValue', key)
  emit('change', key)
}
</script>

<template>
  <view class="fg-tabs">
    <view
      v-for="item in items"
      :key="item.key"
      class="fg-tabs__item"
      :class="{ 'fg-tabs__item--active': item.key === modelValue }"
      @click="handleClick(item.key)"
    >
      {{ item.title }}
    </view>
  </view>
</template>

<style scoped lang="scss">
.fg-tabs {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  height: 44px;
  background-color: #fff;
  border-bottom: 1px solid #f0f0f0;
}

.fg-tabs__item {
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: #303133;
}

.fg-tabs__item--active {
  color: #ff9966;
  font-weight: 600;
}

.fg-tabs__item--active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 40%;
  height: 2px;
  background-color: #ff9966;
  transform: translateX(-50%);
}
</style>
