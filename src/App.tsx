import { lazy, Suspense, useCallback, useState } from 'react'
import LandingPage from './pages/LandingPage'
import LoadingPage from './pages/LoadingPage'
import QuizPage from './pages/QuizPage'
import CompletePage from './pages/CompletePage'
import DrawStationPage from './pages/DrawStationPage'
import { lessonQuizSet, randomQuizSet } from './data/quizzes'
import type { QuizResult } from './types/quiz'

// 라우터 도입 전 임시: ?set=random 이면 랜덤퀴즈 세트
const params = new URLSearchParams(window.location.search)
const quizSet = params.get('set') === 'random' ? randomQuizSet : lessonQuizSet
// ?mode=draw: 부스 공용 태블릿 뽑기 화면 (퀴즈 없이 뽑기만)
const isDrawStation = params.get('mode') === 'draw'

// 개발 서버에서만: ?preview=giftset 등으로 결과 카드 미리보기 (배포 빌드에서는 제거됨)
const previewId = import.meta.env.DEV ? params.get('preview') : null
const PrizePreview = import.meta.env.DEV ? lazy(() => import('./dev/PrizePreview')) : null
// 개발 서버에서만: ?preview=draw 로 부스 태블릿 뽑기 화면을 가짜 결과로 미리보기
const DrawPreview = import.meta.env.DEV ? lazy(() => import('./dev/DrawPreview')) : null

type Screen = { name: 'landing' } | { name: 'loading' } | { name: 'quiz' } | { name: 'complete'; result: QuizResult }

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

  if (previewId === 'draw' && DrawPreview) {
    return (
      <Suspense fallback={null}>
        <DrawPreview />
      </Suspense>
    )
  }
  if (previewId !== null && PrizePreview) {
    return (
      <Suspense fallback={null}>
        <PrizePreview initial={previewId} />
      </Suspense>
    )
  }
  if (isDrawStation) {
    return <DrawStationPage />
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
  return <LandingPage quizSet={quizSet} onStart={() => go({ name: 'loading' })} />
}

export default App
