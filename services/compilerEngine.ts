import { Token, TokenType, ASTNode, NodeKind } from "../types";

// --- LEXER ---

const KEYWORDS = new Set(['int', 'float', 'return', 'if', 'else', 'while', 'for', 'void', 'const']);
const OPERATORS = new Set(['+', '-', '*', '/', '=', '==', '!=', '<', '>', '<=', '>=']);
const PUNCTUATION = new Set([';', ',', '(', ')', '{', '}', '[', ']']);

export const tokenize = (input: string): Token[] => {
  const tokens: Token[] = [];
  let current = 0;
  let line = 1;
  let column = 1;

  while (current < input.length) {
    let char = input[current];

    // Whitespace
    if (/\s/.test(char)) {
      if (char === '\n') {
        line++;
        column = 1;
      } else {
        column++;
      }
      current++;
      continue;
    }

    // Comments (Single line //)
    if (char === '/' && input[current + 1] === '/') {
      let value = '';
      while (current < input.length && input[current] !== '\n') {
        value += input[current];
        current++;
      }
      tokens.push({ type: TokenType.COMMENT, value, line, column, start: current - value.length, end: current });
      continue;
    }

    // Numbers
    if (/[0-9]/.test(char)) {
      let value = '';
      const startCol = column;
      const startIdx = current;
      while (current < input.length && /[0-9.]/.test(input[current])) {
        value += input[current];
        current++;
        column++;
      }
      tokens.push({ type: TokenType.NUMBER, value, line, column: startCol, start: startIdx, end: current });
      continue;
    }

    // Identifiers and Keywords
    // Standard ASCII identifiers [a-zA-Z_]
    if (/[a-zA-Z_]/.test(char)) {
      let value = '';
      const startCol = column;
      const startIdx = current;
      while (current < input.length && /[a-zA-Z0-9_]/.test(input[current])) {
        value += input[current];
        current++;
        column++;
      }
      const type = KEYWORDS.has(value) ? TokenType.KEYWORD : TokenType.IDENTIFIER;
      tokens.push({ type, value, line, column: startCol, start: startIdx, end: current });
      continue;
    }

    // Operators
    if (OPERATORS.has(char) || (current + 1 < input.length && OPERATORS.has(char + input[current + 1]))) {
        let value = char;
        const startCol = column;
        const startIdx = current;
        current++;
        column++;
        // Check for 2-char operators like ==, <=
        if (current < input.length && OPERATORS.has(value + input[current])) {
            value += input[current];
            current++;
            column++;
        }
        tokens.push({ type: TokenType.OPERATOR, value, line, column: startCol, start: startIdx, end: current });
        continue;
    }

    // Punctuation
    if (PUNCTUATION.has(char)) {
      tokens.push({ type: TokenType.PUNCTUATION, value: char, line, column, start: current, end: current + 1 });
      current++;
      column++;
      continue;
    }

    // Unknown
    tokens.push({ type: TokenType.UNKNOWN, value: char, line, column, start: current, end: current + 1 });
    current++;
    column++;
  }

  return tokens;
};

// --- PARSER (Recursive Descent - Simplified) ---

// A very naive parser just to generate a tree structure for visualization purposes.
// It tries to group expressions and declarations.

export const parse = (tokens: Token[]): ASTNode => {
  let current = 0;

  const root: ASTNode = {
    kind: NodeKind.PROGRAM,
    children: []
  };

  const peek = () => tokens[current];
  const advance = () => tokens[current++];
  const isAtEnd = () => current >= tokens.length;

  const parsePrimary = (): ASTNode => {
    if (isAtEnd()) return { kind: NodeKind.ERROR, value: 'Unexpected EOF' };
    const token = advance();
    if (token.type === TokenType.NUMBER || token.type === TokenType.STRING) {
      return { kind: NodeKind.LITERAL, value: token.value };
    }
    if (token.type === TokenType.IDENTIFIER) {
      return { kind: NodeKind.IDENTIFIER, value: token.value };
    }
    return { kind: NodeKind.ERROR, value: `Unexpected token ${token.value}` };
  };

  const parseBinary = (): ASTNode => {
    let left = parsePrimary();

    while (!isAtEnd() && peek().type === TokenType.OPERATOR && peek().value !== '=') {
      const op = advance();
      const right = parsePrimary();
      left = {
        kind: NodeKind.BINARY_EXPRESSION,
        value: op.value,
        children: [left, right]
      };
    }
    return left;
  };

  const parseStatement = (): ASTNode => {
    // Variable Declaration: int x = ...
    if (peek().type === TokenType.KEYWORD && (peek().value === 'int' || peek().value === 'float')) {
      const typeToken = advance();
      
      // Allow for potential extra tokens or errors, but strictly look for Identifier next
      let nameToken;
      if (!isAtEnd() && peek().type === TokenType.IDENTIFIER) {
         nameToken = advance();
      } else {
         // Error recovery: fake token
         nameToken = { value: '?', type: TokenType.UNKNOWN } as Token; 
      }
      
      let init: ASTNode | undefined;
      if (!isAtEnd() && peek().type === TokenType.OPERATOR && peek().value === '=') {
        advance(); // skip =
        init = parseBinary(); // Simple expression parsing
      }
      
      if (!isAtEnd() && peek().type === TokenType.PUNCTUATION && peek().value === ';') {
        advance();
      }

      return {
        kind: NodeKind.VARIABLE_DECLARATION,
        value: `${typeToken.value} ${nameToken.value}`,
        children: init ? [init] : []
      };
    }

    // Assignment or Expression: x = ...
    // For simplicity, just trying to parse assignments or generic expressions
    return parseBinary();
  };

  while (!isAtEnd()) {
    try {
      // Skip rogue semicolons
      if (peek().type === TokenType.PUNCTUATION && peek().value === ';') {
        advance();
        continue;
      }
      
      const stmt = parseStatement();
      if (stmt) {
        root.children?.push(stmt);
      }
    } catch (e) {
      // Recovery
      advance();
    }
  }

  return root;
};