import React, { useState } from 'react';
import { Search, X } from 'lucide-react';

interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchBox: React.FC<SearchBoxProps> = ({ value, onChange, placeholder = 'Search...', className = '' }) => {
  const [focused, setFocused] = useState(false);

  return (
    <div className={`relative flex items-center ${className}`}>
      <Search className="absolute left-3 w-4 h-4 text-gray-400 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        className={`pl-10 pr-8 py-2 w-full text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
          focused ? 'ring-2 ring-blue-500 border-transparent' : 'border-gray-300'
        }`}
      />
      {value && (
        <button
          className="absolute right-2 p-1 text-gray-400 hover:text-gray-600"
          onClick={() => onChange('')}
          tabIndex={-1}
          aria-label="Clear search"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default SearchBox; 