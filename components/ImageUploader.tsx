import React, { useState, useRef } from 'react';
import { UploadIcon } from './icons';
import { ToggleSwitch } from './ToggleSwitch';
import { removeBackgroundImage } from '../services/geminiService';


interface ImageUploaderProps {
  label: string;
  onImageUpload: (base64: string | null) => void;
  allowBackgroundRemoval?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ label, onImageUpload, allowBackgroundRemoval = false }) => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [showProcessed, setShowProcessed] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Reset all states for the new image
        setOriginalImage(base64String);
        setProcessedImage(null);
        setShowProcessed(false);
        setIsProcessing(false);
        setError(null);
        onImageUpload(base64String); // Inform parent about the new original image
      };
      reader.readAsDataURL(file);
    }
  };

  const handleToggle = async (enabled: boolean) => {
      setShowProcessed(enabled);
      setError(null);

      if (enabled && !processedImage) { // First time toggling on
          if (!originalImage) return;
          setIsProcessing(true);
          try {
              const result = await removeBackgroundImage(originalImage);
              setProcessedImage(result);
              onImageUpload(result);
          } catch (err) {
              setError(err instanceof Error ? err.message : "Lỗi không xác định");
              setShowProcessed(false); // Toggle back on error
              onImageUpload(originalImage);
          } finally {
              setIsProcessing(false);
          }
      } else { // Toggling between existing images
          onImageUpload(enabled ? processedImage : originalImage);
      }
  };


  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const imageToDisplay = showProcessed ? processedImage : originalImage;

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <label className="block text-sm font-medium text-teal-300">{label}</label>
      </div>
      <div
        className="relative aspect-square w-full bg-gray-900 border-2 border-dashed border-gray-600 rounded-lg flex items-center justify-center text-center cursor-pointer hover:border-teal-500 transition-colors group"
        onClick={handleClick}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/png, image/jpeg, image/webp"
        />
        {imageToDisplay ? (
          <img src={imageToDisplay} alt="Xem trước" className="w-full h-full object-contain rounded-md p-1" />
        ) : (
          <div className="text-gray-500 group-hover:text-teal-400 transition-colors">
            <UploadIcon className="mx-auto h-8 w-8" />
            <p className="mt-2 text-xs">Nhấp để tải lên</p>
          </div>
        )}

        {isProcessing && (
            <div className="absolute inset-0 bg-gray-900/80 flex flex-col items-center justify-center rounded-lg">
                <div className="w-8 h-8 border-2 border-dashed rounded-full animate-spin border-teal-400"></div>
                <p className="text-xs mt-2 text-gray-300">Đang tách nền...</p>
            </div>
        )}
        
        {allowBackgroundRemoval && originalImage && !isProcessing && (
            <div 
                className="absolute top-2 right-2 flex items-center gap-2 bg-gray-900/70 p-1.5 rounded-full"
                onClick={(e) => e.stopPropagation()}
            >
                <span className="text-xs font-medium text-gray-200 pl-2">Tách Nền</span>
                <ToggleSwitch enabled={showProcessed} setEnabled={handleToggle} />
            </div>
        )}
      </div>
       {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  );
};