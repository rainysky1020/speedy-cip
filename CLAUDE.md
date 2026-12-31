## 중국어 교재 작업 지침

[AGENTS.md](AGENTS.md)의 개발 환경·검증·Coolify 배포 절차를 적용한다. 기기를 바꿔 이어서 작업할 때도 같은 Git 브랜치와 개발 슬롯을 확인한다.


## Development branch

GitHub branch: development. Push a reviewed change to this branch and check the Coolify Web Development webhook SHA. Use synthetic data in the dedicated self-hosted Supabase slot. Browser configuration uses NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Keep server-only secrets out of builds, Git and preview.
Private HTTPS addresses and resource IDs are listed in the private nextjs-coolify-template development inventory. Run the Dockerfile with the assigned development URL and publishable key in the runtime environment.
