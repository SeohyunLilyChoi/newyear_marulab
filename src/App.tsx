import { useState } from 'react'
import LandingPage from './pages/LandingPage'
import QuizPage from './pages/QuizPage'
import CompletePage from './pages/CompletePage'
import { lessonQuizSet, randomQuizSet } from './data/quizzes'
import type { QuizResult } from './types/quiz'

// 라우터 도입 전 임시: ?set=random 이면 랜덤퀴즈 세트
const params = new URLSearchParams(window.location.search)
const quizSet = params.get('set') === 'random' ? randomQuizSet : lessonQuizSet

type Screen = { name: 'landing' } | { name: 'quiz' } | { name: 'complete'; result: QuizResult }

function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'landing' })

  // 화면 전환 시 맨 위로
  const go = (next: Screen) => {
    setScreen(next)
    window.scrollTo(0, 0)
  }

  if (screen.name === 'quiz') {
    return <QuizPage quizSet={quizSet} onFinish={(result) => go({ name: 'complete', result })} />
  }
  if (screen.name === 'complete') {
    return (
      <CompletePage quizSet={quizSet} result={screen.result} onRestart={() => go({ name: 'landing' })} />
    )
  }
  return <LandingPage quizSet={quizSet} onStart={() => go({ name: 'quiz' })} />
}

export default App
