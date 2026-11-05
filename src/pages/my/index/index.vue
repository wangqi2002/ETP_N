<script setup lang="ts">
import { fetchCurrentUser } from '@/api/xzs/auth'
import type { UserVm } from '@/api/xzs/types'
import { levelText } from '@/utils/xzs'
import { useAuthStore } from '@/store/auth'
import { onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'

definePage({
  style: {
    navigationBarTitleText: '我的',
    enablePullDownRefresh: false,
  },
})

const authStore = useAuthStore()
const userInfo = ref<UserVm | null>(null)
const spinShow = ref(false)

async function loadUserInfo() {
  spinShow.value = true
  try {
    const info = await fetchCurrentUser()
    userInfo.value = info
    authStore.setUserInfo(info)
  }
  catch {
    // 请求层已 toast
  }
  finally {
    spinShow.value = false
  }
}

/** 退出账号：先确认，再解绑并回到绑定页 */
function handleLogout() {
  uni.showModal({
    title: '提示',
    content: '确定要退出当前账号吗？',
    success: (res) => {
      if (res.confirm) {
        authStore.logout()
      }
    },
  })
}

onShow(() => {
  loadUserInfo()
})
</script>

<template>
  <view class="xzs-page">
    <view class="profile">
      <image
        class="profile__avatar"
        :src="userInfo?.imagePath || '/static/images/logo2.png'"
        mode="aspectFill"
      />
      <view class="profile__info">
        <text class="profile__name">
          {{ userInfo?.userName ?? '未登录' }}
        </text>
        <text class="profile__level">
          {{ levelText(userInfo?.userLevel) }}
        </text>
      </view>
    </view>

    <fg-cell-group>
      <fg-cell title="个人资料" is-link url="/pages/my/info/index" />
      <fg-cell title="个人动态" is-link url="/pages/my/log/index" />
      <fg-cell title="消息" is-link url="/pages/my/message/list/index" />
    </fg-cell-group>

    <fg-cell-group>
      <fg-cell title="退出账号" is-link @click="handleLogout" />
    </fg-cell-group>

    <view class="copyright">
      武汉思维跳跃科技有限公司 提供技术支持
    </view>

    <fg-spin :show="spinShow" />
  </view>
</template>

<style scoped lang="scss">
.profile {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  padding: 18px 15px;
  background-color: #fff;
  border-radius: 8px;
}

.profile__avatar {
  width: 56px;
  height: 56px;
  background-color: #f2f2f2;
  border-radius: 50%;
}

.profile__info {
  margin-left: 14px;
}

.profile__name {
  display: block;
  font-size: 17px;
  font-weight: 600;
  color: #303133;
}

.profile__level {
  display: block;
  margin-top: 4px;
  font-size: 13px;
  color: #909399;
}

.copyright {
  padding: 20px 0;
  font-size: 12px;
  color: #c0c4cc;
  text-align: center;
}
</style>
