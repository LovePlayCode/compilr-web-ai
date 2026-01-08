import React from 'react';
import { ASTNode, NodeKind } from '../types';
import { GitBranch, AlertCircle, Circle, Box, Layers, Hash, Type, Braces } from 'lucide-react';

interface ParserModuleProps {
  ast: ASTNode;
}

// 节点图标组件
const NodeIcon: React.FC<{ kind: NodeKind }> = ({ kind }) => {
  switch (kind) {
    case NodeKind.PROGRAM: return <Layers size={14} className="text-purple-400" />;
    case NodeKind.VARIABLE_DECLARATION: return <Box size={14} className="text-blue-400" />;
    case NodeKind.BINARY_EXPRESSION: return <GitBranch size={14} className="text-orange-400" />;
    case NodeKind.LITERAL: return <Hash size={14} className="text-green-400" />;
    case NodeKind.IDENTIFIER: return <Type size={14} className="text-yellow-400" />;
    default: return <Circle size={10} className="text-slate-400" />;
  }
};

// 单个节点卡片样式
const NodeCard: React.FC<{ node: ASTNode }> = ({ node }) => {
  const getNodeStyles = (kind: NodeKind) => {
    switch (kind) {
      case NodeKind.PROGRAM: return 'border-purple-500/30 bg-purple-500/10 text-purple-200';
      case NodeKind.VARIABLE_DECLARATION: return 'border-blue-500/30 bg-blue-500/10 text-blue-200';
      case NodeKind.BINARY_EXPRESSION: return 'border-orange-500/30 bg-orange-500/10 text-orange-200';
      case NodeKind.LITERAL: return 'border-green-500/30 bg-green-500/10 text-green-200';
      case NodeKind.IDENTIFIER: return 'border-yellow-500/30 bg-yellow-500/10 text-yellow-200';
      case NodeKind.ERROR: return 'border-red-500/50 bg-red-500/20 text-red-200';
      default: return 'border-slate-600 bg-slate-800 text-slate-300';
    }
  };

  return (
    <div className={`
      relative z-10 flex items-center gap-2 px-3 py-2 rounded-lg border shadow-sm
      font-mono text-sm transition-all hover:scale-110 hover:shadow-md hover:brightness-110
      whitespace-nowrap group bg-slate-900/80 backdrop-blur-sm
      ${getNodeStyles(node.kind)}
    `}>
      <div className="opacity-70 group-hover:opacity-100 transition-opacity">
        <NodeIcon kind={node.kind} />
      </div>
      <div className="flex flex-col leading-none gap-0.5 items-start">
        <span className="font-bold tracking-tight text-[8px] opacity-60 uppercase">{node.kind}</span>
        {node.value && <span className="font-bold text-white text-xs max-w-[150px] truncate">{node.value}</span>}
      </div>
    </div>
  );
};

// 递归树分支组件 (水平布局)
const TreeBranch: React.FC<{ node: ASTNode }> = ({ node }) => {
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="flex flex-col items-center">
      <NodeCard node={node} />
      
      {hasChildren && (
        <>
          {/* 从父节点向下的连接线 */}
          <div className="w-px h-6 bg-slate-600/50"></div>
          
          <div className="flex items-start">
             {node.children!.map((child, idx) => {
                const isFirst = idx === 0;
                const isLast = idx === node.children!.length - 1;
                const isOnly = node.children!.length === 1;
                
                return (
                   <div key={idx} className="flex flex-col items-center relative px-2 sm:px-4">
                      {/* 横向连接线 (Bus Lines) */}
                      {!isOnly && (
                         <>
                            {/* 向左延伸的线 (除了第一个节点) */}
                            {!isFirst && (
                              <div className="absolute top-0 right-1/2 w-1/2 h-px bg-slate-600/50"></div>
                            )}
                            {/* 向右延伸的线 (除了最后一个节点) */}
                            {!isLast && (
                              <div className="absolute top-0 left-1/2 w-1/2 h-px bg-slate-600/50"></div>
                            )}
                         </>
                      )}
                      
                      {/* 从横线向下到子节点的连接线 */}
                      <div className="w-px h-6 bg-slate-600/50"></div>
                      
                      {/* 递归渲染子分支 */}
                      <TreeBranch node={child} />
                   </div>
                );
             })}
          </div>
        </>
      )}
    </div>
  );
};

const ParserModule: React.FC<ParserModuleProps> = ({ ast }) => {
  return (
    <div className="h-full flex flex-col space-y-4">
       {/* 顶部说明栏 */}
       <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 shadow-sm flex justify-between items-center shrink-0">
        <div className="flex flex-col">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
            <Braces className="w-4 h-4 text-brand-400" />
            抽象语法树 (AST)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
                代码被解析为树状层级结构。这棵树展示了运算的优先级和语句的嵌套关系。
            </p>
        </div>
        {ast.kind === NodeKind.ERROR && (
            <div className="flex items-center gap-2 text-red-400 text-xs font-bold px-2 py-1 bg-red-900/20 rounded border border-red-900/50">
                <AlertCircle size={14} />
                解析错误
            </div>
        )}
      </div>

      {/* 树形可视化区域 */}
      <div className="flex-1 overflow-auto bg-[#0b1120] rounded-lg border border-slate-800 shadow-inner relative cursor-move">
         {/* 背景网格装饰 */}
         <div className="absolute inset-0 opacity-5 pointer-events-none" 
              style={{ backgroundImage: 'radial-gradient(#4b5563 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
         </div>
         
         <div className="min-w-max p-12 mx-auto flex justify-center">
            <TreeBranch node={ast} />
         </div>
      </div>
    </div>
  );
};

export default ParserModule;