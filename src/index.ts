// Hono Waitlist API 入口

import { Hono } from 'hono'
import { cors } from 'hono/cors'
import type { Env } from './types'
import waitlist from './routes/waitlist'

const app = new Hono<{ Bindings: Env }>()

// CORS 中间件 - 允许所有域名调用
app.use('/*', cors({
  origin: '*',
  allowMethods: ['POST', 'GET', 'OPTIONS'],
  allowHeaders: ['Content-Type'],
  maxAge: 86400
}))

// 健康检查
app.get('/', (c) => {
  return c.json({
    service: 'Waitlist API',
    version: '1.0.0',
    status: 'ok',
    endpoints: {
      waitlist: 'POST /'
    },
    links: {
      example: 'https://waitlist-example.alin.run',
      github: 'https://github.com/wangrunlin/hono-waitlist-api'
    }
  })
})

// Waitlist 路由
app.route('/waitlist', waitlist)

export default app
