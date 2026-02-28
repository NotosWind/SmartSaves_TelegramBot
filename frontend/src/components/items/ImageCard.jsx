import { useState, useRef } from 'react';
import CardBase from './CardBase.jsx';

export default function ImageCard({ item, onDelete }) {
  const m = item.metadata || {};
  const images = m.images?.length > 0 ? m.images : (m.cdn_url ? [{ cdn_url: m.cdn_url }] : []);
  const [idx, setIdx] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const scrollRef = useRef(null);

  function scrollTo(i) {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
    setIdx(i);
  }

  function onScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    setIdx(i);
  }

  const caption = item.caption || '';
  const isLong = caption.length > 200;

  return (
    <CardBase item={item} onDelete={onDelete}>
      {images.length > 0 && (
        <div className="relative">
          {/* Carousel scroll container */}
          <div
            ref={scrollRef}
            onScroll={onScroll}
            className="flex overflow-x-auto snap-x snap-mandatory scrollbar-none"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {images.map((img, i) => (
              <div key={i} className="shrink-0 w-full snap-start">
                {img.cdn_url ? (
                  <img
                    src={img.cdn_url}
                    alt={item.caption || `Фото ${i + 1}`}
                    className="w-full aspect-square object-cover"
                    onError={e => { e.target.style.display = 'none'; }}
                  />
                ) : (
                  <div className="w-full aspect-square bg-gray-100 flex items-center justify-center text-3xl">
                    🖼
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Dot indicators */}
          {images.length > 1 && (
            <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => scrollTo(i)}
                  className={`w-1.5 h-1.5 rounded-full transition-colors ${i === idx ? 'bg-white' : 'bg-white/50'}`}
                />
              ))}
            </div>
          )}

          {/* Counter badge */}
          {images.length > 1 && (
            <span className="absolute top-2 right-2 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded">
              {idx + 1}/{images.length}
            </span>
          )}
        </div>
      )}

      {caption && (
        <div className="px-3 pt-2 pb-1">
          <p className={`text-sm text-gray-600 whitespace-pre-wrap ${expanded ? '' : 'line-clamp-4'}`}>
            {caption}
          </p>
          {isLong && (
            <button
              onClick={() => setExpanded(v => !v)}
              className="text-xs text-blue-500 mt-0.5 hover:underline"
            >
              {expanded ? 'Свернуть' : 'Читать полностью'}
            </button>
          )}
        </div>
      )}
    </CardBase>
  );
}
