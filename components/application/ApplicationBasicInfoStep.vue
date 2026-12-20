<script setup lang="ts">
import { shallowRef } from 'vue'
import ApplicationImageUpload from './ApplicationImageUpload.vue'
import LocationMapPickerPopup from './LocationMapPickerPopup.vue'
import type { ApplicationLocation } from '@/data/applicationOptions'
import { regeoWithAmapWx } from '@/utils/amapWx'

const name = defineModel<string>('name', { default: '' })
const gender = defineModel<string>('gender', { default: 'male' })
const phone = defineModel<string>('phone', { default: '' })
const portraitPhoto = defineModel<string>('portraitPhoto', { default: '' })
const location = defineModel<ApplicationLocation>('location', {
  default: () => ({
    address: '',
    regionText: '',
    provinceName: '',
    cityName: '',
    districtName: '',
    cityId: null,
    districtId: null,
    longitude: null,
    latitude: null
  })
})

const mapPickerVisible = shallowRef(false)

function chooseGender(value: string) {
  gender.value = value
}

function openLocationPicker() {
  // #ifdef MP-WEIXIN
  uni.chooseLocation({
    latitude: location.value.latitude ?? undefined,
    longitude: location.value.longitude ?? undefined,
    success: async res => {
      location.value = await regeoWithAmapWx(
        Number(res.longitude),
        Number(res.latitude),
        res.address || '',
        res.name || ''
      )
    },
    fail: () => {
      // 开发者工具或尚未开通微信位置权限时，回退至内置选点弹窗方便演示
      mapPickerVisible.value = true
    }
  })
  // #endif

  // #ifndef MP-WEIXIN
  mapPickerVisible.value = true
  // #endif
}

function handleMapConfirm(picked: ApplicationLocation) {
  location.value = { ...picked }
}
</script>

<template>
  <view class="application-step-card">
    <text class="application-step-card__title">基础信息</text>

    <view class="application-field application-field--photo">
      <text class="application-field__label"><text class="application-field__required">*</text>形象照片</text>
      <ApplicationImageUpload
        v-model="portraitPhoto"
        label="点击上传形象照片"
        placeholder="/static/images/application-upload-photo.png"
        size="portrait"
      />
    </view>

    <view class="application-field">
      <text class="application-field__label"><text class="application-field__required">*</text>姓名</text>
      <input v-model="name" class="application-input" placeholder="请输入姓名" aria-label="姓名" />
    </view>

    <view class="application-field">
      <text class="application-field__label"><text class="application-field__required">*</text>性别</text>
      <view class="application-gender" role="radiogroup" aria-label="性别">
        <view
          class="application-gender__option"
          :class="{ 'application-gender__option--active': gender === 'male' }"
          role="radio"
          aria-label="男"
          :aria-checked="gender === 'male'"
          @tap="chooseGender('male')"
        >男</view>
        <view
          class="application-gender__option"
          :class="{ 'application-gender__option--active': gender === 'female' }"
          role="radio"
          aria-label="女"
          :aria-checked="gender === 'female'"
          @tap="chooseGender('female')"
        >女</view>
      </view>
    </view>

    <view class="application-field">
      <text class="application-field__label"><text class="application-field__required">*</text>手机号</text>
      <input v-model="phone" class="application-input" type="number" maxlength="11" placeholder="请输入手机号" aria-label="手机号" />
    </view>

    <view class="application-location-block">
      <view class="application-location-row" role="button" aria-label="所在具体位置" @tap="openLocationPicker">
        <text class="application-location-row__label"><text class="application-field__required">*</text>所在具体位置</text>
        <view class="application-location-row__content">
          <text
            class="application-location-row__text"
            :class="{ 'application-location-row__text--filled': location.address }"
          >
            {{ location.address || '点击地图选择具体位置' }}
          </text>
          <text class="application-picker__arrow" aria-hidden="true">›</text>
        </view>
      </view>
      <view class="application-location-tip">
        <text class="application-location-tip__pin" aria-hidden="true">📍</text>
        <text class="application-location-tip__text">位置越具体，越便于客户查看附近的陪诊师</text>
      </view>
    </view>

    <view class="application-field application-field--last application-region-row">
      <text class="application-region-row__label">所在地区</text>
      <text
        class="application-region-row__value"
        :class="{ 'application-region-row__value--filled': location.regionText }"
      >
        {{ location.regionText || '选择具体位置后自动带出' }}
      </text>
    </view>

    <LocationMapPickerPopup
      v-model:visible="mapPickerVisible"
      :model-value="location"
      @confirm="handleMapConfirm"
    />
  </view>
</template>

<style scoped>
.application-step-card {
  box-sizing: border-box;
  margin: 20rpx 24rpx 30rpx;
  padding: 28rpx 26rpx 10rpx;
  border: 1rpx solid #dcebf9;
  border-radius: 28rpx;
  background: #ffffff;
  box-shadow: 0 10rpx 26rpx rgba(65, 125, 185, 0.06);
}

.application-step-card__title {
  display: block;
  padding-bottom: 12rpx;
  border-bottom: 1rpx solid #e9eef4;
  color: #17233a;
  font-size: 36rpx;
  font-weight: 700;
  line-height: 50rpx;
}

.application-field {
  display: flex;
  box-sizing: border-box;
  min-height: 128rpx;
  align-items: center;
  gap: 18rpx;
  border-bottom: 1rpx solid #edf1f5;
}

.application-field--photo {
  display: block;
  min-height: 0;
  padding: 0;
}

.application-field--photo .application-field__label { margin-top: 8rpx; }

.application-field--last { border-bottom: 0; }

.application-field__label {
  display: flex;
  flex: 0 0 150rpx;
  align-items: center;
  color: #19243a;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 44rpx;
}

.application-field__required {
  margin-right: 8rpx;
  color: #f04e56;
  font-size: 34rpx;
}

.application-input,
.application-gender {
  flex: 1;
  min-width: 0;
  box-sizing: border-box;
  min-height: 88rpx;
  border-radius: 16rpx;
  background: #f3f6fa;
}

.application-input {
  padding: 0 18rpx;
  color: #1b2944;
  font-size: 31rpx;
}

.application-picker__arrow {
  flex: 0 0 auto;
  color: #8290a4;
  font-size: 40rpx;
  line-height: 1;
}

.application-gender {
  display: flex;
  padding: 4rpx;
}

.application-gender__option {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  border-radius: 13rpx;
  color: #2b3341;
  font-size: 31rpx;
}

.application-gender__option--active {
  color: #1766ed;
  background: #dcecff;
  font-weight: 600;
}

.application-location-block {
  padding: 26rpx 0 22rpx;
  border-bottom: 1rpx solid #edf1f5;
}

.application-location-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
}

.application-location-row__label {
  display: flex;
  flex: 0 0 206rpx;
  align-items: center;
  color: #19243a;
  font-size: 30rpx;
  font-weight: 600;
  line-height: 46rpx;
}

.application-location-row__content {
  display: flex;
  flex: 1;
  min-width: 0;
  align-items: center;
  justify-content: flex-end;
  gap: 10rpx;
}

.application-location-row__text {
  flex: 1;
  min-width: 0;
  color: #929db0;
  font-size: 29rpx;
  line-height: 44rpx;
  text-align: right;
  word-break: break-all;
}

.application-location-row__text--filled {
  color: #1b2944;
}

.application-location-tip {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-top: 16rpx;
}

.application-location-tip__pin {
  font-size: 24rpx;
  line-height: 1;
}

.application-location-tip__text {
  color: #8c96a8;
  font-size: 24rpx;
  line-height: 36rpx;
}

.application-region-row {
  justify-content: space-between;
  min-height: 112rpx;
}

.application-region-row__label {
  flex: 0 0 180rpx;
  color: #19243a;
  font-size: 30rpx;
  font-weight: 600;
}

.application-region-row__value {
  flex: 1;
  min-width: 0;
  color: #929db0;
  font-size: 29rpx;
  text-align: right;
}

.application-region-row__value--filled {
  color: #1b2944;
}

@media screen and (max-width: 360px) {
  .application-step-card { margin-right: 14rpx; margin-left: 14rpx; padding-right: 16rpx; padding-left: 16rpx; }
  .application-field { gap: 10rpx; }
  .application-field__label { flex-basis: 130rpx; font-size: 27rpx; }
  .application-location-row__label { flex-basis: 186rpx; font-size: 27rpx; }
  .application-input { padding-right: 12rpx; padding-left: 12rpx; font-size: 28rpx; }
}
</style>
