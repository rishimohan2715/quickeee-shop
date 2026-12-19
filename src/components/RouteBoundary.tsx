import { Component, type ReactNode } from 'react'

interface State {
  failed: boolean
}

/** Catches a page that failed to load or render, and offers a reload instead of a blank screen. */
export class RouteBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="wrap page">
        <p className="notice notice--plain" role="alert">
          This page did not load. <button type="button" className="link" onClick={() => window.location.reload()}>Reload</button>
        </p>
      </div>
    )
  }
}
