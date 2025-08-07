import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { EntityNode, LayerType, DomainType, VisualizationConfig, HierarchyData, Position } from '@/types';

// Application State Interface
export interface AppState {
  // Data state
  entities: EntityNode[];
  hierarchyData: HierarchyData | null;
  selectedEntityId: string | null;
  
  // UI state
  sidebarOpen: boolean;
  uploadModalOpen: boolean;
  loading: boolean;
  error: string | null;
  
  // Filter state
  selectedLayers: LayerType[];
  selectedDomains: DomainType[];
  searchQuery: string;
  
  // View state
  currentView: ViewType;
  visualizationConfig: VisualizationConfig | null;
  
  // File upload state
  isUploading: boolean;
  uploadProgress: number;
  
  // Search navigation state
  currentMatchIndex: number;
  
  // Entity positioning state
  entityPositions: Map<string, Position>;
  isDragging: boolean;
  draggedEntityId: string | null;
}

export type ViewType = 
  | 'DASHBOARD'
  | 'ARCHITECTURE'
  | 'ANALYTICS'
  | 'LAYERS'
  | 'DOMAINS'
  | 'RELATIONSHIPS';

// Action Types
export type AppAction = 
  | { type: 'SET_ENTITIES'; payload: EntityNode[] }
  | { type: 'SET_HIERARCHY_DATA'; payload: HierarchyData }
  | { type: 'SELECT_ENTITY'; payload: string | null }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_SIDEBAR_OPEN'; payload: boolean }
  | { type: 'SET_UPLOAD_MODAL_OPEN'; payload: boolean }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_SELECTED_LAYERS'; payload: LayerType[] }
  | { type: 'SET_SELECTED_DOMAINS'; payload: DomainType[] }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_CURRENT_VIEW'; payload: ViewType }
  | { type: 'SET_VISUALIZATION_CONFIG'; payload: VisualizationConfig }
  | { type: 'SET_UPLOADING'; payload: boolean }
  | { type: 'SET_UPLOAD_PROGRESS'; payload: number }
  | { type: 'NAVIGATE_TO_NEXT_MATCH'; payload: null }
  | { type: 'SET_CURRENT_MATCH_INDEX'; payload: number }
  | { type: 'CLEAR_FILTERS' }
  | { type: 'RESET_STATE' }
  | { type: 'SET_ENTITY_POSITION'; payload: { entityId: string; position: Position } }
  | { type: 'SET_ENTITY_POSITIONS'; payload: Map<string, Position> }
  | { type: 'START_DRAG'; payload: string }
  | { type: 'STOP_DRAG' }
  | { type: 'SAVE_LAYOUT' }
  | { type: 'LOAD_LAYOUT' }
  | { type: 'RESET_LAYOUT' }
  | { type: 'RESET_LAYOUT_FOR_NEW_DATA'; payload: EntityNode[] };

// Initial State
const initialState: AppState = {
  entities: [],
  hierarchyData: null,
  selectedEntityId: null,
  sidebarOpen: true,
  uploadModalOpen: false,
  loading: false,
  error: null,
  selectedLayers: Object.values(LayerType),
  selectedDomains: Object.values(DomainType),
  searchQuery: '',
  currentView: 'DASHBOARD',
  visualizationConfig: null,
  isUploading: false,
  uploadProgress: 0,
  currentMatchIndex: 0,
  entityPositions: new Map(),
  isDragging: false,
  draggedEntityId: null,
};

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_ENTITIES':
      return { ...state, entities: action.payload };
    
    case 'SET_HIERARCHY_DATA':
      return { ...state, hierarchyData: action.payload };
    
    case 'SELECT_ENTITY':
      return { ...state, selectedEntityId: action.payload };
    
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };
    
    case 'SET_SIDEBAR_OPEN':
      return { ...state, sidebarOpen: action.payload };
    
    case 'SET_UPLOAD_MODAL_OPEN':
      return { ...state, uploadModalOpen: action.payload };
    
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'SET_SELECTED_LAYERS':
      return { ...state, selectedLayers: action.payload };
    
    case 'SET_SELECTED_DOMAINS':
      return { ...state, selectedDomains: action.payload };
    
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };
    
    case 'SET_CURRENT_VIEW':
      return { ...state, currentView: action.payload };
    
    case 'SET_VISUALIZATION_CONFIG':
      return { ...state, visualizationConfig: action.payload };
    
    case 'SET_UPLOADING':
      return { ...state, isUploading: action.payload };
    
    case 'SET_UPLOAD_PROGRESS':
      return { ...state, uploadProgress: action.payload };
    
    case 'NAVIGATE_TO_NEXT_MATCH':
      return { ...state, currentMatchIndex: state.currentMatchIndex + 1 };
    
    case 'SET_CURRENT_MATCH_INDEX':
      return { ...state, currentMatchIndex: action.payload };
    
    case 'SET_ENTITY_POSITION':
      const newPositions = new Map(state.entityPositions);
      newPositions.set(action.payload.entityId, action.payload.position);
      return { ...state, entityPositions: newPositions };
    
    case 'SET_ENTITY_POSITIONS':
      return { ...state, entityPositions: action.payload };
    
    case 'START_DRAG':
      return { ...state, isDragging: true, draggedEntityId: action.payload };
    
    case 'STOP_DRAG':
      return { ...state, isDragging: false, draggedEntityId: null };
    
    case 'SAVE_LAYOUT':
      try {
        const layoutData = {
          entityPositions: Object.fromEntries(state.entityPositions),
          timestamp: Date.now()
        };
        localStorage.setItem('erdLayout', JSON.stringify(layoutData));
        console.log('Layout saved to localStorage');
      } catch (error) {
        console.error('Failed to save layout:', error);
      }
      return state;
    
    case 'LOAD_LAYOUT':
      try {
        const savedLayout = localStorage.getItem('erdLayout');
        if (savedLayout) {
          const layoutData = JSON.parse(savedLayout);
          console.log('📥 Loading saved layout from localStorage...');
          
          // Validate the loaded data
          if (layoutData && layoutData.entityPositions && typeof layoutData.entityPositions === 'object') {
            const positions = new Map<string, Position>();
            let validPositionsCount = 0;
            
            Object.entries(layoutData.entityPositions).forEach(([key, value]) => {
              if (value && typeof value === 'object' && 'x' in value && 'y' in value) {
                const position = value as Position;
                if (typeof position.x === 'number' && typeof position.y === 'number') {
                  positions.set(key, position);
                  validPositionsCount++;
                }
              }
            });
            
            console.log('✅ Loaded', validPositionsCount, 'valid positions from localStorage');
            return { ...state, entityPositions: positions };
          } else {
            console.log('⚠️ Invalid layout data in localStorage, clearing...');
            localStorage.removeItem('erdLayout');
          }
        } else {
          console.log('📭 No saved layout found in localStorage');
        }
      } catch (error) {
        console.error('❌ Failed to load layout from localStorage:', error);
        // Clear corrupted data
        localStorage.removeItem('erdLayout');
      }
      return state;
    
    case 'RESET_LAYOUT':
      localStorage.removeItem('erdLayout');
      return { ...state, entityPositions: new Map() };
    
    case 'RESET_LAYOUT_FOR_NEW_DATA':
      console.log('🔄 Resetting layout for new data with', action.payload.length, 'entities');
      localStorage.removeItem('erdLayout');
      // Clear all existing positions and set new entities
      return { 
        ...state, 
        entities: action.payload,
        entityPositions: new Map(),
        selectedEntityId: null,
        isDragging: false,
        draggedEntityId: null
      };
    
    case 'CLEAR_FILTERS':
      return {
        ...state,
        selectedLayers: Object.values(LayerType),
        selectedDomains: Object.values(DomainType),
        searchQuery: '',
      };
    
    case 'RESET_STATE':
      return initialState;
    
    default:
      return state;
  }
}

// Context
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider
interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Clear any existing sample data from localStorage to ensure clean start
  React.useEffect(() => {
    try {
      localStorage.removeItem('sampleEntities');
      console.log('Cleared sample entities from localStorage for clean start');
    } catch (error) {
      console.error('Failed to clear sample entities from localStorage:', error);
    }
  }, []);

  // Load saved layout on app startup
  React.useEffect(() => {
    dispatch({ type: 'LOAD_LAYOUT' });
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

// Hook
export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}; 