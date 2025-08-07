import React from 'react';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';

interface HistoryNavigationProps {
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
  history: string[];
  currentIndex: number;
  onJump: (index: number) => void;
  className?: string;
}

export const HistoryNavigation: React.FC<HistoryNavigationProps> = ({ canGoBack, canGoForward, onBack, onForward, history, currentIndex, onJump, className = '' }) => {
  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow p-3 ${className}`}>
      <div className="flex items-center mb-2">
        <Clock className="w-5 h-5 text-gray-500 mr-2" />
        <span className="font-semibold text-sm text-gray-800">History</span>
      </div>
      <div className="flex gap-2 mb-2">
        <button
          onClick={onBack}
          disabled={!canGoBack}
          className={`p-1 rounded bg-gray-100 ${canGoBack ? 'hover:bg-blue-100 text-blue-700' : 'text-gray-400'}`}
          title="Back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button
          onClick={onForward}
          disabled={!canGoForward}
          className={`p-1 rounded bg-gray-100 ${canGoForward ? 'hover:bg-blue-100 text-blue-700' : 'text-gray-400'}`}
          title="Forward"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
      <div className="max-h-24 overflow-y-auto">
        {history.length === 0 && <div className="text-xs text-gray-400">No history yet</div>}
        {history.map((item, idx) => (
          <button
            key={idx}
            onClick={() => onJump(idx)}
            className={`block w-full text-left px-2 py-1 text-xs rounded ${idx === currentIndex ? 'bg-blue-100 text-blue-800 font-semibold' : 'hover:bg-blue-50 text-gray-700'}`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
};

export default HistoryNavigation; 