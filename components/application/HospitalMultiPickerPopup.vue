<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { HospitalOption } from '@/data/applicationOptions'

const props = defineProps<{
  visible: boolean
  cityName: string
  hospitals: HospitalOption[]
  selectedIds: number[]
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  confirm: [ids: number[]]
}>()

const keyword = ref('')
const draftIds = ref<number[]>([])

watch(
  () => props.visible,
  visible => {
    if (visible) {
      keyword.value = ''
      draftIds.value = [...props.selectedIds]
    }
  }
)

const draftSet = computed(() => new Set(draftIds.value))

const filteredHospitals = computed(() => {
  const query = keyword.value.trim()
  if (!query) return props.hospitals
  return props.hospitals.filter(item => item.name.includes(query))
})

function toggleHospital(id: number) {
  if (draftSet.value.has(id)) {
    draftIds.value = draftIds.value.filter(item => item !== id)
  } else {
    draftIds.value = [...draftIds.value, id]
  }
}

function close() {
  emit('update:visible', false)
}

function confirm() {
  emit('confirm', [...draftIds.value])
  close()
}
</script>

<template>
  <view v-if="visible" class="picker-mask" @tap="close">
    <view class="picker-sheet" @tap.stop>
      <view class="picker-header">
        <view class="picker-header__left">
          <text class="picker-header__title">选择熟悉医院</text>
          <text v-if="cityName" class="picker-header__city">{{ cityName }}</text>
        </view>
        <text class="picker-header__close" role="button" @tap="close">关闭</text>
      </view>

      <view class="picker-search">
        <input
          v-model="keyword"
          class="picker-search__input"
          placeholder="输入医院名称搜索"
        />
      </view>

      <text class="picker-tip">可多选，点击整行即可选中 / 取消</text>

      <scroll-view class="hospital-list" scroll-y>
        <view
          v-for="item in filteredHospitals"
          :key="item.id"
          class="hospital-row"
          :class="{ 'hospital-row--selected': draftSet.has(item.id) }"
          role="button"
          @tap="toggleHospital(item.id)"
        >
          <text class="hospital-row__name">{{ item.name }}</text>
          <view class="hospital-row__check" :class="{ 'hospital-row__check--active': draftSet.has(item.id) }">
            <text v-if="draftSet.has(item.id)" class="hospital-row__tick">✓</text>
          </view>
        </view>
        <view v-if="!filteredHospitals.length" class="hospital-empty">
          {{ hospitals.length ? '未搜索到匹配的医院' : '当前城市暂无可选医院' }}
        </view>
      </scroll-view>

      <view class="picker-footer">
        <text class="picker-footer__count">已选 <text class="picker-footer__num">{{ draftIds.length }}</text> 家</text>
        <view class="picker-footer__done" role="button" @tap="confirm">完成</view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.picker-mask {
  position: fixed;
  z-index: 200;
  inset: 0;
  display: flex;
  align-items: flex-end;
  background: rgba(16, 28, 46, 0.48);
}

.picker-sheet {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 76vh;
  padding: 28rpx 28rpx calc(20rpx + env(safe-area-inset-bottom));
  border-radius: 32rpx 32rpx 0 0;
  background: #ffffff;
  box-sizing: border-box;
}

.picker-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.picker-header__left {
  display: flex;
  align-items: center;
  gap: 14rpx;
}

.picker-header__title {
  color: #17233a;
  font-size: 34rpx;
  font-weight: 700;
}

.picker-header__city {
  padding: 4rpx 14rpx;
  border-radius: 999rpx;
  background: #eaf3ff;
  color: #2c78ef;
  font-size: 23rpx;
  font-weight: 600;
}

.picker-header__close {
  padding: 6rpx 8rpx;
  color: #7b879a;
  font-size: 28rpx;
}

.picker-search {
  display: flex;
  align-items: center;
  height: 76rpx;
  padding: 0 24rpx;
  border-radius: 999rpx;
  background: #f3f6fa;
}

.picker-search__input {
  width: 100%;
  color: #1b2944;
  font-size: 28rpx;
}

.picker-tip {
  display: block;
  margin: 18rpx 0 10rpx;
  color: #8c97aa;
  font-size: 24rpx;
}

.hospital-list {
  flex: 1;
  min-height: 0;
}

.hospital-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
  min-height: 98rpx;
  padding: 16rpx 16rpx;
  border-bottom: 1rpx solid #edf1f5;
  box-sizing: border-box;
}

.hospital-row--selected {
  background: #f0f7ff;
}

.hospital-row__name {
  flex: 1;
  min-width: 0;
  color: #1b2944;
  font-size: 30rpx;
  line-height: 1.45;
}

.hospital-row__check {
  display: flex;
  flex: 0 0 42rpx;
  width: 42rpx;
  height: 42rpx;
  align-items: center;
  justify-content: center;
  border: 2rpx solid #c8d2e1;
  border-radius: 50%;
  background: #ffffff;
}

.hospital-row__check--active {
  border-color: #2f7cf0;
  background: #2f7cf0;
}

.hospital-row__tick {
  color: #ffffff;
  font-size: 26rpx;
  font-weight: 700;
}

.hospital-empty {
  padding: 80rpx 20rpx;
  color: #8c97aa;
  font-size: 28rpx;
  text-align: center;
}

.picker-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 18rpx;
  border-top: 1rpx solid #edf1f5;
}

.picker-footer__count {
  color: #5b6980;
  font-size: 28rpx;
}

.picker-footer__num {
  color: #2f7cf0;
  font-weight: 700;
}

.picker-footer__done {
  display: flex;
  min-width: 188rpx;
  height: 76rpx;
  padding: 0 32rpx;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  background: linear-gradient(105deg, #438cf5 0%, #276ee8 100%);
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 600;
}
</style>
