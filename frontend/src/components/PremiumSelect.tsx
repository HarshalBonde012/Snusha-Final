import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Search } from 'lucide-react';

type PremiumSelectProps = {
  value: string;
  onChange: (event: { target: { value: string } }) => void;
  className?: string;
  children: React.ReactNode;
  'aria-label'?: string;
};

export default function PremiumSelect({ value, onChange, className = '', children, 'aria-label': ariaLabel }: PremiumSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});
  const rootRef = useRef<HTMLDivElement>(null);
  const options = useMemo(() => React.Children.toArray(children).flatMap((child: any) => {
    if (!React.isValidElement(child) || child.type !== 'option') return [];
    const option = child as React.ReactElement<any>;
    return [{ value: String(option.props.value ?? option.props.children ?? ''), label: String(option.props.children ?? option.props.value ?? ''), disabled: Boolean(option.props.disabled) }];
  }), [children]);
  const selected = options.find(option => option.value === String(value)) ?? options[0];
  const filtered = options.filter(option => option.label.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const menuHeight = Math.min(330, Math.max(160, window.innerHeight - 32));
      const spaceBelow = window.innerHeight - rect.bottom;
      const placeAbove = spaceBelow < 190 && rect.top > spaceBelow;
      setMenuStyle({
        position: 'fixed',
        left: Math.max(12, Math.min(rect.left, window.innerWidth - Math.min(Math.max(rect.width, 280), 340, window.innerWidth * 0.88) - 12)),
        width: Math.min(Math.max(rect.width, 280), 340, window.innerWidth * 0.88),
        top: placeAbove ? 'auto' : Math.min(rect.bottom + 7, window.innerHeight - menuHeight - 12),
        bottom: placeAbove ? window.innerHeight - rect.top + 7 : 'auto',
        maxHeight: menuHeight,
        zIndex: 9999,
      });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); setQuery(''); }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const choose = (next: string) => {
    onChange({ target: { value: next } });
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={rootRef} className={`premium-select ${open ? 'is-open' : ''} ${className}`}>
      <button type="button" className="premium-select-trigger" aria-label={ariaLabel} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(current => !current)}>
        <span className="premium-select-value">{selected?.label ?? 'Select an option'}</span>
        <ChevronDown size={16} strokeWidth={2.2} className="premium-select-chevron" />
      </button>
      {open && createPortal(<div className="premium-select-menu premium-select-menu-portal" style={menuStyle} role="listbox">
        {options.length > 7 && <div className="premium-select-search"><Search size={14}/><input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Search options..." /></div>}
        <div className="premium-select-options">
          {filtered.map(option => <button type="button" role="option" aria-selected={option.value === String(value)} disabled={option.disabled} key={option.value} className={`premium-select-option ${option.value === String(value) ? 'selected' : ''}`} onClick={() => choose(option.value)}>
            <span>{option.label}</span>{option.value === String(value) && <Check size={15} strokeWidth={2.5}/>}
          </button>)}
          {filtered.length === 0 && <div className="premium-select-empty">No matching options</div>}
        </div>
      </div>, document.body)}
    </div>
  );
}
