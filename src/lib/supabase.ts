import { createClient } from '@supabase/supabase-js'

// 공개해도 되는 publishable key만 사용 (secret key는 절대 넣지 않음)
let url = import.meta.env.VITE_SUPABASE_URL
let key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  const msg = 'VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY 환경변수가 없어요 (.env.local 또는 Vercel 설정 확인)'
  // 배포 빌드: 바로 멈춤. 개발 서버: 화면·미리보기(?preview=...)는 뜨게 하고 서버 호출만 실패
  if (!import.meta.env.DEV) throw new Error(msg)
  console.warn(msg)
  url = 'http://localhost:54321'
  key = 'missing-env'
}

export const supabase = createClient(url, key, {
  auth: { persistSession: false },
})
