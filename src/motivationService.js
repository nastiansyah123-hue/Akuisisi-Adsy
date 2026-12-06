import{supabase}from'./db';
const CACHE_KEY='adsy-motivation-cache';
const CACHE_TTL=3600000; // 1 hour
function getCached(){try{const raw=localStorage.getItem(CACHE_KEY);if(!raw)return null;const c=JSON.parse(raw);if(Date.now()<c.expiresAt&&Array.isArray(c.messages)&&c.messages.length)return c;return null;}catch{return null;}}
function setCache(payload){try{localStorage.setItem(CACHE_KEY,JSON.stringify({...payload,expiresAt:Date.now()+CACHE_TTL}))}catch{}}
export async function loadMotivation(){const cached=getCached();if(cached)return cached;if(!supabase)return null;const{data}=await supabase.auth.getSession();if(!data.session?.access_token)return null;const response=await fetch('/api/team-message',{headers:{Authorization:`Bearer ${data.session.access_token}`},signal:AbortSignal.timeout(25000)});if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))return null;const payload=await response.json();if(payload.source!=='openai'||!Array.isArray(payload.messages)||!payload.messages.length||payload.messages.some(s=>typeof s!=='string'||s.length>100))return null;setCache(payload);return payload;}
