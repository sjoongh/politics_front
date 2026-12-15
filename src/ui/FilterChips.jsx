import React, { useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './ui.css';

function reveal(list, item) {
  if (!item) return;
  const box = list.getBoundingClientRect();
  const rect = item.getBoundingClientRect();
  if (rect.left < box.left) list.scrollLeft += rect.left - box.left;
  else if (rect.right > box.right) list.scrollLeft += rect.right - box.right;
}

export default function FilterChips({ options, value, onChange, label = '필터' }) {
  const list = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  useLayoutEffect(() => {
    const el = list.current;
    const measure = () => {
      const overflow = el.scrollWidth > el.parentElement.clientWidth + 1;
      const left = overflow && el.scrollLeft > 1;
      const right = overflow && el.scrollWidth - el.clientWidth - el.scrollLeft > 1;
      setEdges((prev) => prev.left === left && prev.right === right ? prev : { left, right });
    };
    const fit = () => {
      reveal(el, el.querySelector('[aria-checked=true]'));
      measure();
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    for (const item of el.children) observer.observe(item);
    el.addEventListener('scroll', measure, { passive: true });
    return () => { observer.disconnect(); el.removeEventListener('scroll', measure); };
  }, [value, options]);

  const page = (dir) => { list.current.scrollLeft += dir * Math.max(44, list.current.clientWidth - 64); };
  const selectKey = (e, index) => {
    const size = options.length;
    const next = { ArrowLeft: (index + size - 1) % size, ArrowRight: (index + 1) % size,
      Home: 0, End: size - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    list.current.children[next].focus({ preventScroll: true });
    onChange(options[next].id);
  };
  const showArrows = edges.left || edges.right;
  const selected = options.some((o) => o.id === value) ? value : options[0]?.id;
  return (
    <div className="filter-strip">
      {showArrows && <button type="button" className="filter-strip__arrow" aria-label={label + ' 이전 항목'}
        disabled={!edges.left} onClick={() => page(-1)}><ChevronLeft size={18} aria-hidden="true" /></button>}
      <div ref={list} className="chips" role="radiogroup" aria-label={label}>
        {options.map((o, index) => (
          <button key={o.id} type="button" role="radio" aria-checked={selected === o.id}
            tabIndex={selected === o.id ? 0 : -1} onKeyDown={(e) => selectKey(e, index)}
            onFocus={(e) => reveal(list.current, e.currentTarget)}
            className={selected === o.id ? 'chip is-active' : 'chip'} onClick={() => onChange(o.id)}>
            {o.label}
          </button>
        ))}
      </div>
      {showArrows && <button type="button" className="filter-strip__arrow" aria-label={label + ' 다음 항목'}
        disabled={!edges.right} onClick={() => page(1)}><ChevronRight size={18} aria-hidden="true" /></button>}
    </div>
  );
}
