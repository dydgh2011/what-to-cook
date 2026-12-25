<h1 align="center">
  <img src="docs/images/what-to-cook.svg" width="100%" alt="What to Cook">
</h1>

<p align="center">
  <strong>냉장고에 있는 재료를 입력하면 만들 만한 요리 한 가지를 추천해 드려요.</strong><br>
  여러 레시피를 비교해 보고, 직접 만든 요리도 공유해 보세요.
</p>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="#오늘-뭐-먹지">사용 예시</a> ·
  <a href="#커뮤니티">커뮤니티</a> ·
  <a href="#내-컴퓨터에서-실행하기">빠른 시작</a> ·
  <a href="#구현-방식">구현 방식</a>
</p>

## 오늘 뭐 먹지?

어제 먹다 남은 밥 한 공기와 달걀 두 알, 대파가 조금 있어요. 장을 보러 가지 않고도 저녁을 차릴 수 있을까요?

1. 검색창에 `eggs, leftover rice, scallions`를 입력하고 **Find a dish**를 누르세요.
2. 데모에서는 **계란볶음밥**을 추천해요. The Woks of Life, Alphafoodie, Wikibooks의 레시피 세 가지가 함께 나옵니다.
3. 마음에 드는 제목을 눌러 원문을 열고, 집에 있는 양념으로 만들 수 있는지 확인해 보세요.

<p align="center">
  <img src="docs/images/screenshot-home.png" width="49%" alt="달걀과 남은 밥, 대파를 입력한 검색 화면">
  <img src="docs/images/screenshot-results.png" width="49%" alt="계란볶음밥과 레시피 세 가지를 보여주는 결과 화면"><br>
  <sub>데모에서 재료를 입력한 화면과 검색 결과</sub>
</p>

## 커뮤니티

대파를 먼저 볶아 파기름을 냈나요? 완성한 요리 사진과 함께 나만의 팁을 올려 보세요. 다른 사람의 요리에 댓글을 남기거나 다음에 만들어 보고 싶은 메뉴에 좋아요를 누를 수도 있어요.

<p align="center">
  <img src="docs/images/screenshot-community.png" width="80%" alt="김치볶음밥과 파전 등 여러 요리가 올라온 커뮤니티"><br>
  <sub>예시 계정과 게시물로 구성한 커뮤니티 화면</sub>
</p>

## 내 컴퓨터에서 실행하기

[Node.js 22](https://nodejs.org/en/download)와 [Docker Compose가 포함된 Docker](https://docs.docker.com/compose/install/)를 설치하고 Docker를 실행하세요. 데모는 **API 키 없이** 사용할 수 있어요.

```sh
git clone https://github.com/dydgh2011/what-to-cook.git
cd what-to-cook
node scripts/init-local.cjs
docker compose --env-file .development.env -f docker-compose.dev.yml up --build --wait
```

**[localhost:3000](http://localhost:3000/)**을 열고 **Demo** 아래에서 재료 조합을 선택하세요. 데모에서는 미리 선정한 네 가지 요리의 레시피를 볼 수 있어요.

| 화면에 표시되는 재료 | 추천 요리 |
| --- | --- |
| eggs, leftover rice, scallions | 계란볶음밥 |
| spaghetti, garlic, olive oil | 스파게티 알리오 올리오 |
| tortillas, black beans, cheese | 검은콩 케사디야 |
| eggs, tomatoes, onion | 샥슈카 |

[포트 변경 및 앱 종료 방법](docs/development.md#local-setup)

## 구현 방식

TypeScript로 작성한 NestJS 서버 하나에서 웹 페이지와 API를 제공합니다. 실시간 검색에서는 OpenAI가 요리 이름을 제안하고 Google Custom Search가 해당 요리의 레시피를 찾습니다. **실시간 검색은 Google Custom Search JSON API를 이미 이용 중인 경우에만 설정할 수 있습니다.** 자세한 내용은 [설정 조건과 제약 사항](docs/development.md#live-search)을 참고하세요.

| 기능 | 동작 방식 | 관련 코드 |
| --- | --- | --- |
| 재료 검색 | 같은 검색창에서 설정에 따라 데모 데이터 또는 외부 API를 사용합니다. | [검색 서비스](src/routes/search/search.service.ts) · [데이터 제공 모듈](src/routes/search/providers) |
| 레시피 링크 | EJS로 각 레시피의 제목과 출처를 표시하고, 썸네일이 있으면 함께 보여줍니다. | [레시피 카드](views/components/recipe-container.ejs) |
| 커뮤니티 | TypeORM으로 게시물, 댓글, 좋아요를 PostgreSQL에 저장합니다. 업로드 파일은 별도 Docker 볼륨에 보관합니다. | [게시판](src/routes/board) · [엔티티](src/entities) |

## 프로젝트 이력

원래 앱은 2024년 3월부터 5월까지 직접 작성했습니다. 2026년 12월에 AI 도구를 사용해 영어로 번역하고 구조를 업데이트했습니다.

원래 버전은 GitHub Actions를 통해 AWS에 자동으로 배포되었습니다. 해당 배포 설정은 보안을 위해 이 공개 저장소에서 제거했습니다.

[환경 설정](docs/development.md#configuration) · [테스트](docs/development.md#testing) · [MIT 라이선스](LICENSE) © Yongho Nam
