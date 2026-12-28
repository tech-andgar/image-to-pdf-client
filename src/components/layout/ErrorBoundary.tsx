import {
  Component,
  type ErrorInfo,
  lazy,
  type ReactNode,
  Suspense,
} from 'react';

const ErrorFallback = lazy(() =>
  import('./ErrorFallback').then((m) => ({ default: m.ErrorFallback })),
);

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log the error to console for development/monitoring
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // In a real application, you might want to send this to an error reporting service
    // like Sentry, LogRocket, or Bugsnag

    this.setState({
      error,
      errorInfo,
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      const errorText = [
        this.state.error?.toString(),
        this.state.errorInfo?.componentStack,
      ]
        .filter(Boolean)
        .join('\n');

      return (
        <Suspense fallback={<div className="min-h-screen" />}>
          <ErrorFallback
            error={this.state.error}
            errorText={errorText}
            onReset={this.handleReset}
          />
        </Suspense>
      );
    }

    return this.props.children;
  }
}
