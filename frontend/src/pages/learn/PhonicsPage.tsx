import { useState } from 'react'
import { KidLayout } from '@/components/layout/KidLayout'
import { playAudio, audioUrlForWord, letterAudioUrl } from '@/utils/audio'
import { Button } from '@/components/ui/Button'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

const LETTER_WORDS: Record<string, { word: string; emoji: string }> = {
  A: { word: 'Apple',     emoji: '🍎' }, B: { word: 'Ball',      emoji: '⚽' },
  C: { word: 'Cat',       emoji: '🐱' }, D: { word: 'Dog',       emoji: '🐶' },
  E: { word: 'Egg',       emoji: '🥚' }, F: { word: 'Fish',      emoji: '🐟' },
  G: { word: 'Grape',     emoji: '🍇' }, H: { word: 'Hat',       emoji: '🎩' },
  I: { word: 'Ice cream', emoji: '🍦' }, J: { word: 'Juice',     emoji: '🧃' },
  K: { word: 'Kite',      emoji: '🪁' }, L: { word: 'Lion',      emoji: '🦁' },
  M: { word: 'Moon',      emoji: '🌙' }, N: { word: 'Nose',      emoji: '👃' },
  O: { word: 'Orange',    emoji: '🍊' }, P: { word: 'Pig',       emoji: '🐷' },
  Q: { word: 'Queen',     emoji: '👑' }, R: { word: 'Rainbow',   emoji: '🌈' },
  S: { word: 'Sun',       emoji: '☀️' }, T: { word: 'Tiger',     emoji: '🐯' },
  U: { word: 'Umbrella',  emoji: '☂️' }, V: { word: 'Van',       emoji: '🚐' },
  W: { word: 'Water',     emoji: '💧' }, X: { word: 'Xylophone', emoji: '🎵' },
  Y: { word: 'Yellow',    emoji: '💛' }, Z: { word: 'Zebra',     emoji: '🦓' },
}

// 字母名 TTS 拼写映射：用小写拼写代替大写字母，避免 TTS 读成 "Capital A"
// TTS 读 "ay" → /eɪ/，"bee" → /biː/，恰好就是字母名
const LETTER_SOUNDS: Record<string, string> = {
  a: 'ay', b: 'bee', c: 'cee', d: 'dee', e: 'ee',
  f: 'eff', g: 'gee', h: 'aitch', i: 'eye', j: 'jay',
  k: 'kay', l: 'ell', m: 'em', n: 'en', o: 'oh',
  p: 'pee', q: 'cue', r: 'ar', s: 'ess', t: 'tee',
  u: 'you', v: 'vee', w: 'double-u', x: 'ex', y: 'why', z: 'zee',
}

// CVC 拼读单词：每个 part 同时含大写和小写
const CVC_WORDS = [
  { word: 'cat', parts: [{ upper: 'C', lower: 'c' }, { upper: 'A', lower: 'a' }, { upper: 'T', lower: 't' }], emoji: '🐱' },
  { word: 'dog', parts: [{ upper: 'D', lower: 'd' }, { upper: 'O', lower: 'o' }, { upper: 'G', lower: 'g' }], emoji: '🐶' },
  { word: 'pig', parts: [{ upper: 'P', lower: 'p' }, { upper: 'I', lower: 'i' }, { upper: 'G', lower: 'g' }], emoji: '🐷' },
  { word: 'hat', parts: [{ upper: 'H', lower: 'h' }, { upper: 'A', lower: 'a' }, { upper: 'T', lower: 't' }], emoji: '🎩' },
  { word: 'sun', parts: [{ upper: 'S', lower: 's' }, { upper: 'U', lower: 'u' }, { upper: 'N', lower: 'n' }], emoji: '☀️' },
  { word: 'bed', parts: [{ upper: 'B', lower: 'b' }, { upper: 'E', lower: 'e' }, { upper: 'D', lower: 'd' }], emoji: '🛏️' },
]

type Tab = 'letters' | 'phonics'

export default function PhonicsPage() {
  const [tab, setTab] = useState<Tab>('letters')
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null)
  const [playingLetter, setPlayingLetter] = useState(false)
  const [playingWord, setPlayingWord] = useState(false)
  const [highlightedPart, setHighlightedPart] = useState<number | null>(null)
  const [playingCvc, setPlayingCvc] = useState(false)

  // —— 字母 tab：分别播放字母音和单词音 ——
  const playLetterSound = async (letter: string) => {
    setPlayingLetter(true)
    // 优先播放下载好的字母名 MP3；无文件时用字母名拼写触发 TTS 兜底（ay→/eɪ/=A）
    const sound = LETTER_SOUNDS[letter.toLowerCase()] || letter.toLowerCase()
    await playAudio(letterAudioUrl(letter), sound)
    setPlayingLetter(false)
  }

  const playWordSound = async (letter: string) => {
    const word = LETTER_WORDS[letter]?.word
    if (!word) return
    setPlayingWord(true)
    await playAudio(audioUrlForWord(word))
    setPlayingWord(false)
  }

  const handleSelectLetter = (letter: string) => {
    setSelectedLetter(letter)
    setPlayingLetter(false)
    setPlayingWord(false)
  }

  // —— 拼读 tab：慢速整词（拼读感）→ 停顿 → 正常语速 ——
  const playCvcSequence = async (cvcWord: typeof CVC_WORDS[0]) => {
    if (playingCvc) return
    setPlayingCvc(true)
    // 播放慢速整词音频，同时循环高亮字母，营造拼读感
    const timer = window.setInterval(() => {
      setHighlightedPart(prev => (prev === null ? 0 : (prev + 1) % cvcWord.parts.length))
    }, 450)
    try {
      // 后端已合成慢速音频 {word}-slow.mp3（edge-tts rate=-40%）
      await playAudio(`/api/audio/${cvcWord.word}-slow.mp3`, cvcWord.word)
    } finally {
      clearInterval(timer)
    }
    setHighlightedPart(null)
    await new Promise(r => setTimeout(r, 400))
    // 正常语速整词
    await playAudio(audioUrlForWord(cvcWord.word))
    setPlayingCvc(false)
  }

  const playCvcWordOnly = async (cvcWord: typeof CVC_WORDS[0]) => {
    await playAudio(audioUrlForWord(cvcWord.word))
  }

  return (
    <KidLayout title="字母 & 拼读" showProgress>
      {/* Tab 切换 */}
      <div className="flex gap-2 p-4 bg-white/60 sticky top-0 z-10">
        {(['letters', 'phonics'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-3 rounded-2xl font-black text-base transition-all bubble-btn ${tab === t ? 'bg-primary-500 text-white shadow-md' : 'bg-gray-100 text-gray-600'}`}>
            {t === 'letters' ? '🔤 字母' : '🔊 自然拼读'}
          </button>
        ))}
      </div>

      <div className="p-4">
        {/* ============ 字母 tab ============ */}
        {tab === 'letters' && (
          <>
            <p className="text-center text-gray-500 text-sm mb-4">👆 点击字母，分别听字母音和单词音</p>

            {/* 选中字母的大卡片 */}
            {selectedLetter && (
              <div className="bg-white rounded-4xl p-6 mb-5 text-center shadow-lg">
                {/* 大写 + 小写 */}
                <div className="flex items-baseline justify-center gap-2 mb-3">
                  <span className="text-8xl font-black text-primary-500">{selectedLetter}</span>
                  <span className="text-6xl font-black text-secondary-400">{selectedLetter.toLowerCase()}</span>
                </div>
                {/* 图片 */}
                <div className="text-6xl mb-2">{LETTER_WORDS[selectedLetter]?.emoji}</div>
                {/* 单词 */}
                <p className="text-2xl font-bold text-gray-700 mb-4">
                  {LETTER_WORDS[selectedLetter]?.word}
                </p>
                {/* 两个播放按钮 */}
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => playLetterSound(selectedLetter)}
                    disabled={playingLetter}
                    className={`flex items-center gap-2 px-5 py-3 rounded-3xl font-bold text-base bubble-btn transition-all ${
                      playingLetter
                        ? 'bg-primary-100 text-primary-400'
                        : 'bg-primary-500 text-white shadow-md'
                    }`}>
                    🔤 字母音
                  </button>
                  <button
                    onClick={() => playWordSound(selectedLetter)}
                    disabled={playingWord}
                    className={`flex items-center gap-2 px-5 py-3 rounded-3xl font-bold text-base bubble-btn transition-all ${
                      playingWord
                        ? 'bg-secondary-100 text-secondary-400'
                        : 'bg-secondary-400 text-white shadow-md'
                    }`}>
                    🔊 单词音
                  </button>
                </div>
              </div>
            )}

            {/* 字母网格：每个格子显示 Aa + emoji */}
            <div className="grid grid-cols-5 gap-2">
              {LETTERS.map(letter => (
                <button key={letter} onClick={() => handleSelectLetter(letter)}
                  className={`aspect-square rounded-2xl font-black flex flex-col items-center justify-center gap-0.5 transition-all bubble-btn shadow ${
                    selectedLetter === letter ? 'bg-primary-500 text-white scale-110 shadow-lg' : 'bg-white text-gray-700'
                  }`}>
                  <span className="text-xl leading-none">
                    {letter}<span className="text-sm">{letter.toLowerCase()}</span>
                  </span>
                  <span className="text-xs leading-none">{LETTER_WORDS[letter]?.emoji}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {/* ============ 自然拼读 tab ============ */}
        {tab === 'phonics' && (
          <>
            <p className="text-center text-gray-500 text-sm mb-5">👆 先听慢速拼读，再听正常读音</p>
            <div className="space-y-4">
              {CVC_WORDS.map(cvcWord => (
                <div key={cvcWord.word}
                  className="w-full bg-white rounded-4xl p-5 shadow-md">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-5xl flex-shrink-0">{cvcWord.emoji}</span>
                    <div className="flex gap-2">
                      {cvcWord.parts.map((part, idx) => (
                        <div key={idx}
                          className={`w-16 h-16 rounded-2xl flex flex-col items-center justify-center font-black transition-all ${
                            highlightedPart === idx ? 'bg-primary-500 text-white scale-125 shadow-lg' : 'bg-gray-100 text-gray-700'
                          }`}>
                          <span className="text-xl leading-none">{part.upper}</span>
                          <span className="text-base leading-none">{part.lower}</span>
                        </div>
                      ))}
                    </div>
                    <span className="ml-auto text-3xl font-black text-secondary-400">{cvcWord.word}</span>
                  </div>
                  {/* 两个按钮：拼读 / 只听单词 */}
                  <div className="flex gap-3">
                    <Button
                      size="sm"
                      variant="primary"
                      className="flex-1"
                      isLoading={playingCvc && highlightedPart !== null}
                      onClick={() => playCvcSequence(cvcWord)}>
                      🔤 拼读
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="flex-1"
                      onClick={() => playCvcWordOnly(cvcWord)}>
                      🔊 听单词
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </KidLayout>
  )
}
