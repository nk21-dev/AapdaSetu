import { ImagePlus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { getUiCopy } from '../../data/i18n';
import type { ImageAttachment, Language } from '../../types/crisis';

interface MediaDropzoneProps {
  language: Language;
  images: ImageAttachment[];
  onAddFiles: (files: File[]) => Promise<void>;
  onRemoveImage: (index: number) => void;
  error: string | null;
}

/**
 * Inline photo uploader with drag/drop, Ctrl+V paste support, and compressed thumbnails.
 */
export function MediaDropzone({
  language,
  images,
  onAddFiles,
  onRemoveImage,
  error,
}: MediaDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const copy = getUiCopy(language);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    void onAddFiles(Array.from(fileList));
  };

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
          isDragging
            ? 'border-[#0F766E] bg-[#EAF3F1] dark:border-[#14B8A6] dark:bg-[#0F766E]/25'
            : 'border-[#E2E8F0] bg-[#F7F8F6] dark:border-[#1E293B] dark:bg-[#070D14]'
        }`}
      >
        <input
          ref={inputRef}
          id="crisis-photo-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
          className="sr-only"
        />
        <label
          htmlFor="crisis-photo-input"
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <ImagePlus className="h-4 w-4 text-[#0F766E] dark:text-[#14B8A6]" aria-hidden="true" />
          {copy.attachPhotos}
        </label>
        <span className="font-mono text-xs text-[#475569] dark:text-[#CBD5E1]">
          {images.length}/4 (Ctrl+V)
        </span>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Attached photos">
          {images.map((img, idx) => (
            <li
              key={`${img.name}-${idx}`}
              className="relative overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-[#1E293B] dark:bg-[#070D14]"
            >
              <img
                src={`data:${img.mimeType};base64,${img.base64Data}`}
                alt={`Attached crisis scene ${idx + 1}: ${img.name}`}
                className="h-20 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onRemoveImage(idx)}
                aria-label={`Remove ${img.name}`}
                className="absolute right-1 top-1 inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-md bg-[#0F172A]/85 text-white hover:bg-[#DC2626]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
