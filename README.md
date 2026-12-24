<div align="center">

<a href="https://oh-my-tree.vercel.app/"><img src="src/app/icon.svg" width="88" alt="Oh My Tree"></a>

# Oh My Tree

**Merry Christmas** 🎄

A twinkling Christmas tree for your browser, in three styles.<br>
브라우저에서 반짝이는, 세 가지 모습의 크리스마스 트리.

<a href="https://oh-my-tree.vercel.app/"><img alt="Live demo" src="https://img.shields.io/badge/Live_Demo-oh--my--tree.vercel.app-1f7a45?style=for-the-badge&logo=vercel&logoColor=white"></a>
<a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-c8323c?style=for-the-badge"></a>

<p><img alt="Next.js, React, TypeScript, Tailwind CSS, Three.js, Vercel" src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,threejs,vercel" height="48"></p>

<a href="#english"><img alt="English" src="https://img.shields.io/badge/English-24292f?style=for-the-badge"></a>
<a href="#한국어"><img alt="한국어" src="https://img.shields.io/badge/%ED%95%9C%EA%B5%AD%EC%96%B4-24292f?style=for-the-badge"></a>

<table>
<tr>
<td width="33%"><picture><source media="(prefers-color-scheme: light)" srcset="docs/classic-light.webp"><img src="docs/classic-dark.webp" alt="Classic view: an illustrated tree in falling snow" width="100%"></picture></td>
<td width="33%"><picture><source media="(prefers-color-scheme: light)" srcset="docs/3d-light.webp"><img src="docs/3d-dark.webp" alt="3D view: a tree you can rotate, with a spiral light string" width="100%"></picture></td>
<td width="33%"><picture><source media="(prefers-color-scheme: light)" srcset="docs/retro-light.webp"><img src="docs/retro-dark.webp" alt="Retro view: a tree drawn in ASCII characters" width="100%"></picture></td>
</tr>
<tr>
<td align="center"><b>classic</b></td>
<td align="center"><b>3D</b></td>
<td align="center"><b>retro</b></td>
</tr>
</table>

</div>

---

## English

### ✨ Features

- 🎄 **Three views:** an SVG illustration, a 3D tree you can drag to rotate, and an ASCII tree in a terminal
- 🌗 **Dark and light themes**
- ❄️ **Snow on or off:** round flakes and snow crystals, with a smooth fade
- 🎅 **Santa and Rudolph** fly past behind the tree
- 🎵 **Music:** old recordings, shuffled on every visit and off until you press play
- 🕐 **Clock** set from the server's time
- 💾 **Remembers your choices** of view, theme and snow for the next visit

### 🛠 Tech stack

| | Technology | Used for |
|:---:|---|---|
| <img src="https://skillicons.dev/icons?i=nextjs" width="36" alt="Next.js 16"> | [**Next.js 16**](https://nextjs.org) | App Router pages, metadata, share card and time API |
| <img src="https://skillicons.dev/icons?i=react" width="36" alt="React 19"> | [**React 19**](https://react.dev) | Interface and controls |
| <img src="https://skillicons.dev/icons?i=ts" width="36" alt="TypeScript 5"> | [**TypeScript 5**](https://www.typescriptlang.org) | Type-safe code throughout |
| <img src="https://skillicons.dev/icons?i=tailwind" width="36" alt="Tailwind CSS 4"> | [**Tailwind CSS 4**](https://tailwindcss.com) | Styles and themes, with CSS Modules for animations |
| <img src="https://skillicons.dev/icons?i=threejs" width="36" alt="Three.js"> | [**Three.js**](https://threejs.org) | The 3D tree, lights and snow |
| <img src="https://skillicons.dev/icons?i=svg" width="36" alt="SVG"> | **SVG** | The classic tree, Santa and the button icons |
| <img src="https://skillicons.dev/icons?i=vercel" width="36" alt="Vercel"> | [**Vercel**](https://vercel.com) | Hosting |

> [!TIP]
> **Light on slower devices:** the 3D code loads only after the first page is ready, and waits until you open 3D if data saver is on. The 3D view also lowers its resolution and snow when a device can't keep up. Animations respect the system's reduced-motion setting.

### 🚀 Run it locally

You need Node.js 20.9 or later.

```bash
git clone https://github.com/Nshellb/oh-my-tree.git
cd oh-my-tree
npm install
npm run dev
```

Then open <http://localhost:3000>.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run lint` | Checks the code |
| `npm run build` | Builds for production |
| `npm run start` | Serves the production build |

<details>
<summary><b>📁 Project structure</b></summary>

```
src/app/          Page, metadata, icons, share card, time API
src/components/   Shared parts: toolbar, music, clock, backdrop, Santa
src/lib/          Saved preferences and the playlist
src/views/        One folder per view
  classic/        SVG tree and CSS snow
  3d/             Three.js tree
  retro/          ASCII tree
docs/             Screenshots for this README
```

</details>

<details>
<summary><b>🎨 Make it yours</b></summary>

| To change | Edit |
|---|---|
| Songs | `src/lib/playlist.ts` |
| Volume | `VOLUME` in `src/components/music-button.tsx` |
| Default view, theme and snow | `src/lib/preferences.ts`, and the `data-*` values in `src/app/layout.tsx` |
| Title and description | `src/app/layout.tsx` |
| 3D tree shape | `src/views/3d/model.ts` |
| 3D camera | `src/views/3d/scene.ts` |
| 3D quality levels | `src/views/3d/quality.ts` |
| ASCII art | `src/views/retro/ascii-screen.ts` |

The title and description are also drawn into `src/app/opengraph-image.png`, so remake that image if you change them.

</details>

### 📖 Source code

The full source is public at **[github.com/Nshellb/oh-my-tree](https://github.com/Nshellb/oh-my-tree)**. Bug reports and ideas are welcome in [Issues](https://github.com/Nshellb/oh-my-tree/issues).

It is released under the [MIT License](LICENSE): use, change and share it freely, as long as you keep the copyright and license notice. The music is not part of this repository and is not covered by it.

### 🎵 Music credits

The recordings stream from [Wikimedia Commons](https://commons.wikimedia.org), which lists them as public domain.

- [Rose Room](https://commons.wikimedia.org/wiki/File:%22Rose_Room%22_%281919%29%2C_by_Art_Hickman%27s_Orchestra.oga) · Art Hickman's Orchestra, 1919
- [Till We Meet Again](https://commons.wikimedia.org/wiki/File:Nicholas_Orlandos_Orchestra_-_Till_We_Meet_Again_%281919%29.ogg) · Nicholas Orlando's Orchestra, 1919
- [Plangente](https://commons.wikimedia.org/wiki/File:PLANGENTE_%28Chiquinha_Gonzaga%29_Grupo_Chiquinha_Gonzaga_1912.ogg) · Grupo Chiquinha Gonzaga, 1912

---

## 한국어

### ✨ 기능

- 🎄 **세 가지 보기:** SVG 그림 트리, 드래그해서 돌려 보는 3D 트리, 터미널 느낌의 아스키 트리
- 🌗 **다크 모드와 라이트 모드**
- ❄️ **눈 켜고 끄기:** 동그란 눈송이와 결정 모양 눈송이가 섞여 내리고, 부드럽게 나타나고 사라집니다
- 🎅 **산타와 루돌프**가 트리 뒤로 지나갑니다
- 🎵 **음악:** 접속할 때마다 순서가 섞이는 옛 음반. 버튼을 눌러야 재생됩니다
- 🕐 **시계:** 서버 시각에 맞춘 현재 시간
- 💾 **설정 기억:** 보기, 테마, 눈 설정을 다음 방문 때도 유지합니다

### 🛠 사용한 기술

| | 기술 | 쓰인 곳 |
|:---:|---|---|
| <img src="https://skillicons.dev/icons?i=nextjs" width="36" alt="Next.js 16"> | [**Next.js 16**](https://nextjs.org) | App Router 페이지, 메타데이터, 공유 카드, 시각 API |
| <img src="https://skillicons.dev/icons?i=react" width="36" alt="React 19"> | [**React 19**](https://react.dev) | 화면과 버튼 동작 |
| <img src="https://skillicons.dev/icons?i=ts" width="36" alt="TypeScript 5"> | [**TypeScript 5**](https://www.typescriptlang.org) | 전체 코드의 타입 검사 |
| <img src="https://skillicons.dev/icons?i=tailwind" width="36" alt="Tailwind CSS 4"> | [**Tailwind CSS 4**](https://tailwindcss.com) | 스타일과 테마. 애니메이션은 CSS Modules로 작성 |
| <img src="https://skillicons.dev/icons?i=threejs" width="36" alt="Three.js"> | [**Three.js**](https://threejs.org) | 3D 트리와 전구, 눈 |
| <img src="https://skillicons.dev/icons?i=svg" width="36" alt="SVG"> | **SVG** | classic 트리, 산타, 버튼 아이콘 |
| <img src="https://skillicons.dev/icons?i=vercel" width="36" alt="Vercel"> | [**Vercel**](https://vercel.com) | 배포 |

> [!TIP]
> **저사양 기기 배려:** 3D 코드는 첫 화면이 준비된 뒤에 내려받고, 데이터 절약 모드에서는 3D를 열 때만 받습니다. 3D 화면이 버거운 기기에서는 해상도와 눈의 양을 자동으로 낮춥니다. 시스템의 '동작 줄이기' 설정도 따릅니다.

### 🚀 실행 방법

Node.js 20.9 이상이 필요합니다.

```bash
git clone https://github.com/Nshellb/oh-my-tree.git
cd oh-my-tree
npm install
npm run dev
```

실행한 뒤 <http://localhost:3000>을 엽니다.

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 실행 |
| `npm run lint` | 코드 검사 |
| `npm run build` | 배포용 빌드 |
| `npm run start` | 빌드한 결과 실행 |

<details>
<summary><b>📁 폴더 구조</b></summary>

```
src/app/          페이지, 메타데이터, 아이콘, 공유 카드, 시각 API
src/components/   함께 쓰는 부품: 툴바, 음악, 시계, 배경, 산타
src/lib/          저장되는 설정과 곡 목록
src/views/        보기별 코드
  classic/        SVG 트리와 CSS 눈
  3d/             Three.js 트리
  retro/          아스키 트리
docs/             이 문서에 쓰인 화면 사진
```

</details>

<details>
<summary><b>🎨 바꿔 보기</b></summary>

| 바꿀 것 | 파일 |
|---|---|
| 곡 | `src/lib/playlist.ts` |
| 음량 | `src/components/music-button.tsx`의 `VOLUME` |
| 기본 보기, 테마, 눈 | `src/lib/preferences.ts`와 `src/app/layout.tsx`의 `data-*` 값 |
| 제목과 설명 | `src/app/layout.tsx` |
| 3D 트리 모양 | `src/views/3d/model.ts` |
| 3D 카메라 | `src/views/3d/scene.ts` |
| 3D 품질 단계 | `src/views/3d/quality.ts` |
| 아스키 그림 | `src/views/retro/ascii-screen.ts` |

제목과 설명은 `src/app/opengraph-image.png`에도 그려져 있으므로, 문구를 바꾸면 그림도 다시 만들어야 합니다.

</details>

### 📖 소스 공개

전체 소스 코드를 **[github.com/Nshellb/oh-my-tree](https://github.com/Nshellb/oh-my-tree)** 에 공개합니다. 버그 제보와 아이디어는 [Issues](https://github.com/Nshellb/oh-my-tree/issues)에 남겨 주세요.

[MIT 라이선스](LICENSE)를 따릅니다. 저작권과 라이선스 문구만 남기면 자유롭게 쓰고, 고치고, 공유할 수 있습니다. 음악은 이 저장소에 들어 있지 않으며 이 라이선스의 대상이 아닙니다.

### 🎵 음악 출처

음원은 [Wikimedia Commons](https://commons.wikimedia.org)에서 재생되며, 그곳에 퍼블릭 도메인으로 등록된 녹음입니다.

- [Rose Room](https://commons.wikimedia.org/wiki/File:%22Rose_Room%22_%281919%29%2C_by_Art_Hickman%27s_Orchestra.oga) · Art Hickman's Orchestra, 1919
- [Till We Meet Again](https://commons.wikimedia.org/wiki/File:Nicholas_Orlandos_Orchestra_-_Till_We_Meet_Again_%281919%29.ogg) · Nicholas Orlando's Orchestra, 1919
- [Plangente](https://commons.wikimedia.org/wiki/File:PLANGENTE_%28Chiquinha_Gonzaga%29_Grupo_Chiquinha_Gonzaga_1912.ogg) · Grupo Chiquinha Gonzaga, 1912

---

<div align="center">

<a href="https://oh-my-tree.vercel.app/"><img src="src/app/icon.svg" width="40" alt="Oh My Tree"></a>

**Merry Christmas from [Oh My Tree](https://oh-my-tree.vercel.app/)**

</div>
