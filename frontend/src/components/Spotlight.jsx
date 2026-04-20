import React, { useState, useEffect, useRef } from 'react';
import { Search, Command, X, ArrowRight } from 'lucide-react';

export function Spotlight({ isOpen, onClose, items, onSelect }) {
  const [search, setSearch] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        setSearch('');
        setActiveIndex(0);
        inputRef.current?.focus();
      }, 10);
    }
  }, [isOpen]);

  const filteredItems = items.filter(item => 
    item.label.toLowerCase().includes(search.toLowerCase()) ||
    item.category?.toLowerCase().includes(search.toLowerCase())
  ).slice(0, 8);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      setActiveIndex(prev => (prev + 1) % filteredItems.length);
    } else if (e.key === 'ArrowUp') {
      setActiveIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (e.key === 'Enter') {
      if (filteredItems[activeIndex]) {
        onSelect(filteredItems[activeIndex]);
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="spotlight-overlay" onClick={onClose}>
      <div className="spotlight-content" onClick={e => e.stopPropagation()}>
        <div className="spotlight-header">
          <Search size={20} color="var(--text-secondary)" />
          <input 
            ref={inputRef}
            type="text" 
            placeholder="Escriba un comando o busque recursos..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div className="spotlight-shortcut">ESC</div>
        </div>
        
        <div className="spotlight-results">
          {filteredItems.length === 0 ? (
            <div className="spotlight-no-results">No se encontraron coincidencias</div>
          ) : (
            filteredItems.map((item, idx) => (
              <div 
                key={idx} 
                className={`spotlight-item ${idx === activeIndex ? 'active' : ''}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => { onSelect(item); onClose(); }}
              >
                <div className="item-icon">{item.icon || <Command size={16} />}</div>
                <div className="item-info">
                  <span className="item-label">{item.label}</span>
                  <span className="item-category">{item.category}</span>
                </div>
                {idx === activeIndex && <ArrowRight size={14} className="item-arrow" />}
              </div>
            ))
          )}
        </div>
        
        <div className="spotlight-footer">
          <span><b>↑↓</b> para navegar</span>
          <span><b>ENTER</b> para seleccionar</span>
        </div>
      </div>
    </div>
  );
}
