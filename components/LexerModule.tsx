import React from 'react';
import { Token, TokenType } from '../types';
import { TOKEN_COLORS, TOKEN_TYPE_NAMES } from '../constants';
import { MousePointer2, AlignLeft } from 'lucide-react';

interface LexerModuleProps {
  tokens: Token[];
}

const LexerModule: React.FC<LexerModuleProps> = ({ tokens }) => {
  if (tokens.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-2">
        <AlignLeft size={48} strokeWidth={1} />
        <p>输入代码以查看 Token 流</p>
      </div>
    );
  }

  // Calculate stats
  const stats = tokens.reduce((acc, token) => {
    if (token.type !== TokenType.WHITESPACE && token.type !== TokenType.COMMENT) {
      // Use Chinese names for stats keys
      const name = TOKEN_TYPE_NAMES[token.type] || token.type;
      acc[name] = (acc[name] || 0) + 1;
      acc['总计']++;
    }
    return acc;
  }, { '总计': 0 } as Record<string, number>);

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
           <MousePointer2 className="w-4 h-4 text-brand-400" />
           Token 流分析 (Token Stream)
        </h3>
        <div className="flex flex-wrap gap-2 text-xs">
          {Object.entries(stats).map(([key, value]) => (
            <div key={key} className="bg-slate-900 px-3 py-1 rounded-full border border-slate-700 flex items-center gap-2">
              <span className="text-slate-400">{key}:</span>
              <span className="font-mono text-brand-300 font-bold">{value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-slate-900 rounded-lg border border-slate-700 p-4">
        <div className="flex flex-wrap gap-2 content-start">
          {tokens.map((token, index) => {
            if (token.type === TokenType.WHITESPACE) return null;
            
            return (
              <div
                key={index}
                className="group relative cursor-default hover:scale-105 transition-transform duration-100"
              >
                <div className={`px-3 py-1.5 rounded-md border border-slate-700 bg-slate-800 flex flex-col items-center min-w-[3rem] ${
                    token.type === TokenType.UNKNOWN ? 'border-red-500/50 bg-red-900/10' : ''
                }`}>
                  <span className={`font-mono text-sm font-bold ${TOKEN_COLORS[token.type]}`}>
                    {token.value}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 mt-1 font-semibold">
                    {/* Display simplified EN type or short symbol */}
                    {token.type === TokenType.OPERATOR ? 'OP' : token.type === TokenType.PUNCTUATION ? 'PUNC' : 
                     token.type === TokenType.IDENTIFIER ? 'ID' : 
                     token.type === TokenType.KEYWORD ? 'KW' :
                     token.type === TokenType.NUMBER ? 'NUM' : 'TOK'}
                  </span>
                </div>
                
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max hidden group-hover:block z-20">
                    <div className="bg-black/90 text-white text-xs rounded py-1 px-2 border border-slate-700 shadow-xl">
                        <div className="font-bold mb-0.5 text-brand-200">{TOKEN_TYPE_NAMES[token.type]}</div>
                        行: {token.line}, 列: {token.column}
                    </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LexerModule;
