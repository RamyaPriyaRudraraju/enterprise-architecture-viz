import React, { createContext, useReducer, useContext, ReactNode, Dispatch } from 'react';
import { LayerType, DomainType } from '@/types';

interface ViewState {
  currentView: string;
  selectedLayers: LayerType[];
  selectedDomains: DomainType[];
  selectedEntities: string[];
  searchQuery: string;
}

const initialState: ViewState = {
  currentView: 'dashboard',
  selectedLayers: [],
  selectedDomains: [],
  selectedEntities: [],
  searchQuery: '',
};

export type ViewAction =
  | { type: 'SET_VIEW'; payload: string }
  | { type: 'SET_LAYERS'; payload: LayerType[] }
  | { type: 'SET_DOMAINS'; payload: DomainType[] }
  | { type: 'SET_SELECTED_ENTITIES'; payload: string[] }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'CLEAR_SELECTION' };

function viewReducer(state: ViewState, action: ViewAction): ViewState {
  switch (action.type) {
    case 'SET_VIEW':
      return { ...state, currentView: action.payload };
    case 'SET_LAYERS':
      return { ...state, selectedLayers: action.payload };
    case 'SET_DOMAINS':
      return { ...state, selectedDomains: action.payload };
    case 'SET_SELECTED_ENTITIES':
      return { ...state, selectedEntities: action.payload };
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };
    case 'CLEAR_SELECTION':
      return { ...state, selectedEntities: [] };
    default:
      return state;
  }
}

const ViewContext = createContext<{
  state: ViewState;
  dispatch: Dispatch<ViewAction>;
}>({ state: initialState, dispatch: () => undefined });

export const ViewProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(viewReducer, initialState);
  return (
    <ViewContext.Provider value={{ state, dispatch }}>
      {children}
    </ViewContext.Provider>
  );
};

export const useViewContext = () => useContext(ViewContext); 