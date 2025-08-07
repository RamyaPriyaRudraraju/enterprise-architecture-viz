import React, { useState, useCallback, useMemo } from 'react';
import { 
  LucideFilter, 
  LucidePlus, 
  LucideX, 
  LucideSave, 
  LucideBookmark,
  LucideChevronDown,
  LucideChevronUp,
  LucideStar,
  LucideStarOff,
  LucideTrash2,
  LucideSettings,
  LucideLayers,
  LucideBuilding,
  LucideKey,
  LucideExternalLink
} from 'lucide-react';
import { EntityNode, DomainType, LayerType } from '@/types';

export interface FilterCondition {
  id: string;
  field: 'name' | 'domain' | 'layer' | 'hasPK' | 'hasFK' | 'hasRelationships';
  operator: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'notEquals' | 'notContains';
  value: string | boolean | LayerType | DomainType;
  enabled: boolean;
}

export interface FilterGroup {
  id: string;
  name: string;
  conditions: FilterCondition[];
  operator: 'AND' | 'OR';
  enabled: boolean;
}

export interface FilterPreset {
  id: string;
  name: string;
  description: string;
  groups: FilterGroup[];
  isStarred: boolean;
  createdAt: Date;
}

interface AdvancedFiltersProps {
  entities: EntityNode[];
  onFiltersChange: (groups: FilterGroup[]) => void;
  className?: string;
}

export const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({
  entities,
  onFiltersChange,
  className = ''
}) => {
  const [filterGroups, setFilterGroups] = useState<FilterGroup[]>([
    {
      id: 'group-1',
      name: 'Main Filters',
      conditions: [
        {
          id: 'condition-1',
          field: 'name',
          operator: 'contains',
          value: '',
          enabled: true
        }
      ],
      operator: 'AND',
      enabled: true
    }
  ]);
  
  const [savedPresets, setSavedPresets] = useState<FilterPreset[]>([
    {
      id: 'preset-1',
      name: 'Strategic Entities',
      description: 'All strategic level entities',
      groups: [
        {
          id: 'preset-group-1',
          name: 'Strategic Filter',
          conditions: [
            {
              id: 'preset-condition-1',
              field: 'layer',
              operator: 'equals',
              value: LayerType.STRATEGIC,
              enabled: true
            }
          ],
          operator: 'AND',
          enabled: true
        }
      ],
      isStarred: true,
      createdAt: new Date()
    },
    {
      id: 'preset-2',
      name: 'Entities with PK',
      description: 'Entities that have primary keys',
      groups: [
        {
          id: 'preset-group-2',
          name: 'PK Filter',
          conditions: [
            {
              id: 'preset-condition-2',
              field: 'hasPK',
              operator: 'equals',
              value: true,
              enabled: true
            }
          ],
          operator: 'AND',
          enabled: true
        }
      ],
      isStarred: false,
      createdAt: new Date()
    }
  ]);

  const [showPresets, setShowPresets] = useState(false);
  const [showSavedFilters, setShowSavedFilters] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Field options for filter conditions
  const fieldOptions = [
    { value: 'name', label: 'Entity Name', icon: <LucideBuilding className="w-4 h-4" /> },
    { value: 'domain', label: 'Domain', icon: <LucideLayers className="w-4 h-4" /> },
    { value: 'layer', label: 'Level', icon: <LucideLayers className="w-4 h-4" /> },
    { value: 'hasPK', label: 'Has Primary Key', icon: <LucideKey className="w-4 h-4" /> },
    { value: 'hasFK', label: 'Has Foreign Key', icon: <LucideExternalLink className="w-4 h-4" /> },
    { value: 'hasRelationships', label: 'Has Relationships', icon: <LucideExternalLink className="w-4 h-4" /> }
  ];

  // Operator options
  const operatorOptions = [
    { value: 'equals', label: 'Equals' },
    { value: 'contains', label: 'Contains' },
    { value: 'startsWith', label: 'Starts With' },
    { value: 'endsWith', label: 'Ends With' },
    { value: 'notEquals', label: 'Not Equals' },
    { value: 'notContains', label: 'Not Contains' }
  ];

  // Value options based on field type
  const getValueOptions = (field: string) => {
    switch (field) {
      case 'domain':
        return Object.values(DomainType).map(domain => ({ value: domain, label: domain }));
      case 'layer':
        return Object.values(LayerType).map(layer => ({ value: layer, label: layer }));
      case 'hasPK':
      case 'hasFK':
      case 'hasRelationships':
        return [
          { value: true, label: 'Yes' },
          { value: false, label: 'No' }
        ];
      default:
        return [];
    }
  };

  // Add new filter group
  const addFilterGroup = useCallback(() => {
    const newGroup: FilterGroup = {
      id: `group-${Date.now()}`,
      name: `Filter Group ${filterGroups.length + 1}`,
      conditions: [
        {
          id: `condition-${Date.now()}`,
          field: 'name',
          operator: 'contains',
          value: '',
          enabled: true
        }
      ],
      operator: 'AND',
      enabled: true
    };
    setFilterGroups(prev => [...prev, newGroup]);
  }, [filterGroups.length]);

  // Add condition to group
  const addCondition = useCallback((groupId: string) => {
    setFilterGroups(prev => prev.map(group => {
      if (group.id === groupId) {
        return {
          ...group,
          conditions: [
            ...group.conditions,
            {
              id: `condition-${Date.now()}`,
              field: 'name',
              operator: 'contains',
              value: '',
              enabled: true
            }
          ]
        };
      }
      return group;
    }));
  }, []);

  // Remove condition from group
  const removeCondition = useCallback((groupId: string, conditionId: string) => {
    setFilterGroups(prev => prev.map(group => {
      if (group.id === groupId) {
        return {
          ...group,
          conditions: group.conditions.filter(c => c.id !== conditionId)
        };
      }
      return group;
    }));
  }, []);

  // Remove filter group
  const removeFilterGroup = useCallback((groupId: string) => {
    setFilterGroups(prev => prev.filter(group => group.id !== groupId));
  }, []);

  // Update condition
  const updateCondition = useCallback((groupId: string, conditionId: string, updates: Partial<FilterCondition>) => {
    setFilterGroups(prev => prev.map(group => {
      if (group.id === groupId) {
        return {
          ...group,
          conditions: group.conditions.map(condition => {
            if (condition.id === conditionId) {
              return { ...condition, ...updates };
            }
            return condition;
          })
        };
      }
      return group;
    }));
  }, []);

  // Update group operator
  const updateGroupOperator = useCallback((groupId: string, operator: 'AND' | 'OR') => {
    setFilterGroups(prev => prev.map(group => {
      if (group.id === groupId) {
        return { ...group, operator };
      }
      return group;
    }));
  }, []);

  // Toggle group enabled state
  const toggleGroupEnabled = useCallback((groupId: string) => {
    setFilterGroups(prev => prev.map(group => {
      if (group.id === groupId) {
        return { ...group, enabled: !group.enabled };
      }
      return group;
    }));
  }, []);

  // Apply filters
  const applyFilters = useCallback(() => {
    onFiltersChange(filterGroups.filter(group => group.enabled));
  }, [filterGroups, onFiltersChange]);

  // Save current filters as preset
  const saveAsPreset = useCallback((name: string, description: string) => {
    const newPreset: FilterPreset = {
      id: `preset-${Date.now()}`,
      name,
      description,
      groups: filterGroups,
      isStarred: false,
      createdAt: new Date()
    };
    setSavedPresets(prev => [newPreset, ...prev]);
  }, [filterGroups]);

  // Load preset
  const loadPreset = useCallback((preset: FilterPreset) => {
    setFilterGroups(preset.groups);
    applyFilters();
  }, [applyFilters]);

  // Toggle preset star
  const togglePresetStar = useCallback((presetId: string) => {
    setSavedPresets(prev => prev.map(preset => 
      preset.id === presetId ? { ...preset, isStarred: !preset.isStarred } : preset
    ));
  }, []);

  // Delete preset
  const deletePreset = useCallback((presetId: string) => {
    setSavedPresets(prev => prev.filter(preset => preset.id !== presetId));
  }, []);

  // Filter breadcrumbs
  const filterBreadcrumbs = useMemo(() => {
    const breadcrumbs: string[] = [];
    
    filterGroups.forEach(group => {
      if (group.enabled) {
        const groupConditions = group.conditions.filter(c => c.enabled && c.value !== '');
        if (groupConditions.length > 0) {
          const conditionTexts = groupConditions.map(condition => {
            const fieldLabel = fieldOptions.find(f => f.value === condition.field)?.label || condition.field;
            const operatorLabel = operatorOptions.find(o => o.value === condition.operator)?.label || condition.operator;
            return `${fieldLabel} ${operatorLabel} ${condition.value}`;
          });
          breadcrumbs.push(`(${conditionTexts.join(` ${group.operator} `)})`);
        }
      }
    });
    
    return breadcrumbs;
  }, [filterGroups]);

  return (
    <div className={`bg-white rounded-lg shadow-lg border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <LucideFilter className="w-5 h-5 text-gray-600" />
          <h3 className="font-semibold text-gray-800">Advanced Filters</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 rounded hover:bg-gray-100 transition-colors"
          >
            {isCollapsed ? <LucideChevronDown className="w-4 h-4" /> : <LucideChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <>
          {/* Filter Breadcrumbs */}
          {filterBreadcrumbs.length > 0 && (
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-gray-600">Active Filters:</span>
                {filterBreadcrumbs.map((breadcrumb, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                  >
                    {breadcrumb}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Filter Groups */}
          <div className="p-4 space-y-4">
            {filterGroups.map((group, groupIndex) => (
              <div key={group.id} className="border border-gray-200 rounded-lg p-4">
                {/* Group Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={group.enabled}
                      onChange={() => toggleGroupEnabled(group.id)}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <input
                      type="text"
                      value={group.name}
                      onChange={(e) => setFilterGroups(prev => prev.map(g => 
                        g.id === group.id ? { ...g, name: e.target.value } : g
                      ))}
                      className="font-medium text-gray-800 border-none outline-none bg-transparent"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={group.operator}
                      onChange={(e) => updateGroupOperator(group.id, e.target.value as 'AND' | 'OR')}
                      className="text-xs border border-gray-300 rounded px-2 py-1"
                    >
                      <option value="AND">AND</option>
                      <option value="OR">OR</option>
                    </select>
                    <button
                      onClick={() => removeFilterGroup(group.id)}
                      className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                    >
                      <LucideTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Conditions */}
                <div className="space-y-2">
                  {group.conditions.map((condition, conditionIndex) => (
                    <div key={condition.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                      <input
                        type="checkbox"
                        checked={condition.enabled}
                        onChange={(e) => updateCondition(group.id, condition.id, { enabled: e.target.checked })}
                        className="w-4 h-4 text-blue-600 rounded"
                      />
                      
                      <select
                        value={condition.field}
                        onChange={(e) => updateCondition(group.id, condition.id, { 
                          field: e.target.value as any,
                          value: e.target.value === 'hasPK' || e.target.value === 'hasFK' || e.target.value === 'hasRelationships' ? true : ''
                        })}
                        className="text-xs border border-gray-300 rounded px-2 py-1"
                      >
                        {fieldOptions.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>

                      <select
                        value={condition.operator}
                        onChange={(e) => updateCondition(group.id, condition.id, { operator: e.target.value as any })}
                        className="text-xs border border-gray-300 rounded px-2 py-1"
                      >
                        {operatorOptions.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>

                      {condition.field === 'hasPK' || condition.field === 'hasFK' || condition.field === 'hasRelationships' ? (
                        <select
                          value={String(condition.value)}
                          onChange={(e) => updateCondition(group.id, condition.id, { value: e.target.value === 'true' })}
                          className="text-xs border border-gray-300 rounded px-2 py-1"
                        >
                          <option value="true">Yes</option>
                          <option value="false">No</option>
                        </select>
                      ) : condition.field === 'domain' || condition.field === 'layer' ? (
                        <select
                          value={String(condition.value)}
                          onChange={(e) => updateCondition(group.id, condition.id, { value: e.target.value })}
                          className="text-xs border border-gray-300 rounded px-2 py-1"
                        >
                          <option value="">Select...</option>
                          {getValueOptions(condition.field).map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={String(condition.value)}
                          onChange={(e) => updateCondition(group.id, condition.id, { value: e.target.value })}
                          placeholder="Enter value..."
                          className="text-xs border border-gray-300 rounded px-2 py-1 flex-1"
                        />
                      )}

                      <button
                        onClick={() => removeCondition(group.id, condition.id)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <LucideX className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  
                  <button
                    onClick={() => addCondition(group.id)}
                    className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    <LucidePlus className="w-3 h-3" />
                    Add Condition
                  </button>
                </div>
              </div>
            ))}

            {/* Add Filter Group Button */}
            <button
              onClick={addFilterGroup}
              className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 transition-colors"
            >
              <LucidePlus className="w-4 h-4" />
              Add Filter Group
            </button>
          </div>

          {/* Action Buttons */}
          <div className="p-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={applyFilters}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                Apply Filters
              </button>
              <button
                onClick={() => setFilterGroups([{
                  id: 'group-1',
                  name: 'Main Filters',
                  conditions: [{
                    id: 'condition-1',
                    field: 'name',
                    operator: 'contains',
                    value: '',
                    enabled: true
                  }],
                  operator: 'AND',
                  enabled: true
                }])}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
              >
                Reset
              </button>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowPresets(!showPresets)}
                className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                <LucideBookmark className="w-4 h-4" />
                Presets
              </button>
              <button
                onClick={() => setShowSavedFilters(!showSavedFilters)}
                className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                <LucideSave className="w-4 h-4" />
                Saved
              </button>
            </div>
          </div>

          {/* Presets Panel */}
          {showPresets && (
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <h4 className="font-semibold mb-3">Filter Presets</h4>
              <div className="space-y-2">
                {savedPresets.map(preset => (
                  <div key={preset.id} className="flex items-center justify-between p-2 bg-white rounded border">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{preset.name}</span>
                        {preset.isStarred && <LucideStar className="w-4 h-4 text-yellow-500" />}
                      </div>
                      <p className="text-xs text-gray-500">{preset.description}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => loadPreset(preset)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      >
                        Load
                      </button>
                      <button
                        onClick={() => togglePresetStar(preset.id)}
                        className="p-1 text-gray-600 hover:bg-gray-50 rounded transition-colors"
                      >
                        {preset.isStarred ? <LucideStar className="w-4 h-4" /> : <LucideStarOff className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => deletePreset(preset.id)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                      >
                        <LucideTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Save Filters Panel */}
          {showSavedFilters && (
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <h4 className="font-semibold mb-3">Save Current Filters</h4>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Filter name..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  id="filter-name"
                />
                <textarea
                  placeholder="Description (optional)..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  rows={2}
                  id="filter-description"
                />
                <button
                  onClick={() => {
                    const name = (document.getElementById('filter-name') as HTMLInputElement)?.value;
                    const description = (document.getElementById('filter-description') as HTMLTextAreaElement)?.value;
                    if (name) {
                      saveAsPreset(name, description);
                      setShowSavedFilters(false);
                    }
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                >
                  Save Filter
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdvancedFilters; 