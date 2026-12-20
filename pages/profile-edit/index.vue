<script setup lang="ts">
import { onMounted, reactive } from 'vue'
import AppNavigationBar from '@/components/AppNavigationBar.vue'
import { usePrototypeSession } from '@/composables/usePrototypeSession'

const { profile, refreshSession, updateProfile } = usePrototypeSession()

const form = reactive({
  nickname: profile.nickname,
  phone: profile.phone,
  avatar: profile.avatar,
  age: String(profile.age),
  gender: profile.gender
})

onMounted(() => {
  refreshSession()
  Object.assign(form, {
    nickname: profile.nickname,
    phone: profile.phone,
    avatar: profile.avatar,
    age: String(profile.age),
    gender: profile.gender
  })
})

function chooseAvatar() {
  uni.chooseImage({
    count: 1,
    success: result => {
      const path = Array.isArray(result.tempFilePaths) ? result.tempFilePaths[0] : result.tempFilePaths
      if (path) {
        form.avatar = path
      }
    }
  })
}

function save() {
  const nickname = form.nickname.trim()
  const phone = form.phone.trim()
  if (!nickname) {
    uni.showToast({ title: '请输入昵称', icon: 'none' })
    return
  }
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    uni.showToast({ title: '请输入有效的11位手机号', icon: 'none' })
    return
  }
  const age = Number(form.age)
  if (!Number.isInteger(age) || age < 1 || age > 120) {
    uni.showToast({ title: '请输入1-120岁之间的年龄', icon: 'none' })
    return
  }
  updateProfile({ nickname, phone, avatar: form.avatar, age, gender: form.gender })
  uni.showToast({ title: '保存成功', icon: 'success' })
  setTimeout(() => uni.navigateBack({ delta: 1 }), 300)
}
</script>

<template>
  <view class="profile-edit-page">
    <AppNavigationBar title="编辑资料" :show-back="true" />

    <scroll-view class="profile-edit-page__scroll" scroll-y>
      <view class="avatar-card">
        <image class="edit-avatar" :src="form.avatar" mode="aspectFill" aria-label="陪诊师头像" />
        <view class="avatar-action" role="button" @tap="chooseAvatar">更换头像</view>
      </view>

      <view class="form-card">
        <view class="form-row">
          <text class="form-label">昵称</text>
          <input
            v-model="form.nickname"
            class="form-input"
            type="text"
            :maxlength="20"
            placeholder="请输入昵称"
          />
        </view>

        <view class="form-row">
          <text class="form-label">性别</text>
          <view class="gender-options">
            <view
              class="gender-option"
              :class="{ 'gender-option--active': form.gender === '男' }"
              role="radio"
              :aria-checked="form.gender === '男'"
              @tap="form.gender = '男'"
            >男</view>
            <view
              class="gender-option"
              :class="{ 'gender-option--active': form.gender === '女' }"
              role="radio"
              :aria-checked="form.gender === '女'"
              @tap="form.gender = '女'"
            >女</view>
          </view>
        </view>

        <view class="form-row">
          <text class="form-label">年龄</text>
          <input
            v-model="form.age"
            class="form-input"
            type="number"
            :maxlength="3"
            placeholder="请输入年龄"
          />
        </view>

        <view class="form-row">
          <text class="form-label">手机号</text>
          <input
            v-model="form.phone"
            class="form-input"
            type="number"
            :maxlength="11"
            placeholder="请输入手机号"
          />
        </view>
      </view>
    </scroll-view>

    <view class="save-bar">
      <view class="save-button" role="button" aria-label="保存资料" @tap="save">保存</view>
    </view>
  </view>
</template>

<style scoped>
.profile-edit-page {
  display: flex;
  box-sizing: border-box;
  height: 100vh;
  height: 100dvh;
  flex-direction: column;
  background: #f5f5f5;
}

.profile-edit-page__scroll {
  flex: 1;
  min-height: 0;
  width: 100%;
}

.avatar-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 52rpx 0 38rpx;
  margin: 24rpx 24rpx 20rpx;
  border-radius: 24rpx;
  background: #ffffff;
}

.edit-avatar {
  width: 152rpx;
  height: 152rpx;
  border: 6rpx solid rgba(72, 190, 193, 0.16);
  border-radius: 50%;
  background: #eef8f8;
}

.avatar-action {
  margin-top: 20rpx;
  color: #2f9fa2;
  font-size: 28rpx;
  line-height: 1.3;
}

.form-card {
  margin: 0 24rpx;
  padding: 0 28rpx;
  border-radius: 24rpx;
  background: #ffffff;
}

.form-row {
  display: flex;
  height: 120rpx;
  align-items: center;
  border-bottom: 2rpx solid #eef0f2;
}

.form-row:last-child {
  border-bottom: 0;
}

.form-label {
  width: 180rpx;
  flex: 0 0 180rpx;
  color: #111827;
  font-size: 28rpx;
  line-height: 1.4;
}

.form-input {
  height: 80rpx;
  flex: 1;
  padding: 0;
  color: #111827;
  font-size: 29rpx;
  line-height: 80rpx;
}

.gender-options {
  display: grid;
  flex: 1;
  grid-template-columns: 1fr 1fr;
  gap: 22rpx;
}

.gender-option {
  display: flex;
  height: 70rpx;
  align-items: center;
  justify-content: center;
  border-radius: 8rpx;
  background: #f4f6f8;
  color: #5a5a5a;
  font-size: 30rpx;
  line-height: 70rpx;
}

.gender-option--active {
  background: #48bec1;
  color: #ffffff;
}

.save-bar {
  flex: 0 0 auto;
  padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
  background: #ffffff;
}

.save-button {
  display: flex;
  height: 95rpx;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
  background: linear-gradient(90deg, #48bec1 0%, #73d0ce 100%);
  color: #ffffff;
  font-size: 35rpx;
  line-height: 95rpx;
}
</style>
