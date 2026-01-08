export enum TokenType {
  KEYWORD = 'Keyword',
  IDENTIFIER = 'Identifier',
  NUMBER = 'Number',
  OPERATOR = 'Operator',
  PUNCTUATION = 'Punctuation',
  STRING = 'String',
  UNKNOWN = 'Unknown',
  WHITESPACE = 'Whitespace',
  COMMENT = 'Comment'
}

export interface Token {
  type: TokenType;
  value: string;
  line: number;
  column: number;
  start: number;
  end: number;
}

export enum NodeKind {
  PROGRAM = 'Program',
  VARIABLE_DECLARATION = 'VariableDeclaration',
  BINARY_EXPRESSION = 'BinaryExpression',
  LITERAL = 'Literal',
  IDENTIFIER = 'Identifier',
  ASSIGNMENT = 'Assignment',
  ERROR = 'Error'
}

export interface ASTNode {
  kind: NodeKind;
  value?: string;
  children?: ASTNode[];
  raw?: string;
}

export enum ModuleId {
  INTRO = 'intro',
  LEXER = 'lexer',
  PARSER = 'parser',
  SEMANTIC = 'semantic',
  IR_GEN = 'ir_gen',
  OPTIMIZATION = 'optimization',
  CODE_GEN = 'code_gen'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}