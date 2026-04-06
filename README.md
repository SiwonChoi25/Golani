# Golani

Golani는 하루를 시간대별 사진으로 함께 기록하는 모바일 중심 포토 로그 플랫폼입니다.
최대 6명의 사용자가 같은 공간에 입장해 각자 자신의 슬롯에 사진을 올리고, 같은 날짜의 기록을 실시간으로 함께 확인할 수 있습니다.

## 한눈에 보기

- `09:00 ~ 22:59` 사이의 시간 슬롯 단위로 사진 기록
- 이름 + 4자리 PIN으로 간단한 입장 및 재방문 로그인
- 현재 시간 슬롯에만 본인 카드 촬영 가능
- 같은 날짜 기록을 Firestore에서 실시간 동기화
- 날짜를 바꿔 이전 기록 탐색 가능
- 모바일 카메라 우선 지원, 미지원 환경에서는 파일 업로드로 대체
- 이미지는 Cloudinary에 업로드하고 메타데이터는 Firebase Firestore에 저장

## 이런 경험을 목표로 합니다

Golani는 "오늘 하루를 같이 쌓아가는 사진 보드"에 가깝습니다.
사용자는 앱에 들어오면 현재 날짜와 시간 슬롯을 보고, 자신의 빈 카드가 열려 있으면 바로 촬영할 수 있습니다.
업로드가 끝나면 같은 시간대에 모인 사람들의 사진이 한 화면 그리드에 쌓이고, 나중에는 날짜를 바꿔 과거 기록도 다시 볼 수 있습니다.

## 주요 기능

### 1. 간단한 입장 흐름

- 처음 접속한 기기에서는 이름과 4자리 PIN으로 사용자 등록 또는 기존 사용자 확인
- 한 번 입장한 기기는 로컬 스토리지에 이름을 저장해 빠른 PIN 로그인 지원
- 사용자 수는 현재 최대 6명으로 제한

### 2. 시간 슬롯 기반 기록

- 기록 가능 시간: `09:00 ~ 22:59`
- 현재 시간 슬롯에서만 본인 카드에 업로드 가능
- 이미 해당 시간대에 제출한 사진이 있으면 중복 업로드 차단
- 사진 업로드 시 짧은 코멘트(최대 20자) 함께 저장

### 3. 실시간 공유 보드

- 같은 날짜의 게시물은 Firestore `onSnapshot`으로 즉시 반영
- 사용자별 카드 형태로 기록을 확인 가능
- 현재 시간 진행 상태를 점 UI로 표시

### 4. 모바일 최적화

- `getUserMedia`를 사용한 카메라 촬영 시트 제공
- 모바일 브라우저에서 홈 화면에 추가해 앱처럼 사용 가능
- 카메라 미지원 환경에서는 `input[type=file]`로 대체 업로드

### 5. 히스토리 조회

- 날짜 선택 모달로 과거 기록 탐색
- 선택한 날짜의 시간 슬롯별 사진을 다시 확인 가능

## 기술 스택

- Frontend: React 19, Vite
- Realtime DB: Firebase Firestore
- Image Upload: Cloudinary
- Styling: CSS
- Deployment: Firebase Hosting

## 프로젝트 구조

```text
src/
  AppShell.jsx                    # 앱의 상태 관리와 핵심 흐름
  firebase.js                     # Firebase 초기화
  components/
    AuthScreen.jsx                # 이름/PIN 입장 화면
    CameraSheet.jsx               # 카메라 촬영 바텀 시트
    HistoryCalendarModal.jsx      # 날짜 선택 모달
    MainScreen.jsx                # 메인 그리드/슬롯 화면
  services/
    cloudinary.js                 # 이미지 업로드 처리
  constants/
    app.js                        # 슬롯 시간 등 전역 상수
  utils/
    auth.js                       # PIN 해시/검증
    date.js                       # 날짜/시간 포맷
    image.js                      # 업로드 전 이미지 리사이즈
    storage.js                    # 로컬 저장 프로필 처리
    users.js                      # 사용자/게시물 정렬 및 매핑
```

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경변수 설정

`.env.example`을 복사해 `.env.local`을 만든 뒤 아래 값을 채워주세요.

```bash
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_CLOUDINARY_CLOUD_NAME=
VITE_CLOUDINARY_UPLOAD_PRESET=
```

### 3. 개발 서버 실행

```bash
npm run dev
```

기본적으로 Vite 개발 서버가 실행됩니다.

## 휴대폰에서 테스트하기

같은 Wi-Fi에 연결된 휴대폰에서 확인하려면 아래처럼 실행하세요.

```bash
npm run dev -- --host
```

터미널에 표시되는 로컬 네트워크 주소를 휴대폰 브라우저에서 열면 됩니다.
카메라 기능까지 안정적으로 테스트하려면 HTTPS 환경이 더 적합하므로 Firebase Hosting 배포를 권장합니다.

## 배포

### Firebase Hosting

```bash
npm run build
npm install -g firebase-tools
firebase login
firebase deploy --only hosting
```

이 저장소에는 SPA 배포용 설정 파일이 포함되어 있습니다.

- `firebase.json`
- `.firebaserc`

## 환경변수 동작 방식

- Firebase 환경변수가 비어 있으면 사용자 조회, 실시간 동기화, 게시물 저장이 비활성화됩니다.
- Cloudinary 환경변수가 비어 있으면 이미지 업로드가 실패하며 업로드 단계에서 안내 메시지를 보여줍니다.

## 데이터 모델

### `users`

- `name`
- `pinHash`
- `createdAt`
- `createdAtMs`

### `posts`

- `userId`
- `name`
- `date`
- `hourSlot`
- `capturedTime`
- `imageUrl`
- `caption`
- `createdAt`

## 추천 사용 시나리오

- 가족이나 친구끼리 하루를 시간대별로 남기는 공유 앨범
- 특정 공간에서 운영하는 출석형 사진 기록판
- 팀/메이트 단위의 가벼운 데일리 비주얼 로그
- 전시, 팝업, 챌린지 형태의 제한형 사진 기록 서비스

## 현재 제약

- 인증은 Firebase Auth가 아니라 이름 + PIN 기반의 간단한 커스텀 방식입니다.
- 사용자 수가 6명으로 고정되어 있습니다.
- 시간 슬롯 범위가 `09:00 ~ 22:00`으로 하드코딩되어 있습니다.
- 권한 정책, 관리자 기능, 콘텐츠 검수 기능은 아직 포함되어 있지 않습니다.

## 앞으로 확장할 수 있는 방향

- 사용자 초대 코드 또는 방(room) 개념 추가
- 슬롯 시간/사용자 수를 관리자 설정으로 변경
- 좋아요, 리액션, 댓글 같은 상호작용 기능
- PWA 설정 강화 및 오프라인 대응
- Firebase Storage 또는 자체 백엔드로 업로드 구조 확장

## 라이선스

별도 라이선스가 정해지지 않았다면, 배포 전 저장소 정책에 맞는 라이선스를 추가해 주세요.
