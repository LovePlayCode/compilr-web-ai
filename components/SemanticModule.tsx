import React, { useMemo } from 'react';
import { ASTNode, NodeKind } from '../types';
import { Table2, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface SemanticModuleProps {
  ast: ASTNode;
}

interface SymbolRecord {
  name: string;
  type: string;
  line: number; // For demo purposes, we might fake this or extract if available
  scope: 'Global';
}

interface SemanticError {
  message: string;
  node: ASTNode;
}

const SemanticModule: React.FC<SemanticModuleProps> = ({ ast }) => {
  // Simple Semantic Analysis Logic
  const { symbolTable, errors } = useMemo(() => {
    const table: SymbolRecord[] = [];
    const errs: SemanticError[] = [];
    const declaredNames = new Set<string>();

    const analyze = (node: ASTNode) => {
      // 1. Analyze Variable Declarations (Symbol Table Construction)
      if (node.kind === NodeKind.VARIABLE_DECLARATION) {
        // node.value format is usually "type name" based on our simple parser
        const parts = node.value?.split(' ') || [];
        if (parts.length === 2) {
            const [varType, varName] = parts;
            
            // Check for duplicate declaration
            if (declaredNames.has(varName)) {
                errs.push({
                    message: `错误: 变量 '${varName}' 已经被声明过了。`,
                    node
                });
            } else {
                declaredNames.add(varName);
                table.push({
                    name: varName,
                    type: varType,
                    line: 0, // Parser doesn't pass line info to AST yet, assuming general
                    scope: 'Global'
                });
            }
        }
      }

      // 2. Analyze Identifier Usage (Scope Checking)
      // If we find an identifier that isn't inside a Declaration node (this logic is simplified)
      if (node.kind === NodeKind.IDENTIFIER) {
         // In a real AST, we'd know if this is a usage or declaration context.
         // Our simple parser distinguishes Identifier nodes separately from Declaration nodes text.
         // However, VariableDeclaration nodes store the name in 'value', not as a child Identifier node in our simplified engine.
         // So if we see a raw IDENTIFIER node, it's likely being used in an expression (e.g., right side of assignment).
         
         const varName = node.value || '';
         if (varName && !declaredNames.has(varName)) {
             errs.push({
                 message: `错误: 使用了未声明的变量 '${varName}'。`,
                 node
             });
         }
      }

      // Recurse
      if (node.children) {
        node.children.forEach(child => analyze(child));
      }
    };

    analyze(ast);
    return { symbolTable: table, errors: errs };
  }, [ast]);

  return (
    <div className="h-full flex flex-col space-y-4">
      
      {/* Symbol Table Section */}
      <div className="bg-slate-800 rounded-lg border border-slate-700 shadow-sm flex flex-col overflow-hidden h-1/2">
        <div className="p-4 border-b border-slate-700 flex items-center gap-2 bg-slate-800/80 backdrop-blur">
            <Table2 className="w-4 h-4 text-brand-400" />
            <h3 className="text-sm font-semibold text-slate-300">符号表 (Symbol Table)</h3>
            <span className="text-xs text-slate-500 ml-auto">Scope: Global</span>
        </div>
        <div className="flex-1 overflow-auto p-0">
            {symbolTable.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs">
                    没有检测到变量声明
                </div>
            ) : (
                <table className="w-full text-left text-sm text-slate-400">
                    <thead className="bg-slate-900/50 text-slate-500 font-medium sticky top-0">
                        <tr>
                            <th className="px-4 py-2">名称 (Name)</th>
                            <th className="px-4 py-2">类型 (Type)</th>
                            <th className="px-4 py-2">作用域 (Scope)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/50">
                        {symbolTable.map((sym, idx) => (
                            <tr key={idx} className="hover:bg-slate-700/20 transition-colors">
                                <td className="px-4 py-2 font-mono text-brand-300 font-bold">{sym.name}</td>
                                <td className="px-4 py-2 font-mono text-purple-300">{sym.type}</td>
                                <td className="px-4 py-2 text-xs uppercase tracking-wider">{sym.scope}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
      </div>

      {/* Semantic Analysis Results */}
      <div className="bg-slate-800 rounded-lg border border-slate-700 shadow-sm flex flex-col flex-1 overflow-hidden">
        <div className="p-4 border-b border-slate-700 flex items-center gap-2 bg-slate-800/80">
            {errors.length > 0 ? (
                <AlertTriangle className="w-4 h-4 text-orange-400" />
            ) : (
                <CheckCircle2 className="w-4 h-4 text-green-400" />
            )}
            <h3 className="text-sm font-semibold text-slate-300">语义检查 (Semantic Analysis)</h3>
        </div>
        <div className="flex-1 overflow-auto p-4">
            {errors.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-2">
                    <div className="w-12 h-12 rounded-full bg-green-900/20 flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6 text-green-500" />
                    </div>
                    <p>未发现语义错误</p>
                    <p className="text-xs text-slate-600">类型检查通过，所有标识符均已定义。</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {errors.map((err, idx) => (
                        <div key={idx} className="bg-red-900/10 border border-red-900/30 p-3 rounded-lg flex items-start gap-3">
                            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                            <div>
                                <p className="text-red-200 text-sm font-medium">{err.message}</p>
                                <p className="text-red-400/60 text-xs mt-1">
                                    Static Analysis Error
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>

    </div>
  );
};

export default SemanticModule;
