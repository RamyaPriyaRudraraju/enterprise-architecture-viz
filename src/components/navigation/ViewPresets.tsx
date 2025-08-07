import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface ViewPreset {
  id: string;
  name: string;
  description: string;
  apply: () => void;
}

interface ViewPresetsProps {
  presets: ViewPreset[];
  onApply: (id: string) => void;
  className?: string;
}

export const ViewPresets: React.FC<ViewPresetsProps> = ({ presets, onApply, className = '' }) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (id: string) => {
    setSelected(id);
    setOpen(false);
    onApply(id);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center px-3 py-1 bg-gray-100 rounded text-sm text-gray-700 hover:bg-blue-100 border border-gray-300"
      >
        {selected ? presets.find(p => p.id === selected)?.name : 'Select View Preset'}
        <ChevronDown className="w-4 h-4 ml-2" />
      </button>
      {open && (
        <div className="absolute left-0 mt-1 w-64 bg-white border border-gray-200 rounded shadow-lg z-10">
          {presets.map(preset => (
            <button
              key={preset.id}
              onClick={() => handleSelect(preset.id)}
              className="block w-full text-left px-4 py-2 text-sm hover:bg-blue-50"
            >
              <div className="font-semibold text-gray-800">{preset.name}</div>
              <div className="text-xs text-gray-500">{preset.description}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ViewPresets; 