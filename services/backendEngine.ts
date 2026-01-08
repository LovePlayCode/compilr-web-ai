import { ASTNode, NodeKind } from "../types";

let tempCount = 0;
const newTemp = () => `t${tempCount++}`;

// --- Intermediate Representation (Three-Address Code) ---

export const generateIR = (ast: ASTNode): string[] => {
  tempCount = 0;
  const instructions: string[] = [];

  const traverse = (node: ASTNode): string => {
    // Base cases
    if (node.kind === NodeKind.LITERAL) return node.value || '0';
    if (node.kind === NodeKind.IDENTIFIER) return node.value || 'unknown';

    // Binary Expressions: t0 = a + b
    if (node.kind === NodeKind.BINARY_EXPRESSION) {
      const left = traverse(node.children![0]);
      const right = traverse(node.children![1]);
      const temp = newTemp();
      instructions.push(`${temp} = ${left} ${node.value} ${right}`);
      return temp;
    }

    // Variable Declarations: x = ...
    if (node.kind === NodeKind.VARIABLE_DECLARATION) {
      // node.value format assumed "type name"
      const parts = node.value?.split(' ') || [];
      const varName = parts[1] || 'unknown_var';
      
      if (node.children && node.children.length > 0) {
        const rhs = traverse(node.children[0]);
        instructions.push(`${varName} = ${rhs}`);
      }
      return varName;
    }

    // Traverse children for Program block
    if (node.children) {
      node.children.forEach(traverse);
    }
    return '';
  };

  traverse(ast);
  return instructions;
};

// --- Target Code Generation (Simplified Assembly) ---

export const generateAssembly = (ir: string[]): string[] => {
  const asm: string[] = [];
  
  // Header
  asm.push(".section .data");
  asm.push("  # 变量存储区");
  
  // Very naive extraction of variables for .data section
  const vars = new Set<string>();
  ir.forEach(line => {
      const [lhs] = line.split('=');
      if (lhs && !lhs.trim().startsWith('t')) {
          vars.add(lhs.trim());
      }
  });
  vars.forEach(v => asm.push(`  ${v}: .word 0`));

  asm.push("");
  asm.push(".section .text");
  asm.push(".global _start");
  asm.push("_start:");

  ir.forEach(line => {
    asm.push(`  # ${line}`); // Comment with original IR
    if (line.includes('=')) {
      const [left, rightRaw] = line.split('=').map(s => s.trim());
      const right = rightRaw.split(' '); // Split "a + b"
      
      if (right.length === 3) {
          // Binary Operation: arg1 op arg2
          const [arg1, op, arg2] = right;
          let asmOp = 'ADD';
          if (op === '-') asmOp = 'SUB';
          if (op === '*') asmOp = 'MUL';
          if (op === '/') asmOp = 'DIV';
          
          asm.push(`  MOV R1, ${arg1}    ; 加载 ${arg1} 到 R1`);
          asm.push(`  MOV R2, ${arg2}    ; 加载 ${arg2} 到 R2`);
          asm.push(`  ${asmOp} R3, R1, R2 ; R3 = R1 ${op} R2`);
          asm.push(`  STR R3, ${left}    ; 将结果存回 ${left}`);
      } else {
          // Assignment: x = y
          const val = right[0];
          asm.push(`  MOV R1, ${val}     ; 加载 ${val}`);
          asm.push(`  STR R1, ${left}    ; 存储到 ${left}`);
      }
      asm.push("");
    }
  });

  asm.push("  # 退出程序");
  asm.push("  MOV R0, 0");
  asm.push("  SYSCALL");
  
  return asm;
}
