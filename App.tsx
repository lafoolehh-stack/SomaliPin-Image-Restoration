import React, { useState } from 'react';
import { restoreImage } from './services/geminiService';
import { ImageUpload } from './components/ImageUpload';
import { Button } from './components/Button';
import { ComparisonView } from './components/ComparisonView';
import { Sparkles, History, AlertCircle, Zap, Star, Eraser } from 'lucide-react';
import { RestorationState } from './types';

function App() {
  const [state, setState] = useState<RestorationState>({
    originalImage: null,
    restoredImage: null,
    isProcessing: false,
    error: null,
    statusMessage: '',
    qualityMode: 'high', // Default to high quality
    removeWatermark: false, // Default to false
  });

  const handleImageSelected = (base64: string, mimeType: string) => {
    setState(prev => ({ 
      ...prev, 
      originalImage: base64, 
      restoredImage: null, // Reset restored on new upload
      error: null 
    }));
  };

  const handleRestore = async () => {
    if (!state.originalImage) return;

    setState(prev => ({ 
      ...prev, 
      isProcessing: true, 
      error: null,
      statusMessage: state.qualityMode === 'high' ? 'Initializing 8K resolution engine...' : 'Initializing rapid restoration...'
    }));

    try {
      // Sequence of fake status messages to keep user engaged during processing
      const statusInterval = setInterval(() => {
        setState(prev => {
          let msgs = prev.qualityMode === 'high' 
            ? [
              'Analyzing facial geometry...',
              'Locking Somali identity features...',
              'Upscaling to 8K resolution...',
              'Enhancing authentic skin texture...',
              'Applying cinematic lighting...',
              'Rendering final masterpiece...'
            ] 
            : [
              'Scanning image...',
              'Fixing blur...',
              'Colorizing (Somali Context)...',
              'Sharpening details...',
              'Finalizing...'
            ];
          
          if (prev.removeWatermark) {
            msgs.splice(1, 0, 'Cleaning visual noise & overlays...');
          }
          
          const currentIdx = msgs.indexOf(prev.statusMessage);
          // If message not found (e.g. initial message), start at 0
          const nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % msgs.length;
          
          // Don't loop back to start if we are far in, just hold last message
          if (currentIdx === msgs.length - 1) return prev;
          
          return { ...prev, statusMessage: msgs[nextIdx] };
        });
      }, 2000);

      const mimeType = state.originalImage.split(';')[0].split(':')[1];
      const result = await restoreImage(
        state.originalImage, 
        mimeType, 
        state.qualityMode, 
        state.removeWatermark
      );

      clearInterval(statusInterval);
      setState(prev => ({ 
        ...prev, 
        isProcessing: false, 
        restoredImage: result,
        statusMessage: 'Complete!'
      }));

    } catch (err: any) {
      setState(prev => ({ 
        ...prev, 
        isProcessing: false, 
        error: err.message || "An unexpected error occurred during restoration."
      }));
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f11] text-gray-100 flex flex-col">
      
      {/* Header */}
      <header className="border-b border-gray-800 bg-[#0f0f11]/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-300 to-amber-600 rounded-lg flex items-center justify-center shadow-lg shadow-amber-500/20">
              <History className="text-black w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold tracking-tight text-white">SomaliPin</h1>
              <p className="text-xs text-amber-500/80 font-medium uppercase tracking-widest">Restoration Engine</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center justify-start pt-12 pb-24 px-4 sm:px-6">
        <div className="w-full max-w-4xl space-y-12">
          
          {/* Intro Text */}
          <div className="text-center space-y-4">
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-white leading-tight">
              Bring History Into <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500">Focus</span>
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              Transform historical black & white photos into modern portraits while strictly preserving the subject's identity.
            </p>
          </div>

          {/* Workspace */}
          <div className="space-y-8 animate-fade-in">
            
            {/* Upload Section */}
            <div className="bg-gray-900/30 border border-gray-800 p-1 rounded-3xl">
              <div className="bg-[#0f0f11] rounded-[22px] p-6 md:p-8 space-y-6">
                <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium text-white flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-gray-800 text-gray-400 flex items-center justify-center text-xs font-bold border border-gray-700">1</span>
                      Upload Portrait
                    </h3>
                </div>
                <ImageUpload 
                  onImageSelected={handleImageSelected} 
                  currentImage={state.originalImage} 
                />
              </div>
            </div>

            {/* Action Section */}
            <div className="flex justify-center">
                {state.originalImage && !state.restoredImage && (
                  <div className="flex flex-col items-center gap-4 w-full max-w-md">
                      
                      {/* Controls Container */}
                      <div className="w-full space-y-3 bg-gray-900/30 p-4 rounded-2xl border border-gray-800/50">
                        
                        {/* Quality Toggle */}
                        <div className="bg-gray-800/50 p-1 rounded-full border border-gray-700 flex w-full">
                          <button
                            onClick={() => setState(prev => ({ ...prev, qualityMode: 'fast' }))}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                              state.qualityMode === 'fast' 
                                ? 'bg-gray-700 text-white shadow-sm' 
                                : 'text-gray-400 hover:text-white'
                            }`}
                          >
                            <Zap size={16} className={state.qualityMode === 'fast' ? 'text-amber-400' : ''} />
                            Standard
                          </button>
                          <button
                            onClick={() => setState(prev => ({ ...prev, qualityMode: 'high' }))}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                              state.qualityMode === 'high' 
                                ? 'bg-gray-700 text-white shadow-sm ring-1 ring-amber-500/30' 
                                : 'text-gray-400 hover:text-white'
                            }`}
                          >
                            <Star size={16} className={state.qualityMode === 'high' ? 'text-amber-400' : ''} />
                            Ultra (8K)
                          </button>
                        </div>

                        {/* Watermark Removal Toggle */}
                        <div 
                          className="flex items-center justify-between bg-gray-800/50 p-3 rounded-xl border border-gray-700 cursor-pointer hover:bg-gray-800 transition-colors group"
                          onClick={() => setState(prev => ({ ...prev, removeWatermark: !prev.removeWatermark }))}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg transition-colors duration-200 ${state.removeWatermark ? 'bg-amber-500/20 text-amber-400' : 'bg-gray-700/50 text-gray-500 group-hover:text-gray-400'}`}>
                                    <Eraser size={18} />
                                </div>
                                <div className="text-left">
                                    <p className={`text-sm font-medium transition-colors ${state.removeWatermark ? 'text-white' : 'text-gray-300'}`}>Remove Watermarks</p>
                                    <p className="text-xs text-gray-500">Cleaner & Overlays</p>
                                </div>
                            </div>
                            <div className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ${state.removeWatermark ? 'bg-amber-500' : 'bg-gray-700'}`}>
                                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${state.removeWatermark ? 'translate-x-5' : 'translate-x-0'}`}></div>
                            </div>
                        </div>

                      </div>

                      <Button 
                        onClick={handleRestore} 
                        isLoading={state.isProcessing}
                        className="w-full h-14 text-lg shadow-amber-500/20 shadow-xl mt-2"
                      >
                        <Sparkles className="w-5 h-5 mr-2" />
                        {state.qualityMode === 'high' ? 'Modernize (8K Ultra)' : 'Modernize (Fast)'}
                      </Button>
                      
                      {state.isProcessing && (
                        <p className="text-sm text-amber-400/80 animate-pulse font-medium">
                          {state.statusMessage}
                        </p>
                      )}
                  </div>
                )}
            </div>

            {/* Error Display */}
            {state.error && (
              <div className="bg-red-900/20 border border-red-900/50 rounded-lg p-4 flex items-center gap-3 text-red-200">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm">{state.error}</p>
              </div>
            )}

            {/* Result Section */}
            {state.restoredImage && state.originalImage && (
              <div className="bg-gray-900/30 border border-gray-800 p-1 rounded-3xl animate-slide-up">
                <div className="bg-[#0f0f11] rounded-[22px] p-6 md:p-8 space-y-6">
                  <div className="flex justify-between items-center">
                      <h3 className="text-lg font-medium text-white flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-amber-500 text-black flex items-center justify-center text-xs font-bold shadow-lg shadow-amber-500/50">2</span>
                        Restoration Result
                      </h3>
                      <div className="flex gap-2">
                        {state.removeWatermark && (
                           <span className="text-xs bg-gray-800 text-amber-500/80 px-2 py-1 rounded border border-gray-700 flex items-center gap-1">
                             <Eraser size={10} /> Cleaned
                           </span>
                        )}
                        <span className="text-xs bg-gray-800 text-gray-400 px-2 py-1 rounded border border-gray-700">
                          Mode: {state.qualityMode === 'high' ? 'Ultra (8K)' : 'Standard'}
                        </span>
                      </div>
                  </div>
                  <ComparisonView 
                    original={state.originalImage} 
                    restored={state.restoredImage} 
                  />
                  <div className="flex justify-center pt-4">
                      <button 
                        onClick={() => setState(prev => ({ ...prev, restoredImage: null }))}
                        className="text-gray-500 hover:text-white text-sm transition-colors"
                      >
                        Start Over
                      </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </main>
      
      {/* Footer */}
      <footer className="border-t border-gray-800 py-8 bg-[#0f0f11]">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-gray-500 text-sm">
           <p>© 2024 SomaliPin. All rights reserved.</p>
           <p>Powered by Gemini 2.5 Flash</p>
        </div>
      </footer>
    </div>
  );
}

export default App;