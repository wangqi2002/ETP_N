<script setup lang="ts">
import { fetchCurrentUser } from '@/api/xzs/auth'
import { updateUserProfile } from '@/api/xzs/user'
import { LEVEL_OPTIONS, levelText, SEX_OPTIONS, toDateOnly } from '@/utils/xzs'
import { onLoad } from '@dcloudio/uni-app'
import { reactive, ref } from 'vue'

definePage({
  style: {
    navigationBarTitleText: '个人资料',
  },
})

const spinShow = ref(false)
const saving = ref(false)
const levelIndex = ref(0)
const form = reactive({
  realName: '',
  age: '',
  sex: 1,
  birthDay: '',
  phone: '',
  userLevel: 1,
})

/** 日期选择器的初始值不能为空，否则部分平台会打不开 */
const today = new Date().toISOString().slice(0, 10)

function pickDetail(event: unknown): string | number {
  const detail = (event as { detail?: { value?: string | number } }).detail
  return detail?.value ?? ''
}

function onSexChange(value: number) {
  form.sex = value
}

function onDateChange(event: unknown) {
  form.birthDay = toDateOnly(String(pickDetail(event)))
}

function onLevelChange(event: unknown) {
  const index = Number(pickDetail(event)) || 0
  levelIndex.value = index
  form.userLevel = LEVEL_OPTIONS[index]?.value ?? 1
}

async function loadUserInfo() {
  spinShow.value = true
  try {
    const info = await fetchCurrentUser()
    form.realName = info.realName ?? ''
    form.age = info.age === null ? '' : String(info.age)
    form.sex = info.sex ?? 1
    form.birthDay = toDateOnly(info.birthDay)
    form.phone = info.phone ?? ''
    form.userLevel = info.userLevel ?? 1
    const index = LEVEL_OPTIONS.findIndex(item => item.value === form.userLevel)
    levelIndex.value = index >= 0 ? index : 0
  }
  catch {
    // 请求层已 toast
  }
  finally {
    spinShow.value = false
  }
}

async function handleSubmit() {
  if (saving.value) {
    return
  }
  if (!form.realName.trim()) {
    uni.showToast({ title: '真实姓名不能为空', icon: 'none' })
    return
  }

  saving.value = true
  uni.showLoading({ title: '提交中', mask: true })
  try {
    await updateUserProfile({
      realName: form.realName.trim(),
      age: form.age,
      sex: form.sex,
      birthDay: form.birthDay,
      phone: form.phone,
      userLevel: form.userLevel,
    })
    uni.hideLoading()
    uni.showToast({ title: '保存成功', icon: 'none' })
    uni.reLaunch({ url: '/pages/my/index/index' })
  }
  catch {
    uni.hideLoading()
  }
  finally {
    saving.value = false
  }
}

onLoad(() => {
  loadUserInfo()
})
</script>

<template>
  <view class="xzs-page">
    <fg-panel no-padding>
      <view class="xzs-field">
        <text class="xzs-field__label">
          真实姓名
        </text>
        <input v-model="form.realName" class="xzs-field__input" :maxlength="-1" placeholder="请输入真实姓名">
      </view>
      <view class="xzs-field">
        <text class="xzs-field__label">
          年龄
        </text>
        <input v-model="form.age" class="xzs-field__input" type="number" :maxlength="-1" placeholder="请输入年龄">
      </view>
      <view class="xzs-field">
        <text class="xzs-field__label">
          性别
        </text>
        <view class="sex-group">
          <view
            v-for="item in SEX_OPTIONS"
            :key="item.value"
            class="sex-group__item"
            :class="{ 'sex-group__item--active': form.sex === item.value }"
            @click="onSexChange(item.value)"
          >
            {{ item.label }}
          </view>
        </view>
      </view>
      <view class="xzs-field">
        <text class="xzs-field__label">
          出生日期
        </text>
        <picker
          class="xzs-field__input"
          mode="date"
          :value="form.birthDay || today"
          @change="onDateChange"
        >
          <view class="xzs-field__picker">
            {{ form.birthDay || '请选择' }}
          </view>
        </picker>
      </view>
      <view class="xzs-field">
        <text class="xzs-field__label">
          手机
        </text>
        <input v-model="form.phone" class="xzs-field__input" type="number" :maxlength="-1" placeholder="请输入手机号">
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
            {{ levelText(form.userLevel) }}
          </view>
        </picker>
      </view>
    </fg-panel>

    <view class="xzs-btn" :class="{ 'xzs-btn--disabled': saving }" @click="handleSubmit">
      保存
    </view>

    <fg-spin :show="spinShow" />
  </view>
</template>

<style scoped lang="scss">
.xzs-field__picker {
  font-size: 15px;
  color: #303133;
  text-align: right;
}

.sex-group {
  display: flex;
  flex: 1;
  justify-content: flex-end;
}

.sex-group__item {
  margin-left: 8px;
  padding: 4px 12px;
  font-size: 13px;
  color: #606266;
  background-color: #f7f8fa;
  border: 1px solid #dcdfe6;
  border-radius: 14px;
}

.sex-group__item--active {
  color: #fff;
  background-color: #ff9966;
  border-color: #ff9966;
}
</style>
