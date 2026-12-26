# 캣게임즈

고양이로 만든 작고 말랑한 웹 게임 모음입니다. 설치나 빌드 없이 브라우저에서 바로 열립니다.

## 게임

| 게임 | 폴더 | 소개 |
|---|---|---|
| 고양이 발톱깎기 | `games/claw` | 톡톡, 쓱쓱, 눈치게임, 쓰담쓰담, 꾹꾹을 이어서 하는 3D 리듬 게임. 고양이 네 마리를 차례로 해금합니다. |
| 나물이 물먹이기 | `games/water` | 열면 바로 시작하는 한 판짜리. 입을 벌리면 꾹 눌러 물을 주고 알맞은 양에서 손을 뗍니다. |
| 감자 고구마 캐기 | `games/dig` | 고양이 화장실 청소. 모래삽으로 파서 뜨고, 흔들어 모래를 털고, 봉투에 넣습니다. 열면 바로 시작하는 한 판짜리로, 네 마리가 번갈아 옵니다. |

## 폴더 구조

```
index.html          첫 화면 (게임 고르기)
games.js            게임 목록
games/
  claw/             게임 하나 = 폴더 하나
    index.html
    style.css
    game.js
    cover.jpg       첫 화면 표지 (4:3)
  water/            index.html, game.js, cover.jpg
  dig/              index.html, game.js, cover.jpg
shared/             여러 게임이 같이 쓰는 것
  kit.js            화면 틀, 단계 해금, 인내심, 소리, 점토 재질, 고양이 네 마리
  kit.css           점토 단추, 쿠션 판, 단계 카드
  icon.svg
  vendor/           외부 라이브러리 (three.js r128)
```

## 새 게임 더하기

1. `games/` 아래에 영어 소문자 이름으로 폴더를 만듭니다. `games/water`의 `index.html`을 복사해 제목만 바꾸고, `game.js`에서 `Kit.start({...})`를 부르면 첫 화면, 쉬기, 결과 창, 저장이 저절로 붙습니다.
2. 표지 `cover.jpg`를 4:3 비율로 넣습니다.
3. `games.js`에 게임 정보를 한 덩어리 더합니다. 첫 화면 카드는 저절로 생깁니다.
4. 집 단추는 `Kit.start`가 넣어 줍니다.

## 내 컴퓨터에서 열기

```
npx serve
```

`index.html`을 바로 더블클릭해도 열립니다.
