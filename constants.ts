import { ModuleId } from "./types";
import { FileCode2, Binary, Network, Zap, BookOpen, Layers, Cpu } from "lucide-react";

export const APP_NAME = "Compilr";

export const MODULES = [
  {
    id: ModuleId.INTRO,
    title: "课程简介",
    description: "编译器架构概览",
    icon: BookOpen,
  },
  {
    id: ModuleId.LEXER,
    title: "词法分析 (Lexer)",
    description: "将源代码转换为 Token 流",
    icon: FileCode2,
  },
  {
    id: ModuleId.PARSER,
    title: "语法分析 (Parser)",
    description: "构建抽象语法树 (AST)",
    icon: Network,
  },
  {
    id: ModuleId.SEMANTIC,
    title: "语义分析 (Semantic)",
    description: "类型检查与作用域解析",
    icon: Binary,
  },
  {
    id: ModuleId.IR_GEN,
    title: "中间代码 (IR)",
    description: "生成三地址码 (3AC)",
    icon: Layers,
  },
  {
    id: ModuleId.OPTIMIZATION,
    title: "代码优化 (Opt)",
    description: "优化中间代码 (示例)",
    icon: Zap,
  },
  {
    id: ModuleId.CODE_GEN,
    title: "目标代码 (Codegen)",
    description: "生成汇编指令 (Assembly)",
    icon: Cpu,
  },
];

export const INITIAL_CODE_EXAMPLE = `// 简单的变量声明
int score = 100;
int bonus = 20;
int total = score + bonus * 2;`;

export const TOKEN_COLORS: Record<string, string> = {
  Keyword: "text-purple-400",
  Identifier: "text-blue-400",
  Number: "text-green-400",
  Operator: "text-red-400",
  Punctuation: "text-gray-400",
  String: "text-yellow-400",
  Unknown: "text-red-600 underline",
  Comment: "text-gray-500 italic",
  Whitespace: "opacity-0"
};

export const TOKEN_TYPE_NAMES: Record<string, string> = {
  Keyword: "关键字",
  Identifier: "标识符",
  Number: "数字",
  Operator: "运算符",
  Punctuation: "标点符号",
  String: "字符串",
  Unknown: "未知",
  Comment: "注释",
  Whitespace: "空白"
};