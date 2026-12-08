import type { Word } from '@/types'
import { cn } from '@/utils/cn'
import { CATEGORY_ICON } from '@/features/learning/categoryTabs'
import { DK_WORD_EMOJI } from '@/data/dkData'

const WORD_EMOJI: Record<string, string> = {
  // animals
  cat: '🐱', dog: '🐶', pig: '🐷', bird: '🐦', fish: '🐟',
  duck: '🦆', cow: '🐄', hen: '🐔', fox: '🦊', bear: '🐻',
  elephant: '🐘', lion: '🦁', tiger: '🐯', monkey: '🐒', rabbit: '🐰',
  frog: '🐸', snake: '🐍', horse: '🐴', sheep: '🐑', goat: '🐐',
  kangaroo: '🦘', penguin: '🐧', giraffe: '🦒', dolphin: '🐬',
  butterfly: '🦋', spider: '🕷️', dinosaur: '🦕', deer: '🦌', owl: '🦉',
  // colors
  red: '🔴', blue: '🔵', yellow: '💛', green: '💚', pink: '💗',
  black: '⚫', white: '⚪', gray: '⬜', brown: '🟫', gold: '🟨',
  purple: '🟣', silver: '🔘',
  // food
  apple: '🍎', banana: '🍌', cake: '🎂', milk: '🥛', egg: '🥚',
  bread: '🍞', rice: '🍚', cookie: '🍪', pear: '🍐', strawberry: '🍓',
  orange: '🍊', grape: '🍇', watermelon: '🍉', cheese: '🧀', soup: '🍲', candy: '🍬',
  carrot: '🥕', corn: '🌽',
  sandwich: '🥪', hamburger: '🍔', 'ice cream': '🍦', juice: '🧃', tea: '🍵', noodle: '🍜',
  tomato: '🍅', chocolate: '🍫',
  // body
  eye: '👁️', nose: '👃', hand: '✋', ear: '👂', mouth: '👄', foot: '🦶',
  head: '🙂', face: '😀',
  leg: '🦵', finger: '👆', tooth: '🦷', knee: '🦵', arm: '💪',
  neck: '👤', elbow: '💪',
  shoulder: '🤷', hair: '💇', tongue: '👅', stomach: '🤰',
  thumb: '👍', nail: '💅',
  // family
  mom: '👩', dad: '👨', baby: '👶', sister: '👧', brother: '👦',
  grandma: '👵', grandpa: '👴', uncle: '🧑', aunt: '👩', cousin: '🧒',
  family: '👨‍👩‍👧‍👦', niece: '👧', nephew: '👦', parents: '👨‍👩‍👦',
  // numbers
  zero: '0️⃣', one: '1️⃣', two: '2️⃣', three: '3️⃣', four: '4️⃣', five: '5️⃣',
  six: '6️⃣', seven: '7️⃣', eight: '8️⃣', nine: '9️⃣', ten: '🔟',
  // shapes
  circle: '⭕', square: '⬜', star: '⭐', heart: '❤️', triangle: '🔺',
  oval: '🥚', diamond: '💎', rectangle: '▭', cone: '🔻', cube: '🎲',
  sphere: '🔮', cylinder: '🥫',
  // clothes
  hat: '🧢', shirt: '👕', shoe: '👟', sock: '🧦', shorts: '🩳',
  dress: '👗', pants: '👖', cap: '🧢', scarf: '🧣', skirt: '👚', 't-shirt': '🎽',
  jacket: '🧥', gloves: '🧤', boots: '🥾', tie: '👔', belt: '🔗',
}

interface WordCardProps {
  word: Word
  played?: boolean
  onPlay: () => void
}

export function WordCard({ word, played, onPlay }: WordCardProps) {
  return (
    <button
      onClick={onPlay}
      className={cn(
        'rounded-4xl p-6 text-center transition-all shadow-md bubble-btn w-full',
        played ? 'bg-primary-50 border-2 border-primary-300' : 'bg-white border-2 border-gray-100'
      )}
    >
      {word.imageUrl
        ? <img src={word.imageUrl} alt={word.word} className="mx-auto h-16 w-16 mb-3" />
        : <div className="text-6xl mb-3">
          {WORD_EMOJI[word.word.toLowerCase()]
            || DK_WORD_EMOJI[word.word.toLowerCase()]
            || CATEGORY_ICON[word.category]
            || '📝'}
        </div>}
      <p className="text-2xl font-black text-gray-800">{word.word}</p>
      <p className="text-gray-400 text-sm mt-1">{word.phonetic}</p>
      <p className="text-secondary-600 font-bold mt-2">{word.translation}</p>
      <div className="mt-3 text-3xl">{played ? '🔊' : '▶️'}</div>
    </button>
  )
}
