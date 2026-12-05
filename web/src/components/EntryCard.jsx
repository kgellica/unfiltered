import { getReadableText, MOOD_META, formatShortDate, formatTime } from '../lib/color';
import { Calendar, Tag as TagIcon, Sparkles, Mic } from 'lucide-react';
import MoodFace from './MoodFace';

const FORMAT_TAGS = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', S: 's', STRIKE: 's', DEL: 's' };
const BLOCK_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE']);

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function nodeToPreview(node) {
  if (node.nodeType === Node.TEXT_NODE) return escapeHtml((node.textContent || '').replace(/\s+/g, ' '));
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const tag = node.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE') return '';
  if (tag === 'BR') return '\n';

  const kids = (parent) => Array.from(parent.childNodes).map(nodeToPreview).join('');

  if (tag === 'UL' || tag === 'OL') {
    let n = 0;
    const items = Array.from(node.childNodes).map((child) => {
      if (child.tagName !== 'LI') return nodeToPreview(child);
      n += 1;
      return `\n${tag === 'OL' ? `${n}. ` : '• '}${kids(child)}\n`;
    });
    return `\n${items.join('')}\n`;
  }

  const inner = kids(node);
  const fmt = FORMAT_TAGS[tag];
  if (fmt) return `<${fmt}>${inner}</${fmt}>`;
  if (BLOCK_TAGS.has(tag)) return `\n${inner}\n`;
  return inner;
}

function formattedPreviewHtml(html = '') {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const raw = Array.from(doc.body.childNodes).map(nodeToPreview).join('');
  return raw
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('<br>');
}

export default function EntryCard({ entry, onOpen }) {
  const hasCustomBg = Boolean(entry.bg_color || entry.color);
  const cardColor = entry.bg_color || entry.color || '';
  const bg = cardColor || 'var(--surface)';
  const ink = hasCustomBg ? getReadableText(cardColor) : 'var(--ink)';
  const softInk = hasCustomBg ? `${ink}bb` : 'var(--ink-soft)';
  const mood = MOOD_META[entry.mood] || MOOD_META.good;
  const previewHtml = formattedPreviewHtml(entry.content);
  const formattedDate = formatShortDate(entry.entry_date);
  const photos = Array.isArray(entry.photo_path) ? entry.photo_path : entry.photo_path ? [entry.photo_path] : [];
  const hasVoice = Boolean(entry.voice_path);

  return (
    <button
      onClick={() => onOpen(entry)}
      className="text-left rounded-2xl p-5 md:p-6 flex flex-col justify-between h-[280px] w-full transition-all duration-200 hover:-translate-y-1 hover:shadow-lg cursor-pointer relative overflow-hidden group normal-case"
      style={{
        background: bg,
        border: hasCustomBg ? '1px solid rgba(0,0,0,0.06)' : '1.5px solid var(--border-soft)',
        boxShadow: 'var(--card-shadow)',
      }}
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 w-full shrink-0">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold" style={{ color: softInk }}>
          <Calendar size={13} className="shrink-0 opacity-80" />
          <span>{formattedDate}</span>
          {entry.created_at && (
            <span className="text-[10px] opacity-75">• {formatTime(entry.created_at)}</span>
          )}
        </div>

        {/* Mood Face (No background container) */}
        <div
          className="flex items-center shrink-0 transition-transform group-hover:scale-105"
          style={{ color: ink }}
          title={mood.label}
        >
          <MoodFace mood={entry.mood || 'good'} size={16} color={ink} active={true} strokeWidth={1.8} />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 my-2 overflow-hidden flex flex-col gap-1.5 min-h-0">
        {entry.title && (
          <h3
            className="text-[17px] font-bold tracking-tight line-clamp-1 group-hover:text-[var(--accent)] transition-colors shrink-0 normal-case"
            style={{ fontFamily: 'var(--font-display)', color: ink }}
          >
            {entry.title}
          </h3>
        )}

        <div
          className="text-[13.5px] leading-relaxed line-clamp-6 font-medium normal-case overflow-hidden"
          style={{ color: softInk }}
          dangerouslySetInnerHTML={{ __html: previewHtml }}
        />
      </div>

      {/* Attachments Preview Row (Photos & Voice) */}
      {(photos.length > 0 || hasVoice) && (
        <div className="flex items-center gap-2 my-1 shrink-0">
          {photos.slice(0, 3).map((uri, i) => (
            <img
              key={i}
              src={uri}
              alt=""
              className="w-8 h-8 rounded-lg object-cover shrink-0"
              style={{ border: hasCustomBg ? '1px solid rgba(0,0,0,0.08)' : '1px solid var(--border-soft)' }}
            />
          ))}
          {photos.length > 3 && (
            <span className="text-[10px] font-bold opacity-70" style={{ color: softInk }}>
              +{photos.length - 3}
            </span>
          )}

          {hasVoice && (
            <div
              className="flex items-center shrink-0"
              style={{ color: hasCustomBg ? ink : 'var(--accent)' }}
              title="Audio note"
            >
              <Mic size={15} />
            </div>
          )}
        </div>
      )}

      {/* Footer Tags Divider */}
      <div className="mt-auto pt-2 flex items-center justify-between gap-2 border-t border-black/5 w-full shrink-0">
        <div className="flex flex-wrap gap-1.5 overflow-hidden">
          {(entry.tags || []).length === 0 ? (
            <span className="text-[11px] font-medium italic opacity-60" style={{ color: softInk }}>
              no tags
            </span>
          ) : (
            (entry.tags || []).slice(0, 3).map((t) => {
              const tagName = t.name || t;
              return (
                <span
                  key={tagName}
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-lg flex items-center gap-1 truncate"
                  style={{
                    background: hasCustomBg ? 'rgba(0,0,0,0.06)' : 'var(--accent-soft)',
                    color: hasCustomBg ? ink : 'var(--accent)',
                  }}
                >
                  {tagName}
                </span>
              );
            })
          )}
          {(entry.tags || []).length > 3 && (
            <span className="text-[10px] font-bold opacity-75 self-center" style={{ color: softInk }}>
              +{entry.tags.length - 3}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}