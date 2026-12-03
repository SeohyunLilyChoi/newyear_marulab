/**
 * X 버튼: 퀴즈 웹페이지를 닫고 앱으로 돌아감
 *
 * TODO(개발팀): 마루랩 앱 웹뷰의 '닫기' 브리지가 있으면 그걸 먼저 호출하도록 교체.
 * 지금은 브리지 없이 할 수 있는 방법만 씀:
 *  1) window.close() — 앱이 새 창(window.open)으로 열었을 때 닫힘
 *  2) 안 닫혔으면 history.back() — 앱 화면에서 링크로 들어왔으면 이전 화면으로 돌아감
 */
export function closeApp() {
  window.close()
  window.setTimeout(() => {
    if (!document.hidden) window.history.back()
  }, 200)
}
