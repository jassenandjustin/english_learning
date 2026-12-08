import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Child } from '@/types'
import { childrenApi } from '@/api/children'

interface ChildStore {
  children: Child[]
  activeChild: Child | null
  isLoading: boolean
  fetchChildren: () => Promise<void>
  createChild: (data: { name: string; age: number; avatar: string }) => Promise<Child>
  setActiveChild: (child: Child) => void
  updateActiveChildLevel: (level: number) => void
  addStars: (stars: number) => void
}

export const useChildStore = create<ChildStore>()(
  persist(
    (set, get) => ({
      children: [],
      activeChild: null,
      isLoading: false,

      fetchChildren: async () => {
        set({ isLoading: true })
        try {
          const children = await childrenApi.list()
          set({ children, isLoading: false })
          if (!get().activeChild && children.length > 0) {
            set({ activeChild: children[0] })
          }
        } catch {
          set({ isLoading: false })
        }
      },

      createChild: async (data) => {
        const child = await childrenApi.create(data)
        set(s => ({ children: [...s.children, child], activeChild: child }))
        return child
      },

      setActiveChild: (child) => set({ activeChild: child }),

      updateActiveChildLevel: (level) => set(s => ({
        activeChild: s.activeChild ? { ...s.activeChild, level } : null,
      })),

      addStars: (stars) => set(s => ({
        activeChild: s.activeChild ? { ...s.activeChild, totalStars: s.activeChild.totalStars + stars } : null,
      })),
    }),
    {
      name: 'elk-child',
      partialize: (s) => ({ activeChild: s.activeChild, children: s.children }),
    }
  )
)
