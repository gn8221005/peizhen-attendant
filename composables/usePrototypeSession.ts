import { reactive, shallowRef } from 'vue'

const loggedIn = shallowRef(false)
const certified = shallowRef(false)

const defaultProfile = {
  nickname: '用户3288',
  phone: '15979306481',
  avatar: '/static/images/profile-avatar.png',
  age: 28,
  gender: '女' as '男' | '女'
}

const profile = reactive({ ...defaultProfile })

function readFlag(key: string) {
  try {
    return uni.getStorageSync(key) === true
  } catch {
    return false
  }
}

function writeFlag(key: string, value: boolean) {
  try {
    uni.setStorageSync(key, value)
  } catch {
    // The static prototype stays usable in environments without storage.
  }
}

function readProfile() {
  try {
    const stored = uni.getStorageSync('prototype-profile')
    if (stored && typeof stored === 'object') {
      Object.assign(profile, defaultProfile, stored)
    }
  } catch {
    // Ignore storage errors and keep defaults.
  }
}

function writeProfile() {
  try {
    uni.setStorageSync('prototype-profile', { ...profile })
  } catch {
    // Ignore storage errors.
  }
}

export function usePrototypeSession() {
  function refreshSession() {
    loggedIn.value = readFlag('prototype-logged-in')
    certified.value = readFlag('prototype-certified')
    readProfile()
  }

  function signIn() {
    loggedIn.value = true
    writeFlag('prototype-logged-in', true)
  }

  function certify() {
    certified.value = true
    writeFlag('prototype-certified', true)
  }

  function updateProfile(payload: Partial<typeof profile>) {
    Object.assign(profile, payload)
    writeProfile()
  }

  return {
    loggedIn,
    certified,
    profile,
    refreshSession,
    signIn,
    certify,
    updateProfile
  }
}
