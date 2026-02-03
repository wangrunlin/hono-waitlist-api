// 邮箱验证服务

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email: string): boolean {
  if (!email || typeof email !== 'string') {
    return false
  }
  
  return EMAIL_REGEX.test(email.trim())
}

export function validateProduct(product: string): boolean {
  if (!product || typeof product !== 'string') {
    return false
  }
  
  // 产品名只允许字母、数字、连字符、下划线
  return /^[a-zA-Z0-9_-]+$/.test(product)
}
