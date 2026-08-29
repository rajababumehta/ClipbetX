import React from 'react';
import { AlertTriangle, ShieldCheck, HeartHandshake, Github, Code } from 'lucide-react';

interface DisclaimerFooterProps {
  onOpenGithubInfo?: () => void;
}

export const DisclaimerFooter: React.FC<DisclaimerFooterProps> = ({ onOpenGithubInfo }) => {
  return (
    <footer className="pt-4 pb-28 px-4 max-w-4xl mx-auto text-center">
      {/* Disclaimer Box with Elegant Dark Danger Alert */}
      <div className="bg-red-500/5 border border-red-500/20 p-4 rounded-xl text-xs text-red-300 leading-relaxed mb-8 flex items-start sm:items-center gap-3 text-left sm:text-center justify-center">
        <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5 sm:mt-0" />
        <div>
          <strong className="block sm:inline font-bold text-red-400">⚠️ वैधानिक सावधानी: </strong>
          <span>
            यो केवल शैक्षिक उद्देश्यका लागि डिजाइन डेमो हो। नेपालमा अनलाइन जुवा र बेटिङ गैरकानूनी छ। वास्तविक पैसाको खेलमा संलग्न नहुनुहोस्।
          </span>
        </div>
      </div>

      {/* Trust & Safety Badges */}
      <div className="flex flex-wrap justify-center gap-4 text-xs text-gray-400 mb-6">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#00e5ff]" />
          १८+ उमेर प्रतिबन्ध
        </span>
        <span className="text-gray-600">•</span>
        <span className="flex items-center gap-1.5">
          <HeartHandshake className="w-4 h-4 text-[#ffd700]" />
          जिम्मेवार मनोरञ्जन
        </span>
        <span className="text-gray-600">•</span>
        <span className="flex items-center gap-1.5 text-gray-300">
          <Code className="w-4 h-4 text-[#00e5ff]" />
          GitHub Ready Web Template
        </span>
      </div>

      {/* Copyright */}
      <div className="text-[11px] text-gray-500 leading-relaxed border-t border-gray-800 pt-4">
        <p className="font-medium text-gray-400">
          © 2026 clipbetX Demo Template — For Design Exploration & Portfolio Showcase
        </p>
        <p className="text-[10px] mt-1 text-gray-600">
          Clean React + TypeScript + Tailwind Elegant Dark Architecture
        </p>
      </div>
    </footer>
  );
};
