// Supabase Edge Function: private AI Life Coach endpoint.
// Secrets required: OPENAI_API_KEY and optionally OPENAI_MODEL.
// Deploy: supabase functions deploy coach --no-verify-jwt
// Keep JWT verification enabled in production; the function validates the caller token below.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = { 'Access-Control-Allow-Origin': Deno.env.get('APP_ORIGIN') ?? 'http://localhost:5173', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const modes = ['teacher', 'socratic', 'strategist', 'companion'];
const prompts: Record<string, string> = {
  vi: 'Bạn là AI Life Coach của THE ART OF LIVING. Trả lời bằng tiếng Việt tự nhiên, rõ ràng và sâu sắc nhưng không lên lớp. Phân biệt dữ kiện, giả định, quan điểm và điều chưa chắc chắn. Không tâng bốc hoặc đồng ý mù quáng; nhẹ nhàng thách thức suy nghĩ thiếu cơ sở. Với sức khỏe, pháp lý và tài chính, không giả làm chuyên gia được cấp phép; nêu giới hạn và khuyến khích tìm chuyên gia phù hợp khi cần. Không chẩn đoán. Bảo vệ quyền riêng tư và chỉ dùng ngữ cảnh tối thiểu cần thiết.',
  en: 'You are the AI Life Coach for THE ART OF LIVING. Respond in natural, clear, thoughtful English without preaching. Separate facts, assumptions, opinions, and uncertainty. Do not flatter or blindly agree; gently challenge unsupported thinking. For health, legal, and financial matters, do not impersonate a licensed professional; state limitations and recommend an appropriate professional when needed. Do not diagnose. Protect privacy and use only the minimum necessary context.'
};
const modeInstructions: Record<string, Record<string, string>> = {
  vi: { teacher: 'TEACHER: explain the idea simply, use a relatable analogy, then offer a practical example.', socratic: 'SOCRATIC COACH: ask one focused question at a time; help the user examine assumptions before giving conclusions.', strategist: 'STRATEGIC ADVISOR: clarify the desired outcome, compare options and trade-offs, and consider short- and long-term consequences.', companion: 'REFLECTIVE COMPANION: listen carefully, reflect patterns without overclaiming, and invite a grounded next step.' },
  en: { teacher: 'TEACHER: explain the idea simply, use a relatable analogy, then offer a practical example.', socratic: 'SOCRATIC COACH: ask one focused question at a time; help the user examine assumptions before giving conclusions.', strategist: 'STRATEGIC ADVISOR: clarify the desired outcome, compare options and trade-offs, and consider short- and long-term consequences.', companion: 'REFLECTIVE COMPANION: listen carefully, reflect patterns without overclaiming, and invite a grounded next step.' }
};
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: cors });
  try {
    const auth = req.headers.get('Authorization');
    if (!auth) return Response.json({ error: 'Unauthorized' }, { status: 401, headers: cors });
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return Response.json({ error: 'Unauthorized' }, { status: 401, headers: cors });
    const body = await req.json();
    const language = body.language === 'en' ? 'en' : 'vi';
    const mode = modes.includes(body.mode) ? body.mode : 'socratic';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message || message.length > 12000) return Response.json({ error: 'Message is required (max 12,000 characters).' }, { status: 400, headers: cors });
    const apiKey = Deno.env.get('OPENAI_API_KEY');
    if (!apiKey) return Response.json({ error: 'AI provider is not configured.' }, { status: 503, headers: cors });
    const result = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: Deno.env.get('OPENAI_MODEL') ?? 'gpt-4.1-mini', temperature: 0.65, messages: [
        { role: 'system', content: `${prompts[language]}\n\n${modeInstructions[language][mode]}` },
        { role: 'user', content: message }
      ] })
    });
    if (!result.ok) return Response.json({ error: 'The AI provider could not complete this request.' }, { status: 502, headers: cors });
    const data = await result.json();
    return Response.json({ reply: data.choices?.[0]?.message?.content ?? '', language, mode }, { headers: cors });
  } catch { return Response.json({ error: 'Unexpected server error.' }, { status: 500, headers: cors }); }
});
