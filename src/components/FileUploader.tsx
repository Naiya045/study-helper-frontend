import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, Check, X, Loader2 } from 'lucide-react';
import { uploadMaterial } from '../services/api';

interface UploadedFile {
  name: string;
  status: 'uploading' | 'success' | 'error';
  id: string;
}

interface FileUploaderProps {
  onUploadComplete: () => void;
}

export default function FileUploader({ onUploadComplete }: FileUploaderProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const newFiles: UploadedFile[] = acceptedFiles.map((file) => ({
      name: file.name,
      status: 'uploading',
      id: Math.random().toString(36),
    }));

    setFiles((prev) => [...prev, ...newFiles]);

    for (let i = 0; i < acceptedFiles.length; i++) {
      const file = acceptedFiles[i];
      const fileId = newFiles[i].id;

      try {
        await uploadMaterial(file);
        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileId ? { ...f, status: 'success' } : f
          )
        );
      } catch (_error) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileId ? { ...f, status: 'error' } : f
          )
        );
      }
    }

    setTimeout(() => {
      onUploadComplete();
    }, 500);
  }, [onUploadComplete]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
  });

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div className="space-y-4">
      <motion.div
        {...getRootProps()}
        className={`interactive card cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all ${
          isDragActive
            ? 'border-[#39ff14] bg-[#39ff14]/10 shadow-[0_0_20px_#39ff14]'
            : 'border-[#2a2a2a] bg-[#1e1e1e] hover:border-[#39ff14]/50'
        }`}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <input {...getInputProps()} />
        <motion.div
          initial={{ scale: 1 }}
          animate={{ scale: isDragActive ? 1.1 : 1 }}
        >
          <Upload className="mx-auto mb-4 h-12 w-12 text-[#39ff14]" />
        </motion.div>
        <p className="mb-2 text-lg font-medium text-white">
          {isDragActive ? 'Drop PDF here' : 'Drag & drop PDF file'}
        </p>
        <p className="text-sm text-gray-400">or click to select (max 10 MB)</p>
      </motion.div>

      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-2"
          >
            {files.map((file) => (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex items-center justify-between rounded-lg bg-[#1e1e1e] p-4"
              >
                <div className="flex items-center space-x-3">
                  <FileText className="h-5 w-5 text-[#39ff14]" />
                  <div>
                    <p className="text-sm font-medium text-white">{file.name}</p>
                    <p className="text-xs text-gray-400">
                      {file.status === 'uploading' && 'Uploading...'}
                      {file.status === 'success' && 'Uploaded successfully'}
                      {file.status === 'error' && 'Upload failed'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {file.status === 'uploading' && (
                    <Loader2 className="h-5 w-5 animate-spin text-[#39ff14]" />
                  )}
                  {file.status === 'success' && (
                    <Check className="h-5 w-5 text-[#39ff14]" />
                  )}
                  {file.status === 'error' && <X className="h-5 w-5 text-red-500" />}
                  <button onClick={() => removeFile(file.id)} className="rounded p-1 hover:bg-[#2a2a2a]">
                    <X className="h-4 w-4 text-gray-400" />
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}