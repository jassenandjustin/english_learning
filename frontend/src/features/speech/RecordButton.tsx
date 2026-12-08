export type RecordButtonState = 'idle' | 'recording' | 'processing'

interface RecordButtonProps {
  state: RecordButtonState
  onStart: () => void
  onStop: () => void
}

export function RecordButton({ state, onStart, onStop }: RecordButtonProps) {
  if (state === 'processing') {
    return (
      <div className="w-full h-24 bg-gray-100 rounded-4xl text-gray-500 text-xl font-bold flex items-center justify-center gap-3">
        <svg className="animate-spin h-8 w-8" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        分析中...
      </div>
    )
  }

  if (state === 'recording') {
    return (
      <button
        onClick={onStop}
        className="w-full h-24 bg-red-600 text-white rounded-4xl text-2xl font-black flex items-center justify-center gap-3 shadow-lg animate-pulse bubble-btn"
      >
        <span className="w-5 h-5 bg-white rounded-full animate-ping" />
        录音中，点击停止
      </button>
    )
  }

  return (
    <button
      onClick={onStart}
      className="w-full h-24 bg-red-500 hover:bg-red-600 text-white rounded-4xl text-2xl font-black flex items-center justify-center gap-3 shadow-lg shadow-red-200 bubble-btn transition-all"
    >
      🎤 开始录音
    </button>
  )
}
