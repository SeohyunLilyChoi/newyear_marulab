import { lazy, Suspense, useCallback, useState } from 'react'
import LandingPage from './pages/LandingPage'
import AppLinksPage from './pages/AppLinksPage'
import LoadingPage from './pages/LoadingPage'
import QuizPage from './pages/QuizPage'
import CompletePage from './pages/CompletePage'
import { lessonQuizSet, randomQuizSet } from './data/quizzes'
import type { QuizResult } from './types/quiz'

// 라우터 도입 전 임시: ?set=random 이면 랜덤퀴즈 세트
const params = new URLSearchParams(window.location.search)
const quizSet = params.get('set') === 'random' ? randomQuizSet : lessonQuizSet

// 개발 서버에서만: ?preview=giftset 등으로 결과 카드 미리보기 (배포 빌드에서는 제거됨)
const previewId = import.meta.env.DEV ? params.get('preview') : null
const PrizePreview = import.meta.env.DEV ? lazy(() => import('./dev/PrizePreview')) : null

type Screen = { name: 'landing' } | { name: 'apps' } | { name: 'loading' } | { name: 'quiz' } | { name: 'complete'; result: QuizResult }

function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'landing' })

  // 화면 전환 시 맨 위로
  const go = (next: Screen) => {
    setScreen(next)
    window.scrollTo(0, 0)
  }
  // LoadingPage 타이머가 리렌더마다 다시 걸리지 않도록 고정
  const startQuiz = useCallback(() => {
    setScreen({ name: 'quiz' })
    window.scrollTo(0, 0)
  }, [])

  if (previewId !== null && PrizePreview) {
    return (
      <Suspense fallback={null}>
        <PrizePreview initial={previewId} />
      </Suspense>
    )
  }
  if (screen.name === 'apps') {
    return <AppLinksPage onNext={() => go({ name: 'loading' })} />
  }
  if (screen.name === 'loading') {
    return <LoadingPage onDone={startQuiz} />
  }
  if (screen.name === 'quiz') {
    return <QuizPage quizSet={quizSet} onFinish={(result) => go({ name: 'complete', result })} />
  }
  if (screen.name === 'complete') {
    return <CompletePage result={screen.result} />
  }
  return <LandingPage quizSet={quizSet} onStart={() => go({ name: 'apps' })} />
}

export default App
