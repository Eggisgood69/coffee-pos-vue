// 餐點沒有尺寸、甜度、冰量，略過未設定的欄位
export function formatCustomization(customization, keys) {
  const parts = keys.map((key) => customization[key]).filter(Boolean)
  return parts.length > 0 ? `(${parts.join(', ')})` : ''
}
