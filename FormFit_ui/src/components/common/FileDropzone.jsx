import { useEffect, useRef, useState } from 'react';
import { UploadCloud } from './icons';
import { useTranslation } from 'react-i18next';

export default function FileDropzone({
  accept = 'image/*',
  multiple = false,
  onFilesSelected,
  title,
  hint,
  maxSizeLabel,
  disabled = false,
  paste = true,
}) {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (fileList) => {
    if (!fileList || !fileList.length) return;
    const files = Array.from(fileList);
    onFilesSelected(multiple ? files : files[0]);
  };

  // Paste an image from the clipboard (Ctrl+V) while this dropzone is mounted.
  useEffect(() => {
    if (!paste || !onFilesSelected) return undefined;
    const onPaste = (event) => {
      if (disabled) return;
      const target = event.target;
      // A page may have distinct photo and signature destinations.
      const zones = document.querySelectorAll('[data-paste-zone]');
      if (zones.length > 1 && !inputRef.current?.parentElement?.contains(target)) return;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) return;
      const files = Array.from(event.clipboardData?.files || []).filter((f) => f.type.startsWith('image/'));
      if (files.length) handleFiles(files);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // handleFiles closes over the latest props via refs to the handlers below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paste, disabled, multiple, onFilesSelected]);

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      role="button"
      data-paste-zone={paste && !disabled ? '' : undefined}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      aria-label={title || t('common.uploadPrompt')}
      className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
        isDragging
          ? 'border-[#2563EB] bg-blue-50/70 dark:border-ff-focus dark:bg-ff-info-bg'
          : 'border-slate-300 bg-slate-50/70 hover:border-[#2563EB] hover:bg-blue-50/30 dark:border-ff-border dark:bg-ff-card/40 dark:hover:border-ff-link dark:hover:bg-ff-info-bg'
      } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="hidden"
        onClick={event => event.stopPropagation()}
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-[#2563EB] transition-transform group-hover:scale-105 dark:bg-ff-info-bg dark:text-ff-link">
        <UploadCloud className="h-6 w-6" />
      </div>
      <p className="text-base font-semibold text-slate-900 dark:text-ff-heading">
        {title || t('common.uploadPrompt')}
      </p>
      <p className="mt-1 text-xs text-slate-500 dark:text-ff-muted">
        {hint || t('common.uploadHint')}
      </p>
      {maxSizeLabel && (
        <span className="mt-2 inline-block rounded-full bg-slate-200/80 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-ff-hover dark:text-ff-heading">
          {maxSizeLabel}
        </span>
      )}
    </div>
  );
}
