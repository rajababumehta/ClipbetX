import React, { useState } from 'react';
import { X, Download, Smartphone, Apple, QrCode, CheckCircle2, ShieldCheck } from 'lucide-react';

interface AppDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AppDownloadModal: React.FC<AppDownloadModalProps> = ({ isOpen, onClose }) => {
  const [downloading, setDownloading] = useState(false);
  const [downloadComplete, setDownloadComplete] = useState(false);

  if (!isOpen) return null;

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      setDownloadComplete(true);
    }, 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-up"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#111113] rounded-t-3xl sm:rounded-2xl border-t sm:border border-gray-800 p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] relative max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#00e5ff]/10 border border-[#00e5ff]/30 flex items-center justify-center text-[#00e5ff]">
              <Smartphone className="w-4 h-4" />
            </div>
            <h3 className="text-lg font-black text-white">clipbetX मोबाइल एप</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#1A1A1C] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {downloadComplete ? (
          <div className="text-center py-6">
            <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto mb-3 animate-bounce" />
            <h4 className="font-bold text-base text-white">
              एप सफलतापूर्वक डाउनलोड भयो!
            </h4>
            <p className="text-xs text-gray-400 mt-1 mb-4">
              clipbetX-v2.4.apk (डेमो प्याकेज) स्थापनाका लागि तयार छ।
            </p>
            <button
              onClick={() => {
                setDownloadComplete(false);
                onClose();
              }}
              className="px-6 py-2.5 rounded-xl bg-[#00e5ff] text-[#001018] font-bold text-xs"
            >
              सम्पन्न
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#161618] border border-gray-800 flex items-center gap-3">
              <div className="w-16 h-16 rounded-xl bg-white p-1.5 flex items-center justify-center flex-shrink-0">
                {/* Simulated QR Code */}
                <div className="w-full h-full border-2 border-black grid grid-cols-4 gap-0.5 p-0.5 bg-black">
                  <div className="bg-white"></div>
                  <div className="bg-black"></div>
                  <div className="bg-white"></div>
                  <div className="bg-white"></div>
                  <div className="bg-black"></div>
                  <div className="bg-white"></div>
                  <div className="bg-black"></div>
                  <div className="bg-white"></div>
                  <div className="bg-white"></div>
                  <div className="bg-white"></div>
                  <div className="bg-black"></div>
                  <div className="bg-white"></div>
                  <div className="bg-white"></div>
                  <div className="bg-black"></div>
                  <div className="bg-white"></div>
                  <div className="bg-black"></div>
                </div>
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-gray-200">मोबाइलबाट स्क्यान गर्नुहोस्</div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  क्यामरा वा QR स्क्यानर खोलेर सिधै डाउनलोड गर्नुहोस्
                </div>
                <div className="text-[10px] text-[#ffd700] font-semibold mt-1">
                  संस्करण: v2.4.1 (Android / iOS)
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Android APK */}
              <button
                onClick={handleDownload}
                disabled={downloading}
                className="p-3.5 rounded-xl bg-[#161618] border border-gray-800 hover:border-gray-700 text-left transition-all active:scale-95 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2">
                  <Smartphone className="w-5 h-5 text-emerald-400" />
                  <span className="text-[10px] font-bold text-[#00e5ff]">APK</span>
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-200">Android डाउनलोड</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">प्रत्यक्ष .apk फाइल</div>
                </div>
              </button>

              {/* iOS Web App */}
              <button
                onClick={handleDownload}
                disabled={downloading}
                className="p-3.5 rounded-xl bg-[#161618] border border-gray-800 hover:border-gray-700 text-left transition-all active:scale-95 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2">
                  <Apple className="w-5 h-5 text-white" />
                  <span className="text-[10px] font-bold text-[#ffd700]">PWA</span>
                </div>
                <div>
                  <div className="text-xs font-bold text-gray-200">iOS स्थापना</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">होमस्क्रिनमा थप्नुहोस्</div>
                </div>
              </button>
            </div>

            {/* Direct Download Action Button */}
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="w-full py-3.5 rounded-xl font-bold text-xs bg-[#00e5ff] text-[#001018] shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 mt-2"
            >
              {downloading ? (
                <span>डाउनलोड हुँदैछ...</span>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>निःशुल्क APK डाउनलोड गर्नुहोस् (२४ MB)</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-400 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>१००% भाइरस रहित तथा सुरक्षित प्याकेज</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
