<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import {
  DEMO_MAP_POIS,
  formatRegionText,
  type ApplicationLocation,
  type DemoMapPoi
} from '@/data/applicationOptions'

const props = defineProps<{
  visible: boolean
  modelValue: ApplicationLocation
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  confirm: [location: ApplicationLocation]
}>()

const keyword = ref('')
const loading = ref(false)
const amapReady = ref(false)
const amapError = ref('')
const picked = shallowRef<ApplicationLocation>({ ...props.modelValue })

const filteredPois = computed(() => {
  const query = keyword.value.trim()
  if (!query) return DEMO_MAP_POIS
  return DEMO_MAP_POIS.filter(
    poi => poi.name.includes(query) || poi.address.includes(query) || poi.regionText.includes(query)
  )
})

let mapInstance: any = null
let markerInstance: any = null
let geocoderInstance: any = null
let placeSearchInstance: any = null

function getAmapKey() {
  return String(import.meta.env.VITE_APP_AMAP_KEY || '').trim()
}

function getAmapSecurityCode() {
  return String(import.meta.env.VITE_APP_AMAP_SECURITY_CODE || '').trim()
}

function close() {
  emit('update:visible', false)
}

function selectDemoPoi(poi: DemoMapPoi) {
  picked.value = {
    address: poi.address,
    regionText: poi.regionText,
    provinceName: poi.provinceName,
    cityName: poi.cityName,
    districtName: poi.districtName,
    cityId: poi.cityId,
    districtId: poi.districtId,
    longitude: poi.longitude,
    latitude: poi.latitude
  }
  if (mapInstance && typeof window !== 'undefined' && (window as any).AMap) {
    const AMap = (window as any).AMap
    const lnglat = new AMap.LngLat(poi.longitude, poi.latitude)
    mapInstance.setZoomAndCenter(15, lnglat)
    updateMarker(AMap, lnglat)
  }
}

function confirmLocation() {
  if (!picked.value.address) {
    uni.showToast({ title: '请先选择具体位置', icon: 'none' })
    return
  }
  emit('confirm', { ...picked.value })
  close()
}

function destroyMap() {
  if (mapInstance) {
    mapInstance.destroy()
    mapInstance = null
  }
  markerInstance = null
  geocoderInstance = null
  placeSearchInstance = null
  amapReady.value = false
}

function updateMarker(AMap: any, lnglat: any) {
  if (!mapInstance) return
  if (markerInstance) {
    mapInstance.remove(markerInstance)
  }
  markerInstance = new AMap.Marker({ position: lnglat, map: mapInstance })
}

function resolvePoint(AMap: any, lnglat: any) {
  updateMarker(AMap, lnglat)
  const longitude = Number(Number(lnglat.getLng()).toFixed(6))
  const latitude = Number(Number(lnglat.getLat()).toFixed(6))
  if (!geocoderInstance) {
    picked.value = { ...picked.value, longitude, latitude }
    return
  }
  geocoderInstance.getAddress(lnglat, (status: string, result: any) => {
    if (status !== 'complete' || !result?.regeocode) return
    const regeo = result.regeocode
    const comp = regeo.addressComponent || {}
    const provinceName = String(comp.province || '')
    const rawCity = Array.isArray(comp.city) ? '' : String(comp.city || '')
    const cityName = rawCity || provinceName
    const districtName = Array.isArray(comp.district) ? '' : String(comp.district || '')
    const adcode = String(comp.adcode || '')
    const districtId = /^\d{6}$/.test(adcode) ? Number(adcode) : null
    const cityId = districtId ? Math.floor(districtId / 100) : null
    picked.value = {
      address: String(regeo.formattedAddress || ''),
      regionText: formatRegionText(provinceName, cityName, districtName),
      provinceName,
      cityName,
      districtName,
      cityId,
      districtId,
      longitude,
      latitude
    }
  })
}

function searchOnAmap() {
  const query = keyword.value.trim()
  if (!query || !placeSearchInstance || !mapInstance || typeof window === 'undefined' || !(window as any).AMap) {
    return
  }
  const AMap = (window as any).AMap
  placeSearchInstance.search(query, (status: string, result: any) => {
    const poi = result?.poiList?.pois?.[0]
    if (status === 'complete' && poi?.location) {
      mapInstance.setZoomAndCenter(16, poi.location)
      resolvePoint(AMap, poi.location)
    } else {
      uni.showToast({ title: '未找到相关地点', icon: 'none' })
    }
  })
}

async function loadAmapScript(): Promise<any> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('非浏览器环境')
  }
  const win = window as any
  if (win.AMap) return win.AMap
  const key = getAmapKey()
  if (!key) throw new Error('未配置高德地图Key')
  const securityCode = getAmapSecurityCode()
  if (securityCode) {
    win._AMapSecurityConfig = { securityJsCode: securityCode }
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.type = 'text/javascript'
    script.async = true
    script.src = `https://webapi.amap.com/maps?v=2.0&key=${encodeURIComponent(key)}&plugin=AMap.Geocoder,AMap.PlaceSearch`
    script.onload = () => (win.AMap ? resolve(win.AMap) : reject(new Error('高德地图初始化失败')))
    script.onerror = () => reject(new Error('高德地图加载失败'))
    document.head.appendChild(script)
  })
}

async function initH5Amap() {
  // #ifdef H5
  if (!getAmapKey()) {
    amapReady.value = false
    amapError.value = ''
    return
  }
  loading.value = true
  amapError.value = ''
  try {
    const AMap = await loadAmapScript()
    await nextTick()
    const container = document.getElementById('attendant-amap-container')
    if (!container) return
    const center =
      picked.value.longitude != null && picked.value.latitude != null
        ? [picked.value.longitude, picked.value.latitude]
        : [115.993821, 29.719234]
    mapInstance = new AMap.Map(container, {
      zoom: picked.value.longitude != null ? 15 : 12,
      center,
      resizeEnable: true
    })
    geocoderInstance = new AMap.Geocoder()
    placeSearchInstance = new AMap.PlaceSearch({ pageSize: 1 })
    mapInstance.on('click', (event: any) => {
      if (event?.lnglat) {
        resolvePoint(AMap, event.lnglat)
      }
    })
    if (picked.value.longitude != null && picked.value.latitude != null) {
      updateMarker(AMap, new AMap.LngLat(picked.value.longitude, picked.value.latitude))
    }
    amapReady.value = true
  } catch (err: any) {
    amapReady.value = false
    amapError.value = err?.message || '高德地图暂不可用，可从下方列表选择演示位置'
  } finally {
    loading.value = false
  }
  // #endif
}

watch(
  () => props.visible,
  visible => {
    if (!visible) {
      destroyMap()
      keyword.value = ''
      return
    }
    picked.value = { ...props.modelValue }
    keyword.value = ''
    initH5Amap()
  }
)

onBeforeUnmount(() => {
  destroyMap()
})
</script>

<template>
  <view v-if="visible" class="picker-mask" @tap="close">
    <view class="picker-sheet" @tap.stop>
      <view class="picker-header">
        <text class="picker-header__title">选择所在具体位置</text>
        <text class="picker-header__close" role="button" @tap="close">关闭</text>
      </view>

      <view class="picker-search">
        <input
          v-model="keyword"
          class="picker-search__input"
          placeholder="输入地址或地标搜索"
          confirm-type="search"
          @confirm="searchOnAmap"
        />
        <text v-if="amapReady" class="picker-search__btn" role="button" @tap="searchOnAmap">搜索</text>
      </view>

      <!-- #ifdef H5 -->
      <view v-if="getAmapKey()" class="map-box">
        <view id="attendant-amap-container" class="map-canvas" />
        <view v-if="loading" class="map-overlay">高德地图加载中...</view>
        <view v-else-if="amapError" class="map-overlay">{{ amapError }}</view>
      </view>
      <!-- #endif -->

      <view v-if="picked.address" class="picked-preview">
        <text class="picked-preview__label">当前已选：</text>
        <text class="picked-preview__address">{{ picked.address }}</text>
        <text v-if="picked.regionText" class="picked-preview__region">所在地区：{{ picked.regionText }}</text>
      </view>

      <text class="poi-tip">
        {{ amapReady ? '可在上方地图直接点击选点，或快捷选择以下演示位置' : '选择演示位置（接入高德Key后将直接展示交互地图）' }}
      </text>

      <scroll-view class="poi-list" scroll-y>
        <view
          v-for="poi in filteredPois"
          :key="poi.id"
          class="poi-row"
          :class="{ 'poi-row--selected': picked.address === poi.address }"
          role="button"
          @tap="selectDemoPoi(poi)"
        >
          <view class="poi-row__info">
            <text class="poi-row__name">{{ poi.name }}</text>
            <text class="poi-row__sub">{{ poi.regionText }}</text>
          </view>
          <view class="poi-row__radio" :class="{ 'poi-row__radio--checked': picked.address === poi.address }">
            <text v-if="picked.address === poi.address" class="poi-row__check">✓</text>
          </view>
        </view>
      </scroll-view>

      <view class="picker-footer">
        <text class="picker-footer__summary">{{ picked.regionText || '未选择位置' }}</text>
        <view class="picker-footer__confirm" role="button" @tap="confirmLocation">确定位置</view>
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
  max-height: 84vh;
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
  gap: 12rpx;
  padding: 0 22rpx;
  height: 76rpx;
  border-radius: 999rpx;
  background: #f3f6fa;
}

.picker-search__input {
  flex: 1;
  min-width: 0;
  color: #1b2944;
  font-size: 28rpx;
}

.picker-search__btn {
  color: #2c78ef;
  font-size: 28rpx;
  font-weight: 600;
}

.map-box {
  position: relative;
  height: 300rpx;
  margin-top: 18rpx;
  overflow: hidden;
  border-radius: 20rpx;
  background: #edf3fa;
}

.map-canvas {
  width: 100%;
  height: 100%;
}

.map-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20rpx;
  background: rgba(245, 248, 252, 0.9);
  color: #607089;
  font-size: 26rpx;
  text-align: center;
}

.picked-preview {
  margin-top: 16rpx;
  padding: 16rpx 20rpx;
  border-radius: 16rpx;
  background: #eff6ff;
}

.picked-preview__label {
  color: #2c78ef;
  font-size: 24rpx;
  font-weight: 600;
}

.picked-preview__address {
  display: block;
  margin-top: 6rpx;
  color: #17233a;
  font-size: 27rpx;
  line-height: 1.45;
}

.picked-preview__region {
  display: block;
  margin-top: 6rpx;
  color: #5c6c84;
  font-size: 24rpx;
}

.poi-tip {
  display: block;
  margin: 18rpx 0 10rpx;
  color: #8c97aa;
  font-size: 24rpx;
}

.poi-list {
  flex: 1;
  min-height: 220rpx;
  max-height: 36vh;
}

.poi-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 22rpx 14rpx;
  border-bottom: 1rpx solid #edf1f5;
  border-radius: 14rpx;
}

.poi-row--selected {
  background: #f0f7ff;
}

.poi-row__info {
  flex: 1;
  min-width: 0;
}

.poi-row__name {
  display: block;
  color: #1b2944;
  font-size: 29rpx;
  line-height: 1.4;
}

.poi-row__sub {
  display: block;
  margin-top: 6rpx;
  color: #7c889c;
  font-size: 24rpx;
}

.poi-row__radio {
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

.poi-row__radio--checked {
  border-color: #2f7cf0;
  background: #2f7cf0;
}

.poi-row__check {
  color: #ffffff;
  font-size: 26rpx;
  font-weight: 700;
}

.picker-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 18rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #edf1f5;
}

.picker-footer__summary {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: #5b6980;
  font-size: 26rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.picker-footer__confirm {
  display: flex;
  min-width: 196rpx;
  height: 76rpx;
  padding: 0 28rpx;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  background: linear-gradient(105deg, #438cf5 0%, #276ee8 100%);
  color: #ffffff;
  font-size: 29rpx;
  font-weight: 600;
}
</style>
