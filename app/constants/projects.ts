import type { Project } from "../types";

export const PROJECTS: readonly Project[] = [
  {
    title: "오늘의 식탁", category: "식단 관리",
    subtext: "월간 식단에서 끼니별 레시피를 고르고, 필요한 재료를 모아 장보기 목록을 만들 수 있습니다.",
    stack: "Astro · React · Cloudflare D1 · Clerk",
  },
  {
    title: "Infostoa", category: "다국어 지식 포털",
    subtext: "한국어·영어·일본어로 글을 발행하고, 언어별 검색과 RSS로 관심 있는 주제를 찾아 읽도록 만들었습니다.",
    stack: "Astro · TypeScript · Cloudflare Workers",
  },
  {
    title: "통합 주문 관리", category: "이커머스",
    subtext: "여러 쇼핑몰의 주문 양식을 하나로 맞췄습니다. 배송용 엑셀 파일을 만들고 상품별 순이익을 확인할 수 있습니다.",
    stack: "Next.js · SQLite · XLSX",
  },
  {
    title: "Gikri", category: "3D 포트폴리오",
    subtext: "구름 사이의 창문과 글자 터널을 지나 교실과 우주로 이동합니다. 스크롤에 맞춰 카메라와 장면을 연결했습니다.",
    stack: "Next.js · Three.js · React Three Fiber",
  },
  {
    title: "하루 한 문답", category: "Toss Mini App",
    subtext: "매일 다른 질문에 짧은 답을 남기고, 달력과 통계에서 이전 기록과 작성 습관을 돌아볼 수 있습니다.",
    stack: "React Native · Granite · TypeScript · TDS",
  },
  {
    title: "마음쪽지", category: "Toss Mini App",
    subtext: "날마다 새로운 글귀를 보여줍니다. 마음에 든 문장은 즐겨찾기에 모으고 지난 글은 달력에서 다시 읽을 수 있습니다.",
    stack: "React Native · Granite · TypeScript · TDS",
  },
  {
    title: "랜덤 모음집", category: "Toss Mini App",
    subtext: "번호 뽑기, 순서 정하기, 제비뽑기, 주사위와 동전 던지기를 한곳에 모았습니다.",
    stack: "React · TypeScript · Vite · Apps in Toss",
  },
  {
    title: "댕BTI", category: "Toss Mini App",
    subtext: "반려견의 평소 행동에 관한 질문에 답하면 응답 조합에 맞는 성향과 해설을 보여줍니다.",
    stack: "React · TypeScript · Zustand · Apps in Toss",
  },
  {
    title: "내비 자동 실행", category: "Android",
    subtext: "충전이나 차량 블루투스 연결을 감지해 선택한 내비게이션 앱을 실행합니다. 주차 위치와 운전 기록도 확인할 수 있습니다.",
    stack: "Flutter · Dart · Kotlin · Supabase",
  },
  {
    title: "중고 시세 검색", category: "모바일 앱",
    subtext: "중고 상품의 검색 결과와 가격 통계를 함께 보여줍니다. 이전 검색어를 저장해 같은 상품의 시세를 다시 확인할 수 있습니다.",
    stack: "Flutter · Dart · BLoC · Hive",
  },
  {
    title: "반응 속도 테스트", category: "Toss Mini App",
    subtext: "화면 신호가 바뀐 뒤 터치하기까지 걸린 시간을 측정하고 결과를 등급별로 보여줍니다.",
    stack: "React · TypeScript · Vite · Apps in Toss",
  },
  {
    title: "오디오 변환기", category: "데스크톱 앱",
    subtext: "링크에서 오디오를 추출해 MP3 파일로 저장합니다. 변환 진행률을 창에서 바로 확인할 수 있습니다.",
    stack: "Python · CustomTkinter · FFmpeg · yt-dlp",
  },
  {
    title: "Shop Auto", category: "주문 수집",
    subtext: "네이버와 쿠팡의 주문을 한 화면에 모았습니다. 쇼핑몰별 주문서와 배송용 파일을 구분해 내보낼 수 있습니다.",
    stack: "Electron · React · TypeScript · SQLite",
  },
  {
    title: "리뷰 데스크", category: "스마트스토어",
    subtext: "엑셀로 가져온 리뷰에 맞춰 답글 초안을 생성합니다. 검토한 답글을 브라우저로 등록하고 결과를 다시 확인합니다.",
    stack: "Electron · JavaScript · Chrome Extension",
  },
  {
    title: "미답글 관리", category: "배달 리뷰",
    subtext: "최근 30일간 답변하지 않은 리뷰를 모아 초안을 저장합니다. 이미 답변한 리뷰는 걸러 중복을 방지합니다.",
    stack: "JavaScript · Manifest V3 · Chrome Storage",
  },
  {
    title: "재고 모니터", category: "데스크톱 앱",
    subtext: "관심 상품의 재고와 옵션 상태를 확인하고, 변동 내역과 처리 과정을 화면에 기록합니다.",
    stack: "Python · PyQt6 · Selenium",
  },
  {
    title: "제품 카탈로그", category: "다국어 웹사이트",
    subtext: "제품별 설명과 사진을 다섯 언어로 연결했습니다. 언어를 바꿔도 보고 있던 제품의 페이지로 이동합니다.",
    stack: "WordPress · PHP · Elementor",
  },
  {
    title: "상담 예약", category: "랜딩 페이지",
    subtext: "시술 전후 사진과 장비를 슬라이드로 비교하고 자주 묻는 질문을 읽은 뒤 상담을 신청할 수 있도록 구성했습니다.",
    stack: "PHP · JavaScript · Swiper · SQL",
  },
  {
    title: "신선식품 상세", category: "Frontend",
    subtext: "화면 크기에 맞춰 제품 사진과 배송 안내를 배치하고, 검색 엔진이 상품 정보를 읽을 수 있도록 구조화 데이터를 넣었습니다.",
    stack: "HTML · CSS · JSON-LD",
  },
  {
    title: "파일 공유", category: "웹 도구",
    subtext: "비밀번호를 입력하면 파일을 올리고 내려받을 수 있는 공유 공간입니다. 파일별 링크를 복사해 전달할 수 있습니다.",
    stack: "Next.js · TypeScript · Node.js",
  },
  {
    title: "Codex Cafe", category: "macOS 메뉴 막대",
    subtext: "작업 이벤트와 연결 상태를 메뉴 막대에서 확인하고, 명령행에서도 진단 정보를 확인할 수 있게 만들었습니다.",
    stack: "Swift · Cocoa · Foundation",
  },
  {
    title: "개발 설정 동기화", category: "개발 도구",
    subtext: "Codex와 OpenCodex 설정을 내보내고, 다른 Mac에 적용하기 전에 어떤 파일이 달라지는지 확인할 수 있습니다.",
    stack: "Python · TOML · JSON",
  },
  {
    title: "발표 자료 생성기", category: "문서 자동화",
    subtext: "연구 요약 내용을 슬라이드로 구성하고, 문구와 배치를 다시 편집할 수 있는 파워포인트 파일로 저장합니다.",
    stack: "Node.js · JavaScript · PptxGenJS",
  },
  {
    title: "중첩 탭 호환성", category: "웹 호환성",
    subtext: "Elementor 버전에 따라 중첩 탭이 열리지 않는 원인을 추적하고, 탭 전환 동작을 수정했습니다.",
    stack: "WordPress · Elementor · JavaScript",
  },
  {
    title: "Toss Mini App", category: "Dec 2025",
    subtext: "토스 앱 안에서 실행되는 미니앱을 만들었습니다. 토스의 기술 가이드에 맞춰 화면을 구현하고 성능을 조정했습니다.",
    stack: "Apps in Toss · React · TypeScript",
  },
  {
    title: "Play Store", category: "Oct 2025",
    subtext: "안드로이드 앱을 개발하고 Google Play 심사를 거쳐 스토어에 직접 출시했습니다.",
    stack: "Android · Google Play Console",
  },
  {
    title: "Frontend", category: "Feb 2026",
    subtext: "React로 화면을 구현하고 사용자의 입력에 따라 화면 상태와 인터랙션이 어떻게 바뀔지 설계했습니다.",
    stack: "React · JavaScript · CSS",
  },
  {
    title: "GNUBoard", category: "Jan 2026",
    subtext: "그누보드 기반 사이트의 서버와 데이터베이스를 다루며 운영에 필요한 기능을 구현했습니다.",
    stack: "GNUBoard · PHP · SQL",
  },
];
