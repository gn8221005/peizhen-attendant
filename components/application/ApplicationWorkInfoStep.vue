<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import HospitalMultiPickerPopup from './HospitalMultiPickerPopup.vue'
import DepartmentMultiPickerPopup from './DepartmentMultiPickerPopup.vue'
import {
  HOSPITAL_OPTIONS,
  listHospitalsByCity,
  type ApplicationLocation,
  type HospitalOption
} from '@/data/applicationOptions'

const props = defineProps<{
  location: ApplicationLocation
}>()

const hospitalIds = defineModel<number[]>('hospitalIds', { default: () => [] })
const departmentMap = defineModel<Record<number, number[]>>('departmentMap', { default: () => ({}) })
const experience = defineModel<string>('experience', { default: '' })

const hospitalPickerVisible = shallowRef(false)
const departmentPickerVisible = shallowRef(false)

const cityHospitals = computed<HospitalOption[]>(() =>
  listHospitalsByCity(props.location.cityId, props.location.cityName)
)

const selectedHospitals = computed<HospitalOption[]>(() => {
  const idSet = new Set(hospitalIds.value)
  return HOSPITAL_OPTIONS.filter(item => idSet.has(item.id))
})

const hospitalSummary = computed(() => {
  if (!selectedHospitals.value.length) return ''
  if (selectedHospitals.value.length === 1) return selectedHospitals.value[0].name
  return `已选${selectedHospitals.value.length}家医院`
})

const selectedDepartmentLabels = computed(() => {
  const labels: string[] = []
  for (const hospital of selectedHospitals.value) {
    const ids = departmentMap.value[hospital.id] || []
    for (const id of ids) {
      const dept = hospital.departments.find(item => item.id === id)
      if (dept) {
        labels.push(dept.name)
      }
    }
  }
  return Array.from(new Set(labels))
})

const totalDepartmentCount = computed(() =>
  selectedHospitals.value.reduce((sum, hospital) => sum + (departmentMap.value[hospital.id] || []).length, 0)
)

const departmentSummary = computed(() => {
  if (!totalDepartmentCount.value) return ''
  return `已选${totalDepartmentCount.value}个科室`
})

function openHospitalPicker() {
  if (!props.location.address) {
    uni.showToast({ title: '请先在基础信息中选择所在具体位置', icon: 'none' })
    return
  }
  hospitalPickerVisible.value = true
}

function handleHospitalsConfirm(nextIds: number[]) {
  hospitalIds.value = nextIds
  const idSet = new Set(nextIds)
  const cleaned: Record<number, number[]> = {}
  for (const [hidStr, deptIds] of Object.entries(departmentMap.value)) {
    const hid = Number(hidStr)
    if (idSet.has(hid) && deptIds.length > 0) {
      cleaned[hid] = [...deptIds]
    }
  }
  departmentMap.value = cleaned
}

function openDepartmentPicker() {
  if (!selectedHospitals.value.length) {
    uni.showToast({ title: '请先选择熟悉医院', icon: 'none' })
    return
  }
  departmentPickerVisible.value = true
}

function handleDepartmentsConfirm(nextMap: Record<number, number[]>) {
  departmentMap.value = nextMap
}
</script>

<template>
  <view class="application-step-card application-work-step">
    <text class="application-step-card__title">从业信息</text>

    <view class="application-work-block">
      <view class="application-work-step__field" role="button" aria-label="选择熟悉医院" @tap="openHospitalPicker">
        <text class="application-field__label"><text class="application-field__required">*</text>熟悉医院</text>
        <view class="application-picker">
          <text class="application-picker__text" :class="{ 'application-picker__value': hospitalSummary }">
            {{ hospitalSummary || '请选择熟悉医院' }}
          </text>
          <text class="application-picker__arrow" aria-hidden="true">›</text>
        </view>
      </view>
      <view v-if="selectedHospitals.length" class="selected-tags">
        <text v-for="hospital in selectedHospitals" :key="hospital.id" class="selected-tag">
          {{ hospital.name }}
        </text>
      </view>
    </view>

    <view class="application-work-block">
      <view class="application-work-step__field" role="button" aria-label="选择熟悉科室" @tap="openDepartmentPicker">
        <text class="application-field__label"><text class="application-field__required">*</text>熟悉科室</text>
        <view class="application-picker">
          <text class="application-picker__text" :class="{ 'application-picker__value': departmentSummary }">
            {{ departmentSummary || '请先选医院再选择熟悉科室' }}
          </text>
          <text class="application-picker__arrow" aria-hidden="true">›</text>
        </view>
      </view>
      <view v-if="selectedDepartmentLabels.length" class="selected-tags">
        <text v-for="label in selectedDepartmentLabels" :key="label" class="selected-tag selected-tag--dept">
          {{ label }}
        </text>
      </view>
    </view>

    <view class="application-experience">
      <text class="application-field__label"><text class="application-field__required">*</text>服务经验</text>
      <view class="application-experience__box">
        <textarea
          v-model="experience"
          class="application-experience__input"
          maxlength="500"
          placeholder="请输入服务经验"
          aria-label="服务经验"
        />
        <text class="application-experience__count">{{ experience.length }}/500</text>
      </view>
    </view>

    <HospitalMultiPickerPopup
      v-model:visible="hospitalPickerVisible"
      :city-name="location.cityName"
      :hospitals="cityHospitals"
      :selected-ids="hospitalIds"
      @confirm="handleHospitalsConfirm"
    />

    <DepartmentMultiPickerPopup
      v-model:visible="departmentPickerVisible"
      :hospitals="selectedHospitals"
      :selected-map="departmentMap"
      @confirm="handleDepartmentsConfirm"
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
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #e9eef4;
  color: #17233a;
  font-size: 36rpx;
  font-weight: 700;
  line-height: 50rpx;
}

.application-work-block {
  border-bottom: 1rpx solid #edf1f5;
  padding-bottom: 16rpx;
}

.application-work-step__field {
  display: flex;
  min-height: 112rpx;
  align-items: center;
  gap: 18rpx;
  padding-top: 12rpx;
}

.application-field__label {
  display: flex;
  flex: 0 0 176rpx;
  align-items: center;
  color: #19243a;
  font-size: 29rpx;
  font-weight: 600;
  line-height: 44rpx;
}

.application-field__required { margin-right: 7rpx; color: #f04e56; font-size: 34rpx; }

.application-picker {
  display: flex;
  flex: 1;
  min-width: 0;
  min-height: 88rpx;
  box-sizing: border-box;
  align-items: center;
  justify-content: space-between;
  gap: 10rpx;
  padding: 0 18rpx;
  border-radius: 16rpx;
  color: #929db0;
  background: #f3f6fa;
  font-size: 29rpx;
}

.application-picker__text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.application-picker__value { color: #1b2944; }
.application-picker__arrow { color: #8290a4; font-size: 42rpx; line-height: 1; }

.selected-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 6rpx;
  padding-left: 8rpx;
}

.selected-tag {
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  background: #edf5ff;
  color: #236ce0;
  font-size: 24rpx;
  line-height: 34rpx;
}

.selected-tag--dept {
  background: #f1f6fb;
  color: #36527a;
}

.application-experience { padding: 30rpx 0 20rpx; }
.application-experience > .application-field__label { margin-bottom: 16rpx; }

.application-experience__box {
  position: relative;
  box-sizing: border-box;
  min-height: 330rpx;
  padding: 18rpx 18rpx 54rpx;
  border-radius: 18rpx;
  background: #f3f6fa;
}

.application-experience__input {
  display: block;
  width: 100%;
  height: 248rpx;
  color: #1b2944;
  font-size: 29rpx;
  line-height: 1.55;
}

.application-experience__count {
  position: absolute;
  right: 20rpx;
  bottom: 14rpx;
  color: #8b97ad;
  font-size: 26rpx;
}

@media screen and (max-width: 360px) {
  .application-step-card { margin-right: 14rpx; margin-left: 14rpx; padding-right: 16rpx; padding-left: 16rpx; }
  .application-work-step__field { gap: 10rpx; }
  .application-field__label { flex-basis: 146rpx; font-size: 26rpx; }
  .application-picker { padding-right: 12rpx; padding-left: 12rpx; font-size: 25rpx; }
}
</style>
