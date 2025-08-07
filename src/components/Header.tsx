import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, 
  Database, 
  FileText, 
  Download, 
  Settings, 
  HelpCircle, 
  Sun, 
  Moon,
  Plus,
  Search,
  Filter,
  Grid,
  List,
  Eye,
  EyeOff,
  ChevronDown,
  X
} from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { useTheme } from '@/contexts/ThemeContext';
import FileUpload from './FileUpload';
import { ExcelParserService } from '@/services/excelParser';
import * as XLSX from 'xlsx';

export const Header: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const { theme, toggleTheme } = useTheme();
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showHidden, setShowHidden] = useState(true);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const searchRef = useRef<HTMLDivElement>(null);

  // Handle clicking outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
        setSelectedSuggestionIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Simplified search logic - only search entity names
  const filteredEntities = useMemo(() => {
    if (!state.searchQuery.trim()) return state.entities;
    
    const query = state.searchQuery.toLowerCase();
    return state.entities.filter(entity => 
      entity.name.toLowerCase().includes(query)
    );
  }, [state.entities, state.searchQuery]);

  // Generate search suggestions
  const searchSuggestions = useMemo(() => {
    if (!state.searchQuery.trim()) return [];
    
    const query = state.searchQuery.toLowerCase();
    const suggestions = state.entities
      .filter(entity => entity.name.toLowerCase().includes(query))
      .map(entity => entity.name)
      .slice(0, 5); // Limit to 5 suggestions
    
    return suggestions;
  }, [state.entities, state.searchQuery]);

  const handleSuggestionClick = (suggestion: string) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: suggestion });
    setShowSuggestions(false);
    setSelectedSuggestionIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedSuggestionIndex >= 0 && searchSuggestions.length > 0) {
        handleSuggestionClick(searchSuggestions[selectedSuggestionIndex]);
      } else if (state.searchQuery.trim()) {
        // Navigate to first match
        const matchingEntities = state.entities.filter(entity => 
          entity.name.toLowerCase().includes(state.searchQuery.toLowerCase())
        );
        if (matchingEntities.length > 0) {
          dispatch({ type: 'SET_CURRENT_MATCH_INDEX', payload: 1 });
        }
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedSuggestionIndex(prev => 
        prev < searchSuggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedSuggestionIndex(prev => prev > 0 ? prev - 1 : -1);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setSelectedSuggestionIndex(-1);
    }
  };

  const handleSearchChange = (value: string) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: value });
    setShowSuggestions(true);
    setSelectedSuggestionIndex(-1);
  };

  const downloadTemplateFile = async () => {
    try {
      // Create comprehensive sample data with all 19 data types
      const sampleData = [
        // Headers
        ['Level', 'Layer', 'Entity', 'Attributes', 'Data Types', 'PK or FK', 'Sample Values', 'FK Integration'],
        
        // Strategic Level - Enterprise Vision (20 attributes with all 19 data types)
        ['Strategic', 'Strategic', 'Enterprise Vision', 'id', 'string', 'PK', '1', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'name', 'string', '', 'Enterprise Vision', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'description', 'text', '', 'Global Enterprise Vision for Digital Transformation', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'created_date', 'date', '', '2024-01-01', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'updated_timestamp', 'datetime', '', '2024-01-01 10:30:00', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'status', 'Enum', '', 'ACTIVE', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'is_active', 'boolean', '', 'true', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'budget_amount', 'decimal', '', '1000000.00', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'priority_level', 'integer', '', '1', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'tags', 'MultiValue', '', 'Strategic,Digital,Transformation', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'config_data', 'json', '', '{"theme":"modern","version":"2.0"}', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'logo_file', 'file', '', '/assets/logo.png', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'profile_image', 'image', '', 'profile.jpg', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'binary_data', 'binary', '', 'base64_encoded_data', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'location_coords', 'location', '', '40.7128,-74.0060', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'xml_config', 'xml', '', '<config><theme>modern</theme></config>', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'external_link', 'reference', '', 'https://company.com/vision', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'unique_id', 'uuid', '', '550e8400-e29b-41d4-a716-446655440000', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'features_list', 'Array', '', '["feature1","feature2","feature3"]', ''],
        ['Strategic', 'Strategic', 'Enterprise Vision', 'complex_config', 'Object', '', '{"nested":{"key":"value"}}', ''],
        
        // Strategic Level - Enterprise Mission
        ['Strategic', 'Strategic', 'Enterprise Mission', 'id', 'string', 'PK', '2', ''],
        ['Strategic', 'Strategic', 'Enterprise Mission', 'name', 'string', '', 'Enterprise Mission', ''],
        ['Strategic', 'Strategic', 'Enterprise Mission', 'description', 'text', '', 'Core Enterprise Mission and Values', ''],
        ['Strategic', 'Strategic', 'Enterprise Mission', 'created_date', 'date', '', '2024-01-01', ''],
        ['Strategic', 'Strategic', 'Enterprise Mission', 'status', 'Enum', '', 'ACTIVE', ''],
        ['Strategic', 'Strategic', 'Enterprise Mission', 'is_approved', 'boolean', '', 'true', ''],
        ['Strategic', 'Strategic', 'Enterprise Mission', 'budget', 'decimal', '', '500000.00', ''],
        ['Strategic', 'Strategic', 'Enterprise Mission', 'priority', 'integer', '', '2', ''],
        
        // Tactical Level - Financial Strategy
        ['Tactical', 'Tactical', 'Financial Strategy', 'id', 'string', 'PK', '3', ''],
        ['Tactical', 'Tactical', 'Financial Strategy', 'name', 'string', '', 'Financial Strategy', ''],
        ['Tactical', 'Tactical', 'Financial Strategy', 'description', 'text', '', 'Financial Planning and Budget Management', ''],
        ['Tactical', 'Tactical', 'Financial Strategy', 'budget_amount', 'decimal', '', '2000000.00', ''],
        ['Tactical', 'Tactical', 'Financial Strategy', 'created_date', 'date', '', '2024-01-01', ''],
        ['Tactical', 'Tactical', 'Financial Strategy', 'status', 'Enum', '', 'ACTIVE', ''],
        ['Tactical', 'Tactical', 'Financial Strategy', 'is_active', 'boolean', '', 'true', ''],
        ['Tactical', 'Tactical', 'Financial Strategy', 'department_count', 'integer', '', '5', ''],
        ['Tactical', 'Tactical', 'Financial Strategy', 'owner', 'string', '', 'CFO', ''],
        
        // Tactical Level - HR Strategy
        ['Tactical', 'Tactical', 'HR Strategy', 'id', 'string', 'PK', '4', ''],
        ['Tactical', 'Tactical', 'HR Strategy', 'name', 'string', '', 'HR Strategy', ''],
        ['Tactical', 'Tactical', 'HR Strategy', 'description', 'text', '', 'Human Resources and Talent Management', ''],
        ['Tactical', 'Tactical', 'HR Strategy', 'employee_count', 'integer', '', '150', ''],
        ['Tactical', 'Tactical', 'HR Strategy', 'budget', 'decimal', '', '800000.00', ''],
        ['Tactical', 'Tactical', 'HR Strategy', 'is_active', 'boolean', '', 'true', ''],
        ['Tactical', 'Tactical', 'HR Strategy', 'created_date', 'date', '', '2024-01-01', ''],
        ['Tactical', 'Tactical', 'HR Strategy', 'status', 'Enum', '', 'ACTIVE', ''],
        ['Tactical', 'Tactical', 'HR Strategy', 'owner', 'string', '', 'CHRO', ''],
        
        // Operational Level - Customer Management
        ['Operational', 'Operational', 'Customer Management', 'id', 'string', 'PK', '5', ''],
        ['Operational', 'Operational', 'Customer Management', 'name', 'string', '', 'Customer Management', ''],
        ['Operational', 'Operational', 'Customer Management', 'description', 'text', '', 'Customer Relationship Management System', ''],
        ['Operational', 'Operational', 'Customer Management', 'customer_id', 'string', 'FK', 'CUST001', 'Customer Database'],
        ['Operational', 'Operational', 'Customer Management', 'contact_info', 'string', '', 'john.doe@company.com', ''],
        ['Operational', 'Operational', 'Customer Management', 'created_date', 'date', '', '2024-01-01', ''],
        ['Operational', 'Operational', 'Customer Management', 'status', 'Enum', '', 'ACTIVE', ''],
        ['Operational', 'Operational', 'Customer Management', 'is_active', 'boolean', '', 'true', ''],
        ['Operational', 'Operational', 'Customer Management', 'order_count', 'integer', '', '25', ''],
        ['Operational', 'Operational', 'Customer Management', 'total_revenue', 'decimal', '', '125000.00', ''],
        ['Operational', 'Operational', 'Customer Management', 'owner', 'string', '', 'Sales Manager', ''],
        
        // Operational Level - Customer Database
        ['Operational', 'Operational', 'Customer Database', 'id', 'string', 'PK', '6', ''],
        ['Operational', 'Operational', 'Customer Database', 'name', 'string', '', 'Customer Database', ''],
        ['Operational', 'Operational', 'Customer Database', 'description', 'text', '', 'Customer Data Storage and Management', ''],
        ['Operational', 'Operational', 'Customer Database', 'customer_id', 'string', 'PK', 'CUST001', ''],
        ['Operational', 'Operational', 'Customer Database', 'customer_name', 'string', '', 'John Doe', ''],
        ['Operational', 'Operational', 'Customer Database', 'email', 'string', '', 'john.doe@company.com', ''],
        ['Operational', 'Operational', 'Customer Database', 'phone', 'string', '', '+1-555-0123', ''],
        ['Operational', 'Operational', 'Customer Database', 'created_date', 'date', '', '2024-01-01', ''],
        ['Operational', 'Operational', 'Customer Database', 'status', 'Enum', '', 'ACTIVE', ''],
        ['Operational', 'Operational', 'Customer Database', 'is_active', 'boolean', '', 'true', ''],
        ['Operational', 'Operational', 'Customer Database', 'order_count', 'integer', '', '15', ''],
        ['Operational', 'Operational', 'Customer Database', 'total_spent', 'decimal', '', '2500.75', ''],
        ['Operational', 'Operational', 'Customer Database', 'preferences', 'json', '', '{"newsletter":true,"marketing":false}', ''],
        ['Operational', 'Operational', 'Customer Database', 'profile_image', 'image', '', 'profile.jpg', ''],
        ['Operational', 'Operational', 'Customer Database', 'unique_id', 'uuid', '', '550e8400-e29b-41d4-a716-446655440001', ''],
        ['Operational', 'Operational', 'Customer Database', 'tags', 'MultiValue', '', 'VIP,Customer,Active', ''],
        ['Operational', 'Operational', 'Customer Database', 'location', 'location', '', '40.7128,-74.0060', ''],
        ['Operational', 'Operational', 'Customer Database', 'external_profile', 'reference', '', 'https://linkedin.com/johndoe', ''],
        ['Operational', 'Operational', 'Customer Database', 'documents', 'Array', '', '["contract.pdf","invoice.pdf"]', ''],
        ['Operational', 'Operational', 'Customer Database', 'complex_data', 'Object', '', '{"history":{"last_order":"2024-01-15"}}', ''],
        ['Operational', 'Operational', 'Customer Database', 'xml_data', 'xml', '', '<customer><type>VIP</type></customer>', ''],
        ['Operational', 'Operational', 'Customer Database', 'binary_file', 'file', '', '/documents/contract.pdf', ''],
        ['Operational', 'Operational', 'Customer Database', 'binary_content', 'binary', '', 'base64_encoded_pdf', '']
      ];

      // Create workbook and worksheet
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.aoa_to_sheet(sampleData);

      // Set column widths
      const columnWidths = [
        { wch: 8 },  // Level
        { wch: 25 }, // Layer
        { wch: 25 }, // Entity
        { wch: 20 }, // Attributes
        { wch: 15 }, // Data Types
        { wch: 12 }, // PK or FK
        { wch: 25 }, // Sample Values
        { wch: 25 }  // FK Integration
      ];
      worksheet['!cols'] = columnWidths;

      // Add data validation for Data Types column (column E)
      const dataTypes = [
        'string', 'integer', 'decimal', 'boolean', 'date', 'datetime', 'text',
        'Enum', 'Object', 'Array', 'MultiValue', 'file', 'image', 'binary',
        'location', 'json', 'xml', 'reference', 'uuid'
      ];

      // Create data validation for Data Types column
      // Note: XLSX.js has limitations with data validation in browser environments
      // The validation is set up correctly but may not render dropdowns in all Excel versions
      worksheet['!dataValidations'] = [
        {
          sqref: 'E2:E1000', // Apply to Data Types column (E) from row 2 onwards
          type: 'list',
          formula1: `"${dataTypes.join(',')}"`,
          allowBlank: false,
          showErrorMessage: true,
          errorTitle: 'Invalid Data Type',
          error: 'Please select a valid data type from the dropdown list.',
          showInputMessage: true,
          promptTitle: 'Data Type Selection',
          prompt: 'Select one of the 19 supported data types from the dropdown.',
          showDropDown: true
        }
      ];
      
      // Alternative approach: Add a comment to the header explaining the data types
      if (!worksheet['E1']) worksheet['E1'] = {};
      worksheet['E1'].c = [{
        a: 'System',
        t: `Available Data Types: ${dataTypes.join(', ')}`,
        h: false
      }];

      // Add the worksheet to workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Enterprise Architecture Template');

      // Generate Excel file
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = 'enterprise_architecture_template.xlsx';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      console.log('✅ Excel template downloaded successfully with dropdown validation');
    } catch (error) {
      console.error('❌ Error creating Excel template:', error);
      // Fallback to CSV if XLSX library fails
      downloadSampleFile();
    }
  };

  const downloadSampleFile = () => {
    // Fallback CSV function for when Excel generation fails
    const sampleData = [
      ['Level', 'Layer', 'Entity', 'Attributes', 'Data Types', 'PK or FK', 'Sample Values', 'FK Integration'],
      ['Strategic', 'Strategic', 'Enterprise Vision', 'id', 'string', 'PK', '1', ''],
      ['Strategic', 'Strategic', 'Enterprise Vision', 'name', 'string', '', 'Enterprise Vision', ''],
      ['Strategic', 'Strategic', 'Enterprise Vision', 'description', 'text', '', 'Global Enterprise Vision', ''],
      ['Strategic', 'Strategic', 'Enterprise Vision', 'created_date', 'date', '', '2024-01-01', ''],
      ['Strategic', 'Strategic', 'Enterprise Vision', 'status', 'Enum', '', 'ACTIVE', ''],
      ['Strategic', 'Strategic', 'Enterprise Vision', 'is_active', 'boolean', '', 'true', ''],
      ['Strategic', 'Strategic', 'Enterprise Vision', 'budget_amount', 'decimal', '', '1000000.00', ''],
      ['Strategic', 'Strategic', 'Enterprise Vision', 'priority_level', 'integer', '', '1', ''],
      ['Strategic', 'Strategic', 'Enterprise Mission', 'id', 'string', 'PK', '2', ''],
      ['Strategic', 'Strategic', 'Enterprise Mission', 'name', 'string', '', 'Enterprise Mission', ''],
      ['Strategic', 'Strategic', 'Enterprise Mission', 'description', 'text', '', 'Core Enterprise Mission and Values', ''],
      ['Tactical', 'Tactical', 'Financial Strategy', 'id', 'string', 'PK', '3', ''],
      ['Tactical', 'Tactical', 'Financial Strategy', 'name', 'string', '', 'Financial Strategy', ''],
      ['Tactical', 'Tactical', 'Financial Strategy', 'budget', 'decimal', '', '1000000.00', ''],
      ['Tactical', 'Tactical', 'Financial Strategy', 'status', 'Enum', '', 'ACTIVE', ''],
      ['Operational', 'Operational', 'Customer Management', 'id', 'string', 'PK', '4', ''],
      ['Operational', 'Operational', 'Customer Management', 'name', 'string', '', 'Customer Management', ''],
      ['Operational', 'Operational', 'Customer Management', 'customer_id', 'string', 'FK', 'CUST001', 'Customer Database'],
      ['Operational', 'Operational', 'Customer Management', 'status', 'Enum', '', 'ACTIVE', '']
    ];

    const csvContent = sampleData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'enterprise_architecture_template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportData = () => {
    // Extract relationships from entities
    const relationships = state.entities.flatMap(entity => entity.relationships);
    
    const data = {
      entities: state.entities,
      relationships: relationships,
      version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'enterprise-architecture-data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Check if we're on the dashboard page
  const isDashboard = state.currentView === 'DASHBOARD';

  return (
    <>
      {/* Fixed Sticky Search Bar - Always Visible */}
      {!isDashboard && (
        <div 
          ref={searchRef}
          className="fixed top-4 left-4 z-[9999] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg backdrop-blur-sm transition-all duration-300"
          style={{ width: '320px' }}
        >
          <div className="relative p-3">
            {/* Search input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search entities..."
                value={state.searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => setShowSuggestions(true)}
                className="w-full pl-10 pr-8 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
              {state.searchQuery && (
                <button
                  onClick={() => dispatch({ type: 'SET_SEARCH_QUERY', payload: '' })}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Clear search"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            {/* Search suggestions */}
            {showSuggestions && searchSuggestions.length > 0 && (
              <div className="absolute z-10 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-y-auto mt-1">
                {searchSuggestions.map((suggestion, index) => (
                  <div
                    key={suggestion}
                    className={`p-2 cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900 ${
                      index === selectedSuggestionIndex ? 'bg-blue-100 dark:bg-blue-900' : ''
                    }`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleSuggestionClick(suggestion);
                    }}
                    onMouseEnter={() => setSelectedSuggestionIndex(index)}
                    onMouseLeave={() => setSelectedSuggestionIndex(-1)}
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Header - Without Search Bar */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          {/* Left Section */}
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Enterprise Architecture Visualizer</h1>
            
            {/* Import Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowFileUpload(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Import Data</span>
            </motion.button>

            {/* Template Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={downloadTemplateFile}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Template</span>
            </motion.button>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-2">
            {/* View Mode Toggle (Hidden on Dashboard) */}
            {!isDashboard && (
              <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'grid' 
                      ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm' 
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                  title="Grid view"
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'list' 
                      ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm' 
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                  title="List view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Show/Hide Hidden Entities Toggle (Hidden on Dashboard) */}
            {!isDashboard && (
              <button
                onClick={() => setShowHidden(!showHidden)}
                className={`p-2 rounded-lg transition-colors ${
                  showHidden 
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400' 
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                }`}
                title={showHidden ? 'Hide hidden entities' : 'Show hidden entities'}
              >
                {showHidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            )}

            {/* Export Data Button (Hidden on Dashboard) */}
            {!isDashboard && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={exportData}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Export Data</span>
              </motion.button>
            )}

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Settings (Hidden on Dashboard) */}
            {!isDashboard && (
            <button className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
              <Settings className="w-4 h-4" />
            </button>
            )}

            {/* Help (Hidden on Dashboard) */}
            {!isDashboard && (
            <button className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
              <HelpCircle className="w-4 h-4" />
            </button>
            )}
          </div>
        </div>

        {/* File Upload Modal */}
        <FileUpload 
          isOpen={showFileUpload} 
          onClose={() => setShowFileUpload(false)} 
        />
      </header>
    </>
  );
};

export default Header; 