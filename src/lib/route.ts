export type Intent = 'cv' | 'who' | 'contact' | 'lg' | 'tf' | 'gulf' | 'cert' | 'stack' | 'work';

/** Map a visitor's free-text question to a known agent intent. Kept small and explicit; the RAG backend replaces this.
 *  Order matters: specific intents are checked before broad ones ("built with LangGraph" is lg, not work). */
export function route(text: string): Intent | null {
  const l = text.toLowerCase();
  if (/resume|\bcv\b/.test(l)) return 'cv';
  if (/\bname\b|\bwho\b|introduc|about (him|you)|yourself/.test(l)) return 'who';
  if (/contact|e-?mail|reach|hire|get in touch|phone|linkedin|github/.test(l)) return 'contact';
  if (/langgraph|agent|rag|document/.test(l)) return 'lg';
  if (/test|automation|playwright|lead/.test(l)) return 'tf';
  if (/gulf|dubai|uae|qatar|saudi|relocat|location|open to|based/.test(l)) return 'gulf';
  if (/certif|gcp|google cloud|cloud developer/.test(l)) return 'cert';
  if (/stack|skill|tech|language|python|tools/.test(l)) return 'stack';
  if (/project|built|work|experience|genworx|company|job/.test(l)) return 'work';
  return null;
}
