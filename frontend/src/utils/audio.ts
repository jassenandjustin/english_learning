let currentAudio: HTMLAudioElement | null = null
let currentObjectUrl: string | null = null

/**
 * 生成单词真人发音的 API 路径。
 * 单词下载脚本会将 MP3 存至 backend/uploads/audio/{slug}.mp3，
 * 后端通过 /api/audio/ 静态挂载提供访问。
 */
export function audioUrlForWord(word: string): string {
  const slug = word.toLowerCase().trim().replace(/\s+/g, '-')
  return `/api/audio/${slug}.mp3`
}

/**
 * 生成字母名发音的 API 路径。
 * 下载脚本会用 edge-tts 生成 letter-a.mp3 ... letter-z.mp3。
 */
export function letterAudioUrl(letter: string): string {
  return `/api/audio/letter-${letter.toLowerCase()}.mp3`
}

/** 用浏览器内置 TTS 朗读文本（字母音、句子、无真人音频时的兜底）。 */
function speak(text: string): Promise<void> {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
    return new Promise(resolve => {
      const u = new SpeechSynthesisUtterance(text)
      u.lang = 'en-US'
      u.rate = 0.8
      u.onend = () => resolve()
      u.onerror = () => resolve()
      window.speechSynthesis.speak(u)
    })
  }
  return Promise.resolve()
}

/**
 * 播放音频：
 * - `mock://xxx` → 浏览器 TTS 朗读（句子、兜底）
 * - `/api/audio/xxx.mp3` → fetch 音频文件为 blob 再播放（兼容 Vite 代理）
 *   若文件不存在（404），回退到 TTS：
 *   - 传了 fallbackText → 朗读 fallbackText（如字母 URL 兜底用字母名拼写）
 *   - 否则用文件名做 TTS（如 cat.mp3 → 朗读 "cat"）
 */
export function playAudio(url: string, fallbackText?: string): Promise<void> {
  // 先停掉当前播放
  stopAudio()

  // mock:// 前缀 → 浏览器 TTS
  if (url.startsWith('mock://')) {
    const text = url.replace('mock://', '')
    return speak(text)
  }

  // 音频文件 → fetch blob 播放（fetch 走 Vite 代理 / Nginx 反代）
  return fetch(url)
    .then(res => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.blob()
    })
    .then(blob => {
      return new Promise<void>(resolve => {
        const objUrl = URL.createObjectURL(blob)
        currentObjectUrl = objUrl
        const audio = new Audio(objUrl)
        currentAudio = audio
        audio.onended = () => { revokeObjUrl(); resolve() }
        audio.onerror = () => { revokeObjUrl(); resolve() }
        audio.play().catch(() => { revokeObjUrl(); resolve() })
      })
    })
    .catch(() => {
      // 音频文件不存在 → TTS 兜底
      let text = fallbackText
      if (!text) {
        // 用文件名做兜底（如 cat.mp3 → 朗读 "cat"）
        const filename = url.split('/').pop()?.replace(/\.(mp3|ogg|wav|m4a)$/i, '') || ''
        text = decodeURIComponent(filename).replace(/-/g, ' ')
      }
      return text ? speak(text) : Promise.resolve()
    })
}

function revokeObjUrl() {
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl)
    currentObjectUrl = null
  }
  currentAudio = null
}

export function stopAudio(): void {
  if (currentAudio) {
    currentAudio.pause()
    currentAudio = null
  }
  if (currentObjectUrl) {
    URL.revokeObjectURL(currentObjectUrl)
    currentObjectUrl = null
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}

export async function startRecording(): Promise<MediaRecorder> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const recorder = new MediaRecorder(stream)
  recorder.start()
  return recorder
}

export function stopRecording(recorder: MediaRecorder): Promise<Blob> {
  return new Promise(resolve => {
    const chunks: BlobPart[] = []
    recorder.ondataavailable = e => chunks.push(e.data)
    recorder.onstop = () => resolve(new Blob(chunks, { type: 'audio/webm' }))
    recorder.stop()
    recorder.stream.getTracks().forEach(t => t.stop())
  })
}
