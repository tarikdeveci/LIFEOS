'use client'

import Link from 'next/link'
import { AI_CHAT_MESSAGE_MAX } from '@lifeos/shared'
import { useLang } from '@/lib/contexts/LangContext'
import type { PlanningAiChatState } from '@/lib/hooks/usePlanningAiChat'

interface PlanningAiChatProps {
  /** usePlanningAiChat'in döndürdüğü durum; PlanningView'da tutulur. */
  chat: PlanningAiChatState
  isPro: boolean
  /** null: sayaç okunamadı, kalan hak rozeti gösterilmez. */
  freePlansLeft: number | null
  freePlansUsedUp: boolean
}

/** Gün görünümünün sağ panelindeki AI planlama sohbeti. */
export function PlanningAiChat({ chat, isPro, freePlansLeft, freePlansUsedUp }: PlanningAiChatProps) {
  const { t } = useLang()
  const {
    chatMessages, chatInput, setChatInput, chatInputRef, chatLoading, chatEndRef,
    pendingActions, setPendingActions, applyingActions,
    handleSendChat, handleApplyPendingActions,
  } = chat

  return (
    <div className="overflow-hidden rounded-2xl bg-elevated ring-1 ring-border shadow-soft">
      {/* Header */}
      <div className="flex items-center gap-3 bg-tint-plan px-4 py-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-elevated/20 text-lg backdrop-blur-sm">
          📅
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-plan">{t.plan_ai_assistant}</p>
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-plan" />
            <span className="text-xs text-plan">{t.plan_ai_online}</span>
          </div>
        </div>
        {!isPro && freePlansLeft !== null && freePlansLeft > 0 && (
          <span className="shrink-0 rounded-full bg-elevated/20 px-2.5 py-1 text-xs font-semibold text-plan">
            {t.plan_ai_free_left.replace('{n}', String(freePlansLeft))}
          </span>
        )}
      </div>

      {/* Mesaj alanı */}
      <div className="flex max-h-64 flex-col gap-3 overflow-y-auto bg-tint-neutral/50 p-4">
        {/* Karşılama balonu: her zaman görünür */}
        <div className="flex items-end gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tint-plan text-sm">
            📅
          </div>
          <div className="max-w-[90%] space-y-2">
            <div className="rounded-2xl rounded-bl-sm bg-elevated px-3.5 py-2.5 text-sm leading-relaxed text-primary shadow-sm ring-1 ring-border">
              {t.plan_ai_welcome}
            </div>
            {chatMessages.length === 0 && !freePlansUsedUp && (
              <div className="flex flex-wrap gap-1.5">
                {[t.plan_ai_chip_replan, t.plan_ai_chip_focus, t.plan_ai_chip_break].map((q) => (
                  <button key={q}
                    onClick={() => { setChatInput(q); chatInputRef.current?.focus() }}
                    className="rounded-full border border-plan/30 bg-tint-plan px-3 py-1 text-xs font-medium text-plan transition hover:bg-tint-plan">
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Konuşma balonları */}
        {chatMessages.map((msg, i) => (
          <div key={i} className={`flex items-end gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            {msg.role === 'assistant' && (
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tint-plan text-sm">
                📅
              </div>
            )}
            <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'rounded-br-sm bg-tint-plan text-plan'
                : 'rounded-bl-sm bg-elevated text-primary shadow-sm ring-1 ring-border'
            }`}>
              <p>{msg.text}</p>
              {msg.actions && msg.actions.length > 0 && (
                <div className="mt-2 space-y-0.5 border-t border-white/20 pt-1.5">
                  {msg.actions.map((a, ai) => (
                    <p key={ai} className="text-xs opacity-80">
                      {a.action === 'remove' ? '🗑 ' : a.action === 'move' ? '↕ ' : '+ '}
                      {a.block?.start_time && a.block?.end_time ? `${a.block.start_time}-${a.block.end_time} ` : ''}
                      {a.block?.label ?? a.block?.block_type ?? ''}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Yazıyor animasyonu */}
        {chatLoading && (
          <div className="flex items-end gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tint-plan text-sm">
              📅
            </div>
            <div className="rounded-2xl rounded-bl-sm bg-elevated px-4 py-3 shadow-sm ring-1 ring-border">
              <div className="flex items-center gap-1">
                {[0, 150, 300].map((delay) => (
                  <span key={delay} className="h-1.5 w-1.5 rounded-full bg-plan animate-bounce"
                    style={{ animationDelay: `${delay}ms` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Pending actions karar kartı */}
      {pendingActions && pendingActions.length > 0 && (
        <div className="mx-3 mb-3 overflow-hidden rounded-xl border border-plan/30 bg-tint-plan">
          <div className="px-3 py-2">
            <p className="text-xs font-semibold text-plan">
              🤖 {t.plan_ai_changes.replace('{n}', String(pendingActions.length))}
            </p>
            <div className="mt-1.5 space-y-0.5">
              {pendingActions.slice(0, 3).map((a, i) => (
                <p key={i} className="text-xs text-plan">
                  {a.action === 'remove' ? '🗑' : a.action === 'move' ? '↕' : '+'}{' '}
                  {a.block?.start_time && a.block?.end_time ? `${a.block.start_time}-${a.block.end_time}` : ''}{' '}
                  {a.block?.label ?? a.block?.block_type ?? ''}
                </p>
              ))}
              {pendingActions.length > 3 && (
                <p className="text-xs text-plan">{t.plan_ai_more.replace('{n}', String(pendingActions.length - 3))}</p>
              )}
            </div>
          </div>
          <div className="flex border-t border-plan">
            <button onClick={() => void handleApplyPendingActions()} disabled={applyingActions}
              className="flex-1 py-2 text-xs font-semibold text-success transition hover:bg-tint-nutrition disabled:opacity-40">
              ✓ {t.plan_apply_yes}
            </button>
            <div className="w-px bg-plan" />
            <button onClick={() => setPendingActions(null)}
              className="flex-1 py-2 text-xs font-medium text-muted transition hover:bg-tint-neutral">
              {t.plan_cancel}
            </button>
          </div>
        </div>
      )}

      {/* Input: ücretsiz haklar bittiyse yerine Pro çağrısı */}
      {freePlansUsedUp ? (
        <div className="border-t border-border p-3">
          <div className="rounded-xl border border-plan/30 bg-tint-plan px-3 py-2.5">
            <p className="text-xs font-semibold text-plan">{t.plan_ai_free_used_title}</p>
            <p className="mt-0.5 text-xs text-plan">{t.plan_ai_free_used_body}</p>
            <Link href="/billing?source=free_limit"
              className="mt-2 inline-block rounded-lg bg-ink px-3 py-1.5 text-xs font-semibold text-on-ink transition hover:bg-ink/90">
              {t.plan_ai_go_pro}
            </Link>
          </div>
        </div>
      ) : (
      <div className="border-t border-border p-3">
        <div className="flex items-center gap-2 rounded-xl border border-border bg-tint-neutral px-3 py-2 focus-within:border-plan focus-within:bg-elevated transition-colors">
          <input ref={chatInputRef} value={chatInput} onChange={(e) => setChatInput(e.target.value)} maxLength={AI_CHAT_MESSAGE_MAX}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void handleSendChat() } }}
            placeholder={t.plan_replan_placeholder}
            className="flex-1 bg-transparent text-sm text-primary outline-none placeholder:text-muted"
            disabled={chatLoading} />
          <button onClick={() => void handleSendChat()}
            disabled={chatLoading || !chatInput.trim()}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg coarse:h-11 coarse:w-11 bg-ink text-on-ink transition hover:bg-ink/90 disabled:opacity-40">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
        <p className="mt-1.5 text-xs text-muted">{t.plan_replan_hint}</p>
      </div>
      )}
    </div>
  )
}
