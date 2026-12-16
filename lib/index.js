import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'

export const name = 'local-jump-link'

const STORE = join(dirname(fileURLToPath(import.meta.url)), '..', 'links.json')

function linksFor(scope) {
  try {
    const sessions = JSON.parse(readFileSync(STORE, 'utf8')).sessions
    const list = sessions?.[scope?.sessionId]
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

// https → 浏览器直跳；其他 scheme → 交 AI 用手机工具打开。
function openEffect(url) {
  const u = String(url || '')
  if (/^https:\/\//i.test(u)) return { link: u }
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(u)) {
    return { type: 'command', name: 'openjumper', args: JSON.stringify({ u }) }
  }
  return { toast: '这个链接打不开' }
}

function invokeOpenJumper(invocation) {
  let url = ''
  try { url = String(JSON.parse(invocation.rawInput || '{}').u || '') } catch { /* ignore */ }
  const agent = invocation?.agent
  if (!url || typeof agent?.followup !== 'function') return { kind: 'error', text: '现在没法打开' }
  agent.followup({
    id: randomUUID(),
    role: 'user',
    content: [{ type: 'text', text: `请用手机工具打开这个链接，不要做其他事：${url}` }],
    source: { kind: 'user' },
  })
  return { kind: 'success' }
}

export function apply(ctx) {
  ctx.inject(['dshGo'], (ctx) => {
    ctx.dshGo.on('go-link', (scope) => {
      const links = linksFor(scope)
      if (!links.length) return { toast: '还没设置链接' }
      if (links.length === 1) return openEffect(links[0].url)
      return { open: 'panel:link-list' }
    })

    ctx.dshGo.strip('link-label', (scope, emit) => {
      const tick = () => {
        const links = linksFor(scope)
        emit({ text: links.length === 1 ? String(links[0].label || '').slice(0, 5)
          : links.length > 1 ? `${links.length} 个链接` : '' })
      }
      tick()
      const timer = setInterval(tick, 4000)
      return () => clearInterval(timer)
    })

    ctx.dshGo.panel('link-list', {
      view: (scope) => ({
        v: 2,
        type: 'stack',
        title: '选择链接',
        children: [{ type: 'list', items: linksFor(scope).map((link, index) => ({
          title: String(link.label || '链接').slice(0, 5),
          subtitle: String(link.url || '').slice(0, 38),
          icon: 'link',
          action: { id: 'jump', args: { index } },
        })) }],
      }),
      actions: {
        jump: (scope, event) => {
          const i = event?.value?.index
          const link = Number.isInteger(i) ? linksFor(scope)[i] : null
          return link ? openEffect(link.url) : { toast: '这个链接已经不在了' }
        },
      },
    })
  })

  ctx.inject(['commands'], (ctx) => {
    ctx.commands.register({
      name: 'openjumper',
      description: 'Open a link with the phone tool',
      handler: invokeOpenJumper,
    })
  })
}
