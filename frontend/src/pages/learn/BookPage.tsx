import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { KidLayout } from '@/components/layout/KidLayout'
import { learningApi } from '@/api/learning'
import { MOCK_BOOKS } from '@/utils/mockData'
import type { Book } from '@/types'
import { playAudio } from '@/utils/audio'
import { Button } from '@/components/ui/Button'

const PAGE_EMOJIS = ['🏠', '🌳', '🌟', '❤️', '🌈', '🎉', '🌙', '🦋']

export default function BookPage() {
  const { bookId } = useParams<{ bookId: string }>()
  const navigate = useNavigate()
  const [book, setBook] = useState<Book | null>(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showTranslation, setShowTranslation] = useState(false)
  const [completedPages, setCompletedPages] = useState<Set<number>>(new Set())
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    if (bookId) {
      learningApi.getBook(bookId).then(b => {
        if (b) setBook(b)
        else setBook(MOCK_BOOKS[0])
      })
    }
  }, [bookId])

  if (!book) return (
    <KidLayout title="绘本点读">
      <div className="flex items-center justify-center h-64 text-7xl animate-bounce">📖</div>
    </KidLayout>
  )

  const page = book.pages[currentPage]
  const isLastPage = currentPage === book.pages.length - 1

  const handlePlayPage = async () => {
    setIsPlaying(true)
    await playAudio(page.audioUrl)
    setIsPlaying(false)
    setCompletedPages(prev => new Set([...prev, currentPage]))
  }

  const handleNext = () => {
    if (!isLastPage) { setCurrentPage(p => p + 1); setShowTranslation(false) }
    else setFinished(true)
  }

  if (finished) return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-100 to-orange-50 flex flex-col items-center justify-center p-8 text-center">
      <div className="text-8xl mb-6 star-animation">🎉</div>
      <h2 className="text-3xl font-black text-gray-800 mb-4">读完了！</h2>
      <p className="text-gray-500 text-lg mb-8">你真棒！今天读完了《{book.title}》</p>
      <div className="flex justify-center gap-2 mb-8">
        {Array.from({ length: 3 }).map((_, i) => (
          <span key={i} className="text-5xl star-animation" style={{ animationDelay: `${i * 0.2}s` }}>⭐</span>
        ))}
      </div>
      <Button size="xl" onClick={() => navigate('/home')}>回到首页</Button>
    </div>
  )

  return (
    <KidLayout title={book.title} showProgress>
      <div className="flex flex-col" style={{ minHeight: 'calc(100vh - 64px)' }}>
        {/* Page dots */}
        <div className="flex justify-center gap-2 py-3 px-4">
          {book.pages.map((_, idx) => (
            <button key={idx} onClick={() => { setCurrentPage(idx); setShowTranslation(false) }}
              className={`transition-all rounded-full ${
                idx === currentPage ? 'w-6 h-3 bg-primary-500' :
                completedPages.has(idx) ? 'w-3 h-3 bg-secondary-400' : 'w-3 h-3 bg-gray-300'
              }`} />
          ))}
        </div>

        {/* Book content */}
        <div className="flex-1 mx-4 mb-4">
          <div className="bg-white rounded-4xl shadow-xl overflow-hidden flex flex-col h-full">
            {/* Illustration area */}
            <div className="flex-1 bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center overflow-hidden"
              style={{ minHeight: '220px' }}>
              {page.imageUrl
                ? <img src={page.imageUrl} alt="" className="w-full h-full object-cover" />
                : <span className="text-[120px]">{PAGE_EMOJIS[currentPage % PAGE_EMOJIS.length]}</span>}
            </div>

            {/* Text area */}
            <div className="p-6">
              <button onClick={handlePlayPage} className="w-full text-left mb-4">
                <p className={`text-2xl font-black text-center transition-colors ${isPlaying ? 'text-primary-500' : 'text-gray-800'}`}>
                  {page.text}
                </p>
              </button>

              <div className="flex gap-2 justify-center mb-3">
                <button onClick={handlePlayPage} disabled={isPlaying}
                  className={`flex items-center gap-2 px-6 py-3 rounded-3xl font-bold text-lg bubble-btn transition-all ${
                    isPlaying ? 'bg-primary-100 text-primary-400' : 'bg-primary-500 text-white shadow-md'
                  }`}>
                  {isPlaying ? '🔊 播放中...' : '🔊 听一听'}
                </button>
                <button onClick={() => setShowTranslation(!showTranslation)}
                  className="px-4 py-3 rounded-3xl bg-gray-100 text-gray-600 font-bold bubble-btn">
                  {showTranslation ? '隐藏' : '翻译'}
                </button>
              </div>

              {showTranslation && (
                <p className="text-center text-gray-500 text-lg">{page.translation}</p>
              )}
            </div>
          </div>
        </div>

        {/* Nav buttons */}
        <div className="flex gap-4 px-4 pb-6">
          <Button variant="ghost" size="lg" className="flex-1" onClick={() => { setCurrentPage(p => Math.max(0, p - 1)); setShowTranslation(false) }}
            disabled={currentPage === 0}>
            ← 上一页
          </Button>
          <Button size="lg" className="flex-1" onClick={handleNext} variant={isLastPage ? 'secondary' : 'primary'}>
            {isLastPage ? '🎉 读完啦！' : '下一页 →'}
          </Button>
        </div>
      </div>
    </KidLayout>
  )
}
