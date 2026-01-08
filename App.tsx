import React, { useState, useEffect, useMemo } from 'react';
import { MODULES, INITIAL_CODE_EXAMPLE, APP_NAME } from './constants';
import { ModuleId } from './types';
import { tokenize, parse } from './services/compilerEngine';
import { generateIR, generateAssembly } from './services/backendEngine';
import { generateExplanation } from './services/geminiService';
import LexerModule from './components/LexerModule';
import ParserModule from './components/ParserModule';
import SemanticModule from './components/SemanticModule';
import IntermediateCodeModule from './components/IntermediateCodeModule';
import CodeGenerationModule from './components/CodeGenerationModule';
import AITutor from './components/AITutor';
import { 
  Terminal, 
  Code2, 
  Cpu, 
  ChevronRight, 
  Sparkles,
  Info
} from 'lucide-react';

const App: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ModuleId>(ModuleId.LEXER);
  const [code, setCode] = useState(INITIAL_CODE_EXAMPLE);
  const [aiTip, setAiTip] = useState<string>("");
  const [loadingTip, setLoadingTip] = useState(false);

  // Core Compiler State
  const tokens = useMemo(() => tokenize(code), [code]);
  const ast = useMemo(() => parse(tokens), [tokens]);
  const ir = useMemo(() => generateIR(ast), [ast]);
  const assembly = useMemo(() => generateAssembly(ir), [ir]);

  // Fetch AI explanation when module changes
  useEffect(() => {
    let isMounted = true;
    const fetchTip = async () => {
      setLoadingTip(true);
      setAiTip(""); 
      
      const currentModuleInfo = MODULES.find(m => m.id === activeModule);
      if (currentModuleInfo) {
        // Only fetch for specific concepts, Intro is static
        if (activeModule !== ModuleId.INTRO) {
             const explanation = await generateExplanation(currentModuleInfo.title, code);
             if (isMounted) setAiTip(explanation);
        } else {
             if (isMounted) setAiTip("欢迎！请选择左侧的模块开始学习。");
        }
      }
      if (isMounted) setLoadingTip(false);
    };

    fetchTip();
    return () => { isMounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeModule]);

  const ActiveComponent = () => {
    switch (activeModule) {
      case ModuleId.LEXER:
        return <LexerModule tokens={tokens} />;
      case ModuleId.PARSER:
        return <ParserModule ast={ast} />;
      case ModuleId.SEMANTIC:
        return <SemanticModule ast={ast} />;
      case ModuleId.IR_GEN:
        return <IntermediateCodeModule irLines={ir} />;
      case ModuleId.OPTIMIZATION:
        // Reusing IR module for optimization demo (simplified) or placeholder
        return (
            <div className="flex flex-col h-full space-y-4">
                 <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                    <h3 className="text-brand-400 font-bold mb-2">优化演示 (Constant Folding)</h3>
                    <p className="text-slate-400 text-sm">
                        此模块展示优化器如何简化中间代码。
                        例如，它会尝试计算常量表达式的值。
                        (当前演示仅展示原始 IR，实际编译器会在此步骤将其缩减)
                    </p>
                 </div>
                 <IntermediateCodeModule irLines={ir} />
            </div>
        );
      case ModuleId.CODE_GEN:
        return <CodeGenerationModule asmLines={assembly} />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-6">
            <div className="bg-brand-900/30 p-6 rounded-full">
              <Cpu size={64} className="text-brand-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">请选择一个模块</h2>
            <p className="text-slate-400 max-w-md">
              探索编译器从源代码到机器码的完整流程。
              从词法分析开始，看看文本是如何变成 Token 的。
            </p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
      
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 z-10">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold text-white flex items-center gap-2 tracking-tight">
            <Terminal className="text-brand-500" />
            {APP_NAME}
          </h1>
          <p className="text-xs text-slate-500 mt-1">编译原理互动工作室</p>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {MODULES.map((module) => {
             const Icon = module.icon;
             return (
              <button
                key={module.id}
                onClick={() => setActiveModule(module.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-all duration-200 ${
                  activeModule === module.id
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/20'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Icon size={18} />
                <div className="text-left">
                    <div className="font-medium">{module.title}</div>
                </div>
                {activeModule === module.id && <ChevronRight size={14} className="ml-auto" />}
              </button>
             );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
           <div className="bg-slate-800/50 rounded p-3 text-xs text-slate-500">
             <div className="flex items-center gap-2 mb-1 text-slate-300 font-semibold">
                <Info size={12}/> 小贴士
             </div>
             试着修改代码，右侧的可视化面板会实时更新。
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Top Bar / Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4">
             <h2 className="text-lg font-semibold text-white">
                {MODULES.find(m => m.id === activeModule)?.title}
             </h2>
             <span className="px-2 py-0.5 rounded text-[10px] uppercase bg-slate-800 text-slate-400 border border-slate-700 tracking-wider">
               互动模式
             </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-400">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
             系统在线
          </div>
        </header>

        {/* Workspace Grid */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Left: Code Editor */}
          <div className="w-1/3 flex flex-col border-r border-slate-800 bg-slate-900/30">
            <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-mono text-slate-400 flex items-center gap-2">
                <Code2 size={14} /> source.c
              </span>
            </div>
            <textarea
              className="flex-1 w-full bg-transparent p-4 font-mono text-sm text-slate-300 resize-none focus:outline-none leading-relaxed"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
            />
             {/* AI Insight Box (Small) */}
            <div className="h-1/3 border-t border-slate-800 bg-slate-900 p-4 overflow-y-auto">
               <h4 className="text-xs font-bold text-brand-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                 <Sparkles size={12} /> 
                 概念指南
               </h4>
               {loadingTip ? (
                   <div className="animate-pulse flex space-y-2 flex-col mt-2">
                       <div className="h-2 bg-slate-700 rounded w-3/4"></div>
                       <div className="h-2 bg-slate-700 rounded w-1/2"></div>
                   </div>
               ) : (
                   <div className="prose prose-invert prose-sm text-xs text-slate-400 leading-relaxed">
                       {/* Simple markdown rendering or just text */}
                       <div dangerouslySetInnerHTML={{ __html: aiTip.replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-200">$1</strong>').replace(/\n/g, '<br/>') }} />
                   </div>
               )}
            </div>
          </div>

          {/* Center: Visualization */}
          <div className="flex-1 bg-slate-950 p-6 overflow-hidden">
            <ActiveComponent />
          </div>

          {/* Right: AI Chat (Collapsible or Fixed width) */}
          <div className="w-80 shrink-0 border-l border-slate-800">
            <AITutor code={code} />
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;
