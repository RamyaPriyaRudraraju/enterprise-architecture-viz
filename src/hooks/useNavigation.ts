import { useState, useCallback } from 'react';

export const useNavigation = <T,>(initial: T) => {
  const [history, setHistory] = useState<T[]>([initial]);
  const [current, setCurrent] = useState(0);

  const goBack = useCallback(() => {
    setCurrent(c => (c > 0 ? c - 1 : c));
  }, []);
  const goForward = useCallback(() => {
    setCurrent(c => (c < history.length - 1 ? c + 1 : c));
  }, [history.length]);
  const jumpTo = useCallback((idx: number) => {
    if (idx >= 0 && idx < history.length) setCurrent(idx);
  }, [history.length]);
  const push = useCallback((item: T) => {
    setHistory(h => [...h.slice(0, current + 1), item]);
    setCurrent(c => c + 1);
  }, [current]);

  return {
    history,
    currentIndex: current,
    currentItem: history[current],
    goBack,
    goForward,
    jumpTo,
    push,
    canGoBack: current > 0,
    canGoForward: current < history.length - 1,
  };
};

export default useNavigation; 