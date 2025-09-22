import React, { useState } from 'react';
import { Loader } from './Loader';
import { DownloadIcon, GenerateIcon, UndoIcon } from './icons';
import type { GenerateImageResponse } from '../types';

interface OutputDisplayProps {
  history: GenerateImageResponse[];
  isLoading: boolean;
  error: string | null;
  onDirectEdit: (adjustmentPrompt: string) => void;
  onUndo: () => void;
}

const downloadFile = (dataUrl: string, filename: string) => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const OutputDisplay: React.FC<OutputDisplayProps> = ({ history, isLoading, error, onDirectEdit, onUndo }) => {
  const [adjustmentPrompt, setAdjustmentPrompt] = useState('');

  const activeOutput = history.length > 0 ? history[history.length - 1] : null;

  const handleDownload = () => {
    if (activeOutput) {
      downloadFile(activeOutput.imageUrl, `anh_da_tao.png`);
    }
  };
  
  const handleEditClick = () => {
    if (adjustmentPrompt.trim()) {
      onDirectEdit(adjustmentPrompt);
      setAdjustmentPrompt(''); // Clear prompt after sending
    } else {
      alert("Vui lòng nhập mô tả chỉnh sửa.");
    }
  };

  const canUndo = history.length > 1;

  const renderContent = () => {
    if (isLoading && history.length === 0) { // Show big loader only on initial generation
      return <Loader />;
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-lg font-semibold text-red-300">Tạo Ảnh Thất Bại</h3>
          <p className="text-gray-400 mt-1 max-w-md">{error}</p>
        </div>
      );
    }
    
    if (!activeOutput) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="text-lg font-semibold">Phối cảnh của bạn sẽ xuất hiện ở đây</h3>
          <p className="mt-1 max-w-sm">Tải lên ảnh khối, ảnh tham chiếu, nhập mô tả và nhấp 'Tạo Ảnh' để bắt đầu.</p>
        </div>
      );
    }

    return (
      <div className="flex flex-col h-full">
        <div className="flex-grow relative overflow-hidden rounded-lg bg-gray-900/50">
          <img src={activeOutput.imageUrl} alt="Kiến trúc được tạo" className="w-full h-full object-contain" />
          {isLoading && history.length > 0 && ( // Show overlay loader on edits
            <div className="absolute inset-0 bg-gray-900/80 flex flex-col items-center justify-center rounded-lg">
                <div className="w-12 h-12 border-4 border-dashed rounded-full animate-spin border-teal-400"></div>
                <p className="text-sm mt-4 text-gray-300">Đang áp dụng chỉnh sửa...</p>
            </div>
          )}
        </div>
        <div className="mt-4">
          <h3 className="text-lg font-semibold text-teal-300 mb-2">Chỉnh Sửa Trực Tiếp</h3>
          <textarea
            className="w-full h-24 bg-gray-900 border border-gray-600 rounded-md p-3 text-sm text-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors placeholder-gray-500"
            placeholder="VD: Làm cho ánh sáng ấm hơn, giống hoàng hôn..."
            value={adjustmentPrompt}
            onChange={(e) => setAdjustmentPrompt(e.target.value)}
            spellCheck="false"
            disabled={isLoading}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gray-800/70 p-6 rounded-xl border border-gray-700 min-h-[600px] flex flex-col">
      <div className="flex items-center justify-end mb-4 h-10">
        {history.length > 0 && (
            <div className="flex items-center gap-2">
                <button
                    onClick={onUndo}
                    disabled={!canUndo || isLoading}
                    className="flex items-center gap-2 bg-gray-700 text-gray-200 font-semibold py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Quay lại ảnh trước đó"
                >
                    <UndoIcon />
                    Quay Lại
                </button>
                <button
                    onClick={handleDownload}
                    disabled={isLoading}
                    className="flex items-center gap-2 bg-gray-700 text-gray-200 font-semibold py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50"
                    title="Tải ảnh hiện tại"
                >
                    <DownloadIcon />
                    Tải Ảnh
                </button>
                 <button
                    onClick={handleEditClick}
                    disabled={isLoading}
                    className="flex items-center gap-2 bg-teal-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-teal-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Áp dụng chỉnh sửa cho ảnh"
                >
                    <GenerateIcon />
                    Áp Dụng
                </button>
            </div>
        )}
      </div>
      <div className="flex-grow relative">{renderContent()}</div>
    </div>
  );
};