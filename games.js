/* 게임 목록. 새 게임을 만들면 여기에 한 덩어리만 더하면 첫 화면에 카드가 생깁니다.
   id    games/ 아래 폴더 이름 (영어 소문자)
   name  화면에 보이는 이름
   line  한 줄 소개
   cover 표지 그림 (games/폴더/ 안의 파일, 가로 4 : 세로 3)
   color 카드 단추 색 (pink, mint, milk, blue, yellow) */
window.GAMES = [
  {
    id: 'sunrise',
    name: '첫해 뜨기 전에',
    line: '눈 덮인 섬을 걸으며 새해 복 짓기',
    cover: 'cover.jpg',
    color: 'yellow',
  },
  {
    id: 'claw',
    name: '고양이 발톱깎기',
    line: '조는 고양이 눈치 보며, 박자 맞춰 싹둑',
    cover: 'cover.jpg',
    color: 'pink',
  },
  {
    id: 'water',
    name: '고양이 물먹이기',
    line: '입 벌리면 꾹, 딱 알맞은 만큼만',
    cover: 'cover.jpg',
    color: 'blue',
  },
  {
    id: 'dig',
    name: '감자 고구마 캐기',
    line: '모래 한가득! 살살 털어 봉투에 쏙',
    cover: 'cover.jpg',
    color: 'yellow',
  },
  {
    id: 'ginseng',
    name: '몰래 홍삼 먹기',
    line: '자는 고양이 옆에서 살살, 눈 뜨면 얼음!',
    cover: 'cover.jpg',
    color: 'mint',
  },
  {
    id: 'legs',
    name: '다리 사이 고양이',
    line: '곤히 자는 고양이 피해서 귤 집어 오기',
    cover: 'cover.jpg',
    color: 'mint',
  },
  {
    id: 'bed',
    name: '이불 속으로 쏙',
    line: '자는 고양이 피해서 무릎 구부려 눕기',
    cover: 'cover.jpg',
    color: 'blue',
  },
];
