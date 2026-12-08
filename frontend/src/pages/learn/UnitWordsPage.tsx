import { useEffect, useMemo, useState } from 'react'
import { KidLayout } from '@/components/layout/KidLayout'
import { learningApi } from '@/api/learning'
import { useChildStore } from '@/store/childStore'
import { useUnitStore, getUnitProgress } from '@/store/unitStore'
import { dayWordChunks } from '@/data/units'
import type { Word } from '@/types'
import { playAudio } from '@/utils/audio'

/** 单词大卡：图片 + 单词 + 例句 + 两个发音按钮 */
function WordDetailCard({ word, onPlay }: { word: Word; onPlay: (w: Word) => void }) {
  const sentence = word.exampleSentence || ''
  return (
    <div className="bg-white rounded-3xl border-2 border-blue-100 shadow-md p-5 mb-4 bubble-btn" onClick={() => onPlay(word)}>
      <div className="flex items-center gap-4">
        {word.imageUrl
          ? <img src={word.imageUrl} alt={word.word} className="w-20 h-20 rounded-2xl flex-shrink-0" />
          : <div className="w-20 h-20 rounded-2xl bg-blue-50 flex-shrink-0 flex items-center justify-center text-4xl">📝</div>}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <p className="text-2xl font-black text-gray-800">{word.word}</p>
            {word.phonetic && <p className="text-sm text-gray-400">{word.phonetic}</p>}
          </div>
          <p className="text-lg text-secondary-600 font-bold">{word.translation}</p>
        </div>
      </div>
      {sentence && (
        <div className="mt-3 bg-blue-50 rounded-2xl p-3">
          <p className="text-gray-800 font-medium">💬 {sentence}</p>
          {word.exampleTranslation && <p className="text-gray-500 text-sm mt-1">{word.exampleTranslation}</p>}
        </div>
      )}
      <div className="flex gap-3 mt-3">
        <button
          className="flex-1 py-2 rounded-2xl bg-primary-500 text-white font-bold text-sm bubble-btn"
          onClick={e => { e.stopPropagation(); onPlay(word) }}
        >
          🔊 单词
        </button>
        {sentence && (
          <button
            className="flex-1 py-2 rounded-2xl bg-secondary-500 text-white font-bold text-sm bubble-btn"
            onClick={e => {
              e.stopPropagation()
              if (word.sentenceAudioUrl) void playAudio(word.sentenceAudioUrl, sentence)
              else void playAudio('mock://' + sentence)
            }}
          >
            🔊 句子
          </button>
        )}
      </div>
    </div>
  )
}

export default function UnitWordsPage() {
  const activeChild = useChildStore(s => s.activeChild)
  const initUnit = useUnitStore(s => s.initForChild)
  const [words, setWords] = useState<Word[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [selectedDay, setSelectedDay] = useState<number | null>(null)
  const [showExtended, setShowExtended] = useState(false)

  const childId = activeChild?.id ?? ''
  const progress = useMemo(() => (childId ? getUnitProgress(childId) : null), [childId])

  useEffect(() => {
    if (childId) initUnit(childId)
  }, [childId, initUnit])

  useEffect(() => {
    if (!progress?.unitNumber) return
    setLoading(true)
    setError(false)
    learningApi.getWords({ unit: progress.unitNumber })
      .then(ws => { setWords(ws); setLoading(false) })
      .catch(() => setError(true))
  }, [progress?.unitNumber])

  const coreWords = useMemo(() => words.filter(w => !w.isExtension), [words])
  const extWords = useMemo(() => words.filter(w => !!w.isExtension), [words])
  const chunks = useMemo(() => dayWordChunks(coreWords.length), [coreWords.length])

  // 计算某天的单词区间
  const dayWords = (day: number): Word[] => {
    const start = chunks.slice(0, day).reduce((a, b) => a + b, 0)
    return coreWords.slice(start, start + (chunks[day] ?? 0))
  }

  const currentDay = progress?.dayIndex ?? 0
  const activeDay = selectedDay ?? currentDay
  const todaysWords = dayWords(activeDay)

  const handlePlay = async (word: Word) => {
    await playAudio(word.audioUrl)
    if (childId) learningApi.recordWordLearned(childId, word.id)
  }

  const unit = progress?.unit

  return (
    <KidLayout title="学单词" showProgress>
      <div className="p-4">
        {/* 单元横幅 */}
        {unit && (
          <div className="bg-gradient-to-r from-primary-400 to-secondary-400 rounded-3xl p-4 mb-5 flex items-center gap-4 shadow-md">
            {unit.image
              ? <img src={unit.image} alt={unit.title} className="w-16 h-16 rounded-2xl object-cover border-2 border-white/60" />
              : <div className="w-16 h-16 rounded-2xl bg-white/30 flex items-center justify-center text-3xl">📘</div>}
            <div className="text-white">
              <p className="text-xs font-bold opacity-90">Unit {unit.number} · 第 {currentDay + 1} 天</p>
              <p className="text-xl font-black">{unit.title}</p>
              <p className="text-sm opacity-90">{unit.titleZh}</p>
            </div>
          </div>
        )}

        {/* 一周 7 天选择条 */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-5 scrollbar-hide">
          {Array.from({ length: 7 }, (_, i) => {
            const clickable = i <= currentDay
            return (
              <button key={i}
                disabled={!clickable}
                onClick={() => setSelectedDay(i)}
                className={`flex-shrink-0 px-4 py-2 rounded-full font-bold text-sm transition-all bubble-btn ${
                  activeDay === i
                    ? 'bg-primary-500 text-white shadow-md'
                    : clickable
                      ? 'bg-white text-gray-600 border border-gray-200'
                      : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                }`}>
                {i === currentDay ? `第${i + 1}天 ·今天` : `第${i + 1}天`}
              </button>
            )
          })}
        </div>

        {activeDay !== currentDay && (
          <p className="text-center text-sm text-secondary-600 font-bold mb-4">📖 复习 · 第 {activeDay + 1} 天学过的单词</p>
        )}

        {/* 当天单词 */}
        {loading ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-3 animate-bounce">🔤</div>
            <p>单词加载中...</p>
          </div>
        ) : error ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-6xl mb-4">😢</div>
            <p className="mb-4">单词加载失败</p>
            <button
              className="px-6 py-2 rounded-2xl bg-primary-500 text-white font-bold bubble-btn"
              onClick={() => {
                setLoading(true)
                learningApi.getWords({ unit: progress?.unitNumber })
                  .then(ws => { setWords(ws); setError(false) })
                  .catch(() => setError(true))
                  .finally(() => setLoading(false))
              }}
            >
              再试一次
            </button>
          </div>
        ) : (
          <>
            {todaysWords.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <div className="text-6xl mb-4">🎉</div>
                <p>今天没有新单词，休息一下吧！</p>
              </div>
            )}
            {todaysWords.map(word => (
              <WordDetailCard key={word.id} word={word} onPlay={handlePlay} />
            ))}

            {/* 扩展词汇 */}
            {extWords.length > 0 && (
              <div className="mt-6">
                <button
                  className="w-full py-3 rounded-3xl bg-yellow-100 border-2 border-yellow-300 text-yellow-700 font-bold bubble-btn"
                  onClick={() => setShowExtended(v => !v)}
                >
                  {showExtended ? '收起扩展词汇 ▲' : '🎁 查看扩展词汇'}
                </button>
                {showExtended && (
                  <div className="mt-4">
                    {extWords.map(word => (
                      <WordDetailCard key={word.id} word={word} onPlay={handlePlay} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </KidLayout>
  )
}
