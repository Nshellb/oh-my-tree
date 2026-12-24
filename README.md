# Oh My Tree

반짝이는 크리스마스 트리를 세 가지 모습(classic, 3D, retro)으로 보여 주는 정적 웹사이트입니다. Next.js로 만들었고 Vercel에 배포합니다.

## 실행

```bash
npm install
npm run dev
```

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run lint` | 코드 검사 |
| `npm run build` | 배포용 빌드 |
| `npm run start` | 빌드한 결과 실행 |

## 폴더

```
src/app/         페이지, 메타데이터, 파비콘, 공유 카드, 서버 시각 API
src/components/  여러 화면이 함께 쓰는 부품 (툴바, 음악, 시계, 배경, 산타)
src/lib/         저장되는 설정, 곡 목록
src/views/       화면별 코드
  classic/       SVG 트리와 CSS 눈
  3d/            Three.js 트리 (첫 화면이 뜬 뒤 따로 내려받음)
  retro/         아스키 문자 트리
```

## 자주 바꾸는 곳

| 바꿀 것 | 파일 |
|---|---|
| 곡 추가 | `src/lib/playlist.ts` |
| 음량 | `src/components/music-button.tsx`의 `VOLUME` |
| 기본 모드·테마·눈, 전환 순서 | `src/lib/preferences.ts` (기본값은 `src/app/layout.tsx`의 `data-*`도 함께) |
| 사이트 제목과 설명 | `src/app/layout.tsx` |
| 3D 트리 모양 | `src/views/3d/model.ts` |
| 3D 카메라 각도 | `src/views/3d/scene.ts` |
| 3D 품질 단계 | `src/views/3d/quality.ts` |
| retro 그림 | `src/views/retro/ascii-screen.ts` |

공유 카드 그림(`src/app/opengraph-image.png`)에는 제목과 설명이 그려져 있어, 문구를 바꾸면 그림도 다시 만들어야 합니다.
