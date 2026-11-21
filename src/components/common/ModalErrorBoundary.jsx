/**
 * @file ModalErrorBoundary.jsx
 * Component-level React Error Boundary for modals and dialogs.
 * Catches any unexpected runtime render errors, prevents full-page white screens,
 * and allows the user to dismiss or recover gracefully.
 */

import React from 'react';
import { AlertTriangle, X, RefreshCw } from 'lucide-react';

export class ModalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Modal caught runtime render error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onClose) {
      this.props.onClose();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1E1C1A] border border-rose-300 dark:border-rose-800 rounded-2xl p-6 max-w-md w-full shadow-soft-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-serif font-bold text-base text-[#1C1917] dark:text-[#EDEBE6]">
                  {this.props.title || 'Could Not Display Dialog'}
                </h3>
                <p className="text-xs text-rose-700 dark:text-rose-300 mt-1">
                  {this.state.error?.message || 'An unexpected rendering error occurred.'}
                </p>
              </div>
            </div>

            <p className="text-[11px] text-[#6B6A72] dark:text-[#9BA3AF]">
              The dashboard is still active. You can dismiss this message and continue working.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E7E3DC] dark:border-[#2E2A27]">
              <button
                type="button"
                onClick={this.handleReset}
                className="btn-premium-accent px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Dismiss &amp; Close
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ModalErrorBoundary;
