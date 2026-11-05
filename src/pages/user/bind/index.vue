<script setup lang="ts">
import { useAuthStore } from '@/store/auth'
import { ref } from 'vue'

definePage({
  style: {
    navigationBarTitleText: '登录',
  },
})

const authStore = useAuthStore()
const userName = ref('admin')
const password = ref('123456')
const spinShow = ref(false)
const submitting = ref(false)

async function handleLogin() {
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

  //   TODO: '接口验证，待删除'

  if (userName.value.trim() === 'admin' && password.value === '123456') {
    uni.showToast({ title: '登录成功', icon: 'none' })
    uni.reLaunch({ url: '/pages/index/index' })
    spinShow.value = false
    submitting.value = false
  }

//   try {
//     await authStore.login({ userName: userName.value.trim(), password: password.value })
//     uni.reLaunch({ url: '/pages/index/index' })
//   }
//   catch {
//     // 失败提示由请求层统一 toast（用户名或密码错误、用户被禁用等）
//   }
//   finally {
//     spinShow.value = false
//     submitting.value = false
//   }
}

function goRegister() {
  uni.navigateTo({ url: '/pages/user/register/index' })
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
    </fg-panel>

    <view class="xzs-btn" :class="{ 'xzs-btn--disabled': submitting }" @click="handleLogin">
      登录
    </view>

    <view class="tip">
      学之思是一款学校考试系统，仅供学校内部学生使用，需要提供账号密码。没有账号？
      <text class="tip__link" @click="goRegister">
        马上注册
      </text>
    </view>

    <fg-spin :show="spinShow" tip="登录中..." />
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

.tip {
  padding: 0 16px;
  font-size: 13px;
  line-height: 1.7;
  color: #606266;
}

.tip__link {
  color: #4399fc;
}
</style>
