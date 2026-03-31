import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Unhandled UI error', error, info)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="page-bg min-h-screen flex items-center justify-center px-4">
        <div className="card max-w-md w-full p-8 text-center">
          <p className="text-sm font-semibold text-red-500 mb-2">Something went wrong</p>
          <h1 className="font-heading font-bold text-2xl text-slate-900 dark:text-white mb-3">
            We hit an unexpected error.
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            Please retry this page. If the issue continues, go back to the home page and try again.
          </p>
          <div className="flex gap-3 justify-center">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => { window.location.href = '/' }}
              className="btn-secondary"
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    )
  }
}
