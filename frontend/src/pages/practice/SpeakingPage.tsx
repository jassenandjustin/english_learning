import { useEffect, useMemo, useRef, useState } from 'react'
import { KidLayout } from '@/components/layout/KidLayout'
import { useChildStore } from '@/store/childStore'
import { getUnitProgress } from '@/store/unitStore'
import { speechApi } from '@/api/speech'
import { learningApi } from '@/api/learning'
import type { SpeechScoreResult, Word } from '@/types'
import { playAudio, startRecording, stopRecording } from '@/utils/audio'
import { hashString, mulberry32, seededShuffle } from '@/utils/random'
import { Button } from '@/components/ui/Button'
import { RecordButton } from '@/features/speech/RecordButton'

const WORDS_PER_ROUND = 12
const NONCE_KEY = 'elk-speaking-nonce'

type PageState = 'idle' | 'recording' | 'processing' | 'result'

const SCORE_CONFIG = {
  excellent: { emoji: '🌟', color: 'text-green-600',  bg: 'bg-green-50 border-green-300' },
  good:      { emoji: '👍', color: 'text-blue-600',   bg: 'bg-blue-50 border-blue-300' },
  try_again: { emoji: '💪', color: 'text-orange-600', bg: 'bg-orange-50 border-orange-300' },
}

/** 跟读练习：从已学单元核心词中随机抽取 12 个，先听后读 */
export default function SpeakingPage() {
  const activeChild = useChildStore(s => s.activeChild)
  const [state, setState] = useState<PageState>('idle')
  const [result, setResult] = useState<SpeechScoreResult | null>(null)
  const [totalAttempts, setTotalAttempts] = useState(0)
  const [totalScore, setTotalScore] = useState(0)
  const [allWords, setAllWords] = useState<Word[]>([])
  const [loading, setLoading] = useState(true)
  const [nonce, setNonce] = useState(() => Number(localStorage.getItem(NONCE_KEY) || 0))
  const [currentIdx, setCurrentIdx] = useState(0)
  const recorderRef = useRef<MediaRecorder | null>(null)

  const progress = useMemo(
    () => (activeChild?.id ? getUnitProgress(activeChild.id) : null),
    [activeChild?.id],
  )
  const unitNumber = progress?.unitNumber ?? 1

  // 聚合已学单元（1..当前单元）的核心词
  useEffect(() => {
    setLoading(true)
    const units = Array.from({ length: unitNumber }, (_, i) => i + 1)
    Promise.all(units.map(u => learningApi.getWords({ unit: u })))
      .then(results => {
        setAllWords(results.flat().filter(w => !w.isExtension))
      })
      .finally(() => setLoading(false))
  }, [unitNumber])

  // 本轮跟读词：种子 = (childId, unitNumber, weekIndex, nonce)
  const roundWords = useMemo(() => {
    if (allWords.length === 0) return []
    const seed = hashString(`${activeChild?.id ?? ''}|${unitNumber}|${progress?.weekIndex ?? 0}|${nonce}`)
    return seededShuffle(allWords, mulberry32(seed)).slice(0, WORDS_PER_ROUND)
  }, [allWords, activeChild?.id, unitNumber, progress?.weekIndex, nonce])

  const currentWord = roundWords[currentIdx]

  const handleRefresh = () => {
    const next = nonce + 1
    localStorage.setItem(NONCE_KEY, String(next))
    setNonce(next)
    setCurrentIdx(0)
    setState('idle')
    setResult(null)
  }

  const handleListen = () => currentWord && playAudio(currentWord.audioUrl)

  const handleStartRecording = async () => {
    if (!currentWord) return
    setResult(null)
    setState('recording')
    try {
      recorderRef.current = await startRecording()
    } catch {
      // 麦克风不可用（无权限或非 https 环境），直接走 Mock 评分
      await submitRecording(new Blob())
    }
  }

  const handleStopRecording = async () => {
    setState('processing')
    const blob = recorderRef.current ? await stopRecording(recorderRef.current) : new Blob()
    await submitRecording(blob)
  }

  const submitRecording = async (blob: Blob) => {
    if (!currentWord) return
    setState('processing')
    try {
      const scoreResult = await speechApi.mockScore(blob, currentWord.word, activeChild?.id || '')
      setResult(scoreResult)
      setTotalAttempts(a => a + 1)
      setTotalScore(s => s + scoreResult.score)
    } catch {
      setResult({ score: 80, feedback: '读得不错！', level: 'good', supportAsr: false, supportTts: false, supportPronunciationScore: false })
    }
    setState('result')
  }

  const handleNext = () => {
    setCurrentIdx(i => (i + 1) % roundWords.length)
    setState('idle')
    setResult(null)
  }

  const avgScore = totalAttempts > 0 ? Math.round(totalScore / totalAttempts) : 0
  const cfg = result ? SCORE_CONFIG[result.level] : null

  return (
    <KidLayout title="跟读练习" showProgress>
      <div className="p-5 max-w-lg mx-auto">
        {/* Stats row */}
        <div className="flex gap-3 mb-4">
          <div className="flex-1 bg-white rounded-3xl p-4 text-center shadow">
            <p className="text-2xl font-black text-primary-500">{totalAttempts}</p>
            <p className="text-xs text-gray-500">本次跟读</p>
          </div>
          <div className="flex-1 bg-white rounded-3xl p-4 text-center shadow">
            <p className="text-2xl font-black text-secondary-500">{avgScore || '-'}</p>
            <p className="text-xs text-gray-500">平均分</p>
          </div>
          <div className="flex-1 bg-white rounded-3xl p-4 text-center shadow">
            <p className="text-2xl font-black text-yellow-500">{roundWords.length ? `${currentIdx + 1}/${roundWords.length}` : '-'}</p>
            <p className="text-xs text-gray-500">当前单词</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-3 animate-bounce">🎤</div>
            <p>单词加载中...</p>
          </div>
        ) : !currentWord ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-6xl mb-4">🎤</div>
            <p>暂无跟读单词</p>
          </div>
        ) : (
          <>
            {/* Word card */}
            <div className="bg-white rounded-4xl p-8 shadow-xl mb-6 text-center">
              <div className="mb-4">
                {currentWord.imageUrl
                  ? <img src={currentWord.imageUrl} alt={currentWord.word} className="mx-auto h-24 w-24" />
                  : <div className="text-8xl">🎤</div>}
              </div>
              <p className="text-5xl font-black text-gray-800 mb-2">{currentWord.word}</p>
              <p className="text-secondary-600 font-bold mb-1">{currentWord.translation}</p>

              <button onClick={handleListen}
                className="flex items-center gap-2 px-6 py-3 bg-secondary-100 hover:bg-secondary-200 rounded-3xl font-bold text-secondary-700 mx-auto mt-4 bubble-btn transition-all">
                🔊 先听一下
              </button>
            </div>

            {/* Score result */}
            {result && cfg && (
              <div className={`rounded-4xl p-6 mb-6 border-2 text-center ${cfg.bg}`}>
                <div className="text-5xl mb-2">{cfg.emoji}</div>
                <p className={`text-4xl font-black mb-2 ${cfg.color}`}>{result.score}分</p>
                <p className={`text-lg font-bold ${cfg.color}`}>{result.feedback}</p>
              </div>
            )}

            {/* Record controls */}
            {state === 'result' ? (
              <div className="flex gap-3">
                <Button variant="ghost" size="lg" className="flex-1"
                  onClick={() => { setState('idle'); setResult(null) }}>
                  再试一次
                </Button>
                <Button size="lg" className="flex-1" onClick={handleNext}>
                  下一个 →
                </Button>
              </div>
            ) : (
              <RecordButton
                state={state === 'idle' ? 'idle' : state === 'recording' ? 'recording' : 'processing'}
                onStart={handleStartRecording}
                onStop={handleStopRecording}
              />
            )}

            <div className="text-center mt-4">
              <button
                onClick={handleRefresh}
                className="px-6 py-2 rounded-2xl bg-yellow-100 border-2 border-yellow-300 text-yellow-700 font-bold text-sm bubble-btn"
              >
                🔄 换一组
              </button>
            </div>
          </>
        )}

        <p className="text-center text-gray-400 text-xs mt-4">
          💡 第一阶段使用模拟评分，后续将接入真实AI语音识别
        </p>
      </div>
    </KidLayout>
  )
}
