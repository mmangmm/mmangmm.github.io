// 캔버스 노트 소개 페이지 문구 — 버터 에디트 홈페이지(AppStore/site/i18n.js)처럼 언어마다 한 묶음.
// 기능 · 가격은 앱 소스(/Volumes/iphone_back/CanvasNote)에서 확인한 사실만. 문구를 바꾸면 모든 언어를 같이 고친다.
// 항목은 [이름, 설명, 1이면 Pro 표시]. 섹션 순서 = index.html의 SECS(place · write · study · plan · show · connect).
window.CN_I18N = {
 "ko": {
  name: "한국어", langLabel: "언어", htmlTitle: "캔버스 노트 · Canvas Note",
  nav: { features: "기능", screens: "화면", uses: "쓰임새", pricing: "가격", devices: "기기", menu: "메뉴", getMac: "맥 앱 받기" },
  hero: { h1: "생각을 넓은 판 위에\n펼쳐 놓는 노트", lead: "메모 · 문서 · 사진 · PDF · 노트북 · 다이어리를 판 하나에 늘어놓고, 손으로 쓰고, 옮겨 놓고, 선으로 이어 보세요.",
    cta: "맥 앱 받기 (무료)", soon: "아이패드 · 아이폰 — 앱스토어에 곧 나와요", req: "맥 앱: macOS 26 이상 · Apple 실리콘 · 인텔 맥" },
  tabs: [["판", "판 — 메모 · 문서 · 노트북 · 다이어리 · 폴더를 놓고 선으로 이어요"], ["문서", "문서 — 할 일 · 목록 · 인용을 바로 써요"],
    ["노트북", "노트북 — 펜 · 형광펜 · 색연필로 손글씨"], ["다이어리", "다이어리 — 연간 계획에 날짜를 표시해요"]],
  imgAlt: "캔버스 노트 맥 앱 화면",
  doc: {"icon": "아이콘 추가", "cover": "커버 추가", "count": "{n}자", "title": "여행 일정", "d1": "첫날", "todo": ["공항에서 렌터카 받기", "협재 해변 산책", "저녁은 흑돼지"], "d2": "둘째 날", "list": ["아침 일찍 성산일출봉", "점심은 고기국수", "오후에 우도 배 타기"], "quote": "비 오면 박물관으로 바꾸기"},
  uses: { eyebrow: "쓰임새", title: "이럴 때 써요", sub: "하나의 판에 필요한 것을 모두 모아 두고, 한눈에 보면서 정리해요.", items: [
    ["여행 계획", "할 일 메모, 날짜별 일정 문서, 손그림 스케치, 다이어리 날짜 표시를 한 판에."],
    ["수업 · 시험 공부", "과목마다 폴더, 강의 PDF에 필기, 녹음하며 필기, 암기 카드와 오늘 복습."],
    ["발표 준비", "판을 그대로 장면으로 나눠 발표하고, 아이폰으로 넘기며 발표자 메모를 봐요."],
    ["기획 · 아이디어", "흩어진 생각을 카드로 놓고 잇고, 웹 링크로 공유하거나 함께 고쳐요."]] },
  secs: [
   { eyebrow: "놓기", title: "판 위에 놓고, 잇고, 묶어요", sub: "모든 것은 카드예요. 드래그해서 원하는 자리에 두고, 관계는 선으로, 묶음은 폴더로.", menu: "판 위에 카드를 놓고 잇고 묶어요", items: [
     ["카드 배치", "드래그로 옮기고 크기를 바꿔요"], ["선으로 잇기", "카드와 카드 사이를 이어요"], ["폴더", "폴더 안에 또 하나의 판"],
     ["태그 · 찾기", "#태그로 모으고 글을 찾아요"], ["목록으로 보기", "판의 카드를 목록으로 훑어요"], ["템플릿", "회의록 · 독서 기록 · 프로젝트 계획 등", 1]] },
   { eyebrow: "쓰기", title: "짧게도, 길게도, 손으로도", sub: "떠오른 생각은 메모로, 정리할 글은 문서로, 그림과 필기는 노트북에.", menu: "메모 · 문서 · 손글씨 · 녹음", items: [
     ["메모", "첫 줄이 제목이 되는 짧은 카드"], ["문서", "제목 · 목록 · 표 · 할 일 · 사진, / 로 블록 넣기"], ["카드 링크", "[[제목]]으로 다른 카드에 이어요"],
     ["손글씨", "펜 · 형광펜 · 지우개 · 올가미"], ["손글씨 → 글자", "쓴 글씨를 글자로 바꿔요"], ["녹음하며 필기", "녹음과 글씨가 함께 남고, 글로 옮겨요"],
     ["사진 · 링크 · PDF", "카드로 붙이고 PDF에 필기해요"], ["마크다운 가져오기", "다른 앱에서 쓴 글을 가져와요"]] },
   { eyebrow: "공부", title: "외우고, 복습하고, 시간을 재요", sub: "필기한 자리에서 바로 공부 도구로 바꿔 써요.", menu: "가리개 · 암기 카드 · 오늘 복습", items: [
     ["가리개", "필기 위를 가리고 떠올려 봐요"], ["암기 카드 · 오답 카드", "앞뒤 카드로 외우고 틀린 문제를 모아요"], ["오늘 복습", "오늘 다시 볼 카드를 모아 줘요"],
     ["순공 시간 기록", "오늘 · 이번 주 · 이번 달, 과목마다"], ["시험 범위 진행판", "어디까지 봤는지 한눈에"], ["PDF 발췌", "강의 PDF의 한 부분을 떼어 카드로"]] },
   { eyebrow: "계획", title: "날짜와 할 일을 판 옆에", sub: "다이어리와 할 일, 캘린더 일정까지 같은 판에서 챙겨요.", menu: "다이어리 · 할 일 · 캘린더 · 위젯", items: [
     ["다이어리", "연간 · 월간 계획을 쪽으로 넘기며 써요"], ["할 일 모아 보기", "문서 곳곳의 할 일을 한곳에서"],
     ["캘린더 카드", "이번 달 달력과 오늘 일정을 판에"], ["위젯", "홈 화면에서 최근 노트 · 새 소식"]] },
   { eyebrow: "보여 주기", title: "판 그대로 발표하고, 나눠요", sub: "슬라이드를 따로 만들 필요 없이 판의 자리를 장면으로 정해 발표해요.", menu: "발표 · 아이폰 리모컨 · 내보내기", items: [
     ["발표 순서 정하기", "판의 자리를 장면으로 골라 순서대로"], ["아이폰 리모컨", "지금 · 다음 장면, 지난 시간, 발표자 메모"], ["열람 모드", "고치지 않고 보기만 해요"],
     ["웹 링크", "앱 없이 브라우저에서 보기, 비밀번호도", 1], ["PDF · 그림으로 내보내기", "판을 파일로 저장해 보내요"], ["버전 기록", "예전 모습으로 되돌려 봐요"]] },
   { eyebrow: "함께 · 연결", title: "기기와 사람, 그리고 AI를 이어요", sub: "같은 계정이면 맥 · 아이패드 · 아이폰이 맞춰지고, 다른 사람이나 AI와도 같은 판을 써요.", menu: "동기화 · 함께 쓰기 · AI 연결", items: [
     ["계정 동기화", "맥 · 아이패드 · 아이폰이 같은 판을"], ["함께 쓰기", "다른 사람과 같은 캔버스를 고쳐요", 1], ["AI 연결", "Claude · ChatGPT가 캔버스를 읽고 카드를 만들어요", 1],
     ["클라우드 폴더 연결", "아이클라우드 · 구글 드라이브 폴더를 판에"], ["공유 캔버스 새 소식", "함께 쓰는 판에서 바뀐 것을 위젯으로"], ["언제든 끊기", "AI 연결은 앱에서 언제든 해제해요"]] }],
  devices: { eyebrow: "기기", title: "어디서 쓰나요", sub: "한 계정으로 세 기기에서 이어서 써요.", link: "맥 앱 받기 →", items: [
    ["맥", "지금 받기", "판을 크게 펼쳐 정리하고 고쳐요."], ["아이패드", "곧", "Apple Pencil로 손글씨를 쓰며 판을 만들고 고쳐요. 앱스토어에 곧 나와요."],
    ["아이폰", "곧", "캔버스를 보고, 발표할 때 리모컨으로 써요. 고치는 것은 아이패드 · 맥에서 해요."]] },
  pricing: { eyebrow: "가격", title: "무료로 시작하고, 필요할 때 Pro로", sub: "처음 구독하면 14일 무료예요. 한 번 구독하면 같은 계정의 맥 · 아이패드 · 아이폰에서 모두 열려요.",
    free: "무료", freeItems: ["캔버스 · 노트북 · 다이어리 · 문서 · 폴더 하나씩", "메모 · 손글씨 · 사진 · PDF · 녹음", "계정 동기화"],
    free0: "₩0", proMonth: "₩4,900", proYear: "₩39,000",
    month: "/ 한 달", year: "/ 한 해 (넉 달 남짓 아낌)", proItems: ["캔버스 · 노트북 · 다이어리 · 문서 · 폴더를 마음껏", "함께 쓰기 · 웹 링크 공유", "AI 연결(Claude · ChatGPT)", "템플릿 전부"] },
  cta: { title: "지금 맥에서 시작해 보세요", sub: "무료로 받아 바로 쓸 수 있어요." },
  footer: { download: "맥 앱 받기", privacy: "개인정보 처리방침", contact: "문의" }
 },
 "en": {
  name: "English", langLabel: "Language", htmlTitle: "Canvas Note — notes on one big canvas",
  nav: { features: "Features", screens: "Screens", uses: "Use cases", pricing: "Pricing", devices: "Devices", menu: "Menu", getMac: "Get the Mac app" },
  hero: { h1: "A note app that spreads\nyour thinking across a canvas", lead: "Lay out notes, documents, photos, PDFs, notebooks and diaries on one canvas — write by hand, move things around and connect them with lines.",
    cta: "Download for Mac (free)", soon: "iPad · iPhone — coming soon to the App Store", req: "Mac app: macOS 26 or later · Apple silicon · Intel" },
  tabs: [["Canvas", "Canvas — place notes, documents, notebooks, diaries and folders, and connect them with lines"], ["Document", "Document — write to-dos, lists and quotes right away"],
    ["Notebook", "Notebook — handwriting with pen, highlighter and colored pencil"], ["Diary", "Diary — mark dates on the yearly planner"]],
  imgAlt: "Canvas Note on Mac",
  doc: {"icon": "Add icon", "cover": "Add cover", "count": "{n} characters", "title": "Trip plan", "d1": "Day 1", "todo": ["Pick up the rental car at the airport", "Walk on Hyeopjae Beach", "Black pork for dinner"], "d2": "Day 2", "list": ["Seongsan Ilchulbong early in the morning", "Gogi-guksu for lunch", "Ferry to Udo in the afternoon"], "quote": "If it rains, go to the museum instead"},
  board: {"title": "Jeju trip", "saved": "Saved", "side": ["Select", "Pen", "Notebook", "Diary", "Note", "Doc", "Folder", "Photo", "Link", "Record", "Connect"], "n1": ["Jeju, 4 days", "· Book the flights", "· Rent a car", "· Climb at least one oreum"], "n2": ["To pack", "Camera · charger · jacket · sunscreen"], "sketch": "Trip sketch", "diary": "2026 Diary", "food": "Food spots"},
  uses: { eyebrow: "Use cases", title: "What people use it for", sub: "Gather everything you need on one canvas and organize it at a glance.", items: [
    ["Trip planning", "To-do notes, a day-by-day itinerary, hand-drawn sketches and dates marked in your diary — all on one canvas."],
    ["Classes and exams", "A folder per subject, notes on lecture PDFs, notes taken while recording, flashcards and today’s review."],
    ["Presentations", "Split the canvas into scenes and present it as is; advance from your iPhone and read your speaker notes."],
    ["Planning and ideas", "Turn scattered thoughts into cards, connect them, then share a web link or edit together."]] },
  secs: [
   { eyebrow: "Place", title: "Place, connect and group", sub: "Everything is a card. Drag it where you want it, show relationships with lines and group things in folders.", menu: "Place cards, connect and group them", items: [
     ["Arrange cards", "Drag to move and resize"], ["Connect with lines", "Link one card to another"], ["Folders", "A whole canvas inside a folder"],
     ["Tags and search", "Collect with #tags and search your text"], ["List view", "Skim the canvas’s cards as a list"], ["Templates", "Meeting notes, reading log, project plan and more", 1]] },
   { eyebrow: "Write", title: "Short, long or by hand", sub: "Quick thoughts go in notes, longer writing in documents, drawings and handwriting in notebooks.", menu: "Notes, documents, handwriting, recording", items: [
     ["Notes", "Short cards whose first line is the title"], ["Documents", "Headings, lists, tables, to-dos and photos; insert blocks with /"], ["Card links", "Link to another card with [[title]]"],
     ["Handwriting", "Pen, highlighter, eraser and lasso"], ["Handwriting to text", "Turn your handwriting into text"], ["Record while taking notes", "Audio and handwriting stay together, and recordings can be transcribed"],
     ["Photos, links and PDFs", "Add them as cards and write on PDFs"], ["Markdown import", "Bring in writing from other apps"]] },
   { eyebrow: "Study", title: "Memorize, review and time yourself", sub: "Turn your notes into study tools right where you wrote them.", menu: "Cover-ups, flashcards, today’s review", items: [
     ["Cover-ups", "Hide parts of your notes and try to recall them"], ["Flashcards and mistake cards", "Memorize with two-sided cards and collect the questions you got wrong"], ["Today’s review", "Gathers the cards to look at again today"],
     ["Study-time log", "Today, this week and this month, by subject"], ["Exam progress board", "See how far you’ve got at a glance"], ["PDF excerpts", "Pull part of a lecture PDF out as a card"]] },
   { eyebrow: "Plan", title: "Dates and to-dos next to your canvas", sub: "Keep diaries, to-dos and calendar events on the same canvas.", menu: "Diaries, to-dos, calendar, widgets", items: [
     ["Diaries", "Yearly and monthly planners you page through"], ["All your to-dos", "To-dos from every document in one place"],
     ["Calendar card", "This month’s calendar and today’s events on the canvas"], ["Widgets", "Recent notes and updates on your Home Screen"]] },
   { eyebrow: "Present", title: "Present the canvas as is, and share it", sub: "No separate slides: pick spots on the canvas as scenes and present.", menu: "Presenting, iPhone remote, export", items: [
     ["Set the order", "Pick spots on the canvas as scenes, in order"], ["iPhone remote", "Current and next scene, elapsed time, speaker notes"], ["Read-only mode", "View without changing anything"],
     ["Web links", "View in a browser without the app, with an optional password", 1], ["Export to PDF or image", "Save the canvas as a file and send it"], ["Version history", "Go back to an earlier version"]] },
   { eyebrow: "Connect", title: "Connect devices, people and AI", sub: "With one account your Mac, iPad and iPhone stay in sync, and you can work on the same canvas with other people or with AI.", menu: "Sync, collaboration, AI connection", items: [
     ["Account sync", "The same canvases on Mac, iPad and iPhone"], ["Collaboration", "Edit the same canvas with other people", 1], ["AI connection", "Claude and ChatGPT read your canvases and make cards", 1],
     ["Cloud folders", "Put iCloud Drive or Google Drive folders on the canvas"], ["Shared canvas updates", "What changed on shared canvases, in a widget"], ["Disconnect anytime", "Turn off the AI connection in the app at any time"]] }],
  devices: { eyebrow: "Devices", title: "Where you can use it", sub: "One account, three devices.", link: "Download →", items: [
    ["Mac", "Available", "Lay out and edit your canvases on a big screen."], ["iPad", "Soon", "Create and edit with Apple Pencil. Coming soon to the App Store."],
    ["iPhone", "Soon", "View canvases and use it as a remote when presenting. Editing happens on iPad and Mac."]] },
  pricing: { eyebrow: "Pricing", title: "Start free, upgrade to Pro when you need it", sub: "First-time subscribers get 14 days free. One subscription unlocks Pro on Mac, iPad and iPhone with the same account.",
    free: "Free", freeItems: ["One each of canvases, notebooks, diaries, documents and folders", "Notes, handwriting, photos, PDFs and recordings", "Account sync"],
    free0: "$0", proMonth: "$4", proYear: "$30",
    month: "/ month", year: "/ year (about 4 months free)", proItems: ["Unlimited canvases, notebooks, diaries, documents and folders", "Collaboration and web link sharing", "AI connection (Claude, ChatGPT)", "Every template"] },
  cta: { title: "Start on your Mac today", sub: "Download it free and start right away." },
  footer: { download: "Download for Mac", privacy: "Privacy", contact: "Contact" }
 },
 "ja": {
  name: "日本語", langLabel: "言語", htmlTitle: "Canvas Note — 広いキャンバスに広げるノート",
  nav: { features: "機能", screens: "画面", uses: "使い方", pricing: "料金", devices: "デバイス", menu: "メニュー", getMac: "Macアプリを入手" },
  hero: { h1: "考えを広いキャンバスに\n広げるノート", lead: "メモ・書類・写真・PDF・ノートブック・ダイアリーを1枚のキャンバスに並べて、手で書き、動かし、線でつなげましょう。",
    cta: "Macアプリを入手(無料)", soon: "iPad・iPhone — App Storeにまもなく登場", req: "Macアプリ:macOS 26以降・Appleシリコン・Intel Mac" },
  tabs: [["キャンバス", "キャンバス — メモ・書類・ノートブック・ダイアリー・フォルダを置いて線でつなぐ"], ["書類", "書類 — ToDo・リスト・引用をすぐに書ける"],
    ["ノートブック", "ノートブック — ペン・蛍光ペン・色鉛筆で手書き"], ["ダイアリー", "ダイアリー — 年間プランナーに日付をマーク"]],
  imgAlt: "Canvas Note Macアプリの画面",
  doc: {"icon": "アイコンを追加", "cover": "カバーを追加", "count": "{n}文字", "title": "旅行の予定", "d1": "1日目", "todo": ["空港でレンタカーを受け取る", "挟才ビーチを散歩", "夕食は黒豚"], "d2": "2日目", "list": ["朝早く城山日出峰へ", "昼食はコギグクス", "午後は牛島へ船で"], "quote": "雨なら博物館に変更"},
  board: {"title": "済州旅行", "saved": "保存済み", "side": ["選択", "ペン", "ノート", "ダイアリー", "メモ", "書類", "フォルダ", "写真", "リンク", "録音", "つなぐ"], "n1": ["済州 3泊4日", "· 飛行機を予約", "· レンタカーを借りる", "· オルムに一つは登る"], "n2": ["持ち物", "カメラ・充電器・上着・日焼け止め"], "sketch": "旅行スケッチ", "diary": "2026 ダイアリー", "food": "グルメリスト"},
  uses: { eyebrow: "使い方", title: "こんなときに", sub: "必要なものを1枚のキャンバスに集めて、ひと目で整理できます。", items: [
    ["旅行の計画", "ToDoメモ、日ごとの旅程、手描きのスケッチ、ダイアリーの日付をすべて1枚に。"],
    ["授業・試験勉強", "科目ごとのフォルダ、講義PDFへの書き込み、録音しながらのメモ、暗記カードと今日の復習。"],
    ["プレゼンの準備", "キャンバスをそのまま場面に分けて発表し、iPhoneでめくりながら発表者メモを確認。"],
    ["企画・アイデア", "散らばった考えをカードにしてつなぎ、Webリンクで共有したり一緒に編集したり。"]] },
  secs: [
   { eyebrow: "置く", title: "置いて、つないで、まとめる", sub: "すべてはカード。ドラッグして好きな場所に置き、関係は線で、まとまりはフォルダで。", menu: "カードを置いてつなぎ、まとめる", items: [
     ["カードの配置", "ドラッグで移動、サイズも変更"], ["線でつなぐ", "カードとカードをつなぐ"], ["フォルダ", "フォルダの中にもう1枚のキャンバス"],
     ["タグ・検索", "#タグで集めて文字を検索"], ["リスト表示", "キャンバスのカードをリストで確認"], ["テンプレート", "議事録・読書記録・プロジェクト計画など", 1]] },
   { eyebrow: "書く", title: "短くも、長くも、手書きでも", sub: "思いつきはメモに、まとめる文章は書類に、絵や手書きはノートブックに。", menu: "メモ・書類・手書き・録音", items: [
     ["メモ", "1行目がタイトルになる短いカード"], ["書類", "見出し・リスト・表・ToDo・写真、/ でブロックを挿入"], ["カードリンク", "[[タイトル]]で別のカードへリンク"],
     ["手書き", "ペン・蛍光ペン・消しゴム・投げ縄"], ["手書きをテキストに", "書いた文字をテキストに変換"], ["録音しながらメモ", "録音と手書きが一緒に残り、文字起こしもできる"],
     ["写真・リンク・PDF", "カードとして貼り、PDFに書き込み"], ["Markdownの読み込み", "ほかのアプリで書いた文章を取り込む"]] },
   { eyebrow: "勉強", title: "覚えて、復習して、時間を測る", sub: "書いたその場で勉強ツールに切り替えて使えます。", menu: "隠しシート・暗記カード・今日の復習", items: [
     ["隠しシート", "メモを隠して思い出す練習"], ["暗記カード・間違いカード", "表裏のカードで覚え、間違えた問題を集める"], ["今日の復習", "今日もう一度見るカードを集める"],
     ["勉強時間の記録", "今日・今週・今月、科目ごとに"], ["試験範囲の進み具合", "どこまで進んだかひと目で"], ["PDFの抜き出し", "講義PDFの一部をカードに"]] },
   { eyebrow: "計画", title: "日付とToDoをキャンバスのそばに", sub: "ダイアリー、ToDo、カレンダーの予定まで同じキャンバスで。", menu: "ダイアリー・ToDo・カレンダー・ウィジェット", items: [
     ["ダイアリー", "年間・月間プランナーをめくって書く"], ["ToDoをまとめて表示", "書類のあちこちのToDoを1か所に"],
     ["カレンダーカード", "今月のカレンダーと今日の予定をキャンバスに"], ["ウィジェット", "ホーム画面で最近のノートと新着"]] },
   { eyebrow: "見せる", title: "キャンバスのまま発表して、共有する", sub: "スライドを別に作らず、キャンバスの場所を場面にして発表します。", menu: "発表・iPhoneリモコン・書き出し", items: [
     ["発表の順番", "キャンバスの場所を場面として順番に"], ["iPhoneリモコン", "現在と次の場面、経過時間、発表者メモ"], ["閲覧モード", "変更せずに見るだけ"],
     ["Webリンク", "アプリなしでブラウザで表示、パスワードも設定可", 1], ["PDF・画像に書き出し", "キャンバスをファイルにして送る"], ["バージョン履歴", "以前の状態に戻す"]] },
   { eyebrow: "つながる", title: "デバイス、人、そしてAIをつなぐ", sub: "同じアカウントならMac・iPad・iPhoneがそろい、ほかの人やAIとも同じキャンバスを使えます。", menu: "同期・共同編集・AI連携", items: [
     ["アカウント同期", "Mac・iPad・iPhoneで同じキャンバス"], ["共同編集", "ほかの人と同じキャンバスを編集", 1], ["AI連携", "ClaudeやChatGPTがキャンバスを読んでカードを作成", 1],
     ["クラウドフォルダ", "iCloud Drive・Google Driveのフォルダをキャンバスに"], ["共有キャンバスの新着", "共有キャンバスの変更をウィジェットで"], ["いつでも解除", "AI連携はアプリからいつでもオフ"]] }],
  devices: { eyebrow: "デバイス", title: "どこで使える?", sub: "1つのアカウントで3つのデバイスに。", link: "入手 →", items: [
    ["Mac", "入手可能", "大きな画面でキャンバスを広げて整理・編集。"], ["iPad", "まもなく", "Apple Pencilで手書きしながら作成・編集。App Storeにまもなく登場。"],
    ["iPhone", "まもなく", "キャンバスを見たり、発表のリモコンに。編集はiPadとMacで。"]] },
  pricing: { eyebrow: "料金", title: "無料で始めて、必要なときにProへ", sub: "初めての登録は14日間無料。1回の登録で、同じアカウントのMac・iPad・iPhoneすべてでProが使えます。",
    free: "無料", freeItems: ["キャンバス・ノートブック・ダイアリー・書類・フォルダを1つずつ", "メモ・手書き・写真・PDF・録音", "アカウント同期"],
    free0: "¥0", proMonth: "¥600", proYear: "¥4,800",
    month: "/ 月", year: "/ 年(約4か月分お得)", proItems: ["キャンバス・ノートブック・ダイアリー・書類・フォルダを無制限に", "共同編集・Webリンク共有", "AI連携(Claude・ChatGPT)", "すべてのテンプレート"] },
  cta: { title: "今すぐMacで始めましょう", sub: "無料で入手して、すぐに使えます。" },
  footer: { download: "Macアプリを入手", privacy: "プライバシーポリシー", contact: "お問い合わせ" }
 },
 "es": {
  name: "Español", langLabel: "Idioma", htmlTitle: "Canvas Note — notas en un gran lienzo",
  nav: { features: "Funciones", screens: "Pantallas", uses: "Usos", pricing: "Precios", devices: "Dispositivos", menu: "Menú", getMac: "Descargar para Mac" },
  hero: { h1: "Notas para desplegar\ntus ideas en un lienzo", lead: "Reúne notas, documentos, fotos, PDF, cuadernos y agendas en un solo lienzo: escribe a mano, mueve las cosas y conéctalas con líneas.",
    cta: "Descargar para Mac (gratis)", soon: "iPad · iPhone — pronto en el App Store", req: "App para Mac: macOS 26 o posterior · Apple silicon · Intel" },
  tabs: [["Lienzo", "Lienzo — coloca notas, documentos, cuadernos, agendas y carpetas y conéctalos con líneas"], ["Documento", "Documento — escribe tareas, listas y citas al instante"],
    ["Cuaderno", "Cuaderno — escritura a mano con pluma, marcador y lápiz de color"], ["Agenda", "Agenda — marca fechas en el planificador anual"]],
  imgAlt: "Canvas Note en Mac",
  doc: {"icon": "Añadir icono", "cover": "Añadir portada", "count": "{n} caracteres", "title": "Plan del viaje", "d1": "Día 1", "todo": ["Recoger el coche de alquiler en el aeropuerto", "Paseo por la playa de Hyeopjae", "Cerdo negro para cenar"], "d2": "Día 2", "list": ["Seongsan Ilchulbong a primera hora", "Gogi-guksu para comer", "Barco a Udo por la tarde"], "quote": "Si llueve, cambiar al museo"},
  board: {"title": "Viaje a Jeju", "saved": "Guardado", "side": ["Elegir", "Lápiz", "Cuaderno", "Agenda", "Nota", "Doc.", "Carpeta", "Foto", "Enlace", "Grabar", "Unir"], "n1": ["Jeju, 4 días", "· Reservar los vuelos", "· Alquilar un coche", "· Subir al menos un oreum"], "n2": ["Para llevar", "Cámara · cargador · abrigo · crema"], "sketch": "Bocetos del viaje", "diary": "Agenda 2026", "food": "Restaurantes"},
  uses: { eyebrow: "Usos", title: "Para qué sirve", sub: "Reúne todo lo que necesitas en un lienzo y organízalo de un vistazo.", items: [
    ["Planear un viaje", "Notas de tareas, itinerario día a día, bocetos a mano y fechas marcadas en la agenda, todo en un lienzo."],
    ["Clases y exámenes", "Una carpeta por asignatura, apuntes sobre los PDF de clase, notas mientras grabas, tarjetas de memoria y el repaso de hoy."],
    ["Presentaciones", "Divide el lienzo en escenas y preséntalo tal cual; avanza desde tu iPhone y lee tus notas del orador."],
    ["Proyectos e ideas", "Convierte ideas sueltas en tarjetas, conéctalas y comparte un enlace web o editad juntos."]] },
  secs: [
   { eyebrow: "Colocar", title: "Coloca, conecta y agrupa", sub: "Todo es una tarjeta. Arrástrala donde quieras; las relaciones, con líneas; los grupos, con carpetas.", menu: "Coloca, conecta y agrupa tarjetas", items: [
     ["Organizar tarjetas", "Arrastra para mover y cambiar el tamaño"], ["Conectar con líneas", "Une una tarjeta con otra"], ["Carpetas", "Otro lienzo completo dentro de una carpeta"],
     ["Etiquetas y búsqueda", "Agrupa con #etiquetas y busca texto"], ["Vista de lista", "Repasa las tarjetas del lienzo en una lista"], ["Plantillas", "Actas de reunión, registro de lectura, plan de proyecto y más", 1]] },
   { eyebrow: "Escribir", title: "Corto, largo o a mano", sub: "Las ideas rápidas, en notas; los textos largos, en documentos; dibujos y escritura a mano, en cuadernos.", menu: "Notas, documentos, escritura a mano, grabación", items: [
     ["Notas", "Tarjetas cortas cuya primera línea es el título"], ["Documentos", "Títulos, listas, tablas, tareas y fotos; inserta bloques con /"], ["Enlaces entre tarjetas", "Enlaza otra tarjeta con [[título]]"],
     ["Escritura a mano", "Pluma, marcador, borrador y lazo"], ["De letra a texto", "Convierte tu letra en texto"], ["Grabar mientras tomas notas", "El audio y tus notas quedan juntos, y la grabación se puede transcribir"],
     ["Fotos, enlaces y PDF", "Añádelos como tarjetas y escribe sobre los PDF"], ["Importar Markdown", "Trae textos escritos en otras apps"]] },
   { eyebrow: "Estudiar", title: "Memoriza, repasa y mide tu tiempo", sub: "Convierte tus apuntes en herramientas de estudio allí mismo donde los escribiste.", menu: "Tapas, tarjetas de memoria, repaso de hoy", items: [
     ["Tapas", "Oculta partes de tus apuntes e intenta recordarlas"], ["Tarjetas de memoria y de errores", "Memoriza con tarjetas de dos caras y reúne las preguntas falladas"], ["Repaso de hoy", "Reúne las tarjetas que toca repasar hoy"],
     ["Registro de tiempo de estudio", "Hoy, esta semana y este mes, por asignatura"], ["Progreso del temario", "Ve de un vistazo hasta dónde has llegado"], ["Extractos de PDF", "Saca una parte de un PDF de clase como tarjeta"]] },
   { eyebrow: "Planificar", title: "Fechas y tareas junto a tu lienzo", sub: "Agendas, tareas y eventos del calendario en el mismo lienzo.", menu: "Agendas, tareas, calendario, widgets", items: [
     ["Agendas", "Planificadores anuales y mensuales que vas pasando"], ["Todas tus tareas", "Las tareas de todos tus documentos en un solo lugar"],
     ["Tarjeta de calendario", "El calendario del mes y los eventos de hoy en el lienzo"], ["Widgets", "Notas recientes y novedades en la pantalla de inicio"]] },
   { eyebrow: "Presentar", title: "Presenta el lienzo tal cual y compártelo", sub: "Sin diapositivas aparte: elige zonas del lienzo como escenas y presenta.", menu: "Presentaciones, mando con iPhone, exportar", items: [
     ["Orden de la presentación", "Elige zonas del lienzo como escenas, en orden"], ["Mando con iPhone", "Escena actual y siguiente, tiempo transcurrido, notas del orador"], ["Modo lectura", "Mira sin cambiar nada"],
     ["Enlaces web", "Se ve en el navegador sin la app, con contraseña opcional", 1], ["Exportar a PDF o imagen", "Guarda el lienzo como archivo y envíalo"], ["Historial de versiones", "Vuelve a una versión anterior"]] },
   { eyebrow: "Conectar", title: "Conecta dispositivos, personas e IA", sub: "Con una misma cuenta, tu Mac, iPad e iPhone se sincronizan, y puedes trabajar en el mismo lienzo con otras personas o con IA.", menu: "Sincronización, colaboración, conexión con IA", items: [
     ["Sincronización", "Los mismos lienzos en Mac, iPad e iPhone"], ["Colaboración", "Edita el mismo lienzo con otras personas", 1], ["Conexión con IA", "Claude y ChatGPT leen tus lienzos y crean tarjetas", 1],
     ["Carpetas en la nube", "Lleva carpetas de iCloud Drive o Google Drive al lienzo"], ["Novedades de lienzos compartidos", "Los cambios en lienzos compartidos, en un widget"], ["Desconecta cuando quieras", "Desactiva la conexión con IA desde la app en cualquier momento"]] }],
  devices: { eyebrow: "Dispositivos", title: "Dónde usarlo", sub: "Una cuenta, tres dispositivos.", link: "Descargar →", items: [
    ["Mac", "Disponible", "Despliega y edita tus lienzos en pantalla grande."], ["iPad", "Pronto", "Crea y edita con el Apple Pencil. Pronto en el App Store."],
    ["iPhone", "Pronto", "Mira tus lienzos y úsalo como mando al presentar. La edición se hace en iPad y Mac."]] },
  pricing: { eyebrow: "Precios", title: "Empieza gratis y pasa a Pro cuando lo necesites", sub: "La primera suscripción incluye 14 días gratis. Una suscripción activa Pro en Mac, iPad e iPhone con la misma cuenta.",
    free: "Gratis", freeItems: ["Un lienzo, un cuaderno, una agenda, un documento y una carpeta", "Notas, escritura a mano, fotos, PDF y grabaciones", "Sincronización de la cuenta"],
    free0: "0 €", proMonth: "4 €", proYear: "28 €",
    month: "/ mes", year: "/ año (unos 5 meses gratis)", proItems: ["Lienzos, cuadernos, agendas, documentos y carpetas sin límite", "Colaboración y enlaces web", "Conexión con IA (Claude, ChatGPT)", "Todas las plantillas"] },
  cta: { title: "Empieza hoy en tu Mac", sub: "Descárgalo gratis y empieza al momento." },
  footer: { download: "Descargar para Mac", privacy: "Privacidad", contact: "Contacto" }
 },
 "de": {
  name: "Deutsch", langLabel: "Sprache", htmlTitle: "Canvas Note — Notizen auf einer großen Leinwand",
  nav: { features: "Funktionen", screens: "Ansichten", uses: "Einsatz", pricing: "Preise", devices: "Geräte", menu: "Menü", getMac: "Für Mac laden" },
  hero: { h1: "Notizen, die deine Gedanken\nauf einer Leinwand ausbreiten", lead: "Lege Notizen, Dokumente, Fotos, PDFs, Notizbücher und Tagebücher auf eine Leinwand – schreib von Hand, verschiebe alles frei und verbinde es mit Linien.",
    cta: "Für Mac laden (kostenlos)", soon: "iPad · iPhone – bald im App Store", req: "Mac-App: macOS 26 oder neuer · Apple Silicon · Intel" },
  tabs: [["Leinwand", "Leinwand – Notizen, Dokumente, Notizbücher, Tagebücher und Ordner platzieren und mit Linien verbinden"], ["Dokument", "Dokument – Aufgaben, Listen und Zitate sofort schreiben"],
    ["Notizbuch", "Notizbuch – Handschrift mit Stift, Textmarker und Buntstift"], ["Tagebuch", "Tagebuch – Tage im Jahresplaner markieren"]],
  imgAlt: "Canvas Note auf dem Mac",
  doc: {"icon": "Symbol hinzufügen", "cover": "Titelbild hinzufügen", "count": "{n} Zeichen", "title": "Reiseplan", "d1": "Tag 1", "todo": ["Mietwagen am Flughafen abholen", "Spaziergang am Hyeopjae-Strand", "Abends schwarzes Schwein"], "d2": "Tag 2", "list": ["Früh morgens zum Seongsan Ilchulbong", "Mittags Gogi-Guksu", "Nachmittags mit der Fähre nach Udo"], "quote": "Bei Regen stattdessen ins Museum"},
  board: {"title": "Jeju-Reise", "saved": "Gesichert", "side": ["Wählen", "Stift", "Notizbuch", "Kalender", "Notiz", "Dok.", "Ordner", "Foto", "Link", "Audio", "Verbinden"], "n1": ["Jeju, 4 Tage", "· Flüge buchen", "· Mietwagen leihen", "· Einen Oreum besteigen"], "n2": ["Mitnehmen", "Kamera · Akku · Jacke · Sonnencreme"], "sketch": "Reiseskizze", "diary": "Tagebuch 2026", "food": "Restaurants"},
  uses: { eyebrow: "Einsatz", title: "Wofür man es nutzt", sub: "Sammle alles, was du brauchst, auf einer Leinwand und behalte den Überblick.", items: [
    ["Reiseplanung", "Aufgabennotizen, Tagesplan, Handskizzen und markierte Tage im Tagebuch – alles auf einer Leinwand."],
    ["Unterricht und Prüfungen", "Ein Ordner pro Fach, Notizen auf Vorlesungs-PDFs, Mitschriften beim Aufnehmen, Lernkarten und die heutige Wiederholung."],
    ["Präsentationen", "Teile die Leinwand in Szenen und präsentiere sie direkt; blättere mit dem iPhone weiter und lies deine Sprechernotizen."],
    ["Planung und Ideen", "Mach aus verstreuten Gedanken Karten, verbinde sie und teile einen Weblink oder bearbeitet sie gemeinsam."]] },
  secs: [
   { eyebrow: "Platzieren", title: "Platzieren, verbinden, gruppieren", sub: "Alles ist eine Karte. Zieh sie, wohin du willst – Beziehungen zeigst du mit Linien, Gruppen mit Ordnern.", menu: "Karten platzieren, verbinden und gruppieren", items: [
     ["Karten anordnen", "Per Ziehen verschieben und Größe ändern"], ["Mit Linien verbinden", "Eine Karte mit einer anderen verbinden"], ["Ordner", "Eine ganze Leinwand in einem Ordner"],
     ["Tags und Suche", "Mit #Tags sammeln und Text durchsuchen"], ["Listenansicht", "Die Karten der Leinwand als Liste durchgehen"], ["Vorlagen", "Besprechungsnotizen, Lesetagebuch, Projektplan und mehr", 1]] },
   { eyebrow: "Schreiben", title: "Kurz, lang oder von Hand", sub: "Schnelle Gedanken in Notizen, längere Texte in Dokumenten, Zeichnungen und Handschrift in Notizbüchern.", menu: "Notizen, Dokumente, Handschrift, Aufnahme", items: [
     ["Notizen", "Kurze Karten, deren erste Zeile der Titel ist"], ["Dokumente", "Überschriften, Listen, Tabellen, Aufgaben und Fotos; Blöcke mit / einfügen"], ["Kartenlinks", "Mit [[Titel]] auf eine andere Karte verlinken"],
     ["Handschrift", "Stift, Textmarker, Radierer und Lasso"], ["Handschrift zu Text", "Geschriebenes in Text umwandeln"], ["Aufnehmen und mitschreiben", "Ton und Handschrift bleiben zusammen, Aufnahmen lassen sich transkribieren"],
     ["Fotos, Links und PDFs", "Als Karten einfügen und auf PDFs schreiben"], ["Markdown-Import", "Texte aus anderen Apps übernehmen"]] },
   { eyebrow: "Lernen", title: "Einprägen, wiederholen, Zeit messen", sub: "Mach deine Mitschriften genau dort zu Lernwerkzeugen, wo du sie geschrieben hast.", menu: "Abdeckungen, Lernkarten, heutige Wiederholung", items: [
     ["Abdeckungen", "Teile der Notizen verdecken und dich selbst abfragen"], ["Lern- und Fehlerkarten", "Mit zweiseitigen Karten lernen und falsche Antworten sammeln"], ["Heutige Wiederholung", "Sammelt die Karten, die heute dran sind"],
     ["Lernzeit-Protokoll", "Heute, diese Woche und diesen Monat, pro Fach"], ["Prüfungsstoff-Fortschritt", "Auf einen Blick sehen, wie weit du bist"], ["PDF-Ausschnitte", "Einen Teil eines Vorlesungs-PDFs als Karte herauslösen"]] },
   { eyebrow: "Planen", title: "Termine und Aufgaben neben der Leinwand", sub: "Tagebücher, Aufgaben und Kalendertermine auf derselben Leinwand.", menu: "Tagebücher, Aufgaben, Kalender, Widgets", items: [
     ["Tagebücher", "Jahres- und Monatsplaner zum Durchblättern"], ["Alle Aufgaben", "Aufgaben aus allen Dokumenten an einem Ort"],
     ["Kalenderkarte", "Der Kalender des Monats und heutige Termine auf der Leinwand"], ["Widgets", "Letzte Notizen und Neuigkeiten auf dem Home-Bildschirm"]] },
   { eyebrow: "Präsentieren", title: "Die Leinwand direkt präsentieren und teilen", sub: "Keine separaten Folien: Wähle Stellen der Leinwand als Szenen und präsentiere.", menu: "Präsentieren, iPhone-Fernbedienung, Export", items: [
     ["Reihenfolge festlegen", "Stellen der Leinwand als Szenen, der Reihe nach"], ["iPhone als Fernbedienung", "Aktuelle und nächste Szene, vergangene Zeit, Sprechernotizen"], ["Lesemodus", "Ansehen, ohne etwas zu ändern"],
     ["Weblinks", "Im Browser ohne App ansehen, optional mit Passwort", 1], ["Als PDF oder Bild exportieren", "Die Leinwand als Datei speichern und verschicken"], ["Versionsverlauf", "Zu einem früheren Stand zurückkehren"]] },
   { eyebrow: "Verbinden", title: "Geräte, Menschen und KI verbinden", sub: "Mit einem Konto bleiben Mac, iPad und iPhone synchron, und du arbeitest mit anderen oder mit KI an derselben Leinwand.", menu: "Synchronisierung, Zusammenarbeit, KI-Verbindung", items: [
     ["Kontosynchronisierung", "Dieselben Leinwände auf Mac, iPad und iPhone"], ["Zusammenarbeit", "Dieselbe Leinwand mit anderen bearbeiten", 1], ["KI-Verbindung", "Claude und ChatGPT lesen deine Leinwände und erstellen Karten", 1],
     ["Cloud-Ordner", "Ordner aus iCloud Drive oder Google Drive auf die Leinwand holen"], ["Neues aus geteilten Leinwänden", "Änderungen an geteilten Leinwänden im Widget"], ["Jederzeit trennen", "Die KI-Verbindung jederzeit in der App ausschalten"]] }],
  devices: { eyebrow: "Geräte", title: "Wo du es nutzt", sub: "Ein Konto, drei Geräte.", link: "Laden →", items: [
    ["Mac", "Verfügbar", "Leinwände auf dem großen Bildschirm ausbreiten und bearbeiten."], ["iPad", "Bald", "Mit dem Apple Pencil erstellen und bearbeiten. Bald im App Store."],
    ["iPhone", "Bald", "Leinwände ansehen und beim Präsentieren als Fernbedienung nutzen. Bearbeitet wird auf iPad und Mac."]] },
  pricing: { eyebrow: "Preise", title: "Kostenlos starten, bei Bedarf Pro", sub: "Beim ersten Abo sind 14 Tage kostenlos. Ein Abo schaltet Pro auf Mac, iPad und iPhone mit demselben Konto frei.",
    free: "Kostenlos", freeItems: ["Je eine Leinwand, ein Notizbuch, ein Tagebuch, ein Dokument und ein Ordner", "Notizen, Handschrift, Fotos, PDFs und Aufnahmen", "Kontosynchronisierung"],
    free0: "0 €", proMonth: "4 €", proYear: "28 €",
    month: "/ Monat", year: "/ Jahr (rund 5 Monate gespart)", proItems: ["Unbegrenzt Leinwände, Notizbücher, Tagebücher, Dokumente und Ordner", "Zusammenarbeit und Weblinks", "KI-Verbindung (Claude, ChatGPT)", "Alle Vorlagen"] },
  cta: { title: "Starte jetzt auf deinem Mac", sub: "Kostenlos laden und sofort loslegen." },
  footer: { download: "Für Mac laden", privacy: "Datenschutz", contact: "Kontakt" }
 },
 "fr": {
  name: "Français", langLabel: "Langue", htmlTitle: "Canvas Note — des notes sur une grande toile",
  nav: { features: "Fonctionnalités", screens: "Écrans", uses: "Usages", pricing: "Tarifs", devices: "Appareils", menu: "Menu", getMac: "Télécharger pour Mac" },
  hero: { h1: "Des notes pour étaler\nvos idées sur une toile", lead: "Disposez notes, documents, photos, PDF, carnets et agendas sur une seule toile : écrivez à la main, déplacez tout librement et reliez les éléments par des traits.",
    cta: "Télécharger pour Mac (gratuit)", soon: "iPad · iPhone — bientôt sur l’App Store", req: "App Mac : macOS 26 ou ultérieur · Apple silicon · Intel" },
  tabs: [["Toile", "Toile — placez notes, documents, carnets, agendas et dossiers, et reliez-les par des traits"], ["Document", "Document — écrivez tâches, listes et citations immédiatement"],
    ["Carnet", "Carnet — écriture manuscrite au stylo, au surligneur et au crayon de couleur"], ["Agenda", "Agenda — marquez des dates dans le planificateur annuel"]],
  imgAlt: "Canvas Note sur Mac",
  doc: {"icon": "Ajouter une icône", "cover": "Ajouter une couverture", "count": "{n} caractères", "title": "Programme du voyage", "d1": "Jour 1", "todo": ["Récupérer la voiture de location à l’aéroport", "Balade sur la plage de Hyeopjae", "Porc noir au dîner"], "d2": "Jour 2", "list": ["Seongsan Ilchulbong tôt le matin", "Gogi-guksu au déjeuner", "Bateau pour Udo l’après-midi"], "quote": "S’il pleut, aller plutôt au musée"},
  board: {"title": "Voyage à Jeju", "saved": "Enregistré", "side": ["Choisir", "Stylo", "Carnet", "Agenda", "Note", "Doc", "Dossier", "Photo", "Lien", "Audio", "Relier"], "n1": ["Jeju, 4 jours", "· Réserver les vols", "· Louer une voiture", "· Gravir au moins un oreum"], "n2": ["À emporter", "Appareil · chargeur · veste · crème"], "sketch": "Croquis du voyage", "diary": "Agenda 2026", "food": "Bonnes adresses"},
  uses: { eyebrow: "Usages", title: "À quoi ça sert", sub: "Rassemblez tout ce dont vous avez besoin sur une toile et organisez-le d’un coup d’œil.", items: [
    ["Préparer un voyage", "Notes de tâches, programme jour par jour, croquis à main levée et dates marquées dans l’agenda, sur une même toile."],
    ["Cours et examens", "Un dossier par matière, des annotations sur les PDF de cours, des notes prises en enregistrant, des cartes mémoire et la révision du jour."],
    ["Présentations", "Découpez la toile en scènes et présentez-la telle quelle ; avancez depuis votre iPhone en lisant vos notes de présentateur."],
    ["Projets et idées", "Transformez vos idées éparses en cartes, reliez-les, puis partagez un lien web ou modifiez à plusieurs."]] },
  secs: [
   { eyebrow: "Placer", title: "Placer, relier, regrouper", sub: "Tout est carte. Faites-la glisser où vous voulez ; les liens se tracent avec des traits, les groupes se font avec des dossiers.", menu: "Placez, reliez et regroupez des cartes", items: [
     ["Disposer les cartes", "Glissez pour déplacer et redimensionner"], ["Relier par des traits", "Reliez une carte à une autre"], ["Dossiers", "Une toile entière dans un dossier"],
     ["Tags et recherche", "Regroupez avec des #tags et cherchez dans le texte"], ["Vue en liste", "Parcourez les cartes de la toile sous forme de liste"], ["Modèles", "Compte rendu de réunion, journal de lecture, plan de projet et plus", 1]] },
   { eyebrow: "Écrire", title: "Court, long ou à la main", sub: "Les idées rapides dans des notes, les textes longs dans des documents, dessins et écriture manuscrite dans des carnets.", menu: "Notes, documents, écriture manuscrite, enregistrement", items: [
     ["Notes", "Des cartes courtes dont la première ligne est le titre"], ["Documents", "Titres, listes, tableaux, tâches et photos ; insérez des blocs avec /"], ["Liens entre cartes", "Liez une autre carte avec [[titre]]"],
     ["Écriture manuscrite", "Stylo, surligneur, gomme et lasso"], ["De l’écriture au texte", "Convertissez votre écriture en texte"], ["Enregistrer en prenant des notes", "L’audio et vos notes restent liés, et l’enregistrement peut être transcrit"],
     ["Photos, liens et PDF", "Ajoutez-les comme cartes et annotez les PDF"], ["Import Markdown", "Importez des textes écrits dans d’autres apps"]] },
   { eyebrow: "Étudier", title: "Mémoriser, réviser, chronométrer", sub: "Transformez vos notes en outils de révision, là où vous les avez écrites.", menu: "Caches, cartes mémoire, révision du jour", items: [
     ["Caches", "Masquez une partie de vos notes et essayez de vous en souvenir"], ["Cartes mémoire et cartes d’erreurs", "Mémorisez avec des cartes recto verso et rassemblez vos erreurs"], ["Révision du jour", "Rassemble les cartes à revoir aujourd’hui"],
     ["Journal du temps d’étude", "Aujourd’hui, cette semaine et ce mois-ci, par matière"], ["Avancement du programme", "Voyez d’un coup d’œil où vous en êtes"], ["Extraits de PDF", "Détachez une partie d’un PDF de cours en carte"]] },
   { eyebrow: "Planifier", title: "Dates et tâches à côté de la toile", sub: "Agendas, tâches et événements du calendrier sur la même toile.", menu: "Agendas, tâches, calendrier, widgets", items: [
     ["Agendas", "Planificateurs annuels et mensuels à feuilleter"], ["Toutes vos tâches", "Les tâches de tous vos documents au même endroit"],
     ["Carte calendrier", "Le calendrier du mois et les événements du jour sur la toile"], ["Widgets", "Notes récentes et nouveautés sur l’écran d’accueil"]] },
   { eyebrow: "Présenter", title: "Présenter la toile telle quelle, et la partager", sub: "Pas de diapositives à part : choisissez des zones de la toile comme scènes et présentez.", menu: "Présentation, télécommande iPhone, export", items: [
     ["Définir l’ordre", "Des zones de la toile comme scènes, dans l’ordre"], ["Télécommande iPhone", "Scène actuelle et suivante, temps écoulé, notes du présentateur"], ["Mode lecture", "Consulter sans rien modifier"],
     ["Liens web", "Consultable dans un navigateur sans l’app, avec mot de passe en option", 1], ["Export PDF ou image", "Enregistrez la toile en fichier et envoyez-la"], ["Historique des versions", "Revenez à une version antérieure"]] },
   { eyebrow: "Connecter", title: "Relier appareils, personnes et IA", sub: "Avec un seul compte, votre Mac, votre iPad et votre iPhone restent synchronisés, et vous travaillez sur la même toile avec d’autres personnes ou avec l’IA.", menu: "Synchronisation, collaboration, connexion IA", items: [
     ["Synchronisation du compte", "Les mêmes toiles sur Mac, iPad et iPhone"], ["Collaboration", "Modifiez la même toile à plusieurs", 1], ["Connexion IA", "Claude et ChatGPT lisent vos toiles et créent des cartes", 1],
     ["Dossiers cloud", "Placez des dossiers iCloud Drive ou Google Drive sur la toile"], ["Nouveautés des toiles partagées", "Les changements des toiles partagées dans un widget"], ["Déconnexion à tout moment", "Coupez la connexion IA depuis l’app quand vous voulez"]] }],
  devices: { eyebrow: "Appareils", title: "Où l’utiliser", sub: "Un compte, trois appareils.", link: "Télécharger →", items: [
    ["Mac", "Disponible", "Étalez et modifiez vos toiles sur grand écran."], ["iPad", "Bientôt", "Créez et modifiez avec l’Apple Pencil. Bientôt sur l’App Store."],
    ["iPhone", "Bientôt", "Consultez vos toiles et utilisez-le comme télécommande en présentation. La modification se fait sur iPad et Mac."]] },
  pricing: { eyebrow: "Tarifs", title: "Commencez gratuitement, passez à Pro au besoin", sub: "Le premier abonnement inclut 14 jours gratuits. Un seul abonnement débloque Pro sur Mac, iPad et iPhone avec le même compte.",
    free: "Gratuit", freeItems: ["Une toile, un carnet, un agenda, un document et un dossier", "Notes, écriture manuscrite, photos, PDF et enregistrements", "Synchronisation du compte"],
    free0: "0 €", proMonth: "4 €", proYear: "28 €",
    month: "/ mois", year: "/ an (environ 5 mois offerts)", proItems: ["Toiles, carnets, agendas, documents et dossiers illimités", "Collaboration et liens web", "Connexion IA (Claude, ChatGPT)", "Tous les modèles"] },
  cta: { title: "Commencez dès aujourd’hui sur votre Mac", sub: "Téléchargez-la gratuitement et lancez-vous." },
  footer: { download: "Télécharger pour Mac", privacy: "Confidentialité", contact: "Contact" }
 },
 "it": {
  name: "Italiano", langLabel: "Lingua", htmlTitle: "Canvas Note — appunti su una grande tela",
  nav: { features: "Funzioni", screens: "Schermate", uses: "Usi", pricing: "Prezzi", devices: "Dispositivi", menu: "Menu", getMac: "Scarica per Mac" },
  hero: { h1: "Appunti per distendere\nle idee su una tela", lead: "Disponi note, documenti, foto, PDF, quaderni e agende su un’unica tela: scrivi a mano, sposta tutto liberamente e collega gli elementi con linee.",
    cta: "Scarica per Mac (gratis)", soon: "iPad · iPhone — presto su App Store", req: "App per Mac: macOS 26 o successivo · Apple silicon · Intel" },
  tabs: [["Tela", "Tela — posiziona note, documenti, quaderni, agende e cartelle e collegali con linee"], ["Documento", "Documento — scrivi subito attività, elenchi e citazioni"],
    ["Quaderno", "Quaderno — scrittura a mano con penna, evidenziatore e matita colorata"], ["Agenda", "Agenda — segna le date nel planner annuale"]],
  imgAlt: "Canvas Note su Mac",
  doc: {"icon": "Aggiungi icona", "cover": "Aggiungi copertina", "count": "{n} caratteri", "title": "Programma del viaggio", "d1": "Giorno 1", "todo": ["Ritirare l’auto a noleggio in aeroporto", "Passeggiata sulla spiaggia di Hyeopjae", "Maiale nero a cena"], "d2": "Giorno 2", "list": ["Seongsan Ilchulbong di primo mattino", "Gogi-guksu a pranzo", "Traghetto per Udo nel pomeriggio"], "quote": "Se piove, si va al museo"},
  board: {"title": "Viaggio a Jeju", "saved": "Salvato", "side": ["Scegli", "Penna", "Quaderno", "Agenda", "Nota", "Doc", "Cartella", "Foto", "Link", "Audio", "Collega"], "n1": ["Jeju, 4 giorni", "· Prenotare i voli", "· Noleggiare l’auto", "· Salire almeno un oreum"], "n2": ["Da portare", "Fotocamera · caricatore · giacca"], "sketch": "Schizzo del viaggio", "diary": "Agenda 2026", "food": "Ristoranti"},
  uses: { eyebrow: "Usi", title: "A cosa serve", sub: "Raccogli tutto ciò che ti serve su una tela e organizzalo a colpo d’occhio.", items: [
    ["Organizzare un viaggio", "Note di cose da fare, programma giorno per giorno, schizzi a mano e date segnate in agenda, su un’unica tela."],
    ["Lezioni ed esami", "Una cartella per materia, appunti sui PDF delle lezioni, note prese mentre registri, flashcard e il ripasso di oggi."],
    ["Presentazioni", "Dividi la tela in scene e presentala così com’è; vai avanti dall’iPhone leggendo le note del relatore."],
    ["Progetti e idee", "Trasforma idee sparse in schede, collegale e condividi un link web o modificate insieme."]] },
  secs: [
   { eyebrow: "Posizionare", title: "Posiziona, collega, raggruppa", sub: "Tutto è una scheda. Trascinala dove vuoi; le relazioni si mostrano con linee, i gruppi con cartelle.", menu: "Posiziona, collega e raggruppa schede", items: [
     ["Disporre le schede", "Trascina per spostare e ridimensionare"], ["Collegare con linee", "Unisci una scheda a un’altra"], ["Cartelle", "Un’intera tela dentro una cartella"],
     ["Tag e ricerca", "Raccogli con i #tag e cerca nel testo"], ["Vista elenco", "Scorri le schede della tela come elenco"], ["Modelli", "Verbale di riunione, diario di lettura, piano di progetto e altro", 1]] },
   { eyebrow: "Scrivere", title: "Breve, lungo o a mano", sub: "Idee veloci nelle note, testi lunghi nei documenti, disegni e scrittura a mano nei quaderni.", menu: "Note, documenti, scrittura a mano, registrazione", items: [
     ["Note", "Schede brevi la cui prima riga è il titolo"], ["Documenti", "Titoli, elenchi, tabelle, attività e foto; inserisci blocchi con /"], ["Link tra schede", "Collega un’altra scheda con [[titolo]]"],
     ["Scrittura a mano", "Penna, evidenziatore, gomma e lazo"], ["Dalla scrittura al testo", "Trasforma la tua grafia in testo"], ["Registra mentre prendi appunti", "Audio e appunti restano insieme e la registrazione si può trascrivere"],
     ["Foto, link e PDF", "Aggiungili come schede e scrivi sui PDF"], ["Importa Markdown", "Porta testi scritti in altre app"]] },
   { eyebrow: "Studiare", title: "Memorizza, ripassa, cronometra", sub: "Trasforma i tuoi appunti in strumenti di studio proprio dove li hai scritti.", menu: "Coperture, flashcard, ripasso di oggi", items: [
     ["Coperture", "Nascondi parti degli appunti e prova a ricordarle"], ["Flashcard e schede degli errori", "Memorizza con schede fronte-retro e raccogli le domande sbagliate"], ["Ripasso di oggi", "Raccoglie le schede da rivedere oggi"],
     ["Registro del tempo di studio", "Oggi, questa settimana e questo mese, per materia"], ["Avanzamento del programma", "Vedi a colpo d’occhio a che punto sei"], ["Estratti da PDF", "Estrai una parte di un PDF delle lezioni come scheda"]] },
   { eyebrow: "Pianificare", title: "Date e attività accanto alla tela", sub: "Agende, attività ed eventi del calendario sulla stessa tela.", menu: "Agende, attività, calendario, widget", items: [
     ["Agende", "Planner annuali e mensili da sfogliare"], ["Tutte le attività", "Le attività di tutti i documenti in un unico posto"],
     ["Scheda calendario", "Il calendario del mese e gli eventi di oggi sulla tela"], ["Widget", "Note recenti e novità nella schermata Home"]] },
   { eyebrow: "Presentare", title: "Presenta la tela così com’è e condividila", sub: "Niente slide separate: scegli zone della tela come scene e presenta.", menu: "Presentazioni, telecomando iPhone, esportazione", items: [
     ["Ordine della presentazione", "Zone della tela come scene, in ordine"], ["Telecomando iPhone", "Scena attuale e successiva, tempo trascorso, note del relatore"], ["Modalità lettura", "Guarda senza modificare nulla"],
     ["Link web", "Visibile nel browser senza l’app, con password facoltativa", 1], ["Esporta in PDF o immagine", "Salva la tela come file e inviala"], ["Cronologia versioni", "Torna a una versione precedente"]] },
   { eyebrow: "Collegare", title: "Collega dispositivi, persone e IA", sub: "Con un solo account Mac, iPad e iPhone restano sincronizzati e puoi lavorare sulla stessa tela con altre persone o con l’IA.", menu: "Sincronizzazione, collaborazione, connessione IA", items: [
     ["Sincronizzazione account", "Le stesse tele su Mac, iPad e iPhone"], ["Collaborazione", "Modifica la stessa tela con altre persone", 1], ["Connessione IA", "Claude e ChatGPT leggono le tue tele e creano schede", 1],
     ["Cartelle cloud", "Porta sulla tela cartelle di iCloud Drive o Google Drive"], ["Novità delle tele condivise", "Le modifiche alle tele condivise in un widget"], ["Scollega quando vuoi", "Disattiva la connessione IA dall’app in qualsiasi momento"]] }],
  devices: { eyebrow: "Dispositivi", title: "Dove usarlo", sub: "Un account, tre dispositivi.", link: "Scarica →", items: [
    ["Mac", "Disponibile", "Distendi e modifica le tue tele su grande schermo."], ["iPad", "Presto", "Crea e modifica con Apple Pencil. Presto su App Store."],
    ["iPhone", "Presto", "Guarda le tue tele e usalo come telecomando quando presenti. Si modifica su iPad e Mac."]] },
  pricing: { eyebrow: "Prezzi", title: "Inizia gratis, passa a Pro quando ti serve", sub: "Il primo abbonamento include 14 giorni gratis. Un solo abbonamento sblocca Pro su Mac, iPad e iPhone con lo stesso account.",
    free: "Gratis", freeItems: ["Una tela, un quaderno, un’agenda, un documento e una cartella", "Note, scrittura a mano, foto, PDF e registrazioni", "Sincronizzazione dell’account"],
    free0: "0 €", proMonth: "4 €", proYear: "28 €",
    month: "/ mese", year: "/ anno (circa 5 mesi gratis)", proItems: ["Tele, quaderni, agende, documenti e cartelle senza limiti", "Collaborazione e link web", "Connessione IA (Claude, ChatGPT)", "Tutti i modelli"] },
  cta: { title: "Inizia oggi sul tuo Mac", sub: "Scaricalo gratis e inizia subito." },
  footer: { download: "Scarica per Mac", privacy: "Privacy", contact: "Contatti" }
 }
};
