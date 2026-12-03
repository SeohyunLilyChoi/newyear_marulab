import marulabLogo from '../assets/marulab-logo.svg'
import marulabWorldLogo from '../assets/store/marulab-world-logo.png'

export interface AppLinkGroup {
  /** 카드 상단 문구 */
  title: string
  /** 문구 앞 아이콘 (이모지) */
  icon: string
  logo: string
  logoAlt: string
  /** 카드 레이아웃 변형 (로고 크기·크롭, 간격) */
  variant: 'marulab' | 'world'
  appStore: string
  googlePlay: string
}

/** 가입 안내 페이지 앱 카드 (위에서부터 순서대로 표시) */
export const APP_LINK_GROUPS: AppLinkGroup[] = [
  {
    title: '경제·투자공부, 새해에도 꾸준히 하고 싶다면?',
    icon: '💰',
    logo: marulabLogo,
    logoAlt: '마루랩',
    variant: 'marulab',
    appStore:
      'https://apps.apple.com/kr/app/%EB%A7%88%EB%A3%A8%EB%9E%A9-%EA%B2%BD%EC%A0%9C%EA%B3%B5%EB%B6%80-%EC%A3%BC%EC%8B%9D-%EB%AA%A8%EC%9D%98%ED%88%AC%EC%9E%90-%EC%9E%AC%ED%85%8C%ED%81%AC-%EC%BD%94%EC%9D%B8-%EC%95%94%ED%98%B8%ED%99%94%ED%8F%90/id6599836232',
    googlePlay:
      'https://play.google.com/store/apps/details?id=com.swing2app.v3.p42141958adfd47ef935b58c252461643&hl=ko',
  },
  {
    title: '게임으로 쉽고 재미있게 투자연습 하고 싶다면?',
    icon: '🎮',
    logo: marulabWorldLogo,
    logoAlt: '마루랩월드',
    variant: 'world',
    appStore:
      'https://apps.apple.com/kr/app/%EB%A7%88%EB%A3%A8%EB%9E%A9-%EC%9B%94%EB%93%9C-%EC%B4%88%EB%B3%B4%EB%A5%BC-%EC%9C%84%ED%95%9C-%EC%A3%BC%EC%8B%9D-%EC%BD%94%EC%9D%B8-%EB%AA%A8%EC%9D%98%ED%88%AC%EC%9E%90-%EA%B2%8C%EC%9E%84/id6797757055',
    googlePlay: 'https://play.google.com/store/apps/details?id=com.marulab.world&hl=ko',
  },
]
