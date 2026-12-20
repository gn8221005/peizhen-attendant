export interface ApplicationLocation {
  address: string
  regionText: string
  provinceName: string
  cityName: string
  districtName: string
  cityId: number | null
  districtId: number | null
  longitude: number | null
  latitude: number | null
}

export interface HospitalDepartmentOption {
  id: number
  name: string
}

export interface HospitalOption {
  id: number
  name: string
  cityId: number
  cityName: string
  departments: HospitalDepartmentOption[]
}

export interface DemoMapPoi {
  id: string
  name: string
  address: string
  regionText: string
  provinceName: string
  cityName: string
  districtName: string
  cityId: number
  districtId: number
  longitude: number
  latitude: number
}

// 演示定位候选（未配置高德Key或微信chooseLocation不可用时兜底演示；与线上库region编码一致）
export const DEMO_MAP_POIS: DemoMapPoi[] = [
  {
    id: 'jj-1',
    name: '九江市浔阳区塔岭南路48号(活水院区附近)',
    address: '江西省九江市浔阳区塔岭南路48号',
    regionText: '江西省九江市浔阳区',
    provinceName: '江西省',
    cityName: '九江市',
    districtName: '浔阳区',
    cityId: 3604,
    districtId: 360403,
    longitude: 115.993821,
    latitude: 29.719234
  },
  {
    id: 'jj-2',
    name: '九江市濂溪区十里大道1699号(九江学院二附院附近)',
    address: '江西省九江市濂溪区十里大道1699号',
    regionText: '江西省九江市濂溪区',
    provinceName: '江西省',
    cityName: '九江市',
    districtName: '濂溪区',
    cityId: 3604,
    districtId: 360402,
    longitude: 115.986214,
    latitude: 29.662518
  },
  {
    id: 'bj-1',
    name: '北京市东城区帅府园1号(北京协和医院东单院区附近)',
    address: '北京市东城区帅府园1号',
    regionText: '北京市东城区',
    provinceName: '北京市',
    cityName: '北京市',
    districtName: '东城区',
    cityId: 1101,
    districtId: 110101,
    longitude: 116.416357,
    latitude: 39.913512
  },
  {
    id: 'sz-1',
    name: '江苏省苏州市姑苏区银泰路恒远创业园',
    address: '江苏省苏州市姑苏区银泰路姑苏区恒远创业园(银泰路东100米)',
    regionText: '江苏省苏州市姑苏区',
    provinceName: '江苏省',
    cityName: '苏州市',
    districtName: '姑苏区',
    cityId: 3205,
    districtId: 320508,
    longitude: 120.619585,
    latitude: 31.326412
  }
]

// 医院与开设科室演示数据（与线上库 hospital + 63标准科室 hospital_department 保持一致）
export const HOSPITAL_OPTIONS: HospitalOption[] = [
  {
    id: 27,
    name: '九江市第一人民医院(活水院区)',
    cityId: 3604,
    cityName: '九江市',
    departments: [
      { id: 1, name: '普通内科' },
      { id: 2, name: '心血管内科' },
      { id: 3, name: '呼吸与危重症医学科' },
      { id: 4, name: '消化内科' },
      { id: 5, name: '神经内科' },
      { id: 6, name: '肾内科' },
      { id: 7, name: '内分泌科' },
      { id: 8, name: '血液内科' },
      { id: 9, name: '风湿免疫科' },
      { id: 10, name: '感染性疾病科' },
      { id: 12, name: '老年医学科' },
      { id: 13, name: '普通外科' },
      { id: 14, name: '胃肠外科' },
      { id: 15, name: '肝胆胰外科' },
      { id: 16, name: '肛肠外科' },
      { id: 17, name: '甲状腺乳腺外科' },
      { id: 18, name: '骨科' },
      { id: 19, name: '脊柱外科' },
      { id: 20, name: '关节外科' },
      { id: 23, name: '神经外科' },
      { id: 24, name: '泌尿外科' },
      { id: 25, name: '胸外科' },
      { id: 27, name: '血管外科' },
      { id: 28, name: '整形美容外科' },
      { id: 29, name: '烧伤科' },
      { id: 31, name: '妇科' },
      { id: 32, name: '产科' },
      { id: 34, name: '生殖医学科' },
      { id: 35, name: '儿科' },
      { id: 38, name: '新生儿科' },
      { id: 40, name: '眼科' },
      { id: 41, name: '耳鼻咽喉头颈外科' },
      { id: 42, name: '口腔科' },
      { id: 43, name: '口腔颌面外科' },
      { id: 45, name: '皮肤性病科' },
      { id: 47, name: '肿瘤内科' },
      { id: 49, name: '放射治疗科' },
      { id: 50, name: '介入治疗科' },
      { id: 53, name: '中医科' },
      { id: 55, name: '中西医结合科' },
      { id: 56, name: '康复医学科' },
      { id: 57, name: '疼痛科' },
      { id: 58, name: '全科医学科' },
      { id: 59, name: '急诊医学科' },
      { id: 60, name: '麻醉科' },
      { id: 62, name: '体检中心' }
    ]
  },
  {
    id: 28,
    name: '九江学院第二附属医院',
    cityId: 3604,
    cityName: '九江市',
    departments: [
      { id: 1, name: '普通内科' },
      { id: 2, name: '心血管内科' },
      { id: 3, name: '呼吸与危重症医学科' },
      { id: 4, name: '消化内科' },
      { id: 5, name: '神经内科' },
      { id: 6, name: '肾内科' },
      { id: 7, name: '内分泌科' },
      { id: 8, name: '血液内科' },
      { id: 12, name: '老年医学科' },
      { id: 13, name: '普通外科' },
      { id: 14, name: '胃肠外科' },
      { id: 15, name: '肝胆胰外科' },
      { id: 17, name: '甲状腺乳腺外科' },
      { id: 18, name: '骨科' },
      { id: 19, name: '脊柱外科' },
      { id: 20, name: '关节外科' },
      { id: 21, name: '手足显微外科' },
      { id: 23, name: '神经外科' },
      { id: 24, name: '泌尿外科' },
      { id: 26, name: '心脏大血管外科' },
      { id: 27, name: '血管外科' },
      { id: 28, name: '整形美容外科' },
      { id: 29, name: '烧伤科' },
      { id: 30, name: '妇产科' },
      { id: 31, name: '妇科' },
      { id: 32, name: '产科' },
      { id: 33, name: '计划生育科' },
      { id: 35, name: '儿科' },
      { id: 38, name: '新生儿科' },
      { id: 40, name: '眼科' },
      { id: 41, name: '耳鼻咽喉头颈外科' },
      { id: 42, name: '口腔科' },
      { id: 45, name: '皮肤性病科' },
      { id: 46, name: '医疗美容科' },
      { id: 47, name: '肿瘤内科' },
      { id: 50, name: '介入治疗科' },
      { id: 52, name: '临床心理科' },
      { id: 53, name: '中医科' },
      { id: 54, name: '针灸推拿科' },
      { id: 55, name: '中西医结合科' },
      { id: 56, name: '康复医学科' },
      { id: 57, name: '疼痛科' },
      { id: 59, name: '急诊医学科' },
      { id: 60, name: '麻醉科' },
      { id: 62, name: '体检中心' }
    ]
  },
  {
    id: 29,
    name: '北京协和医院',
    cityId: 1101,
    cityName: '北京市',
    departments: [
      { id: 1, name: '普通内科' },
      { id: 2, name: '心血管内科' },
      { id: 3, name: '呼吸与危重症医学科' },
      { id: 4, name: '消化内科' },
      { id: 5, name: '神经内科' },
      { id: 6, name: '肾内科' },
      { id: 7, name: '内分泌科' },
      { id: 8, name: '血液内科' },
      { id: 9, name: '风湿免疫科' },
      { id: 10, name: '感染性疾病科' },
      { id: 11, name: '变态反应(过敏)科' },
      { id: 12, name: '老年医学科' },
      { id: 13, name: '普通外科' },
      { id: 14, name: '胃肠外科' },
      { id: 15, name: '肝胆胰外科' },
      { id: 17, name: '甲状腺乳腺外科' },
      { id: 18, name: '骨科' },
      { id: 19, name: '脊柱外科' },
      { id: 20, name: '关节外科' },
      { id: 22, name: '运动医学科' },
      { id: 23, name: '神经外科' },
      { id: 24, name: '泌尿外科' },
      { id: 25, name: '胸外科' },
      { id: 26, name: '心脏大血管外科' },
      { id: 27, name: '血管外科' },
      { id: 28, name: '整形美容外科' },
      { id: 30, name: '妇产科' },
      { id: 31, name: '妇科' },
      { id: 32, name: '产科' },
      { id: 34, name: '生殖医学科' },
      { id: 35, name: '儿科' },
      { id: 36, name: '小儿内科' },
      { id: 40, name: '眼科' },
      { id: 41, name: '耳鼻咽喉头颈外科' },
      { id: 42, name: '口腔科' },
      { id: 45, name: '皮肤性病科' },
      { id: 46, name: '医疗美容科' },
      { id: 47, name: '肿瘤内科' },
      { id: 49, name: '放射治疗科' },
      { id: 52, name: '临床心理科' },
      { id: 53, name: '中医科' },
      { id: 56, name: '康复医学科' },
      { id: 57, name: '疼痛科' },
      { id: 58, name: '全科医学科' },
      { id: 59, name: '急诊医学科' },
      { id: 60, name: '麻醉科' },
      { id: 61, name: '临床营养科' },
      { id: 62, name: '体检中心' }
    ]
  },
  {
    id: 3001,
    name: '苏州大学附属第一医院',
    cityId: 3205,
    cityName: '苏州市',
    departments: [
      { id: 1, name: '普通内科' },
      { id: 2, name: '心血管内科' },
      { id: 3, name: '呼吸与危重症医学科' },
      { id: 4, name: '消化内科' },
      { id: 5, name: '神经内科' },
      { id: 8, name: '血液内科' },
      { id: 13, name: '普通外科' },
      { id: 18, name: '骨科' },
      { id: 23, name: '神经外科' },
      { id: 30, name: '妇产科' },
      { id: 40, name: '眼科' },
      { id: 45, name: '皮肤性病科' }
    ]
  }
]

const MUNICIPALITY_NAMES = new Set(['北京市', '天津市', '上海市', '重庆市'])

const CITY_NAME_TO_ID: Record<string, number> = {
  九江市: 3604,
  北京市: 1101,
  苏州市: 3205,
  南昌市: 3601
}

export function formatRegionText(provinceName: string, cityName: string, districtName: string) {
  const province = provinceName.trim()
  const city = cityName.trim()
  const district = districtName.trim()
  if (province && MUNICIPALITY_NAMES.has(province)) {
    return `${province}${district}`
  }
  return `${province}${city}${district}`
}

// 从微信 chooseLocation 返回的详细地址中兜底解析省市区（高德请求失败时降级使用）
export function parseAddressFallback(address: string, name: string, latitude: number, longitude: number): ApplicationLocation {
  const fullAddress = address || name || ''
  const matched = fullAddress.match(/^([^省市区县]+(?:省|自治区|市))([^市区县]+市)?([^区县]+(?:区|县|市))/)
  let provinceName = ''
  let cityName = ''
  let districtName = ''
  if (matched) {
    provinceName = matched[1] || ''
    cityName = matched[2] || (MUNICIPALITY_NAMES.has(provinceName) ? provinceName : '')
    districtName = matched[3] || ''
  }
  const regionText = formatRegionText(provinceName, cityName, districtName)
  const cityId = CITY_NAME_TO_ID[cityName] ?? null
  return {
    address: name && !fullAddress.includes(name) ? `${fullAddress}${name}` : fullAddress,
    regionText,
    provinceName,
    cityName,
    districtName,
    cityId,
    districtId: null,
    longitude: Number(longitude.toFixed(6)),
    latitude: Number(latitude.toFixed(6))
  }
}

export function listHospitalsByCity(cityId: number | null, cityName: string): HospitalOption[] {
  if (cityId != null) {
    const byId = HOSPITAL_OPTIONS.filter(item => item.cityId === cityId)
    if (byId.length > 0) return byId
  }
  if (cityName) {
    const normalized = cityName.replace(/市$/, '')
    return HOSPITAL_OPTIONS.filter(item => item.cityName.replace(/市$/, '') === normalized)
  }
  return []
}
