import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { FiFileText, FiTrash2, FiUploadCloud } from 'react-icons/fi';
import { assetUrl, errMsg, uploadFile } from '../../services/api';

const IMAGE_ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,image/x-icon';

/** Upload an image or PDF and report the stored URL. Also lets you paste an external URL. */
export default function FileUpload({ value, onChange, kind = 'image', label = 'Upload', aspect = 'aspect-video', allowUrl = true }) {
  const ref = useRef(null);
  const [progress, setProgress] = useState(null);
  const [drag, setDrag] = useState(false);
  const isPdf = kind === 'resume';

  const handle = async (file) => {
    if (!file) return;
    const max = isPdf ? 10 : 5;
    if (file.size > max * 1024 * 1024) return toast.error(`File must be under ${max} MB`);
    if (isPdf ? file.type !== 'application/pdf' : !IMAGE_ACCEPT.split(',').includes(file.type)) return toast.error('Unsupported file type');
    try {
      setProgress(0);
      const url = await uploadFile(file, kind, setProgress);
      onChange(url);
      toast.success('Uploaded');
    } catch (e) {
      toast.error(errMsg(e, 'Upload failed'));
    } finally {
      setProgress(null);
      if (ref.current) ref.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files?.[0]); }}
        className={`relative flex items-center gap-4 rounded-lg border-2 border-dashed p-3 transition ${drag ? 'border-violet-500 bg-violet-50 dark:bg-violet-500/10' : 'border-gray-200 dark:border-white/10'}`}
      >
        {value ? (
          isPdf ? (
            <a href={assetUrl(value)} target="_blank" rel="noopener noreferrer" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-500 dark:bg-red-500/10"><FiFileText size={26} /></a>
          ) : (
            <img src={assetUrl(value)} alt="" className={`${aspect} h-16 shrink-0 rounded-md bg-gray-100 object-cover dark:bg-grey-900`} />
          )
        ) : (
          <div className={`${aspect} flex h-16 shrink-0 items-center justify-center rounded-md bg-gray-100 text-gray-400 dark:bg-grey-900`}><FiUploadCloud size={22} /></div>
        )}
        <div className="min-w-0 flex-1 text-sm">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => ref.current?.click()} className="font-medium text-violet-600 hover:underline" disabled={progress !== null}>
              {progress !== null ? `Uploading ${progress}%` : value ? 'Replace' : label}
            </button>
            {value && (
              <button type="button" onClick={() => onChange('')} className="flex items-center gap-1 text-gray-500 hover:text-red-500"><FiTrash2 /> Remove</button>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-gray-400">{value || (isPdf ? 'PDF up to 10 MB, or drop a file here' : 'PNG, JPG, WEBP, GIF up to 5 MB, or drop a file here')}</p>
        </div>
        <input ref={ref} type="file" hidden accept={isPdf ? 'application/pdf' : IMAGE_ACCEPT} onChange={(e) => handle(e.target.files?.[0])} />
        {progress !== null && <div className="absolute bottom-0 left-0 h-0.5 bg-violet-600 transition-all" style={{ width: `${progress}%` }} />}
      </div>
      {allowUrl && (
        <input
          type="url"
          placeholder="…or paste an https:// URL"
          defaultValue={/^https?:/.test(value || '') ? value : ''}
          key={value}
          onBlur={(e) => { const v = e.target.value.trim(); if (v !== (value || '') && (v === '' || /^https?:\/\//.test(v))) onChange(v); }}
          className="w-full rounded-md border border-transparent bg-transparent px-1 py-0.5 text-xs text-gray-500 outline-none focus:border-gray-200 dark:focus:border-white/10"
        />
      )}
    </div>
  );
}
