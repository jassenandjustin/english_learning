import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KidLayout } from '@/components/layout/KidLayout'
import { learningApi } from '@/api/learning'
import { useChildStore } from '@/store/childStore'
import { getUnitProgress } from '@/store/unitStore'
import type { Word } from '@/types'
import { playAudio } from '@/utils/audio'

const QUESTION_COUNT = 8

interface GameQuestion {
  word: Word
  options: Word[]
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** 选词游戏：听单词发音，从 3 个选项中选出正确的单词 */
export default function WordGamePage() {
  const navigate = useNavigate()
  const activeChild = useChildStore(s => s.activeChild)
  const [pool, setPool] = useState<Word[]>([])
  const [loading, setLoading] = useState(true)
  const [questions, setQuestions] = useState<GameQuestion[]>([])
  const [qIdx, setQIdx] = useState(0)
  const [selected, setSelected] = useState<string | null>(null) // 选中的选项 word.id
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)

  const progress = useMemo(
    () => (activeChild?.id ? getUnitProgress(activeChild.id) : null),
    [activeChild?.id],
  )
  const unitNumber = progress?.unitNumber ?? 1

  useEffect(() => {
    setLoading(true)
    learningApi.getWords({ unit: unitNumber })
      .then(ws => setPool(ws))
      .finally(() => setLoading(false))
  }, [unitNumber])

  const startRound = () => {
    if (pool.length < 3) return
    const count = Math.min(QUESTION_COUNT, pool.length)
    const qs: GameQuestion[] = shuffle(pool).slice(0, count).map(word => ({
      word,
      options: shuffle([word, ...shuffle(pool.filter(w => w.id !== word.id)).slice(0, 2)]),
    }))
    setQuestions(qs)
    setQIdx(0)
    setSelected(null)
    setCorrectCount(0)
    setFinished(false)
  }

  const current = questions[qIdx]

  // 单词池加载完成后自动开始第一局
  useEffect(() => {
    if (!loading && pool.length >= 3 && questions.length === 0) {
      startRound()
    }
  }, [loading, pool.length]) // eslint-disable-line react-hooks/exhaustive-deps

  // 进入新题目自动播放语音
  useEffect(() => {
    if (current && !selected) {
      void playAudio(current.word.audioUrl)
    }
  }, [qIdx, questions.length]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSelect = (word: Word) => {
    if (selected) {
      // 已作答：点击任意选项重播该词读音
      void playAudio(word.audioUrl)
      return
    }
    setSelected(word.id)
    if (word.id === current.word.id) {
      setCorrectCount(c => c + 1)
    }
    // 停留片刻让孩子看动画，然后进入下一题
    window.setTimeout(() => {
      if (qIdx + 1 >= questions.length) {
        setFinished(true)
      } else {
        setQIdx(i => i + 1)
        setSelected(null)
      }
    }, 1400)
  }

  if (loading) {
    return (
      <KidLayout title="选词游戏" showProgress>
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-3 animate-bounce">🎯</div>
          <p>游戏加载中...</p>
        </div>
      </KidLayout>
    )
  }

  if (pool.length < 3) {
    return (
      <KidLayout title="选词游戏" showProgress>
        <div className="text-center py-20 text-gray-400">
          <div className="text-6xl mb-4">🎯</div>
          <p>单词数量不足，先去学单词吧！</p>
        </div>
      </KidLayout>
    )
  }

  if (finished) {
    return (
      <KidLayout title="选词游戏" showProgress>
        <div className="text-center py-10">
          <div className="text-8xl mb-4 star-animation">{correctCount >= questions.length - 1 ? '🏆' : correctCount >= questions.length / 2 ? '🎉' : '💪'}</div>
          <p className="text-2xl font-black text-gray-800 mb-2">答对 {correctCount} / {questions.length} 题</p>
          <p className="text-gray-500 mb-8">{correctCount === questions.length ? '全对啦，太棒了！' : '继续加油！'}</p>
          <div className="flex gap-4 justify-center">
            <button className="px-8 py-3 rounded-3xl bg-primary-500 text-white font-bold bubble-btn" onClick={startRound}>
              🔁 再玩一次
            </button>
            <button className="px-8 py-3 rounded-3xl bg-secondary-500 text-white font-bold bubble-btn" onClick={() => navigate('/home')}>
              🏠 回到首页
            </button>
          </div>
        </div>
      </KidLayout>
    )
  }

  if (!current) {
    return (
      <KidLayout title="选词游戏" showProgress>
        <div className="text-center py-20">
          <button className="px-8 py-3 rounded-3xl bg-primary-500 text-white font-bold bubble-btn" onClick={startRound}>
            开始游戏
          </button>
        </div>
      </KidLayout>
    )
  }

  const isCorrect = selected === current.word.id
  const answered = selected !== null

  return (
    <KidLayout title="选词游戏" showProgress>
      <div className="p-4">
        {/* 进度 */}
        <div className="flex items-center justify-between mb-4">
          <p className="font-bold text-gray-600">第 {qIdx + 1} / {questions.length} 题</p>
          <p className="font-bold text-yellow-600">⭐ 答对 {correctCount}</p>
        </div>

        {/* 听音区 */}
        <div className="bg-gradient-to-r from-secondary-400 to-secondary-500 rounded-3xl p-6 mb-4 text-center">
          <p className="text-white font-bold mb-3">🔊 听一听，选出正确的单词</p>
          <button
            className="text-6xl bubble-btn"
            onClick={() => void playAudio(current.word.audioUrl)}
            aria-label="播放单词"
          >
            {answered && isCorrect ? '👏' : answered ? '😢' : '🔈'}
          </button>
          {answered && (
            <p className={`text-white font-black text-lg mt-2 star-animation ${!isCorrect ? 'animate-wiggle' : ''}`}>
              {isCorrect ? '🎉 答对啦！' : `😊 别灰心！是 ${current.word.word}`}
            </p>
          )}
        </div>

        {/* 选项 */}
        <div className="grid grid-cols-3 gap-3">
          {current.options.map(opt => {
            const isRight = opt.id === current.word.id
            const isSelected = selected === opt.id
            return (
              <button
                key={opt.id}
                onClick={() => handleSelect(opt)}
                className={`rounded-3xl p-3 text-center transition-all shadow-md bubble-btn border-2 ${
                  answered && isRight
                    ? 'bg-green-100 border-green-400 scale-105'
                    : isSelected
                      ? 'bg-red-100 border-red-400'
                      : 'bg-white border-gray-100'
                }`}
              >
                {opt.imageUrl
                  ? <img src={opt.imageUrl} alt={opt.word} className="w-full h-16 object-contain mb-2" />
                  : <div className="text-5xl mb-2">📝</div>}
                <p className="text-base font-black text-gray-800">{opt.word}</p>
                {answered && <p className="text-xs text-gray-400 mt-1">{opt.translation}</p>}
                <p className="text-xs text-blue-400 mt-1">👆 播读音</p>
              </button>
            )
          })}
        </div>
      </div>
    </KidLayout>
  )
}
