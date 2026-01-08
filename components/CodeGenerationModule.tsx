import React from 'react';
import { Cpu, Terminal } from 'lucide-react';

interface CodeGenerationModuleProps {
  asmLines: string[];
}

const CodeGenerationModule: React.FC<CodeGenerationModuleProps> = ({ asmLines }) => {
  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 shadow-sm flex flex-col">
        <div className="flex items-center gap-2 mb-2">
            <Cpu className="w-5 h-5 text-brand-400" />
            <h3 className="text-sm font-semibold text-slate-300">目标代码 (Assembly)</h3>
        </div>
        <p className="text-xs text-slate-500">
            编译器后端的最终阶段。将中间代码转换为特定机器架构的汇编指令（此处为演示用的伪汇编）。
        </p>
      </div>

      <div className="flex-1 overflow-auto bg-[#1e1e1e] rounded-lg border border-slate-700 p-4 font-mono text-sm shadow-inner">
         {asmLines.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-full text-slate-600 gap-2">
                 <Terminal size={32} />
                 <p>等待生成代码...</p>
             </div>
         ) : (
             <div className="flex flex-col">
                {asmLines.map((line, idx) => {
                    // Simple syntax highlighting
                    const isLabel = line.trim().endsWith(':');
                    const isComment = line.trim().startsWith('#') || line.includes(';');
                    const isDirective = line.trim().startsWith('.');
                    
                    let content = <span className="text-slate-300">{line}</span>;

                    if (isComment) {
                        const parts = line.split(/(#|;)/);
                        // Find the split point
                        const commentIdx = line.search(/(#|;)/);
                        if (commentIdx !== -1) {
                             const codePart = line.substring(0, commentIdx);
                             const commentPart = line.substring(commentIdx);
                             content = (
                                <>
                                  <span className="text-blue-300">{codePart}</span>
                                  <span className="text-green-600/80 italic">{commentPart}</span>
                                </>
                             );
                        } else {
                            content = <span className="text-green-600/80 italic">{line}</span>;
                        }
                    } else if (isLabel) {
                        content = <span className="text-yellow-400 font-bold">{line}</span>;
                    } else if (isDirective) {
                        content = <span className="text-purple-400">{line}</span>;
                    } else {
                        // Highlight opcode
                         const parts = line.trim().split(' ');
                         const opcode = parts[0];
                         const args = line.trim().substring(opcode.length);
                         content = (
                             <span className="pl-4 block">
                                 <span className="text-blue-400 font-bold">{opcode}</span>
                                 <span className="text-slate-300">{args}</span>
                             </span>
                         );
                    }

                    return (
                        <div key={idx} className="min-h-[1.25rem]">
                            {content}
                        </div>
                    )
                })}
             </div>
         )}
      </div>
    </div>
  );
};

export default CodeGenerationModule;
