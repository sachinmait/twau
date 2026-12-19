import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Intentionally keep errors local; zero external telemetry or logging.
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="main-content" id="main-content">
          <div className="card stack-md" role="alert">
            <h1>Something went off the trail</h1>
            <p>
              CT Quest hit an unexpected error while drawing this page. Your browser data was not
              sent anywhere.
            </p>
            <div>
              <a
                href="#/"
                className="btn btn-primary"
                onClick={() => this.setState({ hasError: false })}
              >
                Return to Quest Trail
              </a>
            </div>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
