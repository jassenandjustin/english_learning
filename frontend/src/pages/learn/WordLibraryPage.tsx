import { useEffect, useState } from 'react'
import { KidLayout } from '@/components/layout/KidLayout'
import { learningApi } from '@/api/learning'
import { useChildStore } from '@/store/childStore'
import type { Word, WordCategory } from '@/types'
import { playAudio } from '@/utils/audio'
import { WordCard } from '@/features/learning/WordCard'
import { CATEGORY_TABS } from '@/features/learning/categoryTabs'
import { UNITS } from '@/data/units'

type TabKey = number | 'ext'

/** 单词库：单元词汇 + 拓展词库 */
export default function WordLibraryPage() {
  const activeChild = useChildStore(s => s.activeChild)
  const [tab, setTab] = useState<TabKey>(1)
  const [unitWords, setUnitWords] = useState<Word[]>([])
  const [extWords, setExtWords] = useState<Word[]>([])
  const [activeCategory, setActiveCategory] = useState<WordCategory | 'all'>('all')
  const [playedIds, setPlayedIds] = useState<Set<string>>(new Set())

  // 单元词
  useEffect(() => {
    if (tab === 'ext') return
    learningApi.getWords({ unit: tab }).then(ws => setUnitWords(ws))
  }, [tab])

  // 拓展词库（懒加载一次）：只保留无单元归属的旧词
  useEffect(() => {
    if (tab !== 'ext' || extWords.length > 0) return
    learningApi.getWords({ level: (activeChild?.level || 1) as 1 | 2 | 3 })
      .then(ws => setExtWords(ws.filter(w => w.unitNumber == null)))
  }, [tab, activeChild?.level, extWords.length])

  const handlePlay = async (word: Word) => {
    setPlayedIds(prev => new Set([...prev, word.id]))
    await playAudio(word.audioUrl)
    if (activeChild?.id) learningApi.recordWordLearned(activeChild.id, word.id)
  }

  const extFiltered = activeCategory === 'all' ? extWords : extWords.filter(w => w.category === activeCategory)
  const displayWords = tab === 'ext' ? extFiltered : unitWords

  return (
    <KidLayout title="单词库" showProgress>
      <div className="p-4">
        {/* 单元 tab + 拓展词库 */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-hide">
          {UNITS.map(u => (
            <button key={u.number}
              onClick={() => setTab(u.number)}
              className={`flex-shrink-0 px-4 py-2 rounded-full font-bold text-sm transition-all bubble-btn ${
                tab === u.number ? 'bg-primary-500 text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200'
              }`}>
              <span>Unit {u.number}</span>
            </button>
          ))}
          <button
            onClick={() => setTab('ext')}
            className={`flex-shrink-0 px-4 py-2 rounded-full font-bold text-sm transition-all bubble-btn ${
              tab === 'ext' ? 'bg-primary-500 text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200'
            }`}>
            📚 拓展词库
          </button>
        </div>

        {/* 拓展词库的分类 pill */}
        {tab === 'ext' && (
          <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-hide">
            {CATEGORY_TABS.map(cat => (
              <button key={cat.key}
                onClick={() => setActiveCategory(cat.key as WordCategory | 'all')}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full font-bold text-xs transition-all bubble-btn ${
                  activeCategory === cat.key ? 'bg-secondary-500 text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200'
                }`}>
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>
        )}

        <p className="text-center text-gray-500 text-sm mb-4">
          {tab === 'ext' ? '👆 点击卡片，听单词发音' : `共 ${displayWords.length} 个单词，👆 点击卡片听发音`}
        </p>

        <div className="grid grid-cols-2 gap-4">
          {displayWords.map(word => (
            <WordCard key={word.id} word={word}
              played={playedIds.has(word.id)}
              onPlay={() => handlePlay(word)} />
          ))}
        </div>

        {displayWords.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <div className="text-6xl mb-4">🔍</div>
            <p>暂无单词</p>
          </div>
        )}
      </div>
    </KidLayout>
  )
}
