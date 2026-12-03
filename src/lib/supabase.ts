import { createClient } from '@supabase/supabase-js'

// 공개해도 되는 publishable key만 사용 (secret key는 절대 넣지 않음)
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  throw new Error('VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY 환경변수가 없어요 (.env.local 또는 Vercel 설정 확인)')
}

export const supabase = createClient(url, key, {
  auth: { persistSession: false },
})
