import { systemPrompt } from './systemPrompt.js';
import { risky } from '../../shared/chatbot/search.js';

export async function generate(input, local, env) {
  const { GoogleGenAI, Type } = await import('@google/genai');
  const ai = new GoogleGenAI({apiKey:env.GEMINI_API_KEY, httpOptions:{timeout:7500,retryOptions:{attempts:1}}});
  const evidence = [{path:local.paths[0], text:local.text}, ...local.evidence];
  const payload = {
    question:input.message, language:{en:'English',hi:'Hindi',mix:'Hinglish'}[local.mode],
    history:input.history.slice(-4).map(h=>({role:h.role,text:h.text.slice(0,400)})),
    evidence:evidence.map(({text},id)=>({id,text})),
  };
  const result = await ai.models.generateContent({
    model:env.GEMINI_MODEL || 'gemini-helium', contents:JSON.stringify(payload),
    config:{
      systemInstruction:systemPrompt, temperature:0.15, maxOutputTokens:420, abortSignal:AbortSignal.timeout(8000),
      responseMimeType:'application/json',
      responseSchema:{type:Type.OBJECT,required:['answer','ids'],properties:{
        answer:{type:Type.STRING},ids:{type:Type.ARRAY,items:{type:Type.INTEGER}},
      }},
    },
  });
  const {answer,ids} = JSON.parse(result.text);
  if (typeof answer!=='string' || !answer.trim() || answer.length>1400 || risky(answer) ||
      /\b\w+\.\w{2,}\b|\]\(|\b(?:AQ\.|AIza|re_|GEMINI_|RESEND_)|[<>{}]/i.test(answer) ||
      !Array.isArray(ids) || !ids.includes(0) || ids.some(i=>!Number.isInteger(i)||!evidence[i])) return local;
  const facts = ids.map(i=>evidence[i].text).join(' ');
  const numbers = new Set(facts.match(/\d+/g));
  if (answer.match(/\d+/g)?.some(n=>!numbers.has(n))) return local;
  return {text:answer.trim(), paths:ids.map(i=>evidence[i].path), mode:local.mode, generated:true};
}
