import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KidLayout } from '@/components/layout/KidLayout'
import { learningApi } from '@/api/learning'
import { useChildStore } from '@/store/childStore'
import { getUnitProgress } from '@/store/unitStore'
import type { Word } from '@/types'
import { playAudio } from '@/utils/audio'
import { mulberry32, seededShuffle } from '@/utils/random'

const WORD_COUNT = 5

interface Tile {
  id: number
  letter: string
}

/** 拼读游戏：看图听音，把字母瓦片按顺序拼出单词 */
export default function SpellingGamePage() {
  const navigate = useNavigate()
  const activeChild = useChildStore(s => s.activeChild)
  const [pool, setPool] = useState<Word[]>([])
  const [loading, setLoading] = useState(true)

  const [wordIdx, setWordIdx] = useState(0)
  const [filled, setFilled] = useState(0)
  const [usedTiles, setUsedTiles] = useState<Set<number>>(new Set())
  const [wrongTile, setWrongTile] = useState<number | null>(null)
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

  // 每 2 天自动换一组：种子 = floor(当天 / 2)
  const words = useMemo(() => {
    const core = pool.filter(w => !w.isExtension)
    const source = core.length >= WORD_COUNT ? core : pool
    const epochDay = Math.floor(Date.now() / 86400000)
    const seed = Math.floor(epochDay / 2)
    const rand = mulberry32(seed)
    return seededShuffle(source, rand).slice(0, WORD_COUNT)
  }, [pool])

  const word = words[wordIdx]
  const letters = useMemo(() => word ? word.word.toLowerCase().split('') : [], [word])

  // 每个词的字母瓦片（seeded，保证同一天同组瓦片顺序稳定）
  const tiles = useMemo(() => {
    if (!word) return [] as Tile[]
    const epochDay = Math.floor(Date.now() / 86400000)
    const rand = mulberry32(epochDay + wordIdx * 97)
    return seededShuffle(
      word.word.toLowerCase().split('').map((letter, i) => ({ id: i, letter })),
      rand,
    )
  }, [word, wordIdx])

  // 进入新词自动播语音
  useEffect(() => {
    if (word) void playAudio(word.audioUrl)
  }, [wordIdx, words.length]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleTile = (tile: Tile) => {
    if (usedTiles.has(tile.id)) return
    if (tile.letter === letters[filled]) {
      const nextFilled = filled + 1
      setUsedTiles(prev => new Set([...prev, tile.id]))
      setFilled(nextFilled)
      if (nextFilled === letters.length) {
        // 拼对了，读一遍单词后进入下一词
        void playAudio(word.audioUrl)
        window.setTimeout(() => {
          if (wordIdx + 1 >= words.length) {
            setFinished(true)
          } else {
            setWordIdx(i => i + 1)
            setFilled(0)
            setUsedTiles(new Set())
          }
        }, 1200)
      }
    } else {
      // 错字抖动
      setWrongTile(tile.id)
      window.setTimeout(() => setWrongTile(null), 500)
    }
  }

  const restart = () => {
    setWordIdx(0)
    setFilled(0)
    setUsedTiles(new Set())
    setFinished(false)
  }

  if (loading) {
    return (
      <KidLayout title="拼读游戏" showProgress>
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-3 animate-bounce">🧩</div>
          <p>游戏加载中...</p>
        </div>
      </KidLayout>
    )
  }

  if (words.length === 0) {
    return (
      <KidLayout title="拼读游戏" showProgress>
        <div className="text-center py-20 text-gray-400">
          <div className="text-6xl mb-4">🧩</div>
          <p>暂无单词，先去学单词吧！</p>
        </div>
      </KidLayout>
    )
  }

  if (finished) {
    return (
      <KidLayout title="拼读游戏" showProgress>
        <div className="text-center py-10">
          <div className="text-8xl mb-4 star-animation">🌟</div>
          <p className="text-2xl font-black text-gray-800 mb-2">太棒了！</p>
          <p className="text-gray-500 mb-8">你完成了 {words.length} 个单词的拼读！</p>
          <div className="flex gap-4 justify-center">
            <button className="px-8 py-3 rounded-3xl bg-primary-500 text-white font-bold bubble-btn" onClick={restart}>
              🔁 再拼一次
            </button>
            <button className="px-8 py-3 rounded-3xl bg-secondary-500 text-white font-bold bubble-btn" onClick={() => navigate('/home')}>
              🏠 回到首页
            </button>
          </div>
        </div>
      </KidLayout>
    )
  }

  if (!word) return null

  const wordDone = filled === letters.length

  return (
    <KidLayout title="拼读游戏" showProgress>
      <div className="p-4">
        {/* 进度点 */}
        <div className="flex items-center justify-center gap-2 mb-4">
          {words.map((_, i) => (
            <span key={i} className={`text-2xl ${i < wordIdx ? '⭐' : i === wordIdx ? '👉' : '·'}`}>
              {i < wordIdx ? '⭐' : i === wordIdx ? '🔸' : '⚪'}
            </span>
          ))}
        </div>

        {/* 图 + 语音 */}
        <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-md p-6 mb-4 text-center">
          {word.imageUrl
            ? <img src={word.imageUrl} alt={word.word} className="mx-auto h-32 w-32 mb-3" />
            : <div className="text-6xl mb-3">🔤</div>}
          <button
            className="px-6 py-2 rounded-2xl bg-secondary-500 text-white font-bold bubble-btn"
            onClick={() => void playAudio(word.audioUrl)}
          >
            🔊 听一听
          </button>
        </div>

        {/* 答题槽位 */}
        <div className="flex justify-center gap-2 mb-6">
          {letters.map((letter, i) => (
            <div
              key={i}
              className={`w-11 h-12 rounded-xl border-2 flex items-center justify-center text-2xl font-black ${
                i < filled
                  ? 'bg-green-100 border-green-400 text-green-700'
                  : 'bg-gray-50 border-gray-200'
              }`}
            >
              {i < filled ? letter : ''}
            </div>
          ))}
        </div>

        {/* 字母瓦片 */}
        {!wordDone && (
          <div className="flex justify-center gap-2 flex-wrap">
            {tiles.map(tile => (
              <button
                key={tile.id}
                onClick={() => handleTile(tile)}
                className={`w-12 h-12 rounded-xl text-2xl font-black shadow-md bubble-btn border-2 ${
                  usedTiles.has(tile.id)
                    ? 'bg-gray-100 border-gray-200 text-gray-300 opacity-50'
                    : wrongTile === tile.id
                      ? 'bg-red-100 border-red-400 text-red-600 animate-wiggle'
                      : 'bg-primary-500 text-white border-primary-600'
                }`}
              >
                {tile.letter}
              </button>
            ))}
          </div>
        )}

        {wordDone && (
          <p className="text-center text-2xl font-black text-green-600 star-animation">
            ✅ {word.word} 拼对啦！
          </p>
        )}
      </div>
    </KidLayout>
  )
}
