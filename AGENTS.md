## 중국어 교재 개발 및 배포

새 PC에서 `git clone https://github.com/rainysky1020/speedy-cip.git`을 실행한다. `git status`와 `git remote -v`로 브랜치·원본을 확인한다. 승인된 기준 커밋에서 기능 브랜치를 만들고 기기를 바꿀 때는 같은 브랜치를 push한 뒤 다른 PC에서 fetch와 checkout을 실행한다.

루트의 index.html이 진입점이다. 개발 사본의 Supabase URL·공개키를 중국어 전용 슬롯에 연결하고 `python -m http.server 8080 --bind 127.0.0.1`로 연다. 브라우저에서 실제 API 호스트를 확인한 뒤 합성 계정으로 승인 전후 교재 접근, 캠퍼스·단계 권한과 쌍방 교실 동기화를 시험한다. 통합 staging의 /chinese/에서 정적 파일·교재 경로도 확인한다.

Coolify의 해당 앱 development 리소스에서 개발 브랜치를 배포한다. 브라우저에는 개발용 URL과 공개키만 공급한다. 서버키와 외부 서비스 자격증명은 필요한 서버 런타임에만 저장한다. 환경 파일·DB 덤프·복구 키·실데이터는 Git에 넣지 않는다. 배포한 Git SHA와 이미지, 대표 경로 응답 및 API 목적지를 확인한다.

staging 결과, 직전 정상 이미지와 환경 설정 버전을 기록한다. 운영 승격·DB 연결 전환·DNS는 별도 승인을 받는다. 웹 장애는 이전 이미지와 대응 설정을 함께 복구한다. DB 연결 전환 뒤 쓰기가 발생했다면 양쪽 쓰기를 동결하고 변경분을 대조한 뒤 복귀한다.


## Development branch

GitHub branch: development. Push a reviewed change to this branch and check the Coolify Web Development webhook SHA. Use synthetic data in the dedicated self-hosted Supabase slot. Browser configuration uses NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Keep server-only secrets out of builds, Git and preview.
Private HTTPS addresses and resource IDs are listed in the private nextjs-coolify-template development inventory. Run the Dockerfile with the assigned development URL and publishable key in the runtime environment.
