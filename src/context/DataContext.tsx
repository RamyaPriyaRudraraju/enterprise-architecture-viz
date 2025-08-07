import React, { createContext, useReducer, useContext, ReactNode, Dispatch } from 'react';
import { EntityNode, HierarchyData } from '@/types';

interface DataState {
  entities: EntityNode[];
  hierarchy: HierarchyData | null;
}

const initialState: DataState = {
  entities: [],
  hierarchy: null,
};

export type DataAction =
  | { type: 'SET_ENTITIES'; payload: EntityNode[] }
  | { type: 'SET_HIERARCHY'; payload: HierarchyData }
  | { type: 'CLEAR_DATA' };

function dataReducer(state: DataState, action: DataAction): DataState {
  switch (action.type) {
    case 'SET_ENTITIES':
      return { ...state, entities: action.payload };
    case 'SET_HIERARCHY':
      return { ...state, hierarchy: action.payload };
    case 'CLEAR_DATA':
      return initialState;
    default:
      return state;
  }
}

const DataContext = createContext<{
  state: DataState;
  dispatch: Dispatch<DataAction>;
}>({ state: initialState, dispatch: () => undefined });

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(dataReducer, initialState);
  return (
    <DataContext.Provider value={{ state, dispatch }}>
      {children}
    </DataContext.Provider>
  );
};

export const useDataContext = () => useContext(DataContext); 