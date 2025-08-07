import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  LucideSearch, 
  LucideX, 
  LucideHistory, 
  LucideBookmark, 
  LucideFilter,
  LucideChevronDown,
  LucideChevronUp,
  LucideStar,
  LucideStarOff
} from 'lucide-react';
import { EntityNode, DomainType, LayerType } from '@/types';

interface SearchBarProps {
  entities: EntityNode[];
  onSearch: (query: string, filters: SearchFilters) => void;
  onHighlight: (entityIds: string[]) => void;
  className?: string;
}

interface SearchFilters {
  layers: LayerType[];
  domains: DomainType[];
  hasPK: boolean | null;
  hasFK: boolean | null;
  hasRelationships: boolean | null;
}

interface SearchHistoryItem {
  id: string;
  query: string;
  filters: SearchFilters;
  timestamp: Date;
  resultCount: number;
}

interface SavedSearch {
  id: string;
  name: string;
  query: string;
  filters: SearchFilters;
  isStarred: boolean;
  createdAt: Date;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  entities,
  onSearch,
  onHighlight,
  className = ''
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showSavedSearches, setShowSavedSearches] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    layers: [],
    domains: [],
    hasPK: null,
    hasFK: null,
    hasRelationships: null
  });
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [highlightedEntities, setHighlightedEntities] = useState<string[]>([]);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fuzzy search implementation
  const fuzzySearch = useCallback((text: string, pattern: string): boolean => {
    const textLower = text.toLowerCase();
    const patternLower = pattern.toLowerCase();
    
    let patternIndex = 0;
    for (let i = 0; i < textLower.length && patternIndex < patternLower.length; i++) {
      if (textLower[i] === patternLower[patternIndex]) {
        patternIndex++;
      }
    }
    
    return patternIndex === patternLower.length;
  }, []);

  // Generate search suggestions
  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    
    const results: Array<{
      id: string;
      name: string;
      type: 'entity' | 'field' | 'domain' | 'layer';
      entityId?: string;
      fieldName?: string;
      score: number;
    }> = [];

    entities.forEach(entity => {
      // Search in entity names
      if (fuzzySearch(entity.name, query)) {
        results.push({
          id: `entity-${entity.id}`,
          name: entity.name,
          type: 'entity',
          entityId: entity.id,
          score: entity.name.toLowerCase().includes(query.toLowerCase()) ? 10 : 5
        });
      }

      // Search in entity fields
      if (entity.metadata?.properties?.fields) {
        entity.metadata.properties.fields.forEach((field: any) => {
          if (fuzzySearch(field.name, query)) {
            results.push({
              id: `field-${entity.id}-${field.name}`,
              name: `${entity.name}.${field.name}`,
              type: 'field',
              entityId: entity.id,
              fieldName: field.name,
              score: field.name.toLowerCase().includes(query.toLowerCase()) ? 8 : 4
            });
          }
        });
      }

      // Search in domains
      if (fuzzySearch(entity.domain, query)) {
        results.push({
          id: `domain-${entity.domain}`,
          name: entity.domain,
          type: 'domain',
          score: 3
        });
      }

      // Search in layers
      if (fuzzySearch(entity.layer || '', query)) {
        results.push({
          id: `layer-${entity.layer}`,
          name: entity.layer || '',
          type: 'layer',
          score: 3
        });
      }
    });

    // Sort by score and remove duplicates
    return results
      .sort((a, b) => b.score - a.score)
      .filter((item, index, self) => 
        index === self.findIndex(t => t.id === item.id)
      )
      .slice(0, 10);
  }, [query, entities, fuzzySearch]);

  // Perform search
  const performSearch = useCallback((searchQuery: string, searchFilters: SearchFilters) => {
    const matchingEntities = entities.filter(entity => {
      // Text search
      const matchesQuery = !searchQuery || 
        entity.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entity.domain.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (entity.layer && entity.layer.toLowerCase().includes(searchQuery.toLowerCase())) ||
        entity.metadata?.properties?.fields?.some((field: any) => 
          field.name.toLowerCase().includes(searchQuery.toLowerCase())
        );

      // Filter by layers
      const matchesLayer = searchFilters.layers.length === 0 || 
        (entity.layer && searchFilters.layers.includes(entity.layer));

      // Filter by domains
      const matchesDomain = searchFilters.domains.length === 0 || 
        searchFilters.domains.includes(entity.domain);

      // Filter by PK/FK
      const hasPK = entity.metadata?.properties?.fields?.some((field: any) => field.isPrimaryKey);
      const hasFK = entity.metadata?.properties?.fields?.some((field: any) => field.isForeignKey);
      const matchesPK = searchFilters.hasPK === null || hasPK === searchFilters.hasPK;
      const matchesFK = searchFilters.hasFK === null || hasFK === searchFilters.hasFK;

      return matchesQuery && matchesLayer && matchesDomain && matchesPK && matchesFK;
    });

    const entityIds = matchingEntities.map(e => e.id);
    setHighlightedEntities(entityIds);
    onHighlight(entityIds);
    onSearch(searchQuery, searchFilters);

    // Add to search history
    const historyItem: SearchHistoryItem = {
      id: Date.now().toString(),
      query: searchQuery,
      filters: searchFilters,
      timestamp: new Date(),
      resultCount: entityIds.length
    };

    setSearchHistory(prev => [historyItem, ...prev.slice(0, 9)]);
  }, [entities, onSearch, onHighlight]);

  // Handle search submission
  const handleSearch = useCallback(() => {
    if (query.trim()) {
      performSearch(query, filters);
      setIsOpen(false);
    }
  }, [query, filters, performSearch]);

  // Handle suggestion selection
  const handleSuggestionSelect = useCallback((suggestion: typeof suggestions[0]) => {
    if (suggestion.type === 'entity') {
      setQuery(suggestion.name);
      performSearch(suggestion.name, filters);
    } else if (suggestion.type === 'field') {
      setQuery(suggestion.name);
      performSearch(suggestion.name, filters);
    } else {
      setQuery(suggestion.name);
    }
    // Keep dropdown open for further filtering
    setIsOpen(true);
  }, [filters, performSearch]);

  // Save current search
  const saveSearch = useCallback((name: string) => {
    const savedSearch: SavedSearch = {
      id: Date.now().toString(),
      name,
      query,
      filters,
      isStarred: false,
      createdAt: new Date()
    };
    setSavedSearches(prev => [savedSearch, ...prev]);
  }, [query, filters]);

  // Load saved search
  const loadSavedSearch = useCallback((savedSearch: SavedSearch) => {
    setQuery(savedSearch.query);
    setFilters(savedSearch.filters);
    performSearch(savedSearch.query, savedSearch.filters);
  }, [performSearch]);

  // Toggle star for saved search
  const toggleStar = useCallback((searchId: string) => {
    setSavedSearches(prev => 
      prev.map(search => 
        search.id === searchId 
          ? { ...search, isStarred: !search.isStarred }
          : search
      )
    );
  }, []);

  // Clear highlights
  const clearHighlights = useCallback(() => {
    setHighlightedEntities([]);
    onHighlight([]);
  }, [onHighlight]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setShowHistory(false);
      setShowSavedSearches(false);
    }
  }, [handleSearch]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setShowHistory(false);
        setShowSavedSearches(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Search Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <LucideSearch className="h-5 w-5 text-gray-400" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            if (e.target.value.trim()) {
              performSearch(e.target.value, filters);
            } else {
              clearHighlights();
            }
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsOpen(true)}
          placeholder="Search entities, fields, domains..."
          className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg leading-5 bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
        />
        
        {/* Clear button */}
        {query && (
          <button
            onClick={() => {
              setQuery('');
              clearHighlights();
            }}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            <LucideX className="h-5 w-5 text-gray-400 hover:text-gray-600" />
          </button>
        )}
      </div>

      {/* Search Dropdown */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white rounded-md shadow-lg border border-gray-200 max-h-96 overflow-y-auto">
          {/* Search Suggestions */}
          {suggestions.length > 0 && (
            <div className="py-1">
              <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Suggestions
              </div>
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion.id}
                  onClick={() => handleSuggestionSelect(suggestion)}
                  className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 focus:bg-gray-100 focus:outline-none flex items-center gap-2"
                >
                  <div className={`w-2 h-2 rounded-full ${
                    suggestion.type === 'entity' ? 'bg-blue-500' :
                    suggestion.type === 'field' ? 'bg-green-500' :
                    suggestion.type === 'domain' ? 'bg-purple-500' : 'bg-orange-500'
                  }`} />
                  <span className="font-medium">{suggestion.name}</span>
                  <span className="text-gray-500 text-xs">
                    {suggestion.type}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Search History */}
          <div className="border-t border-gray-200">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 focus:bg-gray-100 focus:outline-none flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <LucideHistory className="h-4 w-4 text-gray-400" />
                <span>Search History</span>
              </div>
              {showHistory ? <LucideChevronUp className="h-4 w-4" /> : <LucideChevronDown className="h-4 w-4" />}
            </button>
            
            {showHistory && searchHistory.length > 0 && (
              <div className="border-t border-gray-100">
                {searchHistory.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setQuery(item.query);
                      setFilters(item.filters);
                      performSearch(item.query, item.filters);
                      setShowHistory(false);
                    }}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 focus:bg-gray-100 focus:outline-none flex items-center justify-between"
                  >
                    <span className="truncate">{item.query}</span>
                    <span className="text-xs text-gray-500">
                      {item.resultCount} results
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Saved Searches */}
          <div className="border-t border-gray-200">
            <button
              onClick={() => setShowSavedSearches(!showSavedSearches)}
              className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 focus:bg-gray-100 focus:outline-none flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <LucideBookmark className="h-4 w-4 text-gray-400" />
                <span>Saved Searches</span>
              </div>
              {showSavedSearches ? <LucideChevronUp className="h-4 w-4" /> : <LucideChevronDown className="h-4 w-4" />}
            </button>
            
            {showSavedSearches && (
              <div className="border-t border-gray-100">
                {savedSearches.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-gray-500">
                    No saved searches
                  </div>
                ) : (
                  savedSearches.map((search) => (
                    <div key={search.id} className="flex items-center justify-between px-3 py-2 hover:bg-gray-100">
                      <button
                        onClick={() => {
                          loadSavedSearch(search);
                          setShowSavedSearches(false);
                        }}
                        className="flex-1 text-left text-sm focus:outline-none"
                      >
                        <span className="font-medium">{search.name}</span>
                        <div className="text-xs text-gray-500">{search.query}</div>
                      </button>
                      <button
                        onClick={() => toggleStar(search.id)}
                        className="p-1 hover:bg-gray-200 rounded"
                      >
                        {search.isStarred ? (
                          <LucideStar className="h-4 w-4 text-yellow-500" />
                        ) : (
                          <LucideStarOff className="h-4 w-4 text-gray-400" />
                        )}
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Save Current Search */}
          {query.trim() && (
            <div className="border-t border-gray-200">
              <button
                onClick={() => {
                  const name = prompt('Enter a name for this search:');
                  if (name) {
                    saveSearch(name);
                    setShowSavedSearches(false);
                  }
                }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 focus:bg-gray-100 focus:outline-none flex items-center gap-2"
              >
                <LucideBookmark className="h-4 w-4 text-gray-400" />
                Save current search
              </button>
            </div>
          )}
        </div>
      )}



      {/* Search Results Summary */}
      {highlightedEntities.length > 0 && (
        <div className="mt-2 text-xs text-gray-600">
          Found {highlightedEntities.length} matching entities
        </div>
      )}
    </div>
  );
};

export default SearchBar; 