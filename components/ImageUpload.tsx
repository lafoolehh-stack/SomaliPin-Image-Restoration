import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';

interface ImageUploadProps {
  onImageSelected: (base64: string, mimeType: string) => void;
  currentImage: string | null;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelected, currentImage }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) processFile(file);
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      onImageSelected(result, file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="w-full">
       <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/jpg, image/webp"
      />
      
      {!currentImage ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            relative group cursor-pointer flex flex-col items-center justify-center 
            w-full h-96 rounded-2xl border-2 border-dashed transition-all duration-300
            ${isDragging 
              ? 'border-amber-400 bg-amber-400/5' 
              : 'border-gray-700 hover:border-amber-500/50 hover:bg-gray-800/50 bg-gray-900/30'
            }
          `}
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
            <div className={`
              p-4 rounded-full mb-4 transition-colors duration-300
              ${isDragging ? 'bg-amber-400/20 text-amber-400' : 'bg-gray-800 text-gray-400 group-hover:text-amber-400 group-hover:bg-gray-800'}
            `}>
              <Upload className="w-8 h-8" />
            </div>
            <p className="mb-2 text-lg font-medium text-gray-300">
              Drop your historical photo here
            </p>
            <p className="text-sm text-gray-500">
              or click to browse (JPEG, PNG, WEBP)
            </p>
          </div>
        </div>
      ) : (
        <div className="relative group w-full h-96 bg-black/40 rounded-2xl overflow-hidden flex items-center justify-center border border-gray-800">
          <img 
            src={currentImage} 
            alt="Original" 
            className="max-w-full max-h-full object-contain opacity-80 group-hover:opacity-40 transition-opacity duration-300" 
          />
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
             <button 
                onClick={() => fileInputRef.current?.click()}
                className="bg-black/80 text-white px-4 py-2 rounded-full backdrop-blur-sm border border-white/10 hover:bg-amber-600 transition-colors flex items-center gap-2"
             >
                <ImageIcon size={18} />
                Change Image
             </button>
          </div>
        </div>
      )}
    </div>
  );
};