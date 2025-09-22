import React from 'react';

export const Loader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-teal-400"></div>
      <h3 className="text-lg font-semibold text-gray-200 mt-6">Đang kiến tạo tầm nhìn của bạn...</h3>
      <p className="text-gray-400 mt-2 max-w-xs">
        AI đang phân tích vật liệu, ánh sáng và phối cảnh. Quá trình này có thể mất một chút thời gian.
      </p>
    </div>
  );
};