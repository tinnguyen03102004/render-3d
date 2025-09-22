import React, { useState } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { OutputDisplay } from './components/OutputDisplay';
import { editArchitectureImage } from './services/geminiService';
import type { GenerateImageRequest, GenerateImageResponse } from './types';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<GenerateImageResponse[]>([]);
  const [initialRequest, setInitialRequest] = useState<GenerateImageRequest | null>(null);

  const handleGenerate = async (request: GenerateImageRequest) => {
    if (!request.baseImage || !request.styleImage) {
      setError("Vui lòng tải lên cả ảnh cơ sở và ảnh tham chiếu phong cách.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setHistory([]);

    try {
      const result = await editArchitectureImage(request);
      setHistory([result]);
      setInitialRequest(request); // Save the initial request for future edits
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Đã xảy ra lỗi không xác định. Vui lòng kiểm tra console để biết chi tiết.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleDirectEdit = async (adjustmentPrompt: string) => {
    if (!initialRequest || history.length === 0) {
      setError("Không có ảnh nào để chỉnh sửa. Vui lòng tạo một ảnh mới trước.");
      return;
    }
    
    setIsLoading(true);
    setError(null);

    const currentImage = history[history.length - 1].imageUrl;

    const newRequest: GenerateImageRequest = {
        baseImage: currentImage,
        styleImage: initialRequest.styleImage,
        prompt: adjustmentPrompt,
        resolution: initialRequest.resolution,
    };

    try {
        const result = await editArchitectureImage(newRequest, true); // Pass true for regeneration/edit
        setHistory(prev => [...prev, result]); // Add the new image to history
    } catch (err) {
        console.error("Lỗi khi chỉnh sửa ảnh:", err);
        setError(err instanceof Error ? err.message : "Đã xảy ra lỗi khi chỉnh sửa ảnh.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleUndo = () => {
    setHistory(prev => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };


  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700/50 p-4 sticky top-0 z-10">
        <div className="container mx-auto">
          <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-white">
            Tạo ảnh phối cảnh thực tế từ ảnh khối, mô hình 3D 
            <span className="text-base font-normal text-gray-400 ml-2">(by VTN architect)</span>
          </h1>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <ControlPanel onGenerate={handleGenerate} isLoading={isLoading} />
          </div>
          <div className="lg:col-span-8">
            <OutputDisplay 
              history={history} 
              isLoading={isLoading} 
              error={error} 
              onDirectEdit={handleDirectEdit}
              onUndo={handleUndo}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;