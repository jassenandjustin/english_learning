import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

/** 全局错误边界：渲染异常时显示友好提示，避免整页白屏 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  handleReset = () => {
    this.setState({ error: null })
  }

  handleClearStorage = () => {
    try {
      localStorage.clear()
      sessionStorage.clear()
    } catch {
      // ignore
    }
    window.location.href = '/'
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div className="min-h-screen bg-gradient-to-b from-yellow-100 to-orange-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="text-7xl mb-4">😵</div>
        <h1 className="text-2xl font-black text-gray-800 mb-2">哎呀，出了点小问题</h1>
        <p className="text-gray-500 mb-6 max-w-sm">
          页面加载时遇到了错误。可以重试，或清除本地缓存后重新开始。
        </p>

        <details className="mb-6 w-full max-w-md text-left">
          <summary className="cursor-pointer text-sm font-bold text-gray-500">查看错误详情</summary>
          <pre className="mt-2 p-3 bg-white rounded-2xl text-xs text-red-600 overflow-auto max-h-40 whitespace-pre-wrap">
            {this.state.error.message}
          </pre>
        </details>

        <div className="flex gap-3">
          <button
            onClick={this.handleReset}
            className="px-6 py-3 rounded-2xl bg-primary-500 text-white font-bold bubble-btn"
          >
            🔁 重试
          </button>
          <button
            onClick={this.handleClearStorage}
            className="px-6 py-3 rounded-2xl bg-white border-2 border-gray-200 text-gray-600 font-bold bubble-btn"
          >
            🧹 清除缓存
          </button>
        </div>
      </div>
    )
  }
}
