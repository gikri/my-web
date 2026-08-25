'use client';

import { useEffect, useState } from 'react';

export const useWebGLSupport = () => {
  const [supported, setSupported] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      setSupported(!!gl);
    } catch {
      setSupported(false);
    }
  }, []);

  return supported;
};

export const WebGLFallback = () => (
  <div className="flex items-center justify-center h-screen bg-black text-white p-8">
    <div className="max-w-md text-center space-y-4">
      <h1 className="text-2xl font-bold">WebGL이 지원되지 않습니다</h1>
      <p className="text-gray-400">
        이 사이트는 3D 그래픽을 위해 WebGL이 필요합니다.
      </p>
      <div className="text-left bg-gray-900 p-4 rounded text-sm space-y-2">
        <p className="font-semibold">해결 방법:</p>
        <ul className="list-disc list-inside space-y-1 text-gray-300">
          <li>브라우저 하드웨어 가속 활성화</li>
          <li>최신 브라우저 사용 (Chrome, Firefox, Safari)</li>
          <li>GPU 드라이버 업데이트</li>
        </ul>
      </div>
    </div>
  </div>
);
