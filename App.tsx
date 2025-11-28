import React, { useState, useRef, useEffect } from 'react';
import { Upload, Film, Play, Download, Sparkles, Zap, RefreshCw, AlertCircle, Layers, Image as ImageIcon } from 'lucide-react';
import { AppState } from './types';
import { ensureApiKey, generateSketchAnimation } from './services/geminiService';
import { LoadingOverlay } from './components/LoadingOverlay';

// A more generic prompt base that encourages detail but doesn't assume romance
const DEFAULT_PROMPT = "A cinematic, realistic 3D animation of the sketch coming to life. High quality details, realistic textures, dynamic lighting, 4k resolution.";

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>(DEFAULT_PROMPT);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup object URLs to avoid memory leaks
  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
      if (generatedVideoUrl) URL.revokeObjectURL(generatedVideoUrl);
    };
  }, [imagePreview, generatedVideoUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedImage(file);
      const url = URL.createObjectURL(file);
      setImagePreview(url);
      setError(null);
      setGeneratedVideoUrl(null);
      setAppState(AppState.IDLE);
    }
  };

  const handleGenerate = async () => {
    if (!selectedImage) {
      setError("Please upload a source sketch first.");
      return;
    }

    try {
      setAppState(AppState.UPLOADING);
      const hasKey = await ensureApiKey();
      if (!hasKey) {
        setAppState(AppState.IDLE);
        setError("An API key is required to generate videos. Please select a valid project.");
        return;
      }

      setAppState(AppState.GENERATING);
      setStatusMessage("Initializing generation...");

      const videoUrl = await generateSketchAnimation(
        selectedImage,
        prompt,
        (msg) => setStatusMessage(msg)
      );

      setGeneratedVideoUrl(videoUrl);
      setAppState(AppState.COMPLETE);

    } catch (err: any) {
      console.error(err);
      setAppState(AppState.ERROR);
      setError(err.message || "Something went wrong during generation.");
    }
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setGeneratedVideoUrl(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 font-sans">
      
      {/* Header */}
      <header className="w-full py-5 px-6 border-b border-slate-200 bg-white sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 text-white p-2.5 rounded-lg shadow-sm">
                <Layers size={22} fill="currentColor" className="text-indigo-400" />
            </div>
            <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">Truth of Source</h1>
                <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">Sketch Animator</p>
            </div>
          </div>
          <button 
            onClick={() => window.open('https://ai.google.dev/gemini-api/docs/billing', '_blank')}
            className="text-xs font-medium text-slate-400 hover:text-indigo-600 transition-colors"
          >
            Billing Info
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-6 md:p-10 space-y-10">
        
        {/* Intro Text */}
        <div className="space-y-3 py-6 border-b border-slate-200">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
            Reveal the reality within the lines.
          </h2>
          <p className="text-slate-600 max-w-2xl text-lg leading-relaxed">
            Upload your sketch—whether it's an intense action figure, a serene landscape, or a technical design—and watch it transform into its intended reality using cinematic 3D generation.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
            
            {/* Left Column: Input & Controls */}
            <div className="lg:col-span-5 space-y-6">
                
                {/* Image Upload Area */}
                <div 
                    className={`
                        relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 group
                        ${imagePreview 
                            ? 'border-indigo-200 bg-white' 
                            : 'border-slate-300 bg-slate-100 hover:bg-white hover:border-indigo-400 cursor-pointer'}
                    `}
                >
                    <input 
                        type="file" 
                        accept="image/*" 
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        onChange={handleFileChange}
                        ref={fileInputRef}
                    />
                    
                    {imagePreview ? (
                        <div className="relative w-full aspect-[4/3] bg-slate-900 rounded-lg overflow-hidden shadow-md">
                            <img src={imagePreview} alt="Sketch preview" className="w-full h-full object-contain opacity-90" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="bg-white/90 text-slate-900 px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm">
                                    Change Sketch
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-10 space-y-4">
                            <div className="bg-white p-4 rounded-full shadow-sm group-hover:shadow-md transition-shadow">
                                <Upload className="w-8 h-8 text-indigo-600" />
                            </div>
                            <div>
                                <h3 className="text-base font-semibold text-slate-900">Upload Source Sketch</h3>
                                <p className="text-sm text-slate-500 mt-1">Supports PNG, JPG</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Prompt Configuration */}
                <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Sparkles size={14} className="text-indigo-500" />
                        Context & Atmosphere
                    </label>
                    <textarea 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        className="w-full min-h-[140px] p-4 rounded-lg border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none text-sm leading-relaxed font-medium placeholder-slate-400"
                        placeholder="E.g. An intense cyberpunk warrior in rain, a peaceful zen garden with flowing water..."
                    />
                    <p className="text-xs text-slate-400 mt-3">
                        Describe the vibe (Action, Serene, Scary, etc.) to guide the transformation.
                    </p>
                </div>

                {/* Action Button */}
                <button
                    onClick={handleGenerate}
                    disabled={!selectedImage || appState === AppState.GENERATING}
                    className={`
                        w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all transform active:scale-[0.98]
                        flex items-center justify-center gap-3
                        ${!selectedImage 
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
                            : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
                        }
                    `}
                >
                    {appState === AppState.GENERATING ? (
                        <span className="animate-pulse">Processing...</span>
                    ) : (
                        <>
                            <Zap size={20} className={selectedImage ? "fill-white" : ""} />
                            Manifest Animation
                        </>
                    )}
                </button>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-start gap-3 text-sm">
                        <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        <p>{error}</p>
                    </div>
                )}
            </div>

            {/* Right Column: Result */}
            <div className="lg:col-span-7 bg-white rounded-2xl p-2 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col min-h-[500px]">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <div className="flex items-center gap-2 text-slate-700">
                        <Film size={18} />
                        <h3 className="font-semibold">Output Monitor</h3>
                    </div>
                    {appState === AppState.COMPLETE && (
                        <button 
                            onClick={handleReset}
                            className="text-xs font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-slate-50 transition-colors"
                        >
                            <RefreshCw size={14} />
                            Reset
                        </button>
                    )}
                </div>

                <div className="flex-1 bg-slate-950 rounded-xl overflow-hidden relative group m-2 flex items-center justify-center">
                    {generatedVideoUrl ? (
                        <video 
                            src={generatedVideoUrl} 
                            controls 
                            autoPlay 
                            loop 
                            className="w-full h-full object-contain"
                        />
                    ) : (
                        <div className="text-center p-8 space-y-6 opacity-30">
                            <div className="w-24 h-24 border-2 border-slate-700 border-dashed rounded-2xl mx-auto flex items-center justify-center">
                                <ImageIcon className="w-10 h-10 text-slate-500" />
                            </div>
                            <div className="space-y-1">
                                <p className="text-slate-400 font-medium text-lg">Awaiting Input Signal</p>
                                <p className="text-slate-600 text-sm">Upload a sketch to begin simulation</p>
                            </div>
                        </div>
                    )}
                </div>

                {generatedVideoUrl && (
                    <div className="p-4 border-t border-slate-100">
                        <a 
                            href={generatedVideoUrl} 
                            download="truth-of-source-animation.mp4"
                            className="w-full py-3 bg-slate-900 text-white rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
                        >
                            <Download size={18} />
                            Save Transmission
                        </a>
                    </div>
                )}
            </div>
        </div>
      </main>

      {/* Loading Overlay */}
      {appState === AppState.GENERATING && (
        <LoadingOverlay message={statusMessage} />
      )}
    </div>
  );
};

export default App;