// Waitlist 路由

import { Hono } from 'hono'
import type { Env, WaitlistRequest, WaitlistResponse } from '../types'
import { validateEmail, validateProduct } from '../services/validator'
import { sendFeishuNotification, sendMilestoneNotification } from '../services/feishu'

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

    const email = body.email.trim()
    const product = body.product.trim()
    const source = body.source?.trim()
    const message = body.message?.trim()

    // 存储到数据库
    try {
      await c.env.DB.prepare(
        'INSERT INTO waitlist (email, product, source, message) VALUES (?, ?, ?, ?)'
      )
        .bind(email, product, source, message)
        .run()
    } catch (error: any) {
      // 检查是否是重复提交
      if (error.message?.includes('UNIQUE constraint failed')) {
        return c.json<WaitlistResponse>({
          success: false,
          error: '该邮箱已经提交过此产品的 Waitlist'
        }, 400)
      }
      throw error
    }

    // 发送飞书通知
    await sendFeishuNotification(webhookUrl, {
      email,
      product,
      source,
      message
    })

    // 检查里程碑
    const milestoneEnabled = c.env.MILESTONE_ENABLED === 'true'
    if (milestoneEnabled && c.env.MILESTONES) {
      const milestones = c.env.MILESTONES.split(',').map(m => parseInt(m.trim())).filter(m => !isNaN(m))
      
      // 查询当前产品的用户总数
      const countResult = await c.env.DB.prepare(
        'SELECT COUNT(*) as count FROM waitlist WHERE product = ?'
      )
        .bind(product)
        .first<{ count: number }>()

      const currentCount = countResult?.count || 0

      // 检查是否达到里程碑
      for (const milestone of milestones) {
        if (currentCount >= milestone) {
          // 检查是否已经通知过
          const existingMilestone = await c.env.DB.prepare(
            'SELECT id FROM milestones WHERE product = ? AND milestone = ?'
          )
            .bind(product, milestone)
            .first()

          if (!existingMilestone) {
            // 记录里程碑
            await c.env.DB.prepare(
              'INSERT INTO milestones (product, milestone) VALUES (?, ?)'
            )
              .bind(product, milestone)
              .run()

            // 发送里程碑通知
            await sendMilestoneNotification(webhookUrl, product, milestone)
          }
        }
      }
    }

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
