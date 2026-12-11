<script setup lang="ts">
import { registerAccount } from '@/api/xzs/user'
import { LEVEL_OPTIONS, levelText } from '@/utils/xzs'
import { ref } from 'vue'

definePage({
  style: {
    navigationBarTitleText: '注册',
  },
})

const userName = ref('')
const password = ref('')
const userLevel = ref(1)
const levelIndex = ref(0)
const spinShow = ref(false)
const submitting = ref(false)

function onLevelChange(event: unknown) {
  const detail = (event as { detail?: { value?: string | number } }).detail
  const index = Number(detail?.value) || 0
  levelIndex.value = index
  userLevel.value = LEVEL_OPTIONS[index]?.value ?? 1
}

async function handleSubmit() {
  if (submitting.value) {
    return
  }
  if (!userName.value.trim()) {
    uni.showToast({ title: '用户名不能为空', icon: 'none' })
    return
  }
  if (!password.value) {
    uni.showToast({ title: '密码不能为空', icon: 'none' })
    return
  }

  submitting.value = true
  spinShow.value = true
  try {
    await registerAccount({
      userName: userName.value.trim(),
      password: password.value,
      //   userLevel: userLevel.value,
      userLevel: 12,
    })
    uni.showToast({ title: '注册成功，请登录', icon: 'none' })
    uni.reLaunch({ url: '/pages/user/bind/index' })
  }
  catch {
    // 失败提示由请求层统一 toast
  }
  finally {
    spinShow.value = false
    submitting.value = false
  }
}
</script>

<template>
  <view class="xzs-page">
    <view class="logo">
      <image class="logo__image" src="/static/images/logo2.png" mode="aspectFit" />
    </view>

    <fg-panel no-padding>
      <view class="xzs-field">
        <text class="xzs-field__label">
          用户名
        </text>
        <input v-model="userName" class="xzs-field__input" :maxlength="-1" placeholder="请输入用户名">
      </view>
      <view class="xzs-field">
        <text class="xzs-field__label">
          密码
        </text>
        <input v-model="password" class="xzs-field__input" password :maxlength="-1" placeholder="请输入密码">
      </view>
      <view class="xzs-field">
        <text class="xzs-field__label">
          年级
        </text>
        <picker
          class="xzs-field__input"
          mode="selector"
          :range="LEVEL_OPTIONS"
          range-key="label"
          :value="levelIndex"
          @change="onLevelChange"
        >
          <view class="xzs-field__picker">
            {{ levelText(userLevel) }}
          </view>
        </picker>
      </view>
    </fg-panel>

    <view class="xzs-btn" :class="{ 'xzs-btn--disabled': submitting }" @click="handleSubmit">
      注册
    </view>

    <fg-spin :show="spinShow" tip="提交中..." />
  </view>
</template>

<style scoped lang="scss">
.logo {
  display: flex;
  justify-content: center;
  padding: 30px 0 20px;
}

.logo__image {
  width: 175px;
  height: 147px;
}

.xzs-field__picker {
  font-size: 15px;
  color: #303133;
  text-align: right;
}
</style>
