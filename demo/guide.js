"use strict";

const N = (i) => `<b class="gd-n">${i}</b>`;

const GUIDE = [
  {
    title: "상담일지 작성 보조에 오신 것을 환영합니다",
    lead: "상담 녹음이나 축어록을 넣으면 AI가 일지 초안을 쓰고, 상담자가 고치면 한글 일지 파일에 바로 저장됩니다.",
    art: `<div class="gd-flow">
      <div class="gd-box"><b>🎙</b>녹음 · 축어록</div><i>→</i>
      <div class="gd-box"><b>✦</b>AI 초안</div><i>→</i>
      <div class="gd-box"><b>✎</b>상담자가 고침</div><i>→</i>
      <div class="gd-box hl"><b>📄</b>한글 일지 파일</div></div>`,
    points: [
      "모든 기록은 <b>이 컴퓨터에만</b> 있습니다. 녹음을 글자로 바꾸는 일도 이 컴퓨터에서 합니다.",
      "AI에는 <b>녹음 파일을 보내지 않고</b>, 이름을 [내담자]처럼 가린 글만 보냅니다.",
      "AI는 내담자가 <b>AI 처리에 동의</b>했을 때만 씁니다.",
    ],
  },
  {
    title: "첫 화면 둘러보기",
    lead: "프로그램을 켜면 보이는 화면입니다. 왼쪽은 메뉴, 오른쪽은 내담자 폴더입니다.",
    art: `<div class="gd-screen">
      <div class="gd-nav">
        <div class="gd-si">내담자</div><div class="gd-si sub">김OO</div><div class="gd-si">전체 회기 ${N(5)}</div><div class="gd-sp"></div>
        <div class="gd-si">🎙 상담자 목소리 ${N(6)}</div><div class="gd-si">⚙ 설정 ${N(7)}</div><div class="gd-si">📦 개선 자료 ${N(8)}</div></div>
      <div class="gd-main">
        <div class="gd-bar"><span class="gd-btn sm">＋ 새 폴더</span>${N(1)}<span class="gd-in wide">이름·사례번호로 찾기</span>${N(2)}</div>
        <div class="gd-card2"><b>할 일</b> ${N(3)}<div class="gd-li">김OO 2회기 <span class="gd-warn">초안 없음</span> ×</div></div>
        <div class="gd-tiles left"><div class="gd-tile"><b>김OO</b><span>2026-031</span></div>${N(4)}</div></div></div>`,
    points: [
      `${N(1)} <b>＋ 새 폴더</b> — 내담자마다 폴더를 하나 만듭니다. 이름(또는 가명)만 적으면 되고, 사례번호는 비워 두면 2026-001처럼 자동으로 매깁니다.`,
      `${N(2)} <b>찾기</b> — 이름이나 사례번호 일부를 적으면 폴더가 추려집니다.`,
      `${N(3)} <b>할 일</b> — 초안이 없거나 확인할 문장이 남은 회기를 모아 보여 줍니다. 누르면 그 회기로 가고, ×를 누르면 목록에서 숨깁니다.`,
      `${N(4)} <b>폴더 칸</b> — 누르면 그 내담자의 회기 목록이 열립니다. ${N(5)} <b>전체 회기</b>는 모든 내담자의 회기를 날짜순으로 봅니다.`,
      `${N(6)} <b>상담자 목소리</b> — 상담자 혼자 10~30초 말한 녹음을 한 번 등록하면, 녹음에서 상담자와 내담자를 더 정확히 나눕니다. (골라서)`,
      `${N(7)} <b>설정</b> — 일지 파일이 저장될 <b>상담일지 폴더</b>(처음에는 C:\\Users\\내이름\\상담일지)를 바꾸고, 문체 예시를 넣고, 업데이트와 개발자에게 보내기를 정하고, 이 안내를 다시 봅니다.`,
      `${N(8)} <b>개선 자료 보내기</b> — 받아쓰기에서 고친 낱말만 모아 둡니다(문장·이름은 없습니다). 옆 숫자는 새로 모인 개수이고, 많이 모이면 첫 화면에서 한 번 알려 드립니다. 보내 주시면 다음 업데이트에서 같은 실수가 줄어듭니다.`,
    ],
  },
  {
    title: "내담자 폴더 화면",
    lead: "폴더를 누르면 그 내담자의 모든 회기가 보입니다. 이 폴더는 탐색기의 실제 폴더와 같습니다.",
    art: `<div class="gd-screen one"><div class="gd-main">
      <div class="gd-bar"><b class="gd-h">김OO</b><span class="muted">2026-031</span><span class="gd-grow"></span>
        <span class="gd-in">탐색기에서 열기</span><span class="gd-in">관리 ▾</span>${N(1)}<span class="gd-btn sm">＋ 새 회기</span>${N(2)}</div>
      <div class="gd-card2"><b>상담 전 브리핑</b> ${N(3)} <span class="muted">어떤 사람 · 주호소를 짧게</span></div>
      <div class="gd-bar"><span class="gd-tab on">회기 목록</span><span class="gd-tab">변화 보기</span>${N(4)}<span class="gd-grow"></span><span class="gd-in wide">이 내담자 기록에서 찾기</span>${N(5)}</div>
      <div class="gd-card2"><div class="gd-li">⠿ 1회기 · 2026-12-03 <span class="muted">초안 있음</span></div><div class="gd-li">⠿ 2회기 · 2026-12-10 <span class="muted">초안 없음</span> ${N(6)}</div></div></div></div>
      <div class="gd-path">📁 상담일지\\<b>2026-031_김OO</b>\\2026-031_1회기_상담일지.hwpx</div>`,
    points: [
      `${N(1)} <b>관리 ▾</b> — <b>동의·가릴 이름</b>(AI 처리 동의 기록, 꼭 가릴 가족·학교 이름 적기), <b>이름·사례번호 바꾸기</b>, <b>폴더 지우기</b>가 있습니다. 가릴 이름은 안 적어도 이름처럼 보이는 말은 알아서 가립니다.`,
      `${N(2)} <b>＋ 새 회기</b> — 녹음이나 축어록을 넣는 곳이 열립니다(다음 장). 회기 번호는 <b>상담 날짜 순서대로</b> 저절로 매깁니다. 지난 회기를 늦게 넣거나 날짜를 고쳐도 번호가 다시 맞춰집니다.`,
      `${N(3)} <b>상담 전 브리핑</b> — 지난 일지들을 모아 이 내담자가 어떤 사람인지, 주호소가 무엇인지 짧게 정리합니다. 상담 들어가기 전에 보세요.`,
      `${N(4)} <b>변화 보기</b> — 회기마다 핵심·변화·과제를 한 표로 봅니다. ${N(5)} <b>찾기</b> — 이 내담자의 일지와 축어록에서 말을 찾습니다(두 글자 이상).`,
      `${N(6)} 회기 줄을 <b>끌어서 왼쪽의 다른 폴더에 놓으면</b> 그 내담자로 옮겨집니다. 탐색기에서 파일을 옮기거나 이름을 바꿔도 프로그램이 따라갑니다. 지운 파일은 Windows 휴지통에서 되살릴 수 있습니다.`,
    ],
  },
  {
    title: "회기를 넣고 초안 만들기",
    lead: "내담자 폴더에서 ＋ 새 회기를 누르고, 파일을 끌어 놓은 뒤 ▶ 처리 시작을 누릅니다.",
    art: `<div class="gd-drop">🎙 📄 <span>녹음 파일이나 축어록 파일을 여기에 끌어 놓으세요 ${N(1)}</span></div>
      <div class="gd-row"><span class="gd-btn">▶ 처리 시작</span>${N(2)}</div>
      <div class="gd-row"><span class="gd-chk">☑ 내담자가 AI 처리에 동의했습니다</span>${N(3)}<span class="gd-btn">AI 초안 만들기</span><span class="gd-in">AI 없이 직접 작성하기</span>${N(4)}</div>`,
    points: [
      `${N(1)} <b>녹음</b>(mp3·m4a·wav)이나 <b>축어록</b>(TXT·한글 HWP·HWPX·워드 DOCX, 한 줄에 <code>상담자: 내용</code>)을 끌어 놓거나 ‘파일 고르기’로 고릅니다. ‘상/내’, ‘T/C’, 클로바노트 모양도 읽습니다. 한 상담의 녹음이 여러 개로 나뉘었으면 한꺼번에 넣으면 이어 붙입니다.`,
      `${N(2)} <b>▶ 처리 시작</b> — 녹음은 이 컴퓨터에서 글자로 바꿉니다. 50분 녹음이면 그래픽카드가 있는 컴퓨터는 20~30분, 없으면 1시간 남짓 걸립니다. 그동안 다른 일을 해도 되고, 중간에 꺼져도 다시 켜면 이어서 합니다.`,
      `${N(3)} 회기를 열면 ‘초안을 어떻게 만들까요?’가 나옵니다. 내담자가 동의했으면 체크합니다. 한 번 체크하면 이 내담자 폴더 전체에 기록됩니다.`,
      `${N(4)} <b>AI 초안 만들기</b>를 누르면 몇 분 안에 일지 초안과 요약이 나옵니다. 동의가 없으면 <b>AI 없이 직접 작성하기</b>로 빈 일지에 바로 씁니다.`,
    ],
  },
  {
    title: "회기 화면 ① 요약 보기",
    lead: "초안이 나오면 맨 위에 요약이 보입니다. 이것만 읽어도 이번 회기가 한눈에 들어오게 했습니다.",
    art: `<div class="gd-doc">
      <div class="gd-top"><span>← 폴더 &nbsp;<b>2회기 · 2026-12-10</b></span><span><span class="gd-in">축어록</span> <span class="gd-btn sm">한글로 열기</span></span></div>
      <div class="gd-dl"><span>나눈 이야기 ${N(1)}</span><em>직장 일로 잠을 설친다고 이야기함</em><u>일지 2문장 ▾</u></div>
      <div class="gd-dl"><span>다음 상담 ${N(2)}</span><em><span class="gd-in">12월 17일 (수) 16:00</span> <u>일주일 뒤로</u></em></div>
      <div class="gd-dl"><span>메모 ${N(3)}</span><em class="gd-in">다음에 수면 일지 확인</em></div>
      <div class="gd-dl"><span>AI가 묻는 것 ${N(4)}</span><em>‘두부’가 누구·무엇인지 알려 주세요</em><u class="gd-btn sm">저장</u></div>
      <div class="gd-dl"><span>놓쳤을 수 있는 것 ${N(5)}</span><em>일지에 안 쓰인 대화 1곳 ▾</em></div></div>`,
    points: [
      `${N(1)} 요약 한 줄을 누르면 그 바탕이 된 <b>일지 문장이 바로 아래 펼쳐지고</b>, 그 자리에서 고칠 수 있습니다.`,
      `${N(2)} <b>다음 상담</b> 날짜를 적어 둡니다. ‘일주일 뒤로’를 누르면 이번 상담 날짜에 7일을 더해 채웁니다. ${N(3)} <b>메모</b>는 나만 보는 칸이라 일지 파일에는 들어가지 않습니다.`,
      `${N(4)} <b>AI가 묻는 것</b> — 축어록만으로는 알기 어려운 것을 묻습니다. 답을 적고 ‘일지에 넣기’를 누르면 그대로 일지 문장이 됩니다(넣을 칸은 고를 수 있습니다). 필요 없으면 ‘빼기’를 누릅니다. ‘그 대화 보기’를 누르면 축어록의 그 자리로 갑니다.`,
      `${N(5)} <b>놓쳤을 수 있는 것</b> — 축어록에는 있는데 일지에 안 들어간 대화를 알려 줍니다. 필요한 것만 일지에 넣으면 됩니다.`,
    ],
  },
  {
    title: "회기 화면 ② 일지 고치기",
    lead: "요약 아래에는 한글 일지와 같은 모양의 표가 있습니다. 글자를 누르면 바로 고쳐지고, 고친 것은 저절로 저장됩니다.",
    art: `<div class="gd-doc">
      <div class="gd-dl"><span>상담일시 <i class="gd-auto">자동</i> ${N(1)}</span><em class="gd-in">2026-12-10</em></div>
      <div class="gd-dl"><span>상담 내용</span><em>직장 동료와의 갈등으로 잠들기 어렵다고 보고함</em><u><i class="gd-flag">숫자 확인</i> 근거 2 ${N(2)}<br>다듬기 · 빼기 ${N(3)}</u></div>
      <div class="gd-dl"><span></span><em class="faint">＋ 문장 추가 ${N(4)}</em></div>
      <div class="gd-dl"><span>말로 고치기 ${N(5)}</span><em class="gd-in">예: 과제에 하루 한 번 호흡 연습도 넣어 줘</em><u class="gd-btn sm">고칠 곳 찾기</u></div></div>`,
    points: [
      `${N(1)} 칸을 누르고 바로 고칩니다. <b>‘자동’</b> 표시는 파일 이름 등에서 저절로 채운 칸이니, 다르면 고쳐 주세요.`,
      `${N(2)} 오른쪽 여백에 <b>확인할 까닭</b>이 적힌 문장만 한 번 보세요. <b>근거 n</b>에 마우스를 올리면 그 문장의 바탕이 된 대화가 잠깐 뜨고, 누르면 문장 아래에 고정됩니다. 나머지 문장은 고치기만 하면 됩니다.`,
      `${N(3)} 문장에 마우스를 올리면 <b>다듬기 · 빼기 · 확인</b>이 나타납니다. 다듬기는 ‘더 짧게 / 더 객관적으로 / 둘로 나누기’로 바꿔 보고, 지금 문장과 나란히 본 뒤 ‘이걸로 바꾸기’를 눌러야 바뀝니다. 뺀 문장은 ‘되살리기’로 돌릴 수 있습니다.`,
      `${N(4)} <b>＋ 문장 추가</b>로 직접 문장을 넣습니다.`,
      `${N(5)} <b>말로 고치기</b> — 바라는 것을 한 줄로 적으면 고칠 문장들을 찾아 보여 줍니다. 고른 것만 바뀌고, ‘되돌리기’도 됩니다.`,
    ],
  },
  {
    title: "축어록 보기와 마무리",
    lead: "오른쪽 위 ‘축어록’을 누르면 화면 오른쪽에 대화 전체가 열립니다.",
    art: `<div class="gd-screen one"><div class="gd-main">
      <div class="gd-card2">
        <div class="gd-li"><span class="gd-play">▶</span>${N(1)} <span class="gd-spk">상담자</span>${N(2)} 요즘 잠은 어떠세요?</div>
        <div class="gd-li"><span class="gd-play">▶</span> <span class="gd-spk">내담자</span> 새벽에 자꾸 깨요.</div>
        <div class="gd-li gd-risk">⚠ 위험 발언 — 원문 그대로 ${N(3)}</div></div>
      <div class="gd-bar"><span class="gd-grow"></span><span class="gd-btn sm">한글로 열기</span>${N(4)}</div></div></div>`,
    points: [
      `${N(1)} 녹음으로 만든 회기라면 <b>▶</b>를 눌러 그 부분을 들을 수 있습니다. 근거 번호나 ‘그 대화 보기’를 누르면 여기로 와서 그 줄이 밝게 표시됩니다.`,
      `${N(2)} 상담자·내담자가 바뀌어 있으면 <b>이름을 눌러</b> 바꿉니다.`,
      `${N(3)} <b>위험 발언</b>은 AI가 요약하거나 바꾸지 않고 원문 그대로 보여 줍니다. 꼭 직접 읽고 판단해 주세요.`,
      `${N(4)} 다 되면 오른쪽 위 <b>한글로 열기</b>로 일지 파일을 엽니다. 고친 내용은 이미 저장되어 있으니 따로 저장할 필요가 없습니다.`,
    ],
  },
  {
    title: "네모로 고르기 — AI 도움 받기 · 의견 보내기",
    lead: "어느 화면에서든 빈 곳을 누른 채 끌면 화면 캡처하듯 네모가 그려집니다. 손을 떼면 그 부분이 떠오르고 두 단추가 뜹니다. (아래 그림이 그 모습을 되풀이해 보여 줍니다)",
    art: `<div class="gd-doc gd-drag" aria-label="빈 곳에서 끌어 네모를 그리는 움직이는 그림">
      <div class="gd-dr-l gd-dr-l1"><span>상담 내용</span>직장 동료와의 갈등으로 잠들기 어렵다고 보고함</div>
      <div class="gd-dr-l gd-dr-l2"><span></span>수면 일지를 일주일 동안 써 보기로 함</div>
      <div class="gd-dr-box"></div><span class="gd-dr-n1">${N(1)}</span>
      <div class="gd-dr-menu"><span class="gd-btn sm gd-dr-ai">✦ AI 도움 받기</span>${N(2)}<span class="gd-in">의견 보내기</span>${N(4)}</div>
      <div class="gd-dr-ask"><span class="gd-in wide">✦ 어떻게 고칠까요?</span><span class="gd-in">짧게</span><span class="gd-in">쉬운 말로</span><span class="gd-in">객관적으로</span>${N(3)}</div>
      <svg class="gd-dr-cur" viewBox="0 0 16 22" aria-hidden="true"><path d="M1 1 L1 17 L5.5 13 L8.5 20 L11 19 L8 12 L14 12 Z" fill="#111" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg></div>`,
    points: [
      `${N(1)} 글자 위에서 끌면 평소처럼 글자가 골라지고, <b>빈 곳</b>에서 끌어야 네모가 됩니다. 다른 곳을 누르거나 Esc를 누르면 사라집니다.`,
      `${N(2)} <b>✦ AI 도움 받기</b> — 일지 문장을 둘렀으면 원하는 대로 고쳐 줍니다(일부만 둘러도, 여러 문장을 한꺼번에 둘러도 됩니다). 그 밖에는 이 내담자의 일지를 보고 답합니다. 예: ‘잠 이야기 나온 회기 찾아 줘’, ‘지난 회기와 달라진 점’, ‘목표와 과제 정리해 줘’. 답에는 근거 회기가 붙어 눌러서 볼 수 있습니다. 회기 화면과 내담자 폴더에서 뜨고, 내담자가 AI 처리에 동의했을 때만 보냅니다.`,
      `${N(3)} 바라는 것을 한 줄로 적거나(예: ‘두 문장을 하나로 합쳐 줘’) <b>짧게 · 쉬운 말로 · 객관적으로</b>를 누릅니다. 고친 글을 먼저 보여 주고, ‘바꾸기’를 눌러야 바뀌며, ‘되돌리기’도 됩니다. 위험 관련 문장은 AI에 보내지 않습니다.`,
      `${N(4)} <b>의견 보내기</b> — 불편한 곳이나 이상한 곳을 네모로 둘러 한 줄 적으면 개발자에게 갑니다. 네모 안 화면 그림이 함께 가는데, 아는 이름은 가려지지만 화면의 일지 글은 들어갈 수 있으니 필요한 부분만 둘러 주세요.`,
      `의견과 AI에 부탁한 말(일지 문장은 빼고)은 프로그램을 낫게 하려고 개발자에게 자동으로 갑니다. <b>⚙ 설정 → 개발자에게 보내기</b>에서 끌 수 있습니다.`,
    ],
  },
  {
    title: "찾기와 업데이트",
    lead: "마지막으로, 알아 두면 편한 것들입니다.",
    art: `<div class="gd-screen one"><div class="gd-main">
      <div class="gd-bar"><span class="gd-in wide">이름·사례번호로 찾기</span>${N(1)}<span class="gd-grow"></span><span class="gd-in wide">이 내담자 기록에서 찾기</span>${N(2)}</div>
      <div class="gd-card2"><div class="gd-li"><b>새 버전 0.3.0</b>이 있습니다. <span class="gd-btn sm">바뀐 점 보기</span> <span class="gd-in">나중에</span> ${N(3)}</div></div></div></div>`,
    points: [
      `${N(1)} <b>폴더 찾기</b> — 첫 화면 위 찾기 칸에 이름이나 사례번호 일부(예: ‘김’, ‘031’)를 적으면 그 폴더만 남습니다. 왼쪽 메뉴의 이름을 눌러도 바로 갑니다.`,
      `${N(2)} <b>기록 안에서 찾기</b> — 내담자 폴더 안의 찾기 칸에 두 글자 이상 적으면 그 내담자의 일지와 축어록에서 찾아, 누르면 그 문장·대화로 바로 갑니다. (다른 내담자 기록까지 한꺼번에 찾지는 않습니다.)`,
      `${N(3)} <b>업데이트</b> — 프로그램을 켜 두면 몇 시간마다 스스로 새 버전을 확인하고, 있으면 화면 아래쪽에 알려 드립니다. ‘바뀐 점 보기 → 지금 업데이트’를 누르면 1분쯤 꺼졌다 다시 켜지고, 상담 자료·일지·설정은 그대로입니다. 녹음 처리 중에는 끝난 뒤에 합니다.`,
      `이 안내는 <b>⚙ 설정 → 처음 안내 다시 보기</b>로 언제든 다시 볼 수 있습니다.`,
    ],
  },
];

const G = { i: 0, open: false };

function guideHTML() {
  const s = GUIDE[G.i], last = G.i === GUIDE.length - 1;
  return `
    <div class="gd-back" role="dialog" aria-modal="true" aria-label="처음 안내">
      <div class="gd-card">
        <button class="gd-skip" data-gd="skip">${last ? "닫기" : "건너뛰기"}</button>
        <div class="gd-step">${G.i + 1} / ${GUIDE.length}</div>
        <h2>${s.title}</h2>
        <p class="gd-lead">${s.lead}</p>
        <div class="gd-art">${s.art}</div>
        <ul class="gd-points">${s.points.map((x) => `<li>${x}</li>`).join("")}</ul>
        <div class="gd-foot">
          <div class="gd-dots">${GUIDE.map((_, i) => `<button class="${i === G.i ? "on" : ""}" data-gd="go" data-i="${i}" aria-label="${i + 1}번째"></button>`).join("")}</div>
          <span>${G.i ? `<button data-gd="prev">이전</button>` : ""}
            <button class="primary" data-gd="${last ? "done" : "next"}">${last ? "시작하기" : "다음"}</button></span>
        </div>
      </div>
    </div>`;
}

function paintGuide() {
  let el = document.getElementById("guide");
  if (!G.open) { el?.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "guide"; document.body.appendChild(el); }
  el.innerHTML = guideHTML();
  el.querySelector(".gd-card [data-gd=next], .gd-card [data-gd=done]")?.focus();
}

function openGuide() { document.querySelectorAll("dialog[open]").forEach((d) => d.close()); G.i = 0; G.open = true; paintGuide(); }

async function closeGuide() {
  G.open = false; paintGuide();
  try { await fetch("/api/guide/seen", { method: "POST" }); } catch { /* 다음에 다시 뜰 뿐 */ }
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-gd]");
  if (!b) return;
  switch (b.dataset.gd) {
    case "next": G.i = Math.min(GUIDE.length - 1, G.i + 1); return paintGuide();
    case "prev": G.i = Math.max(0, G.i - 1); return paintGuide();
    case "go": G.i = Number(b.dataset.i); return paintGuide();
    case "skip": case "done": return closeGuide();
    case "open": return openGuide();
  }
});
document.addEventListener("keydown", (e) => {
  if (!G.open) return;
  if (["Escape", "ArrowRight", "ArrowLeft"].includes(e.key)) e.stopPropagation();
  if (e.key === "Escape") { e.preventDefault(); closeGuide(); }
  else if (e.key === "ArrowRight") { G.i = Math.min(GUIDE.length - 1, G.i + 1); paintGuide(); }
  else if (e.key === "ArrowLeft") { G.i = Math.max(0, G.i - 1); paintGuide(); }
}, true);

(async () => {
  try {
    const r = await (await fetch("/api/guide")).json();
    if (!r.seen) openGuide();
  } catch { /* 안내를 못 띄워도 프로그램은 그대로 쓴다 */ }
})();
