<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { HospitalOption } from '@/data/applicationOptions'

const props = defineProps<{
  visible: boolean
  hospitals: HospitalOption[]
  selectedMap: Record<number, number[]>
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  confirm: [selectedMap: Record<number, number[]>]
}>()

const keyword = ref('')
const activeHospitalId = ref<number | null>(null)
const draftMap = ref<Record<number, number[]>>({})

watch(
  () => props.visible,
  visible => {
    if (!visible) return
    keyword.value = ''
    const copy: Record<number, number[]> = {}
    for (const hospital of props.hospitals) {
      copy[hospital.id] = [...(props.selectedMap[hospital.id] || [])]
    }
    draftMap.value = copy
    activeHospitalId.value = props.hospitals[0]?.id ?? null
  }
)

const activeHospital = computed(() =>
  props.hospitals.find(item => item.id === activeHospitalId.value) ?? props.hospitals[0] ?? null
)

const activeSelectedIds = computed(() => {
  if (!activeHospital.value) return []
  return draftMap.value[activeHospital.value.id] || []
})

const activeSelectedSet = computed(() => new Set(activeSelectedIds.value))

const filteredDepartments = computed(() => {
  const list = activeHospital.value?.departments || []
  const query = keyword.value.trim()
  if (!query) return list
  return list.filter(dept => dept.name.includes(query))
})

const totalSelectedCount = computed(() =>
  Object.values(draftMap.value).reduce((sum, ids) => sum + ids.length, 0)
)

function getHospitalCount(hospitalId: number) {
  return (draftMap.value[hospitalId] || []).length
}

function selectHospital(hospitalId: number) {
  activeHospitalId.value = hospitalId
  keyword.value = ''
}

function toggleDepartment(departmentId: number) {
  if (!activeHospital.value) return
  const hid = activeHospital.value.id
  const current = draftMap.value[hid] || []
  const next = current.includes(departmentId)
    ? current.filter(id => id !== departmentId)
    : [...current, departmentId]
  draftMap.value = { ...draftMap.value, [hid]: next }
}

function selectAllActiveHospital() {
  if (!activeHospital.value) return
  const hid = activeHospital.value.id
  const allIds = activeHospital.value.departments.map(dept => dept.id)
  draftMap.value = { ...draftMap.value, [hid]: allIds }
}

function clearActiveHospital() {
  if (!activeHospital.value) return
  const hid = activeHospital.value.id
  draftMap.value = { ...draftMap.value, [hid]: [] }
}

function close() {
  emit('update:visible', false)
}

function confirm() {
  const result: Record<number, number[]> = {}
  for (const hospital of props.hospitals) {
    const ids = draftMap.value[hospital.id] || []
    if (ids.length > 0) {
      result[hospital.id] = [...ids]
    }
  }
  emit('confirm', result)
  close()
}
</script>

<template>
  <view v-if="visible" class="picker-mask" @tap="close">
    <view class="picker-sheet" @tap.stop>
      <view class="picker-header">
        <text class="picker-header__title">选择熟悉科室</text>
        <text class="picker-header__close" role="button" @tap="close">关闭</text>
      </view>

      <view class="picker-search">
        <input
          v-model="keyword"
          class="picker-search__input"
          placeholder="输入科室名称搜索"
        />
      </view>

      <text class="picker-tip">左侧切换已选医院，右侧可多选该院支持的科室</text>

      <view class="split-body">
        <scroll-view class="split-left" scroll-y>
          <view
            v-for="hospital in hospitals"
            :key="hospital.id"
            class="left-item"
            :class="{ 'left-item--active': activeHospital?.id === hospital.id }"
            role="button"
            @tap="selectHospital(hospital.id)"
          >
            <text class="left-item__name">{{ hospital.name }}</text>
            <text v-if="getHospitalCount(hospital.id) > 0" class="left-item__badge">
              {{ getHospitalCount(hospital.id) }}
            </text>
          </view>
        </scroll-view>

        <view class="split-right">
          <view v-if="activeHospital" class="right-toolbar">
            <text class="right-toolbar__count">本院已选 {{ activeSelectedIds.length }} 个</text>
            <view class="right-toolbar__actions">
              <text class="right-toolbar__btn" role="button" @tap="selectAllActiveHospital">全选</text>
              <text class="right-toolbar__divider">|</text>
              <text class="right-toolbar__btn right-toolbar__btn--muted" role="button" @tap="clearActiveHospital">清空</text>
            </view>
          </view>

          <scroll-view class="right-list" scroll-y>
            <view
              v-for="dept in filteredDepartments"
              :key="dept.id"
              class="dept-row"
              :class="{ 'dept-row--selected': activeSelectedSet.has(dept.id) }"
              role="button"
              @tap="toggleDepartment(dept.id)"
            >
              <text class="dept-row__name">{{ dept.name }}</text>
              <view class="dept-row__check" :class="{ 'dept-row__check--active': activeSelectedSet.has(dept.id) }">
                <text v-if="activeSelectedSet.has(dept.id)" class="dept-row__tick">✓</text>
              </view>
            </view>
            <view v-if="!filteredDepartments.length" class="dept-empty">
              未找到匹配的科室
            </view>
          </scroll-view>
        </view>
      </view>

      <view class="picker-footer">
        <text class="picker-footer__count">已选 <text class="picker-footer__num">{{ totalSelectedCount }}</text> 个</text>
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
  height: 78vh;
  padding: 28rpx 0 calc(20rpx + env(safe-area-inset-bottom));
  border-radius: 32rpx 32rpx 0 0;
  background: #ffffff;
  box-sizing: border-box;
}

.picker-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28rpx;
  margin-bottom: 20rpx;
}

.picker-header__title {
  color: #17233a;
  font-size: 34rpx;
  font-weight: 700;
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
  margin: 0 28rpx;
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
  margin: 16rpx 28rpx 12rpx;
  color: #8c97aa;
  font-size: 24rpx;
}

.split-body {
  display: flex;
  flex: 1;
  min-height: 0;
  border-top: 1rpx solid #edf1f5;
  border-bottom: 1rpx solid #edf1f5;
}

.split-left {
  width: 38%;
  height: 100%;
  background: #f5f7fa;
  border-right: 1rpx solid #edf1f5;
}

.left-item {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8rpx;
  padding: 26rpx 16rpx 26rpx 22rpx;
  color: #5b6980;
  font-size: 26rpx;
  line-height: 1.4;
  box-sizing: border-box;
}

.left-item--active {
  background: #ffffff;
  color: #17233a;
  font-weight: 700;
}

.left-item--active::before {
  content: '';
  position: absolute;
  top: 22rpx;
  bottom: 22rpx;
  left: 0;
  width: 6rpx;
  border-radius: 0 6rpx 6rpx 0;
  background: #2f7cf0;
}

.left-item__name {
  flex: 1;
  min-width: 0;
  word-break: break-all;
}

.left-item__badge {
  flex: 0 0 auto;
  min-width: 34rpx;
  height: 34rpx;
  padding: 0 8rpx;
  border-radius: 999rpx;
  background: #2f7cf0;
  color: #ffffff;
  font-size: 21rpx;
  font-weight: 600;
  line-height: 34rpx;
  text-align: center;
  box-sizing: border-box;
}

.split-right {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  height: 100%;
  background: #ffffff;
}

.right-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 22rpx;
  border-bottom: 1rpx solid #f0f3f7;
}

.right-toolbar__count {
  color: #7c889c;
  font-size: 24rpx;
}

.right-toolbar__actions {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.right-toolbar__btn {
  color: #2f7cf0;
  font-size: 25rpx;
  font-weight: 600;
}

.right-toolbar__btn--muted {
  color: #8c97aa;
  font-weight: 400;
}

.right-toolbar__divider {
  color: #dce2ec;
  font-size: 22rpx;
}

.right-list {
  flex: 1;
  min-height: 0;
}

.dept-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14rpx;
  min-height: 88rpx;
  padding: 14rpx 22rpx;
  border-bottom: 1rpx solid #f2f4f8;
  box-sizing: border-box;
}

.dept-row--selected {
  background: #f0f7ff;
}

.dept-row__name {
  flex: 1;
  min-width: 0;
  color: #1b2944;
  font-size: 28rpx;
  line-height: 1.4;
}

.dept-row__check {
  display: flex;
  flex: 0 0 38rpx;
  width: 38rpx;
  height: 38rpx;
  align-items: center;
  justify-content: center;
  border: 2rpx solid #c8d2e1;
  border-radius: 50%;
  background: #ffffff;
}

.dept-row__check--active {
  border-color: #2f7cf0;
  background: #2f7cf0;
}

.dept-row__tick {
  color: #ffffff;
  font-size: 24rpx;
  font-weight: 700;
}

.dept-empty {
  padding: 72rpx 20rpx;
  color: #8c97aa;
  font-size: 27rpx;
  text-align: center;
}

.picker-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18rpx 28rpx 0;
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
