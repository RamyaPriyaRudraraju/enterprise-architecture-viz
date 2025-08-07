import React, { createContext, useReducer, useContext, ReactNode, Dispatch } from 'react';

interface UndoRedoState<T = any> {
  past: T[];
  present: T;
  future: T[];
}

export type UndoRedoAction<T = any> =
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'SET'; payload: T };

function undoRedoReducer<T>(state: UndoRedoState<T>, action: UndoRedoAction<T>): UndoRedoState<T> {
  switch (action.type) {
    case 'UNDO':
      if (state.past.length === 0) return state;
      return {
        past: state.past.slice(0, -1),
        present: state.past[state.past.length - 1],
        future: [state.present, ...state.future],
      };
    case 'REDO':
      if (state.future.length === 0) return state;
      return {
        past: [...state.past, state.present],
        present: state.future[0],
        future: state.future.slice(1),
      };
    case 'SET':
      return {
        past: [...state.past, state.present],
        present: action.payload,
        future: [],
      };
    default:
      return state;
  }
}

const UndoRedoContext = createContext<{
  state: UndoRedoState;
  dispatch: Dispatch<UndoRedoAction>;
}>({ state: { past: [], present: null, future: [] }, dispatch: () => undefined });

export const UndoRedoProvider = <T,>({ initial, children }: { initial: T; children: ReactNode }) => {
  const [state, dispatch] = useReducer(undoRedoReducer, { past: [], present: initial, future: [] });
  return (
    <UndoRedoContext.Provider value={{ state, dispatch }}>
      {children}
    </UndoRedoContext.Provider>
  );
};

export const useUndoRedoContext = () => useContext(UndoRedoContext); 