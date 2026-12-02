import { Mic, RotateCcw, Square } from 'lucide-react'
import { startVoiceSession, stopVoiceSession } from '../../api/voice-session'
import { useVoiceSetup } from '../voice/useVoiceSetup'
import { useVoiceSessionStore } from '../../stores/voiceSessionStore'
import { useSettingsStore } from '../../stores/settingsStore'
import { useModelStore } from '../../stores/modelStore'
import { useUIStore } from '../../stores/uiStore'

/**
 * Voice-session controls embedded in every Chat conversation.
 *
 * Voice setup remains shared with the Voice surface; once installed, these
 * controls start and stop the same session engine and VoiceHistory writes
 * spoken turns into the currently selected conversation.
 */
export function ChatVoiceControls() {
  const setup = useVoiceSetup()
  const phase = useVoiceSessionStore((s) => s.phase)
  const endNote = useVoiceSessionStore((s) => s.endNote)
  const error = useVoiceSessionStore((s) => s.error)
  const appMode = useSettingsStore((s) => s.settings.appMode)
  const activeModel = useModelStore((s) => s.activeModel)

  const running = phase === 'starting' || phase === 'live'
  const canStart = phase === 'idle' && !endNote
  const canResume = phase === 'error' || (phase === 'idle' && !!endNote)
  const ready = setup.mode === 'ready'
  const cloud = appMode === 'cloud'
  const enabled = ready && !cloud && !!activeModel

  const start = () => {
    if (enabled && canStart) void startVoiceSession()
  }
  const resume = () => {
    if (enabled && canResume) void startVoiceSession()
  }
  const end = () => {
    if (running) stopVoiceSession()
  }

  const button = 'inline-flex items-center gap-1.5 h-8 px-3 rounded-md border text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 disabled:opacity-40 disabled:cursor-not-allowed'
  const normal = `${button} border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/[0.06]`
  const primary = `${button} border-gray-900 dark:border-white bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:opacity-90`

  let status = ''
  if (cloud) status = 'Voice is unavailable in Cloud mode.'
  else if (!activeModel) status = 'Choose a chat model to use Voice.'
  else if (setup.mode === 'loading') status = 'Checking Voice setup…'
  else if (setup.mode === 'installing') status = 'Voice is installing.'
  else if (!ready) status = 'Set up Voice once to use it in any chat.'
  else if (phase === 'starting') status = 'Starting voice…'
  else if (phase === 'live') status = 'Listening — speak naturally.'
  else if (phase === 'stopping') status = 'Ending voice…'
  else if (phase === 'error') status = error?.message || 'Voice stopped with an error.'
  else if (endNote) status = endNote
  else status = 'Voice chat'

  return (
    <div
      className="shrink-0 flex flex-wrap items-center gap-2 px-4 py-2 border-b border-gray-200 dark:border-white/[0.08] bg-gray-50/70 dark:bg-white/[0.02]"
      role="region"
      aria-label="Voice chat controls"
      data-testid="chat-voice-controls"
    >
      <span className="t-control text-gray-700 dark:text-gray-200 mr-1">Voice</span>
      <button type="button" className={primary} onClick={start} disabled={!enabled || !canStart} data-testid="chat-voice-start">
        <Mic size={13} /> Start
      </button>
      <button type="button" className={normal} onClick={end} disabled={!running} data-testid="chat-voice-end">
        <Square size={12} className="fill-current" /> End
      </button>
      <button type="button" className={normal} onClick={resume} disabled={!enabled || !canResume} data-testid="chat-voice-resume">
        <RotateCcw size={12} /> Resume
      </button>
      <span className="min-w-0 flex-1 t-micro text-gray-500 dark:text-gray-400" role="status" aria-live="polite">
        {status}
      </span>
      {!ready && !cloud && (
        <button
          type="button"
          className="t-micro text-gray-700 dark:text-gray-200 underline underline-offset-2"
          onClick={() => useUIStore.getState().setView('voice')}
        >
          Open Voice setup
        </button>
      )}
    </div>
  )
}
