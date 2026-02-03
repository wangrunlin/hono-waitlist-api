// 飞书通知服务

import type { FeishuWebhookPayload, WaitlistRequest } from '../types'

export async function sendFeishuNotification(
  webhookUrl: string,
  data: WaitlistRequest
): Promise<void> {
  const now = new Date().toLocaleString('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })

  const payload: FeishuWebhookPayload = {
    msg_type: 'interactive',
    card: {
      header: {
        title: {
          content: '🔔 新用户催更！',
          tag: 'plain_text'
        }
      },
      elements: [
        {
          tag: 'div',
          text: {
            content: `**产品**: ${data.product}`,
            tag: 'lark_md'
          }
        },
        {
          tag: 'div',
          text: {
            content: `**邮箱**: ${data.email}`,
            tag: 'lark_md'
          }
        },
        ...(data.source ? [{
          tag: 'div' as const,
          text: {
            content: `**来源**: ${data.source}`,
            tag: 'lark_md' as const
          }
        }] : []),
        ...(data.message ? [{
          tag: 'div' as const,
          text: {
            content: `**留言**: ${data.message}`,
            tag: 'lark_md' as const
          }
        }] : []),
        {
          tag: 'div',
          text: {
            content: `**时间**: ${now}`,
            tag: 'lark_md'
          }
        }
      ]
    }
  }

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })

  if (!response.ok) {
    throw new Error(`飞书通知发送失败: ${response.status} ${response.statusText}`)
  }
}
