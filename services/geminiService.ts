import { GoogleGenAI } from "@google/genai";
import { ChatMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateExplanation = async (topic: string, codeContext?: string): Promise<string> => {
  const modelId = "gemini-3-flash-preview";
  
  const prompt = `
    你是一位编译原理课程的专家教授。
    请为计算机科学专业的学生清晰、简洁地用中文解释 "${topic}" 这个概念。
    ${codeContext ? `请结合这段代码进行分析讲解:\n${codeContext}` : ''}
    使用 Markdown 格式。字数控制在 300 字以内。重点讲解“为什么”和“怎么做”。
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });
    return response.text || "暂时无法生成解释。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "连接 AI 导师时出错，请检查 API 密钥。";
  }
};

export const chatWithTutor = async (history: ChatMessage[], newMessage: string, codeContext: string): Promise<string> => {
    const modelId = "gemini-3-flash-preview";

    const systemInstruction = `你是一位乐于助人、循循善诱且技术精湛的编译原理导师。
    用户当前正在查看以下代码：
    \`\`\`
    ${codeContext}
    \`\`\`
    请回答他们关于编译原理（词法分析、语法分析、AST、优化等）的问题。
    如果他们要求修复代码，请从编译器报错的角度解释*为什么*代码有问题。
    请始终使用**中文**回答。保持回答简短（150字以内），除非用户要求深入讲解。`;

    // Constructing the prompt manually to include history context simply
    const prompt = `
    ${history.map(m => `${m.role === 'user' ? '学生' : '导师'}: ${m.text}`).join('\n')}
    学生: ${newMessage}
    导师:
    `;

    try {
        const response = await ai.models.generateContent({
            model: modelId,
            contents: prompt,
            config: {
                systemInstruction: systemInstruction
            }
        });
        return response.text || "正在思考中...";
    } catch (error) {
        console.error("Gemini Chat Error", error);
        return "发生错误，请重试。";
    }
}
