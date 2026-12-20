import {
  formatRegionText,
  parseAddressFallback,
  type ApplicationLocation
} from '@/data/applicationOptions'

function getAmapWxKey() {
  return String(import.meta.env.VITE_APP_AMAP_WX_KEY || '').trim()
}

/**
 * 微信小程序端调用高德逆地理编码，将经纬度精准解析为省市区与6位行政区划编码。
 * 若未配置Key或请求失败，自动回退至地址文本解析。
 */
export function regeoWithAmapWx(
  longitude: number,
  latitude: number,
  rawAddress: string,
  rawName: string
): Promise<ApplicationLocation> {
  const fallback = parseAddressFallback(rawAddress, rawName, latitude, longitude)
  const key = getAmapWxKey()
  if (!key) {
    return Promise.resolve(fallback)
  }

  return new Promise(resolve => {
    uni.request({
      url: 'https://restapi.amap.com/v3/geocode/regeo',
      method: 'GET',
      data: {
        key,
        location: `${longitude.toFixed(6)},${latitude.toFixed(6)}`,
        platform: 'WXJS',
        s: 'rsx',
        sdkversion: '1.2.0',
        appname: key
      },
      success: res => {
        const body = res.data as any
        const regeo = body?.status === '1' ? body?.regeocode : null
        const comp = regeo?.addressComponent
        if (!comp) {
          resolve(fallback)
          return
        }
        const provinceName = String(comp.province || '')
        const rawCity = Array.isArray(comp.city) ? '' : String(comp.city || '')
        const cityName = rawCity || provinceName
        const districtName = Array.isArray(comp.district) ? '' : String(comp.district || '')
        const adcode = String(comp.adcode || '')
        const districtId = /^\d{6}$/.test(adcode) ? Number(adcode) : fallback.districtId
        const cityId = districtId ? Math.floor(districtId / 100) : fallback.cityId
        const formattedAddress = String(regeo.formatted_address || '')
        const displayAddress =
          rawAddress && rawName && !rawAddress.includes(rawName)
            ? `${rawAddress}${rawName}`
            : rawAddress || rawName || formattedAddress
        resolve({
          address: displayAddress,
          regionText: formatRegionText(provinceName, cityName, districtName) || fallback.regionText,
          provinceName,
          cityName,
          districtName,
          cityId,
          districtId,
          longitude: Number(longitude.toFixed(6)),
          latitude: Number(latitude.toFixed(6))
        })
      },
      fail: () => resolve(fallback)
    })
  })
}
