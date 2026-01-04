import React from "react";
import ModelViewer3D from "@/components/ModelViewer3D";
import { MadeWithDyad } from "@/components/made-with-dyad";

const Index = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="py-6 border-b border-gray-200">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">PWA AR Prototype</h1>
            <p className="text-sm text-gray-600">Visualizar e testar modelos em AR (Quick Look / Scene Viewer).</p>
          </div>
          <div className="text-sm text-gray-500">Protótipo simples • React + TypeScript</div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <ModelViewer3D />
      </main>

      <footer className="py-6">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <MadeWithDyad />
          <div className="text-xs text-gray-400">Troque os modelos em src/components/ModelViewer3D.tsx</div>
        </div>
      </footer>
    </div>
  );
};

export default Index;