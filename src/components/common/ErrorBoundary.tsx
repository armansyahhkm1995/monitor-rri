import { Component, type ErrorInfo, type ReactNode } from 'react'
import { ErrorState } from './ErrorState'

interface State {
  error: Error | null
}

/** Menangkap galat saat menggambar halaman agar layar tidak kosong; data tersimpan tidak disentuh. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Galat tampilan:', error, info.componentStack)
  }

  render() {
    if (this.state.error) return <ErrorState code={500} detail={this.state.error.message} />
    return this.props.children
  }
}
