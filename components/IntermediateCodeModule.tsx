import React from 'react';
import { Layers, ArrowRight } from 'lucide-react';

interface IntermediateCodeModuleProps {
  irLines: string[];
}

const IntermediateCodeModule: React.FC<IntermediateCodeModuleProps> = ({ irLines }) => {
  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 shadow-sm flex flex-col">
        <div className="flex items-center gap-2 mb-2">
            <Layers className="w-5 h-5 text-brand-400" />
            <h3 className="text-sm font-semibold text-slate-300">三地址码 (Three-Address Code)</h3>
        </div>
        <p className="text-xs text-slate-500">
            中间代码（IR）是介于源代码和机器码之间的一种表示。
            这里展示的是类似于 Quadruples 的三地址码格式。
        </p>
      </div>

      <div className="flex-1 overflow-auto bg-slate-900 rounded-lg border border-slate-700 p-6 font-mono text-sm relative">
        <div className="absolute top-0 left-0 bottom-0 w-12 bg-slate-800/50 border-r border-slate-700 flex flex-col items-center py-6 text-slate-600 select-none">
            {irLines.map((_, i) => <div key={i} className="leading-8">{i + 1}</div>)}
        </div>
        <div className="pl-16 space-y-0">
            {irLines.length === 0 ? (
                 <div className="text-slate-500 italic mt-4">等待输入生成中间代码...</div>
            ) : (
                irLines.map((line, idx) => {
                    const [lhs, rhs] = line.split('=');
                    return (
                        <div key={idx} className="flex items-center gap-4 h-8 hover:bg-slate-800/50 rounded px-2 -ml-2 transition-colors group">
                            <span className="text-orange-300 font-bold min-w-[3ch] text-right">{lhs}</span>
                            <ArrowRight size={14} className="text-slate-600" />
                            <span className="text-slate-300">{rhs}</span>
                        </div>
                    );
                })
            )}
        </div>
      </div>
    </div>
  );
};

export default IntermediateCodeModule;
