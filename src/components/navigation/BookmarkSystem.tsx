import React, { useState } from 'react';
import { Bookmark, BookmarkPlus } from 'lucide-react';

interface Bookmark {
  id: string;
  name: string;
  view: any;
}

interface BookmarkSystemProps {
  bookmarks: Bookmark[];
  onAdd: (name: string) => void;
  onRemove: (id: string) => void;
  onRecall: (id: string) => void;
  className?: string;
}

export const BookmarkSystem: React.FC<BookmarkSystemProps> = ({ bookmarks, onAdd, onRemove, onRecall, className = '' }) => {
  const [newName, setNewName] = useState('');

  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow p-3 ${className}`}>
      <div className="flex items-center mb-2">
        <Bookmark className="w-5 h-5 text-blue-500 mr-2" />
        <span className="font-semibold text-sm text-gray-800">Bookmarks</span>
      </div>
      <div className="flex mb-2 gap-1">
        <input
          type="text"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          placeholder="Bookmark name..."
          className="flex-1 px-2 py-1 text-xs border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={() => { if (newName.trim()) { onAdd(newName.trim()); setNewName(''); }}}
          className="p-1 rounded bg-blue-100 text-blue-700 hover:bg-blue-200"
          title="Add Bookmark"
        >
          <BookmarkPlus className="w-4 h-4" />
        </button>
      </div>
      <div className="max-h-32 overflow-y-auto">
        {bookmarks.length === 0 && <div className="text-xs text-gray-400">No bookmarks yet</div>}
        {bookmarks.map(bm => (
          <div key={bm.id} className="flex items-center justify-between px-2 py-1 hover:bg-blue-50 rounded">
            <button
              onClick={() => onRecall(bm.id)}
              className="flex-1 text-left text-xs text-blue-700 hover:underline"
            >
              {bm.name}
            </button>
            <button
              onClick={() => onRemove(bm.id)}
              className="ml-2 p-1 rounded hover:bg-red-100 text-red-600"
              title="Remove Bookmark"
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BookmarkSystem; 