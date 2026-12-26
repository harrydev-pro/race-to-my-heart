import { Component } from 'react'

// Keeps the game from going blank if 3D graphics fail to start
// (for example when the browser can't create a WebGL context).
export default class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (!this.state.error) return this.props.children
    const webgl = /WebGL/i.test(String(this.state.error?.message))
    return (
      <div className="romance-bg fixed inset-0 grid place-items-center p-6 text-center">
        <div className="max-w-sm rounded-3xl bg-white/85 p-7 shadow-xl">
          <div className="text-5xl">💔</div>
          <h1 className="font-display mt-3 text-2xl font-bold text-rose-700">Oops, a little hiccup</h1>
          <p className="mt-2 text-sm text-rose-900/75">
            {webgl
              ? 'Your browser could not start the 3D graphics. Closing other tabs or apps and reloading usually fixes it.'
              : 'Something went wrong. Reloading should fix it. Your progress is saved.'}
          </p>
          <button onClick={() => location.reload()} className="btn-primary mt-5 w-full rounded-2xl px-5 py-3 font-semibold">
            Reload ❤
          </button>
        </div>
      </div>
    )
  }
}
