import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F8F8F6] text-[#141413] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-white border border-[#E2E2DC] rounded-sm p-8 text-center space-y-4">
            <h1 className="font-display text-2xl font-bold text-[#141413]">
              حدث خطأ غير متوقع
            </h1>
            <p className="text-sm text-[#5F5F59] leading-relaxed">
              يرجى إعادة تحميل الصفحة للمتابعة. تم حفظ بياناتك المحلية بأمان.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#141413] text-white text-sm font-medium rounded-sm hover:bg-[#2F4838] transition-colors cursor-pointer"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
