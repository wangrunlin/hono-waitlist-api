// 类型定义

export interface WaitlistRequest {
  email: string
  product: string
  source?: string
  message?: string
}

export interface WaitlistResponse {
  success: boolean
  error?: string
}

export interface FeishuWebhookPayload {
  msg_type: string
  card: {
    header: {
      title: {
        content: string
        tag: string
      }
    }
    elements: Array<{
      tag: string
      text: {
        content: string
        tag: string
      }
    }>
  }
}

export interface Env {
  FEISHU_WEBHOOK_URL: string
  DB: D1Database
  MILESTONE_ENABLED?: string
  MILESTONES?: string
}
