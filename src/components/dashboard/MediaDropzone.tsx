import { ImagePlus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ImageAttachment, Language } from '../../types/crisis';

interface MediaDropzoneProps {
  language: Language;
  images: ImageAttachment[];
  onAddFiles: (files: File[]) => Promise<void>;
  onRemoveImage: (index: number) => void;
  error: string | null;
}

/**
 * Accessible drag-and-drop photo uploader with compressed thumbnails (max 4).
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
  const isHi = language === 'hi';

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
        className={`rounded-lg border border-dashed p-3 transition-colors ${
          isDragging ? 'border-[#047857] bg-[#ECFDF5]' : 'border-[#E4E4E7] bg-[#F7F6F2]'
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="crisis-photo-input"
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-white px-3 text-xs font-semibold text-[#18181B] ring-1 ring-[#E4E4E7] hover:bg-zinc-50"
          >
            <ImagePlus className="h-4 w-4 text-[#047857]" aria-hidden="true" />
            {isHi ? `फ़ोटो जोड़ें (${images.length}/4)` : `Attach Photos (${images.length}/4)`}
          </label>
          <span className="text-xs text-zinc-600">
            {isHi ? 'खींचें, चुनें या Ctrl+V से पेस्ट करें' : 'Drop, browse, or Ctrl+V paste'}
          </span>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[#B91C1C]">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Attached photos">
          {images.map((img, idx) => (
            <li
              key={`${img.name}-${idx}`}
              className="relative overflow-hidden rounded-lg border border-[#E4E4E7] bg-white"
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
                className="absolute right-1 top-1 inline-flex min-h-[32px] min-w-[32px] items-center justify-center rounded-md bg-zinc-900/80 text-white hover:bg-[#B91C1C]"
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
