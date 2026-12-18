import { ref } from 'vue'

const KEY = 'badminton-coach/practice/v1'

function load() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

// 每筆：{ at: ISO 時間, level: 'keepup-…', hits: 連續拍了幾下 }
export const records = ref(load())

export function addRecord(r) {
  records.value = [...records.value, { at: new Date().toISOString(), ...r }]
  try {
    localStorage.setItem(KEY, JSON.stringify(records.value))
    return true
  } catch {
    return false // 無痕模式或空間滿了
  }
}
