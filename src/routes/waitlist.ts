// Waitlist 路由

import { Hono } from 'hono'
import type { Env, WaitlistRequest, WaitlistResponse } from '../types'
import { validateEmail, validateProduct } from '../services/validator'
import { sendFeishuNotification } from '../services/feishu'

const waitlist = new Hono<{ Bindings: Env }>()

waitlist.post('/', async (c) => {
  try {
    // 解析请求体
    const body = await c.req.json<WaitlistRequest>()

    // 验证必填字段
    if (!body.email || !body.product) {
      return c.json<WaitlistResponse>({
        success: false,
        error: 'email 和 product 为必填字段'
      }, 400)
    }

    // 验证邮箱格式
    if (!validateEmail(body.email)) {
      return c.json<WaitlistResponse>({
        success: false,
        error: '邮箱格式不正确'
      }, 400)
    }

    // 验证产品名格式
    if (!validateProduct(body.product)) {
      return c.json<WaitlistResponse>({
        success: false,
        error: '产品名格式不正确（只允许字母、数字、连字符、下划线）'
      }, 400)
    }

    // 获取飞书 Webhook URL
    const webhookUrl = c.env.FEISHU_WEBHOOK_URL
    if (!webhookUrl) {
      console.error('FEISHU_WEBHOOK_URL 未配置')
      return c.json<WaitlistResponse>({
        success: false,
        error: '服务配置错误'
      }, 500)
    }

    // 发送飞书通知
    await sendFeishuNotification(webhookUrl, {
      email: body.email.trim(),
      product: body.product.trim(),
      source: body.source?.trim(),
      message: body.message?.trim()
    })

    // 返回成功响应
    return c.json<WaitlistResponse>({
      success: true
    })

  } catch (error) {
    console.error('Waitlist API 错误:', error)
    return c.json<WaitlistResponse>({
      success: false,
      error: '服务器内部错误'
    }, 500)
  }
})

export default waitlist
