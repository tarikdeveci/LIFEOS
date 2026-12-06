'use client'

import { Component } from 'react'
import type { ReactNode, ErrorInfo } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback

      return (
        <div className="flex min-h-[200px] flex-col items-center justify-center rounded-2xl border border-danger/30 bg-tint-danger p-8">
          <p className="text-lg font-semibold text-danger">Bir hata oluştu</p>
          <p className="mt-1 text-sm text-danger">
            {this.state.error?.message ?? 'Beklenmeyen bir hata'}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="mt-4 rounded-lg bg-danger px-4 py-2 text-sm font-medium text-on-fill hover:bg-danger"
          >
            Tekrar Dene
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
