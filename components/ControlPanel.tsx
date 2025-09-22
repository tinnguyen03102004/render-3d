import React, { useState } from 'react';
import { ImageUploader } from './ImageUploader';
import { GenerateIcon, SparkleIcon } from './icons';
import { RESOLUTION_OPTIONS } from '../constants';
import { Resolution } from '../types';
import { refinePrompt } from '../services/geminiService';
import type { GenerateImageRequest } from '../types';

interface ControlPanelProps {
  onGenerate: (request: GenerateImageRequest) => void;
  isLoading: boolean;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ onGenerate, isLoading }) => {
  const [baseImage, setBaseImage] = useState<string | null>(null);
  const [styleImage, setStyleImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('Phong cách tối giản hiện đại với gỗ sồi tự nhiên, tường bê tông và ánh sáng xung quanh ấm áp vào một buổi chiều nhiều mây.');
  const [resolution, setResolution] = useState<Resolution>(Resolution.Standard);
  const [error, setError] = useState<string | null>(null);
  const [isRefiningPrompt, setIsRefiningPrompt] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);


  const handleSubmit = () => {
    if (!baseImage || !styleImage) {
      setError("Vui lòng tải lên cả ảnh khối/mô hình và ảnh tham chiếu phong cách.");
      return;
    }
    setError(null);
    onGenerate({
      baseImage,
      styleImage,
      prompt,
      resolution,
    });
  };

  const handleRefinePrompt = async () => {
    if (!prompt || isRefiningPrompt) return;
    setIsRefiningPrompt(true);
    setRefineError(null);
    try {
      const refined = await refinePrompt(prompt);
      setPrompt(refined);
    } catch (err) {
      setRefineError(err instanceof Error ? err.message : "Đã xảy ra lỗi không xác định.");
    } finally {
      setIsRefiningPrompt(false);
    }
  };


  return (
    <div className="bg-gray-800/70 p-6 rounded-xl border border-gray-700 space-y-6 h-full flex flex-col">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ImageUploader label="Ảnh Khối / Mô Hình 3D" onImageUpload={setBaseImage} allowBackgroundRemoval={true} />
        <ImageUploader label="Ảnh Tham Chiếu" onImageUpload={setStyleImage} />
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
            <label htmlFor="prompt" className="block text-sm font-medium text-teal-300">
                Mô Tả Văn Bản
            </label>
            <button
                onClick={handleRefinePrompt}
                disabled={!prompt || isRefiningPrompt || isLoading}
                className="flex items-center gap-1.5 text-xs text-teal-300 hover:text-teal-200 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors p-1 rounded-md hover:bg-teal-500/10"
                title="Làm rõ prompt với AI"
            >
                {isRefiningPrompt ? (
                <svg className="animate-spin h-4 w-4 text-teal-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                ) : (
                <SparkleIcon className="h-4 w-4" />
                )}
                Làm Rõ
            </button>
        </div>
        <textarea
          id="prompt"
          rows={4}
          className="w-full bg-gray-900 border border-gray-600 rounded-md p-3 text-sm text-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors placeholder-gray-500"
          placeholder="VD: Thẩm mỹ wabi-sabi lấy cảm hứng từ Nhật Bản với gỗ cũ..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
        {refineError && <p className="text-red-400 text-xs mt-1">{refineError}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-teal-300 mb-2">Độ Phân Giải</label>
        <div className="grid grid-cols-3 gap-2">
          {RESOLUTION_OPTIONS.map((res) => (
            <button
              key={res}
              type="button"
              onClick={() => setResolution(res)}
              className={`px-3 py-2 text-sm font-semibold rounded-md transition-all duration-200 ${
                resolution === res
                  ? 'bg-teal-500 text-white shadow-lg'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {res}
            </button>
          ))}
        </div>
      </div>
      
      {error && <p className="text-red-400 text-sm">{error}</p>}

      <div className="pt-4 mt-auto">
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-bold py-3 px-4 rounded-lg shadow-lg hover:shadow-teal-500/40 transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Đang tạo...
            </>
          ) : (
            <>
              <GenerateIcon />
              Tạo Ảnh
            </>
          )}
        </button>
      </div>
    </div>
  );
};