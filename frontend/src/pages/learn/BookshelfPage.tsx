import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { KidLayout } from '@/components/layout/KidLayout'
import { learningApi } from '@/api/learning'
import { useChildStore } from '@/store/childStore'
import type { Book } from '@/types'

const BOOK_EMOJIS = ['📖', '👨‍👩‍👧', '🐈', '🎨', '👶', '🔢', '🍞', '🔊', '🦁', '👕', '☁️', '🍔']

export default function BookshelfPage() {
  const navigate = useNavigate()
  const activeChild = useChildStore(s => s.activeChild)
  const [books, setBooks] = useState<Book[]>([])
  const [readIds, setReadIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    learningApi.getBooks().then(setBooks)
  }, [])

  const handleOpenBook = (book: Book) => {
    setReadIds(prev => new Set([...prev, book.id]))
    navigate(`/learn/book/${book.id}`)
  }

  const levelBooks = activeChild?.level
    ? books.filter(b => b.level <= (activeChild.level || 1))
    : books

  // 单元绘本（倒序，本周单元排前）+ 其他绘本
  const unitBooks = levelBooks
    .filter(b => b.unitNumber != null)
    .sort((a, b) => (b.unitNumber! - a.unitNumber!))
  const otherBooks = levelBooks.filter(b => b.unitNumber == null)

  const renderCard = (book: Book, idx: number) => (
    <button
      key={book.id}
      onClick={() => handleOpenBook(book)}
      className="bg-white rounded-4xl overflow-hidden shadow-md bubble-btn hover:shadow-xl transition-all text-left"
    >
      {/* Cover */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 h-28 flex items-center justify-center text-5xl relative overflow-hidden">
        {book.coverUrl
          ? <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
          : BOOK_EMOJIS[idx % BOOK_EMOJIS.length]}
        {readIds.has(book.id) && (
          <span className="absolute top-2 right-2 text-2xl">✅</span>
        )}
        {book.unitNumber != null ? (
          <span className="absolute top-2 left-2 text-xs font-black text-white bg-secondary-500 px-2 py-0.5 rounded-full shadow">
            Unit {book.unitNumber}
          </span>
        ) : (
          <span className="absolute bottom-1 right-2 text-xs font-bold text-purple-300 bg-white/70 px-2 py-0.5 rounded-full">
            L{book.level}
          </span>
        )}
      </div>
      {/* Info */}
      <div className="p-3">
        <p className="font-black text-gray-800 text-sm">{book.title}</p>
        <p className="text-gray-400 text-xs">{book.totalPages} 页</p>
        <p className="text-secondary-500 text-xs mt-0.5">{book.description}</p>
      </div>
    </button>
  )

  return (
    <KidLayout title="绘本书架" showProgress>
      <div className="p-4">
          {/* Stats */}
          <div className="bg-gradient-to-r from-purple-400 to-pink-400 text-white rounded-3xl p-4 mb-5 flex justify-around">
            <div className="text-center">
              <p className="text-2xl font-black">{levelBooks.length}</p>
              <p className="text-xs opacity-80">可读绘本</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-black">{readIds.size}</p>
              <p className="text-xs opacity-80">已翻阅</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-black">⭐{readIds.size * 3}</p>
              <p className="text-xs opacity-80">可获星星</p>
            </div>
          </div>

          {/* 单元绘本 */}
          {unitBooks.length > 0 && (
            <div className="mb-6">
              <p className="font-black text-gray-700 mb-3">📖 本周绘本</p>
              <div className="grid grid-cols-2 gap-4">
                {unitBooks.map((book, idx) => renderCard(book, idx))}
              </div>
            </div>
          )}

          {/* 其他绘本 */}
          {otherBooks.length > 0 && (
            <div>
              <p className="font-black text-gray-700 mb-3">📚 更多绘本</p>
              <div className="grid grid-cols-2 gap-4">
                {otherBooks.map((book, idx) => renderCard(book, idx))}
              </div>
            </div>
          )}

          {levelBooks.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <div className="text-6xl mb-4">📚</div>
              <p>暂无绘本</p>
            </div>
          )}
      </div>
    </KidLayout>
  )
}
