# U:ABLE 홈페이지

빌드 과정이 없는 정적 페이지입니다. `index.html`(홈페이지)과 `portfolio.html`(포트폴리오) 안에 화면과 동작이 모두 들어 있습니다.

```sh
python3 -m http.server 3000   # http://localhost:3000
```

- `data/` 얼굴, 머리카락, 방, 의자의 입자 데이터 (얼굴은 CastON 모델)
- `img/`, `vid/` 화면에 걸리는 이미지와 시연 영상
- `p/` 포트폴리오 사진
- `vendor/` three.js r128 (MIT)

Vercel에 올릴 때는 Framework Preset을 Other로 두고, 빌드 명령 없이 배포합니다.
