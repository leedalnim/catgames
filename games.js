/* 게임 목록. 새 게임을 만들면 여기에 한 덩어리만 더하면 첫 화면에 카드가 생깁니다.
   id    games/ 아래 폴더 이름 (영어 소문자)
   name  화면에 보이는 이름
   line  한 줄 소개
   cover 표지 그림 (games/폴더/ 안의 파일, 가로 4 : 세로 3)
   color 카드 단추 색과 단추 두께 색 */
window.GAMES = [
  {
    id: 'claw',
    name: '고양이 발톱깎기',
    line: '조는 고양이 눈치 보며, 박자 맞춰 싹둑',
    cover: 'cover.jpg',
    color: ['#ff9fb2', '#d96c85'],
  },
];
