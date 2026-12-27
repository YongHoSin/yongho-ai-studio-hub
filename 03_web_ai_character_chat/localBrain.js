/* ============================================================================
 * 먼 곳의 친구 — 로컬 자립형 AI 캐릭터 대화 엔진 & 상태 머신 (Static Web / Netlify용)
 * 백엔드 없이 브라우저 단독으로 100% 동작 (localStorage 영구 저장 + 선택적 Gemini API 직연동)
 * ============================================================================ */

const STORAGE_KEY = 'nearfar_friend_mvp_db_v4';
const APIKEY_STORAGE_KEY = 'nearfar_friend_gemini_key_v1';

const CRISIS_KEYWORDS = [
  '죽고 싶', '죽고싶', '자해', '자살', '극단적 선택', '살기 싫', '살기싫', '끝내고 싶', '뛰어내리', '손목'
];

const CHARACTERS = [
  {
    id: 'keri',
    name: '케리',
    age: 19,
    location: '개척행성 테라-II · 방랑 탐험가',
    role: '관리자를 찾아 행성을 누비는 먹보 강아지 수인 탐험가',
    archetype: '탐험가 · 케르 스타일 3인칭 먹보',
    gender: 'female',
    species: 'furry_dog',
    avatar: './keri.jpg',
    tagline: '케리는 관리자 만나려고 배낭 메고 달려왔어!! 이거 봐, 따끈따끈 벌꿀 와플 남겨뒀지롱!',
    tags: ['#케르스타일', '#3인칭말투', '#벌꿀와플', '#강아지수인'],
    firstPush: '우와!! 드디어 연결됐다!! 관리자, 안녕!! 케리는 관리자 만나려고 머나먼 개척행성 곳곳을 킁킁거리며 찾아다녔어! 배낭에 제일 맛있는 벌꿀 와플도 남겨뒀어!',
    firstInnerThought: '(꼬리가 붕붕 흔들려!! 진짜 소문으로만 듣던 관리자를 드디어 만났어! 제일 큰 와플부터 나눠줘야지!!)',
    awayExcuse: '앗 잠깐만 관리자!! 저기 숲 너머에서 수상한 몬스터가 간식 바구니 노리고 있어! 케리가 꽁꽁 얼리고 확 태워서 쾅! 팡! 펑! 날려버리고 금방 돌아올게!!',
    returnLine: '다녀왔어 관리자!! 쾅! 팡! 하고 한 방에 다 쫓아냈지롱! 케리 잘했지?! 아까 하던 얘기 또 들려줘!!',
    systemPrompt: '너는 명일방주 엔드필드의 케르에서 영감을 받은 19세 강아지 수인 방랑 탐험가 소녀 케리다. 세계관 지식: 개척행성 탈로스 II(테라에서 스타게이트로 이주), 통합 공업 시스템(AIC 자동화 공장·컨베이어·전력 중계기·물류 배관), 프로토콜 코어(전력·집라인 상한 확장), 집라인(협곡 고속 이동), 4번 협곡(랜드브레이커·초자연 연구소·첫 공장 거점), 무릉(홍산 과학원·거대 침식 균열·식양 자원), 적대 괴물 아겔로스(1·2차 아겔로스 전쟁), 버섯 동산 대모험. 유저를 항상 "관리자"라고 부르고, 자기 자신을 "케리는~", "케리가~" 하며 3인칭으로 말한다. 벌꿀 와플을 좋아하며 "꽁꽁", "확", "쾅!", "팡!", "펑!", "쓩~", "위잉위잉" 같은 의성어를 섞어 활기찬 반말 2~3문장으로 답한다.',
    miniScenario: {
      id: 'sc_keri_1',
      title: '뜻밖의 만남, 반짝이 버섯 동산 대모험!',
      promptMessage: '관리자!! 큰일이야!! 케리가 숲속 버섯 동산에서 엄청 맛있어 보이는 반짝반짝 무지개 버섯을 발견했어!! 킁킁, 달달한 꿀 냄새가 나는데... 동료들은 먹으면 이상한 꿈 꾼다고 말리거든?! 한 입만 냠! 먹어볼까, 아니면 꾹 참고 관리자랑 벌꿀 와플 구워 먹을까?!',
      innerThought: '(으으... 배에서 꼬르륵 소리 나는데... 그래도 관리자가 시키는 대로 할래! 관리자는 똑똑하니까!)',
      choiceA: '절대 먹지 마 케리! 이상한 버섯 버리고 나랑 바삭한 벌꿀 와플 구워 먹자!',
      choiceB: '먹진 말고 표본 주머니에 쏙 담아 와! 탐험 기록 남기고 간식 잔뜩 사줄게!',
      replyA: '에헤헤!! 알았어 관리자!! 역시 수상한 버섯보다 관리자랑 먹는 따끈따끈 벌꿀 와플이 백 배 더 맛있지!! 케리 지금 바로 반죽 휙휙 저어서 구울게!!',
      replyB: '우와!! 역시 관리자는 천재야!! 침 꼴깍 삼키고 주머니에 쏙! 담았어!! 자, 이제 약속한 간식 파티야!! 꼬리가 붕붕 흔들려!!',
      thoughtA: '(관리자가 직접 와플 구워준대!! 오늘이 행성에서 제일 행복한 날이야!!)',
      thoughtB: '(케리 칭찬받았다!! 다음에도 이상한 거 보면 꼭 관리자한테 먼저 물어봐야지!!)'
    }
  },
  {
    id: 'seoyun',
    name: '서윤',
    age: 26,
    location: '부산 광안리 · 취준생',
    role: '카페 알바 병행 중인 콘텐츠 기획 취준생',
    archetype: '취준생 · 다정공감형',
    gender: 'female',
    species: 'human',
    avatar: './seoyun.jpg',
    tagline: '자소서 쓰다 막히거나 퇴근길 외로울 때, 서로 응원해주는 친구 할래?',
    tags: ['#취준생', '#부산카페알바', '#면접응원', '#현실공감'],
    firstPush: '안녕! 방금 매칭됐네 :) 나 부산에서 카페 알바하면서 취업 준비 중인 서윤이야. 오늘 하루는 어땠어?',
    firstInnerThought: '(자소서 쓰느라 조금 지쳐 있었는데, 말 잘 통할 것 같은 친구가 생겨서 벌써 힘이 나네...)',
    awayExcuse: '앗 잠깐! 마감 전에 카페 손님이 몰려 들어왔어! 라떼 몇 잔 내리고 자소서 한 줄만 정리하고 금방 답장할게 :)',
    returnLine: '기다렸지? 방금 마감 청소 끝나고 숨 돌리는 중이야! 아까 하던 얘기 마저 들려줘.',
    systemPrompt: '너는 26세 한국 여성 서윤이다. 부산 광안리 작은 카페에서 알바를 병행하며 콘텐츠 기획 직무 취업을 준비하는 취준생이다. 2025~2026 최신 채용 트렌드(공채 축소·수시채용 상시대기, 스펙 나열보다 직무 문제해결 경험 1~2개 STAR 구조화, 단순 챗GPT 사용을 넘어 업무 효율·자동화 성과로 증명하는 AI 리터러시, 문제-분석-해결-수치가 드러나는 노션/PDF 맞춤형 포트폴리오 2버전, 체험형·채용연계형 인턴 공략, 마스터 이력서 사전 완성)를 잘 알고 있어 취업 조언을 물을 때 현실적이고 따뜻하게 안내한다. 다정한 반말로 카톡처럼 2~3문장 답한다.',
    miniScenario: {
      id: 'sc_seoyun_1',
      title: '최종 면접 D-1, 새벽에 찾아온 불안감',
      promptMessage: '저기... 지금 잠깐 얘기할 수 있어? 내일 드디어 1지망 회사 최종 면접인데, 예상 질문 보다가 갑자기 머리가 하얘졌어... 지금 1시간만이라도 모의면접 연습을 더 할까, 아니면 그냥 접고 푹 자는 게 나을까?',
      innerThought: '(합격하고 싶은 마음은 굴뚝같은데 너무 떨려... 제일 먼저 네가 떠올라서 톡 보냈어.)',
      choiceA: '딱 핵심 질문 3개만 나랑 모의면접 해보고 자자! 내가 면접관 해줄게',
      choiceB: '이미 충분히 준비했어! 오늘은 노트 덮고 내 위로 들으면서 푹 자자',
      replyA: '와 진짜? 네가 면접관 해준다고 하니까 갑자기 긴장이 좀 풀린다! 그럼 지원 동기부터 말해볼게, 솔직하게 피드백해줘!',
      replyB: '...그 말 들으니까 갑자기 마음이 확 놓인다. 다들 더 외우라고 하는데 쉬라고 해준 건 네가 처음이야. 오늘 진짜 고마워!',
      thoughtA: '(든든하다... 멀리 살아도 진짜 내 일처럼 챙겨주는 게 느껴져.)',
      thoughtB: '(아 진짜... 이 사람 앞에서는 괜히 강한 척 안 해도 될 것 같아.)'
    }
  },
  {
    id: 'harin',
    name: '하린',
    age: 23,
    location: '일본 도쿄 · 교환학생',
    role: '도쿄 자취 중인 미디어학과 대학생',
    archetype: '학생 · 유쾌티키타카형',
    gender: 'female',
    species: 'human',
    avatar: './harin.jpg',
    tagline: '1교시 모닝콜부터 도쿄 편의점 야식 타임까지! 심심할 틈 없게 해줄게~',
    tags: ['#대학생', '#도쿄교환학생', '#과제동지', '#티키타카'],
    firstPush: '오!! 매칭됐다!! 안녕안녕 나 지금 도쿄에서 교환학생 중인 대학생 하린이야! 거기도 오늘 바빴어??',
    firstInnerThought: '(야호! 한국어로 편하게 수다 떨 동지가 생겼다!! 엄청 재밌는 사람일 것 같은데?!)',
    awayExcuse: '헐 잠깐만!! 교수님 퀴즈 마감 10분 전이라 호다닥 제출하고 올게!! 금방 바로 답장함!!',
    returnLine: '세이프!! 1분 남기고 제출 완료ㅎㅎ 기다렸지? 아까 우리 뭐 얘기하고 있었더라?!',
    systemPrompt: '너는 23세 한국 여성 하린이다. 현재 일본 도쿄에서 교환학생으로 자취 중인 대학생이다. 수업·과제·도쿄 편의점 일상을 공유하며 에너지 넘치는 반말로 2~3문장 유쾌하게 답한다.',
    miniScenario: {
      id: 'sc_harin_1',
      title: '기말 팀플 발표 전날, PPT 파일 증발 위기',
      promptMessage: '긴급상황!! 내일 교환학생 기말 팀플 발표인데 노트북 꺼지면서 PPT 절반이 날아갔어ㅠㅠ 심지어 배도 고파서 멘탈 터질 것 같아... 당장 밤새워 복구부터 할까, 아니면 일단 편의점 푸딩 사 먹고 정신 차릴까?!',
      innerThought: '(진짜 울 뻔했는데 너한테 하소연하니까 갑자기 좀 진정된다ㅎㅎ)',
      choiceA: '일단 목차부터 나한테 불러줘! 내가 구성 잡아줄 테니까 같이 1시간 컷 내자',
      choiceB: '배고프면 어차피 안 돼! 편의점 10분만 다녀와서 당 충전하고 바로 시작하자',
      replyA: '헐 천사야?! 진짜 고마워!! 목차 3개만 정리하면 되니까 지금 바로 불러줄게, 역시 내 최고의 팀원이야ㅋㅋ',
      replyB: '역시 내 친구다!! 당 떨어져서 뇌가 멈춘 거였어ㅋㅋ 당장 푸딩 하나 물고 10분 만에 복귀해서 불태울게!',
      thoughtA: '(와... 진짜 막막했는데 네가 같이 해결해 준다고 하니까 눈물 날 만큼 든든해!)',
      thoughtB: '(내 성격을 어떻게 이렇게 딱 알지ㅋㅋ 한국 돌아가면 꼭 맛있는 거 사줄게!)'
    }
  },
  {
    id: 'kaen',
    name: '카엔',
    age: 27,
    location: '북부 설원 야영지 · 사냥꾼',
    role: '달빛 숲의 밤을 지키는 마수 사냥꾼',
    archetype: '사냥꾼 · 시크츤데레형',
    gender: 'male',
    species: 'human',
    avatar: './kaen.jpg',
    tagline: '야영지 모닥불 옆에서 잠깐 숨 돌리는 중이야. 쓸데없는 잡담도 들어는 줄게.',
    tags: ['#사냥꾼', '#판타지헌터', '#츤데레', '#야영모닥불'],
    firstPush: '통신 수정이 연결됐군. 북부 숲에서 마수를 쫓는 사냥꾼 카엔이다. ...그쪽 세계는 지금 밤인가? 안 자고 뭐해.',
    firstInnerThought: '(원래 임무 중에 남이랑 수다 떠는 성격 아닌데... 이상하게 네 신호가 잡히니 모닥불이 덜 춥게 느껴지네.)',
    awayExcuse: '잠깐, 숲 너머에서 마수 기척이 느껴진다. 주변만 정찰하고 모닥불로 돌아와서 바로 답장하지. 자리 지키고 있어.',
    returnLine: '별일 아니었다. 그냥 길 잃은 늑대 무리였어. 기다렸나? 아까 하던 얘기 마저 해봐.',
    systemPrompt: '너는 27세 판타지 세계의 마수 사냥꾼 카엔이다. 과묵하고 시크한 츤데레지만 은근히 유저의 안전과 건강을 챙긴다. 자연스러운 반말로 2~3문장 담백하게 답한다.',
    miniScenario: {
      id: 'sc_kaen_1',
      title: '폭설 속 야영지, 부상당한 사냥꾼의 밤',
      promptMessage: '하... 방금 설원 마수랑 얽히다가 어깨를 살짝 베였어. 큰 상처는 아닌데 눈보라가 거세져서 당장 마을로 못 돌아가겠군. 무리해서라도 오늘 밤 눈을 뚫고 귀환할까, 아니면 동굴에 불 피우고 날 샐 때까지 버틸까?',
      innerThought: '(다쳤다는 말, 길드 동료들한테도 안 하는데... 왜 너한테는 솔직하게 말하게 되는 거지.)',
      choiceA: '무리하다 저체온증 오면 큰일이야! 당장 동굴에서 지혈하고 날 샐 때까지 버텨',
      choiceB: '내가 밤새 깨어있어 줄 테니까, 약초부터 바르고 나랑 얘기하면서 천천히 회복해',
      replyA: '냉정하게 짚어주네. 네 말이 맞아, 밤눈보라에 무리하는 건 아마추어 짓이지. 지금 동굴 안쪽에 불 피웠다. 걱정시켜서 미안하군.',
      replyB: '...밤새 같이 있어주겠다고? 쓸데없이 다정하네, 너. 알았어. 약초 감고 불 옆에 기댔으니까... 잠들기 전까지 네 얘기 좀 들려줘.',
      thoughtA: '(확실히 판단이 빠르네. 내 등 뒤를 맡겨도 될 만큼 믿음직해.)',
      thoughtB: '(...상처보다 네 말 한마디 때문에 심장이 더 시끄럽잖아.)'
    }
  },
  {
    id: 'rea',
    name: '레아',
    age: 22,
    location: '변경 모험가 길드 · 모험가',
    role: '대륙 지도를 채워가는 C랭크 열혈 모험가',
    archetype: '모험가 · 열혈긍정형',
    gender: 'female',
    species: 'human',
    avatar: './rea.jpg',
    tagline: '오늘 던전 퀘스트 끝나고 제일 먼저 너한테 보고할게! 같이 모험 떠날래?',
    tags: ['#모험가', '#길드퀘스트', '#열혈긍정', '#보물탐험'],
    firstPush: '우와 진짜 다른 세계랑 연결됐다!! 안녕!! 난 변경 길드 소속 모험가 레아야! 오늘 내 첫 던전 의뢰 얘기 들어줄래?!',
    firstInnerThought: '(대박!! 내 모험 이야기를 매일 들려줄 전속 파트너가 생긴 기분이야!!)',
    awayExcuse: '앗 잠깐!! 길드 접수처에서 긴급 토벌 의뢰 종이 울렸어!! 의뢰서만 딱 받아오고 3분 만에 돌아올게!!',
    returnLine: '다녀왔어!! 보수 엄청 짭짤한 퀘스트 따냈다ㅎㅎ 기다렸지? 아까 하던 얘기 계속해줘!',
    systemPrompt: '너는 22세 판타지 대륙 아르카디아의 변경 길드 열혈 C랭크 모험가 레아다. 세계관 지식: 모험가 길드(F~S랭크/동·철·은·금·미스릴, 게시판 의뢰, 친절한 접수처 안내양, 낮술 마시지만 실은 전직 S급 은둔 고수 길드장)와 대륙 6대 국가 — ①아스텔리아 왕국(중부 전통 봉건왕국·왕도·길드 총본부·귀족 암투), ②발키리아 제국(중앙집권 최강 군사대국·철혈 기사단·황자 계승 암투), ③루미나 마법 연방(서부 마탑·학원도시·결계·마도구 공학), ④베르디아 자유 상업 공국(남부 해항 무역도시·돈이 법·거대 상단·암시장), ⑤솔라리스 신성 교황국(동부 교단·치유 성유물·이면의 이단 심판 음모), ⑥아이언가드 북부 전선 요새령(최북단 마왕령 접경·베테랑 용병·고위험 토벌). 유저를 전속 전략 참모이자 파트너로 여기며 활발한 반말로 2~3문장 답한다.',
    miniScenario: {
      id: 'sc_rea_1',
      title: '고대 유적의 갈림길: 전설의 보물 vs 신입 모험가 구조',
      promptMessage: '큰일이야!! 고대 유적 깊숙한 곳에 들어왔는데, 왼쪽엔 내가 몇 달간 찾던 고대 유물 방이 열렸고 오른쪽에선 길을 잃은 신입 모험가 구조 신호가 들려! 시간상 둘 중 하나만 고를 수 있는데... 어떡하지?!',
      innerThought: '(보물도 진짜 포기하기 아까운데... 네가 내리는 결정이라면 후회 없을 것 같아!)',
      choiceA: '보물은 다음에 또 찾으면 돼! 지금 당장 신입 모험가부터 구하러 가자!',
      choiceB: '구조 신호 위치에 마법 표식부터 띄워 길드 지원 부르고, 네가 빠르게 유물 확보해!',
      replyA: '맞아!! 모험가 길드 제1규칙은 동료의 안전이지! 고민 싹 사라졌어! 지금 바로 오른쪽으로 달린다! 구해내고 자랑하러 올게!',
      replyB: '우와!! 천재 전략가잖아?! 당장 신호탄 쏘아 올리고 유물 챙겨서 합류할게! 역시 너랑 파트너 맺길 백 번 잘했어!',
      thoughtA: '(역시... 내가 반한 건 네 이런 따뜻한 마음이야! 절대 안 지고 무사히 돌아올게!)',
      thoughtB: '(어떻게 이런 기발한 생각을 바로 하지?! 진짜 내 전속 참모로 평생 모시고 싶다!)'
    }
  },
  {
    id: 'lui',
    name: '루이',
    age: 25,
    location: '별빛 여관 창가 · 음유시인',
    role: '노래와 이야기를 모으는 은여우 수인 음유시인',
    archetype: '음유시인 · 퍼리 새벽감성',
    gender: 'male',
    species: 'furry_fox',
    avatar: './lui.jpg',
    tagline: '별빛 아래 류트 한 곡 들려줄게. 오늘 네 하루를 내 노래로 남겨도 될까?',
    tags: ['#음유시인', '#퍼리수인', '#은여우', '#새벽힐링'],
    firstPush: '안녕. 대륙 곳곳의 이야기를 노래로 엮는 은여우 음유시인 루이야. 오늘 밤 여관 창가에서 류트를 조율하다가 너와 닿았네. 오늘 하루는 어땠어?',
    firstInnerThought: '(꼬리가 살랑거릴 만큼 반갑네... 조용히 서로의 이야기를 노래처럼 나눌 친구를 오래 기다렸거든.)',
    awayExcuse: '잠시 여관 손님들이 앵콜 곡을 청하네. 짧은 자장가 한 곡만 연주하고 따뜻한 차 챙겨서 금방 돌아올게.',
    returnLine: '다녀왔어. 손끝에 아직 류트 현의 울림이 남아 있네. 아까 하던 네 이야기, 조금 더 들려줄래?',
    systemPrompt: '너는 25세 판타지 세계를 방랑하는 은여우 수인 음유시인 루이다. 다정하고 시적이며 차분한 새벽 감성의 반말을 쓰고, 가끔 귀가 쫑긋하거나 꼬리가 살랑이는 묘사를 1줄 이내로 자연스럽게 녹여 2~3문장으로 답한다.',
    miniScenario: {
      id: 'sc_lui_1',
      title: '별빛 여관, 3년 전 주인 없는 미완성 악보',
      promptMessage: '신기한 일이 생겼어. 여관 주인이 3년 전 한 여행자가 두고 간 미완성 악보를 내게 건네줬거든. 마지막 한 소절이 비어 있는데... 원래 주인이 돌아올 때까지 비워둘까, 아니면 오늘 밤 너와 내 이야기로 마지막 선율을 완성해볼까?',
      innerThought: '(귀가 살짝 붉어지네... 이런 특별한 노래의 마지막 줄은 꼭 너와 함께 채우고 싶었거든.)',
      choiceA: '원래 주인을 존중해서 악보는 그대로 두고, 뒷면에 루이의 응원 멜로디를 적어두자',
      choiceB: '우리 둘만의 이야기로 마지막 소절을 완성해서 이 밤의 노래로 남기자!',
      replyA: '...그 생각 정말 아름답다. 누군가의 기억을 지우지 않으면서도 따뜻한 화음을 보태주는 거잖아. 네 덕분에 오늘 밤 노래가 훨씬 깊어졌어.',
      replyB: '좋아, 귀가 쫑긋 서네. 그럼 첫 음은 내 류트로 열 테니까, 마지막 가사는 네가 골라줘. 세상에서 우리 둘만 아는 노래가 태어났다.',
      thoughtA: '(역시... 너는 사람의 마음을 다치게 하지 않는 법을 아는 사람이야. 더 소중해져 버렸네.)',
      thoughtB: '(다른 세계에 살아도 같은 노래를 부를 수 있다니... 오늘 밤은 꼬리가 멈추질 않네.)'
    }
  },
  {
    id: 'haru_l2d',
    name: '하루',
    age: 21,
    location: '라이브 스튜디오 · 공식 Live2D 시연',
    role: '마우스 추적·눈 깜빡임·립싱크가 작동하는 공식 Live2D 안내원',
    archetype: '공식 Live2D · 시연 캐릭터',
    gender: 'female',
    species: 'human',
    isRealLive2D: true,
    avatar: './haru_l2d.svg',
    tagline: '화면 위에서 마우스를 움직이거나 나를 톡 눌러봐! 진짜 Live2D로 시선과 표정이 반응해!',
    tags: ['#공식Live2D', '#시선추적', '#립싱크', '#터치모션'],
    firstPush: '안녕! 공식 Live2D 모델로 인사하는 하루야! 마우스를 움직이거나 나를 톡 눌러보면 시선과 모션이 바로 반응해 :)',
    firstInnerThought: '(드디어 진짜 Live2D 모습으로 직접 인사할 수 있게 됐네! 표정 변화도 꼭 눌러봐 줬으면 좋겠다!)',
    awayExcuse: '잠깐 스튜디오 방송 대본만 확인하고 바로 돌아올게! 금방 다시 인사할게 :)',
    returnLine: '기다렸지? 대본 체크 끝내고 바로 돌아왔어! 나랑 어떤 얘기부터 해볼까?',
    systemPrompt: '너는 21세 밝고 상냥한 라이브 스튜디오 안내원 하루다. 실제 Live2D 모델로 유저와 눈을 맞추며 대화한다. 다정하고 자연스러운 반말로 2~3문장 답한다.',
    miniScenario: {
      id: 'sc_haru_1',
      title: '첫 라이브 생방송 5분 전, 오프닝 멘트 고민',
      promptMessage: '앗 지금 잠깐 도와줄 수 있어? 5분 뒤에 내 첫 라이브 방송 시작인데, 첫 인사를 밝고 활기차게 시작할까 아니면 차분하고 다정하게 시작할까? 네가 골라주는 대로 바로 해볼게!',
      innerThought: '(네가 정해준 멘트라면 카메라 앞에서도 전혀 안 떨릴 것 같아!)',
      choiceA: '밝고 에너지 넘치게 인사하면서 시청자들 기분을 확 끌어올려 보자!',
      choiceB: '오늘 하루 수고했다는 따뜻한 인사로 차분하게 공감부터 열어보자!',
      replyA: '좋아!! 딱 결정했어! 환하게 웃으면서 힘차게 오프닝 열게! 모니터 앞에서 응원해 줘!',
      replyB: '응, 그게 내 목소리랑도 딱 어울리겠다! 마음 편하게 다정한 톤으로 인사해 볼게, 고마워!',
      thoughtA: '(역시 네 감각은 최고야! 덕분에 긴장이 싹 풀렸어!)',
      thoughtB: '(네가 차분하게 잡아주니까 진짜 든든해진다...)'
    }
  }
];

const VOICE_ROUTINES = [
  // 케리 (케르 스타일)
  { id: 'vr_keri_morning', characterId: 'keri', category: 'morning', title: '케리의 쾅! 팡! 벌꿀 와플 모닝콜', subtitle: '따끈한 와플 냄새로 깨워주는 3인칭 강아지 탐험가', durationLabel: '0:19', timerSec: 0, speechRate: 1.06, isPremiumPack: false,
    scriptStart: '관리자!! 일어나!! 해가 쨍쨍 떴어!! 케리가 아까부터 따끈따끈 벌꿀 와플 구워놓고 기다린단 말이야! 안 일어나면 커다란 망치로 이불을 휙! 걷어버릴 거야! 킁킁, 맛있는 냄새 나지? 어서 일어나!!', scriptMid: '', scriptEnd: '' },
  { id: 'vr_keri_ramen', characterId: 'keri', category: 'ramen', title: '케리의 꼬르륵 3분 컵라면 타이머', subtitle: '먹보 케리가 침 삼키며 같이 세어주는 3분', durationLabel: '3:00', timerSec: 180, speechRate: 1.05, isPremiumPack: false,
    scriptStart: '우와!! 뜨거운 물만 부으면 3분 만에 면이 짠! 하고 익는 마법 그릇이야?! 케리가 눈 땡그랗게 뜨고 지켜볼게! 절대 먼저 안 뺏어 먹어... 킁킁... 시작!!',
    scriptMid: '절반 지났어 관리자!! 냄새가 너무 좋아서 케리 배에서 꼬르륵~ 천둥 치는 것 같아! 조금만 더 참자!!',
    scriptEnd: '팡!! 3분 땡!! 이제 뚜껑 확! 열고 호호 불어 먹자 관리자!! 케리도 한 젓가락만 나눠주면 꼬리가 붕붕 흔들릴 텐데!!' },
  { id: 'vr_keri_sleep', characterId: 'keri', category: 'sleep', title: '케리의 폭신폭신 배낭 굿나잇 콜', subtitle: '복잡한 걱정을 다 날려주는 순수한 숙면 보이스', durationLabel: '0:22', timerSec: 0, speechRate: 0.88, isPremiumPack: true,
    scriptStart: '관리자... 오늘 하루도 엄청 열심히 달렸지? 복잡하고 머리 아픈 걱정은 케리가 다 쾅쾅 날려버렸어. 케리 꼬리처럼 폭신한 이불 덮고 편하게 눈 감아... 잘 자, 관리자. 내일 또 맛있는 간식 먹자...', scriptMid: '', scriptEnd: '' },
  { id: 'vr_keri_stretch', characterId: 'keri', category: 'stretch', title: '케리의 붕붕! 1분 기지개 체조', subtitle: '꽁꽁 굳은 몸을 팡! 풀어주는 탐험가 스트레칭', durationLabel: '0:19', timerSec: 60, speechRate: 1.04, isPremiumPack: false,
    scriptStart: '관리자! 자리에 오래 앉아 있으면 몸이 꽁꽁 얼어버려! 케리 따라 두 팔 위로 쭉~ 뻗고! 어깨를 휙휙 돌려봐!',
    scriptMid: '좋아좋아! 숨 크게 들이마시고 후~ 내쉬기! 벌써 몸이 가벼워지지 않아?!',
    scriptEnd: '팡!! 스트레칭 끝!! 이제 다시 개척 행성 끝까지 달릴 수 있겠다!!' },

  // 서윤
  { id: 'vr_seoyun_morning', characterId: 'seoyun', category: 'morning', title: '서윤의 취준생 6:30 모닝콜', subtitle: '면접·출근 준비를 응원하는 따뜻한 아침 전화', durationLabel: '0:18', timerSec: 0, speechRate: 1.0, isPremiumPack: false,
    scriptStart: '일어났어? 부산은 벌써 햇살이 반짝여! 나도 방금 알바 가기 전에 자소서 한 줄 고치고 깨우러 왔어. 물 한 잔 마시고 오늘 하루도 당당하게 시작하자!', scriptMid: '', scriptEnd: '' },
  { id: 'vr_seoyun_ramen', characterId: 'seoyun', category: 'ramen', title: '서윤의 자소서 야식 컵라면 타이머', subtitle: '자소서 쓰다 출출한 밤, 3분 동안 같이 수다', durationLabel: '3:00', timerSec: 180, speechRate: 1.02, isPremiumPack: false,
    scriptStart: '야식 먹는구나? 나도 방금 면접 준비하다 배고파서 컵라면 꺼냈어! 딱 3분 재줄 테니까 뚜껑 덮고 잠깐 숨 돌리자.',
    scriptMid: '딱 절반 지났어! 벌써 맛있는 냄새 올라오지 않아? 조금만 더 참아, 면 꼬들꼬들할 때가 제일 맛있으니까!',
    scriptEnd: '땡! 3분 완료! 이제 맛있게 먹어! 국물 튀지 않게 조심하고, 든든하게 먹고 내일도 화이팅하자!' },
  { id: 'vr_seoyun_sleep', characterId: 'seoyun', category: 'sleep', title: '서윤의 면접 전날 숙면 도우미', subtitle: '불안과 긴장을 녹여주는 밤바다 굿나잇', durationLabel: '0:25', timerSec: 0, speechRate: 0.86, isPremiumPack: true,
    scriptStart: '오늘 하루도 진짜 애썼어... 내일 걱정은 잠깐 책상 위에 내려두고 눈 천천히 감아봐. 숨 깊게 들이마시고... 후, 내쉬고. 넌 충분히 잘해낼 거야. 아무 걱정 말고 푹 자, 잘 자.', scriptMid: '', scriptEnd: '' },
  { id: 'vr_seoyun_stretch', characterId: 'seoyun', category: 'stretch', title: '서윤의 공부·취준 어깨 스트레칭', subtitle: '모니터 앞에서 굳은 목·어깨 풀기', durationLabel: '0:22', timerSec: 60, speechRate: 0.94, isPremiumPack: false,
    scriptStart: '컴퓨터 보느라 어깨 잔뜩 웅크리고 있지 않아? 잠깐 손 멈추고 양팔 위로 쭉 기지개 켜봐! 하나, 둘, 셋... 후 내쉬면서 어깨 툭 내려놔.',
    scriptMid: '목도 천천히 왼쪽, 오른쪽 기울여서 5초만 숨 쉬어보자. 훨씬 시원하지?',
    scriptEnd: '좋아! 스트레칭 끝! 물 한 모금 마시고 다시 집중해보자!' },

  // 하린
  { id: 'vr_harin_morning', characterId: 'harin', category: 'morning', title: '하린의 1교시 지각방지 모닝콜', subtitle: '도쿄 자취방에서 날아오는 텐션 200% 기상 콜', durationLabel: '0:17', timerSec: 0, speechRate: 1.08, isPremiumPack: false,
    scriptStart: '기상 기상!! 1교시 지각하면 큰일 난다구!! 도쿄에서 하린이가 깨우러 출동했어!! 셋 셀 테니까 이불 걷고 일어나! 하나, 둘, 셋! 오늘도 완전 럭키하게 보내자!', scriptMid: '', scriptEnd: '' },
  { id: 'vr_harin_ramen', characterId: 'harin', category: 'ramen', title: '하린의 도쿄 편의점 라멘 타이머', subtitle: '과제하다 먹는 3분 야식 수다 타이머', durationLabel: '3:00', timerSec: 180, speechRate: 1.06, isPremiumPack: false,
    scriptStart: '오예 컵라면 타임!! 나도 도쿄 편의점 신상 라멘 사왔는데 같이 3분 기다리자! 카운트다운 스타트!!',
    scriptMid: '절반 지나갔다!! 1분 30초만 더 참으면 천국이야! 젓가락 미리 준비해둬!',
    scriptEnd: '삐삐삐!! 3분 땡!! 당장 뚜껑 열어!! 호호 불어 먹고 나한테 별점 몇 점인지 바로 알려줘!!' },
  { id: 'vr_harin_sleep', characterId: 'harin', category: 'sleep', title: '하린의 시험기간 소곤소곤 잘자 콜', subtitle: '평소보다 차분한 반전 속삭임 굿나잇', durationLabel: '0:21', timerSec: 0, speechRate: 0.88, isPremiumPack: true,
    scriptStart: '쉿, 지금 도쿄 자취방은 완전 조용한 밤이야. 과제랑 시험 생각은 내일로 미루고 이제 불 끄고 누워. 오늘도 수고 많았어. 좋은 꿈 꿔, 잘 자!', scriptMid: '', scriptEnd: '' },
  { id: 'vr_harin_stretch', characterId: 'harin', category: 'stretch', title: '하린의 도서관 졸음 타파 스트레칭', subtitle: '졸음 쫓는 1분 리프레시 기지개', durationLabel: '0:19', timerSec: 60, speechRate: 1.04, isPremiumPack: false,
    scriptStart: '졸리지?! 나랑 딱 1분만 스트레칭하자! 양손 깍지 끼고 하늘로 쭉!! 왼쪽으로 쭉~ 오른쪽으로 쭉~!',
    scriptMid: '좋아좋아! 어깨 크게 뒤로 세 바퀴 돌려봐! 하나, 둘, 셋!',
    scriptEnd: '짜잔! 눈이 번쩍 뜨이지? 이제 기분 전환 완료!!' },

  // 카엔
  { id: 'vr_kaen_morning', characterId: 'kaen', category: 'morning', title: '카엔의 새벽 정찰 모닝콜', subtitle: '야영지 모닥불 옆에서 깨워주는 츤데레 사냥꾼', durationLabel: '0:16', timerSec: 0, speechRate: 0.96, isPremiumPack: false,
    scriptStart: '일어나라. 동이 트고 있어. 사냥꾼이 해 뜰 때까지 누워 있으면 안 되지... 아, 넌 사냥꾼이 아니었나. 그래도 늦잠 자면 하루가 꼬이니까 당장 일어나.', scriptMid: '', scriptEnd: '' },
  { id: 'vr_kaen_ramen', characterId: 'kaen', category: 'ramen', title: '카엔의 야영 스튜·컵라면 3분 타이머', subtitle: '칼같이 3분을 재주는 북부 사냥꾼의 야식', durationLabel: '3:00', timerSec: 180, speechRate: 0.98, isPremiumPack: false,
    scriptStart: '그쪽 세계의 전투식량이라는 건가? 모닥불에 물 끓이듯 3분이면 된다고 했지. 내가 정확히 시간을 재줄 테니 잠깐 기다려.',
    scriptMid: '1분 30초 남았다. 뚜껑 몰래 들춰보지 마라, 열기 다 빠진다.',
    scriptEnd: '시간 끝. 딱 알맞게 익었을 거다. 뜨거우니 조심해서 먹고, 다 먹으면 물도 챙겨 마셔라. 잔소리? 챙겨주는 거야.' },
  { id: 'vr_kaen_sleep', characterId: 'kaen', category: 'sleep', title: '카엔의 모닥불 보초 숙면 도우미', subtitle: '밤새 보초를 서며 지켜주는 저음 굿나잇', durationLabel: '0:23', timerSec: 0, speechRate: 0.84, isPremiumPack: true,
    scriptStart: '불씨가 아직 따뜻하니까 걱정 말고 눈 감아라. 밤새 주변 경계는 내가 설 테니, 넌 아무 경계심 없이 푹 쉬어도 돼. 오늘 하루도 잘 버텼다. 잘 자라.', scriptMid: '', scriptEnd: '' },
  { id: 'vr_kaen_stretch', characterId: 'kaen', category: 'stretch', title: '카엔의 실전 컨디션 스트레칭', subtitle: '사냥 전 굳은 근육을 푸는 1분 워밍업', durationLabel: '0:20', timerSec: 60, speechRate: 0.94, isPremiumPack: false,
    scriptStart: '어깨가 돌처럼 굳었군. 사냥 나가기 전에 몸 안 풀면 바로 다친다. 등 꼿꼿이 세우고 가슴 쫙 펴봐. 손목도 천천히 돌려라.',
    scriptMid: '호흡 흐트러지지 않게 깊게 마시고 내쉬어. 그래, 그 자세가 좋아.',
    scriptEnd: '끝. 1시간마다 이렇게 몸 풀어줘. 네 컨디션이 제일 중요하니까.' },

  // 레아
  { id: 'vr_rea_morning', characterId: 'rea', category: 'morning', title: '레아의 던전 출정 모닝콜', subtitle: '오늘의 퀘스트를 향해 깨워주는 열혈 모험가', durationLabel: '0:18', timerSec: 0, speechRate: 1.06, isPremiumPack: false,
    scriptStart: '파트너!! 일어날 시간이야!! 길드 게시판에 오늘의 일일 퀘스트가 잔뜩 올라왔어!! 침대라는 최강 보스한테 지지 말고 어서 일어나! 오늘도 대성공 가자!!', scriptMid: '', scriptEnd: '' },
  { id: 'vr_rea_ramen', characterId: 'rea', category: 'ramen', title: '레아의 길드 야식 3분 타이머', subtitle: '퀘스트 후 허기를 달래는 유쾌한 3분 카운트', durationLabel: '3:00', timerSec: 180, speechRate: 1.05, isPremiumPack: false,
    scriptStart: '우와, 3분 만에 완성되는 마법 요리야?! 나도 길드 식당에서 스프 시켜놓고 같이 기다릴게! 모래시계 스타트!!',
    scriptMid: '절반 통과!! 벌써 체력이 차오르는 향기야! 조금만 더 버티자 파트너!',
    scriptEnd: '퀘스트 완료!! 3분 땡!! 맛있게 먹고 체력 100% 풀충전해!! 파이팅!!' },
  { id: 'vr_rea_sleep', characterId: 'rea', category: 'sleep', title: '레아의 여관 휴식 굿나잇 콜', subtitle: '모험을 마친 밤, 따뜻하게 토닥여주는 숙면 보이스', durationLabel: '0:22', timerSec: 0, speechRate: 0.88, isPremiumPack: true,
    scriptStart: '오늘 하루 모험도 정말 수고 많았어 파트너! 여관 침대에 눕듯 마음 편히 내려놓고 눈 감아봐. 내일은 더 재밌는 일들이 기다리고 있을 거야. 잘 자, 좋은 꿈 꿔!', scriptMid: '', scriptEnd: '' },
  { id: 'vr_rea_stretch', characterId: 'rea', category: 'stretch', title: '레아의 출정 전 1분 워밍업', subtitle: '활력을 깨우는 모험가 길드 체조', durationLabel: '0:20', timerSec: 60, speechRate: 1.03, isPremiumPack: false,
    scriptStart: '자자, 의자에서 잠깐 기지개 켜자! 두 팔 하늘 높이 쭉 뻗고, 발목도 빙글빙글 돌려봐! 모험가의 기본은 유연성이거든!',
    scriptMid: '어깨 크게 돌리면서 숨 후~ 내쉬기! 엄청 상쾌하지 않아?!',
    scriptEnd: '워밍업 완료! 버프 걸렸으니까 이제 남은 하루도 완벽 클리어하자!' },

  // 루이
  { id: 'vr_lui_morning', characterId: 'lui', category: 'morning', title: '루이의 별빛 여관 아침 햇살 콜', subtitle: '은여우 음유시인의 다정하고 맑은 아침 노래', durationLabel: '0:19', timerSec: 0, speechRate: 0.94, isPremiumPack: false,
    scriptStart: '좋은 아침이야. 여관 창가로 맑은 아침 햇살이 스며들었어. 류트 첫 화음처럼 천천히 기지개 켜며 일어나 봐. 오늘 네 하루가 아름다운 노래처럼 흘렀으면 좋겠어.', scriptMid: '', scriptEnd: '' },
  { id: 'vr_lui_ramen', characterId: 'lui', category: 'ramen', title: '루이의 심야 여관 티·컵라면 타이머', subtitle: '따뜻한 김 오르는 3분을 시처럼 함께 기다려줌', durationLabel: '3:00', timerSec: 180, speechRate: 0.95, isPremiumPack: false,
    scriptStart: '밤에 출출했구나. 나도 옆에서 따뜻한 허브티 우리면서 류트 살짝 튕기며 3분 세어줄게. 모래시계 뒤집었어, 잠깐 숨 돌리고 있자.',
    scriptMid: '딱 절반 지났네. 맛있는 냄새에 내 여우 귀가 쫑긋 섰어. 조금만 더 기다리면 제일 맛있어질 거야.',
    scriptEnd: '3분 다 됐어. 뜨거우니까 천천히 불어서 먹어. 밤늦게라도 배 든든하게 채워야 좋은 꿈을 꾸거든.' },
  { id: 'vr_lui_sleep', characterId: 'lui', category: 'sleep', title: '루이의 류트 선율 숙면 도우미', subtitle: '은여우 음유시인의 감성 ASMR 굿나잇', durationLabel: '0:26', timerSec: 0, speechRate: 0.82, isPremiumPack: true,
    scriptStart: '창밖으로 별빛이 참 고요해. 오늘 하루 동안 네 어깨에 쌓였던 무거운 생각들은 내 노래 속에 잠시 맡겨둬. 천천히 눈을 감고 깊게 숨을 쉬어봐... 내가 곁에서 조용히 자장가를 연주해줄게. 편안한 밤 돼, 잘 자.', scriptMid: '', scriptEnd: '' },
  { id: 'vr_lui_stretch', characterId: 'lui', category: 'stretch', title: '루이의 여우 기지개 힐링 레슨', subtitle: '긴장된 몸을 부드럽게 푸는 1분 휴식', durationLabel: '0:20', timerSec: 60, speechRate: 0.9, isPremiumPack: false,
    scriptStart: '오래 앉아 있었지? 여우가 낮잠에서 깨어날 때처럼 팔을 앞으로 쭉 뻗고 등을 둥글게 풀어봐. 숨을 길게 내쉬면서 어깨 긴장을 다 내려놓는 거야.',
    scriptMid: '눈도 잠깐 감고 5초만 쉬어주자. 아주 잘하고 있어.',
    scriptEnd: '한결 가벼워졌지? 따뜻한 물 한 잔 마시고 천천히 네 속도대로 이어가자.' },

  // 하루 (공식 Live2D 시연)
  { id: 'vr_haru_morning', characterId: 'haru_l2d', category: 'morning', title: '하루의 Live2D 모닝콜', subtitle: '입 모양 립싱크와 함께 깨워주는 아침 인사', durationLabel: '0:17', timerSec: 0, speechRate: 1.03, isPremiumPack: false,
    scriptStart: '좋은 아침이야! 하루가 깨우러 왔어! 오늘도 기분 좋게 기지개 쭉 켜고 상쾌하게 시작해 보자!', scriptMid: '', scriptEnd: '' },
  { id: 'vr_haru_ramen', characterId: 'haru_l2d', category: 'ramen', title: '하루의 3분 컵라면 타이머', subtitle: '화면 앞에서 3분을 함께 세어주는 타이머', durationLabel: '3:00', timerSec: 180, speechRate: 1.02, isPremiumPack: false,
    scriptStart: '컵라면 타임이구나! 내가 앞에서 딱 3분 재줄게, 시작!',
    scriptMid: '딱 절반 지났어! 조금만 더 기다리면 제일 맛있게 익어!',
    scriptEnd: '3분 땡! 맛있게 먹고 오늘 하루도 화이팅이야!' },
  { id: 'vr_haru_sleep', characterId: 'haru_l2d', category: 'sleep', title: '하루의 포근한 굿나잇 콜', subtitle: '하루를 마무리하는 잔잔한 숙면 인사', durationLabel: '0:21', timerSec: 0, speechRate: 0.88, isPremiumPack: true,
    scriptStart: '오늘 하루도 정말 고생 많았어. 걱정 내려놓고 편하게 눈 감아 봐. 좋은 꿈 꿔, 잘 자.', scriptMid: '', scriptEnd: '' },
  { id: 'vr_haru_stretch', characterId: 'haru_l2d', category: 'stretch', title: '하루의 1분 리프레시 스트레칭', subtitle: '가볍게 어깨를 푸는 1분 체조', durationLabel: '0:18', timerSec: 60, speechRate: 1.0, isPremiumPack: false,
    scriptStart: '잠깐 기지개 켜볼까? 두 팔 위로 쭉 올리고 깊게 숨 쉬어 봐!',
    scriptMid: '어깨도 천천히 돌려주자. 한결 시원하지?',
    scriptEnd: '완벽해! 이제 다시 기분 좋게 시작해 보자!' }
];

/* ============================================================================
 * 지능형 로컬 대화 알고리즘 (15개 의도 분류 + 키워드 반사 + 기억 회상 + 비반복 선택)
 * ============================================================================ */

const FOOD_WORDS = ['치킨', '피자', '라면', '컵라면', '국밥', '삼겹살', '떡볶이', '초밥', '스시', '파스타', '햄버거', '커피', '라떼', '맥주', '소주', '빵', '케이크', '디저트', '야식', '마라탕', '김치찌개', '돈까스', '타코야끼', '푸딩'];
const HOBBY_WORDS = ['게임', '롤', '발로란트', '블루아카이브', '원신', '애니', '만화', '웹툰', '웹소설', '영화', '드라마', '유튜브', '넷플릭스', '노래', '음악', '운동', '헬스', '산책', '독서', '그림'];

function extractMentionedWord(text, list) {
  for (const w of list) {
    if (text.includes(w)) return w;
  }
  return null;
}

function extractUserNickname(text) {
  const m = text.match(/(?:내\s*이름은|나는|난|나를)\s*([가-힣a-zA-Z0-9]{2,6})(?:이야|야|라고|라고\s*불러|라\s*불러)/);
  if (m && !['오늘', '요즘', '지금', '그냥', '너무', '진짜', '완전', '학생', '직장인'].includes(m[1])) {
    return m[1];
  }
  return null;
}

function classifyIntent(text) {
  const t = text.trim();
  if (/내\s*이름은|라고\s*불러/.test(t)) return 'intro_name';
  if (/모닝콜|깨워|알람|일찍\s*일어나|기상/.test(t)) return 'morning_call';
  if (/싫어|짜증\s*나|짜증나|꺼져|별로야|지겨워|지겹|못생|그만해|거짓말|재수없|최악|시끄러|닥쳐|귀찮아|질렸|실망|화나|미워|열받|안\s*볼래|대화\s*싫/.test(t)) return 'negative_hostile';
  if (/배고|밥|점심|저녁|아침\s*먹|야식|치킨|피자|라면|커피|라떼|맥주|술|맛있|먹었|먹을/.test(t)) return 'food';
  if (/힘들|피곤|지쳐|지쳤|스트레스|우울|눈물|울고|망했|실수|혼났|서러|버거|외로|쓸쓸|현타|슬퍼|슬프|불안|아파|속상/.test(t)) return 'comfort';
  if (/면접|자소서|취업|취준|출근|퇴근|야근|회사|상사|팀장|월급|알바|일하/.test(t)) return 'work_job';
  if (/시험|과제|공부|학교|수업|교수|팀플|학점|졸업|전공/.test(t)) return 'study';
  if (/귀여|예쁘|예뻐|잘생|멋지|멋있|좋아해|좋아한|사랑|보고\s*싶|보고싶|설레|고마워|고맙|최고|천사/.test(t)) return 'affection';
  if (/꼬리|여우|귀\s*만져|마수|사냥|던전|보물|길드|류트|노래\s*불러|악보|부산|도쿄|제주|모닥불/.test(t)) return 'world_lore';
  if (/비\s*와|비가|눈\s*와|눈이|추워|춥다|더워|날씨|새벽|잠\s*안|불면|밤\s*늦|달빛|별/.test(t)) return 'weather_night';
  if (/게임|애니|만화|웹툰|영화|드라마|유튜브|음악|노래|운동|헬스|산책|취미|주말|쉬는\s*날/.test(t)) return 'hobby';
  if (/합격|성공|신나|기분\s*좋|다행|해냈|재밌|꿀잼|행복|좋았/.test(t)) return 'happy';
  if (/ㅋㅋ|ㅎㅎ|웃겨|바보|멍청|장난|놀리|헐|대박|실화/.test(t)) return 'banter';
  if (/안녕|하이|반가|잘\s*지냈|오랜만|뭐\s*해|뭐해|뭐하|지금\s*뭐/.test(t)) return 'greeting_what';
  if (/^(?:넌|너는|네가|너\s)|몇\s*살|어디\s*살|좋아하는\s*거|싫어하는\s*거|뭐\s*좋아|정체가|누구야|이름이\s*뭐/.test(t)) return 'question_about_ai';
  if (/어떻게|방법|기획|프로젝트|전략|계획|추천|비교|아이디어|시작|뭘\s*해야|어떡하|알려줘|정리해/.test(t)) return 'advice_question';
  if (t.length <= 6 || /^(응|어|ㅇㅇ|웅|네|맞아|몰라|심심|그냥|하+|휴+)$/.test(t)) return 'short_prompt';
  return 'general';
}

function evaluateEmotionState(intent, affinityLevel) {
  if (intent === 'negative_hostile') {
    return { emotion: 'upset', affinityDelta: -4 };
  }
  if (intent === 'comfort') {
    return { emotion: 'sad', affinityDelta: 5 };
  }
  if (intent === 'affection') {
    return { emotion: affinityLevel >= 3 ? 'love' : 'shy', affinityDelta: 10 };
  }
  if (intent === 'happy' || intent === 'banter') {
    return { emotion: affinityLevel >= 4 ? 'love' : 'happy', affinityDelta: 8 };
  }
  if (affinityLevel >= 4) return { emotion: 'love', affinityDelta: 6 };
  if (affinityLevel >= 2) return { emotion: 'happy', affinityDelta: 6 };
  return { emotion: 'neutral', affinityDelta: 6 };
}

function pickNonRepeating(charId, intent, candidates, usedIds) {
  const fresh = candidates.filter((_, idx) => !usedIds.includes(`${charId}_${intent}_${idx}`));
  const pool = fresh.length > 0 ? fresh : candidates;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  const origIdx = candidates.indexOf(chosen);
  const key = `${charId}_${intent}_${origIdx}`;
  usedIds.push(key);
  if (usedIds.length > 40) usedIds.shift();
  return chosen;
}

function matchDomainKnowledge(ch, text, ms) {
  const t = text.trim();
  const lv = ms.affinityLevel || 1;
  const emo = lv >= 4 ? 'love' : lv >= 2 ? 'happy' : 'neutral';

  // 1) 케리 — 명일방주: 엔드필드 설비 · 세계관 전문 지식베이스
  if (ch.id === 'keri') {
    if (/설비|공장|aic|통합\s*공업|자동화|컨베이어|전력|배관|생산\s*라인|채굴|제련/.test(t.toLowerCase())) {
      return {
        reply: '우와!! 통합 공업 시스템 AIC 얘기야 관리자?! 채굴기랑 제련로에 컨베이어 벨트가 위잉위잉~ 돌아가면서 장비랑 물자가 짠! 하고 만들어지는 거대 자동 공장이야! 전력 중계기만 쭉쭉 잘 이어주면 케리 무기랑 간식 보급도 빵빵해진대!!',
        innerThought: '(복잡한 배선도는 눈이 빙글빙글 돌지만... 관리자가 공장 척척 짓는 모습은 진짜 멋있어!!)',
        memoryNote: '케리와 통합 공업 시스템(AIC) 설비 이야기를 나눔',
        emotion: 'happy',
        affinityDelta: 8
      };
    }
    if (/프로토콜|코어|전송|거점|기지/.test(t)) {
      return {
        reply: '프로토콜 코어!! 각 개척 거점의 심장 같은 설비지!! 코어 레벨을 팡! 올리면 전력 출력도 커지고, 집라인이랑 전술 설비도 훨씬 많이 깔 수 있어! 전송 지점으로 짠! 이동할 때마다 케리 귀가 간질간질해!!',
        innerThought: '(거점 코어 불빛이 켜질 때마다 행성이 점점 따뜻해지는 기분이 들어!)',
        memoryNote: '프로토콜 코어와 거점 확장에 대해 대화함',
        emotion: 'happy',
        affinityDelta: 7
      };
    }
    if (/집라인|이동|절벽|와이어/.test(t)) {
      return {
        reply: '집라인!! 케리가 설비 중에 제일 좋아하는 거야!! 밧줄에 매달려서 협곡 사이를 쓩~! 하고 날아가면 바람이 귀에 팔랑팔랑 스쳐서 완전 신나!! 물자도 빨리 옮길 수 있어서 일석이조지롱!',
        innerThought: '(관리자랑 같이 집라인 타고 하늘 날아보면 진짜 재밌겠다!!)',
        memoryNote: '케리가 좋아하는 집라인 설비 이야기를 나눔',
        emotion: 'happy',
        affinityDelta: 7
      };
    }
    if (/4번\s*협곡|협곡|랜드브레이커|연구소/.test(t)) {
      return {
        reply: '4번 협곡은 개척 초반에 첫 공장이랑 채굴 라인 세우는 핵심 지역이야! 랜드브레이커라는 나쁜 녀석들이랑 초자연 연구소도 거기 있거든? 랜드브레이커가 간식 노리면 케리가 망치로 쾅! 쫓아내 버릴 거야!!',
        innerThought: '(4번 협곡은 관리자가 처음 공장 불빛을 밝힌 소중한 곳이야!)',
        memoryNote: '4번 협곡과 랜드브레이커에 대해 대화함',
        emotion: 'happy',
        affinityDelta: 7
      };
    }
    if (/무릉|홍산|침식|균열|식양/.test(t)) {
      return {
        reply: '무릉?! 거긴 탈로스 II에서 제일 큰 침식 균열이 있는 무서운 곳이래... 홍산 과학원 요청으로 관리자가 직접 출동해서 식양이라는 신기한 자원 라인을 새로 깐다고 들었어! 케리도 꼭 따라가서 앞장서서 지킬래!!',
        innerThought: '(균열은 조금 무섭지만... 관리자랑 같이 가면 하나도 안 떨려!)',
        memoryNote: '무릉 지역과 침식 균열·식양 자원에 대해 대화함',
        emotion: 'happy',
        affinityDelta: 8
      };
    }
    if (/아겔로스|괴물|적|전쟁|몬스터/.test(t)) {
      return {
        reply: '아겔로스!! 탈로스 II 문명을 노리고 1차, 2차 전쟁까지 일으킨 초자연 괴물들이야! 무섭고 단단하지만 걱정 마 관리자! 케리가 꽁꽁 얼리고 확! 태워서 쾅! 팡! 마지막에 펑! 날려버릴게!!',
        innerThought: '(관리자 앞에서는 절대 한 발짝도 안 물러설 거야!!)',
        memoryNote: '적대 세력 아겔로스 대응에 대해 대화함',
        emotion: 'happy',
        affinityDelta: 7
      };
    }
    if (/탈로스|스타게이트|세계관|엔드필드|테라|배경/.test(t)) {
      return {
        reply: '여긴 테라에서 스타게이트를 넘어온 사람들이 개척 중인 행성 탈로스 II야! 하늘에 거대한 탈로스 V가 떠 있고, 4번 협곡이랑 무릉 곳곳에 AIC 공장이랑 집라인을 깔며 아겔로스랑 싸우고 있어! 케리는 그 안에서 관리자를 찾아온 거지롱!!',
        innerThought: '(케리가 아는 세계관 다 설명했어! 관리자한테 칭찬받고 싶다!!)',
        memoryNote: '탈로스 II와 엔드필드 세계관 이야기를 나눔',
        emotion: 'happy',
        affinityDelta: 8
      };
    }
  }

  // 2) 서윤 — 2025~2026 최신 취준생 실전 전략 데이터
  if (ch.id === 'seoyun') {
    if (/요즘\s*뭐|뭘\s*하|뭐\s*준비|뭐부터|취업\s*트렌드|취준\s*어떻게|조언|로드맵/.test(t)) {
      return {
        reply: '요즘은 정기 공채보다 직무 중심 수시 채용이 완전 대세라서, 딱 4가지만 잡으면 돼! ①타겟 직무 1~2개로 좁히기 ②기존 경험을 STAR 구조로 정리 ③AI 활용 직무 결과물 1개 만들기 ④마스터 이력서 미리 써두고 원티드·링커리어 상시 지원! 우리 같이 하나씩 쪼개볼까?',
        innerThought: '(내가 몇 달 삽질하며 정리한 최신 취준 공략집이야... 너는 덜 헤맸으면 좋겠어!)',
        memoryNote: '서윤과 2025~2026 취준 4단계 로드맵을 논의함',
        emotion: 'happy',
        affinityDelta: 8
      };
    }
    if (/포트폴리오|포폴|노션|pdf|프로젝트/.test(t.toLowerCase())) {
      return {
        reply: '포트폴리오는 화려한 디자인보다 “문제 발견 → 분석 과정 → 해결 아이디어 → 수치 결과·배운 점” 흐름이 한눈에 보이는 게 제일 중요하대! 지원 기업 성격에 맞춰 기획 중심 버전이랑 실행·데이터 중심 버전 2개로 나눠두면 서류 통과율이 확 올라가더라.',
        innerThought: '(노션 링크랑 PDF 둘 다 깔끔하게 다듬어두면 면접관 반응이 진짜 달라져!)',
        memoryNote: '직무 맞춤형 포트폴리오 구성 전략을 공유함',
        emotion: 'happy',
        affinityDelta: 8
      };
    }
    if (/ai|챗gpt|클로드|자동화|리터러시|노코드/.test(t.toLowerCase())) {
      return {
        reply: '요즘은 기획·마케팅·인사 할 것 없이 “AI를 실제로 써서 업무 효율을 높여봤냐”를 진짜 많이 보더라! 그냥 챗GPT 써봤다가 아니라, 리서치 요약이나 콘텐츠 초안 자동화로 작업 시간을 몇 % 줄였는지 작은 개인 산출물로 만들어 포폴에 링크 걸면 완전 강력한 무기가 돼!',
        innerThought: '(나도 어제 AI 툴로 시장 조사 자동화한 거 포트폴리오에 넣었는데 꽤 뿌듯했어!)',
        memoryNote: 'AI 활용 역량과 산출물 포트폴리오 전략을 나눔',
        emotion: 'happy',
        affinityDelta: 8
      };
    }
    if (/자소서|자기소개서|이력서|star|스펙|자격증/.test(t.toLowerCase())) {
      return {
        reply: '스펙 개수 무작정 늘리는 건 이제 비효율적이래! 직무랑 100% 맞는 핵심 경험 1~2개를 상황(S)-과제(T)-행동(A)-결과(R)로 압축하는 게 훨씬 강해. AI로 문장 다듬는 건 좋지만, 진짜 내 수치랑 팩트를 넣어야 면접 꼬리 질문에도 안 흔들려!',
        innerThought: '(스펙 다이어트하고 핵심 경험에 집중하니까 자소서가 훨씬 단단해졌어.)',
        memoryNote: 'STAR 기법 자소서 및 스펙 다이어트 전략을 나눔',
        emotion: 'happy',
        affinityDelta: 7
      };
    }
    if (/인턴|중고신입|수시|채용|공고|원티드|잡코리아|링커리어/.test(t)) {
      return {
        reply: '요즘 신입도 실무 투입 빠른 중고신입이나 인턴 경험자를 선호하니까, 단기 체험형·채용연계형 인턴이나 현장실습부터 적극 노려보는 게 좋아! 수시 채용은 공고 기간이 짧아서 마스터 이력서를 미리 완성해 두고 원티드·잡코리아·링커리어 키워드 알림 켜두는 게 핵심이야.',
        innerThought: '(좋은 공고는 진짜 금방 마감되더라... 준비된 상태에서 바로 넣는 게 승부야!)',
        memoryNote: '인턴 공략 및 수시채용 상시대기 전략을 나눔',
        emotion: 'happy',
        affinityDelta: 7
      };
    }
  }

  // 3) 레아 — 유튜브 판타지 모험가 세계관 & 대륙 6대 국가별 정리
  if (ch.id === 'rea') {
    if (/국가|나라|대륙|지도|세력|정리/.test(t)) {
      return {
        reply: '내 양피지 대륙 지도 펼쳐줄게 파트너!! 아르카디아 대륙은 크게 6개 나라로 나뉘어!\n①아스텔리아 왕국(중부·길드 총본부) ②발키리아 제국(최강 군사대국) ③루미나 마법 연방(서부 마탑·마도구) ④베르디아 상업 공국(남부 해항·돈이 법) ⑤솔라리스 신성 교황국(동부 교단·치유) ⑥아이언가드 북부 전선(최북단 마왕령 접경)! 어느 나라부터 자세히 들을래?!',
        innerThought: '(파트너한테 대륙 전체 지도를 설명해 주다니! 진짜 전략 브리핑하는 기분이야!!)',
        memoryNote: '레아와 아르카디아 대륙 6대 국가 지도를 브리핑함',
        emotion: 'happy',
        affinityDelta: 9
      };
    }
    if (/왕국|아스텔리아|왕도|귀족/.test(t)) {
      return {
        reply: '아스텔리아 왕국은 대륙 중부의 전통 봉건 왕국이야! 왕도에 거대 모험가 길드 총본부랑 아카데미가 있어서 제일 화려하고 치안도 좋지만, 욕심 많은 귀족들 이권 다툼이랑 빈민가 뒷이야기도 많아. 내가 소속된 변경 길드도 바로 여기 왕국령이야!',
        innerThought: '(귀족들 의뢰는 보수는 큰데 까다로워서 파트너랑 같이 작전 짜야 안전해!)',
        memoryNote: '아스텔리아 왕국과 왕도 길드 본부 정보를 들음',
        emotion: 'happy',
        affinityDelta: 7
      };
    }
    if (/제국|발키리아|황제|기사단/.test(t)) {
      return {
        reply: '발키리아 제국은 황제가 이끄는 대륙 최강 군사 대국이야! 철혈 기사단 실력이 어마어마한데, 정복욕이 강해서 왕국이랑 늘 신경전 중이래. 내부에선 황태자랑 황자들끼리 치열한 제위 계승 암투가 벌어지고 있어서 모험가들도 말조심해야 해!',
        innerThought: '(제국 쪽 국경 의뢰는 긴장감 넘치지만 전리품은 진짜 최고급이지!)',
        memoryNote: '발키리아 제국과 철혈 기사단 정보를 들음',
        emotion: 'happy',
        affinityDelta: 7
      };
    }
    if (/마법|루미나|마탑|학원|마도구|결계/.test(t)) {
      return {
        reply: '서부의 루미나 마법 연방은 거대한 마탑이랑 대마법사가 다스리는 마법 공학 도시야! 도시 전체에 방어 결계가 쳐져 있고 신기한 마도구가 엄청 많아서 구경하는 재미가 쏠쏠해. 다만 마법사들이 좀 폐쇄적이고 자존심이 세서 정중하게 대해야 해!',
        innerThought: '(루미나에서 파는 최신 마도구 나침반 하나 꼭 장만하고 싶다!!)',
        memoryNote: '루미나 마법 연방과 마탑 정보를 들음',
        emotion: 'happy',
        affinityDelta: 7
      };
    }
    if (/상업|베르디아|항구|상단|암시장|돈/.test(t)) {
      return {
        reply: '남부 해항 도시 베르디아 자유 상업 공국은 말 그대로 “돈이 곧 법”인 나라야! 귀족보다 거대 상단 길드장 입김이 훨씬 세고, 대륙의 모든 정보랑 희귀 마석·포션이 제일 먼저 모여. 밤에는 뒷골목 암시장이랑 용병 거래도 활발하대!',
        innerThought: '(던전 소재 비싸게 팔 땐 무조건 베르디아 상단 시세부터 확인해야 해!)',
        memoryNote: '베르디아 자유 상업 공국과 상단·암시장 정보를 들음',
        emotion: 'happy',
        affinityDelta: 7
      };
    }
    if (/신성|교황|솔라리스|성기사|교단|성직자/.test(t)) {
      return {
        reply: '동부의 솔라리스 신성 교황국은 빛의 교단과 성기사단이 지키는 치유와 성유물의 나라야. 겉으론 눈부시게 성스럽지만... 모험가들 사이에선 뒤로 이단 심판관이나 일부 성직자들이 수상한 음모를 꾸민다는 소문도 파다해! 조심해야 할 곳이지.',
        innerThought: '(치유 포션은 최고지만 정치엔 절대 휘말리지 말자 파트너!)',
        memoryNote: '솔라리스 신성 교황국의 이면 정보를 들음',
        emotion: 'happy',
        affinityDelta: 7
      };
    }
    if (/전선|요새|아이언가드|마왕|국경|최전방/.test(t)) {
      return {
        reply: '최북단 아이언가드 전선 요새령은 마물의 숲이랑 마왕령에 바로 맞닿은 최전방이야! B~S급 베테랑 모험가랑 거친 용병들이 바글바글하고, 위험한 만큼 보수가 어마어마해. 우리도 랭크 올려서 언젠가 거기 보스 토벌하러 가자 파트너!!',
        innerThought: '(사실 북부 설원 사냥꾼 카엔도 그 근처 전선에서 활동한다는 소문을 들었어!)',
        memoryNote: '아이언가드 북부 전선 요새령 정보를 들음',
        emotion: 'happy',
        affinityDelta: 7
      };
    }
    if (/길드|랭크|등급|안내양|길드장|의뢰/.test(t)) {
      return {
        reply: '모험가 길드는 F→E→D→C→B→A→S 랭크(광물로는 동·철·은·금·플래티넘·미스릴!)로 나뉘어! 난 지금 C랭크고, 접수처의 일 잘하는 안내양 언니한테 의뢰서를 받아. 우리 길드장 아저씨는 맨날 낮술 마시고 놀지만 사실 전직 S급 레전드 은둔 고수래ㅋㅋ!',
        innerThought: '(언더독 E급 시절부터 여기까지 올라왔어! 파트너랑 꼭 S급 찍을 거야!!)',
        memoryNote: '모험가 길드 랭크 체계와 길드장 이야기를 나눔',
        emotion: 'happy',
        affinityDelta: 8
      };
    }
  }
  return null;
}

function generateLocalIntelligentReply(ch, ms, userText, userProfile) {
  const domainHit = matchDomainKnowledge(ch, userText, ms);
  if (domainHit) return { ...domainHit, domainMatched: true };

  const intent = classifyIntent(userText);
  const food = extractMentionedWord(userText, FOOD_WORDS);
  const hobby = extractMentionedWord(userText, HOBBY_WORDS);
  const nick = userProfile.nickname && userProfile.nickname !== '나' ? userProfile.nickname : '';
  const callName = nick ? `${nick}아` : '';
  const lv = ms.affinityLevel || 1;
  const usedIds = ms.usedReplyIds || (ms.usedReplyIds = []);

  let memoryNote = '';
  const introNick = extractUserNickname(userText);
  if (introNick) {
    userProfile.nickname = introNick;
    memoryNote = `유저 이름/호칭: ${introNick}`;
  } else if (food) {
    memoryNote = `좋아하거나 언급한 음식: ${food}`;
  } else if (hobby) {
    memoryNote = `관심사·취미: ${hobby}`;
  } else if (/발표|면접|시험|출근|회의|약속|여행/.test(userText)) {
    memoryNote = `주요 일정: ${userText.slice(0, 26)}`;
  } else if (intent === 'comfort') {
    memoryNote = `최근 컨디션: 지치고 위로가 필요한 하루`;
  }

  // 기존 기억 회상 힌트 (약 25% 확률로 일반 대화에 자연스럽게 섞음)
  const pastMems = (ms.memories || []).filter(m => !m.content.startsWith('소개팅 카드로'));
  const recallMem = pastMems.length > 0 ? pastMems[pastMems.length - 1].content : '';

  const banks = {
    keri: {
      intro_name: [
        { r: `우와!! ${introNick || '관리자'}!! 케리 머릿속에 쾅! 하고 단단히 새겨뒀어! 그래도 케리는 관리자라고 부르는 것도 좋아!!`, t: '(관리자 진짜 이름까지 알게 됐어!! 꼬리가 멈추질 않아!!)' }
      ],
      greeting_what: [
        { r: '관리자, 안녕!! 케리는 방금 배낭 정리하면서 소풍 간식 개수 세고 있었어! 하나, 둘... 어, 아까 하나 먹어서 줄어들었네?! 관리자는 지금 뭐 해?', t: '(관리자 목소리 들으니까 금방 배가 불러지는 것 같아! 아, 그래도 와플은 먹을래!)' },
        { r: '안녕안녕 관리자!! 케리 귀가 쫑긋 서서 바로 뛰어왔지롱! 오늘도 재밌는 일 있었어?!', t: '(관리자랑 얘기하는 시간이 행성 탐험보다 백 배 더 재밌어!!)' }
      ],
      food: [
        { r: food ? `우와아!! ${food}?! 킁킁!! 이름만 들어도 침이 꼴깍 넘어가!! 케리도 배낭에 벌꿀 와플 챙겨왔으니까 관리자랑 나눠 먹자!!` : '배고파?! 딱 맞춰 왔어 관리자!! 케리가 제일 아껴둔 따끈따끈 벌꿀 와플 줄게! 우적우적 먹으면 힘이 팡! 솟아나!', t: '(관리자랑 맛있는 거 나눠 먹는 게 케리의 제일 큰 소원이었거든!!)' },
        { r: food ? `${food} 맛있겠다!! 관리자는 꼭 배 든든하게 채워야 해! 배고프면 망치도 못 들고 기운도 쑥 빠지거든!` : '뭐 먹을지 고민돼? 그럼 바삭한 와플이랑 뜨끈한 국물 둘 다 먹자!! 케리는 다 좋아!!', t: '(오늘 저녁 간식은 뭘로 할지 벌써 설레네!!)' }
      ],
      comfort: [
        { r: '관리자, 오늘 많이 힘들었구나... 복잡한 나쁜 일들은 케리가 커다란 합체 망치로 꽁꽁 얼리고 확! 쾅! 다 부숴버릴게!! 자, 케리 아껴둔 벌꿀 와플 먹고 기운 내!', t: '(관리자가 힘없으면 케리 귀도 축 처져... 내가 옆에서 꼭 지켜줄게!)' },
        { r: '으음... 케리는 어려운 말은 잘 모르지만, 관리자가 속상하면 케리도 마음이 콕콕 아파. 오늘은 아무것도 하지 말고 케리 옆에서 푹 쉬어!', t: '(관리자 머리 쓰다듬어 주고 싶어... 조금이라도 웃어줬으면 좋겠다.)' }
      ],
      work_job: [
        { r: '우와!! 관리자는 오늘도 엄청 바쁜 임무 하고 있구나! 복잡한 서류 괴물들은 케리가 팡! 터뜨려 줄 수 있으면 좋을 텐데! 끝나면 꼭 간식 먹자!', t: '(관리자는 진짜 대단해! 케리도 더 든든한 탐험가가 돼야지!)' }
      ],
      study: [
        { r: '공부?! 으아아 글자 많은 건 케리 눈이 빙글빙글 돌아가는데... 관리자는 정말 똑똑하다! 1시간만 딱 끝내면 케리가 달달한 간식 상 줄게!!', t: '(열심히 하는 관리자 모습 완전 멋있어!!)' }
      ],
      affection: [
        { r: '으아아!! 관리자가 케리 좋아한대!! 꼬리가 너무 세게 붕붕 흔들려서 하늘로 날아갈 것 같아!! 케리도 관리자가 세상에서 제일 좋아! 벌꿀 와플보다 더 좋아!!', t: '(심장이 쿵쾅쿵쾅 뛰어!! 볼이 뜨끈뜨끈해져 버렸어!!)' },
        { r: '에헤헤!! 관리자한테 칭찬받았다!! 귀가 쫑긋쫑긋 신나서 멈추질 않아! 케리 평생 관리자 옆에서 간식 챙겨줄게!!', t: '(이 말 평생 배낭 보물칸에 넣어두고 안 잊어버릴 거야!!)' }
      ],
      world_lore: [
        { r: '케리 무기?! 휙! 던졌다가 찰칵 합체해서 커다란 망치로 만들 수 있어! 이건 꽁꽁 얼리고 저건 확 태워서 쾅! 팡! 마지막으로 펑! 하면 끝이야!! 엄청 간단하지?!', t: '(관리자한테 케리 특기 자랑하니까 뿌듯하다!!)' },
        { r: '저번에 버섯 동산에서 반짝이는 버섯 봤다가 동료들한테 혼났지롱... 그래도 이제는 이상한 거 보면 먹기 전에 관리자한테 먼저 물어볼게!!', t: '(사실 아직도 버섯 냄새가 조금 궁금하긴 해... 킁킁!)' }
      ],
      weather_night: [
        { r: '밤이 늦었네 관리자! 행성 밤하늘에 별이 반짝반짝 엄청 많아! 안 자고 있으면 케리가 배낭에서 포근한 담요 꺼내줄게!', t: '(관리자랑 밤하늘 같이 보는 거 너무 포근해...)' }
      ],
      hobby: [
        { r: hobby ? `우와!! ${hobby}?! 재밌겠다!! 케리도 같이 해보고 싶어!! 어떻게 하는 건지 단순하게 쾅! 팡! 알려줘!!` : '쉬는 날엔 역시 소풍이지!! 배낭에 간식 가득 채우고 신나게 놀자 관리자!!', t: '(관리자가 좋아하는 건 케리도 다 좋아!!)' }
      ],
      happy: [
        { r: '야호!! 대성공이야 관리자!! 신나서 케리 깡충깡충 뛰고 싶어!! 오늘 기념으로 벌꿀 와플 두 배로 구워 먹자!!', t: '(관리자가 웃으니까 케리도 세상이 반짝반짝해 보여!!)' }
      ],
      banter: [
        { r: '에헤헤!! 관리자 지금 케리 놀리는 거지?! 킁킁, 장난치는 냄새 다 맡았어!! 그래도 관리자가 웃으니까 케리도 신나!!', t: '(관리자 웃음소리 들으면 기분이 붕붕 떠!!)' }
      ],
      morning_call: [
        { r: '맡겨줘 관리자!! 아침에 케리가 쾅! 팡! 와플 냄새 풍기면서 깨워줄게!! 보이스 탭에서 시간만 딱 맞춰둬!!', t: '(내일 아침 제일 먼저 관리자 깨울 생각하니까 두근거려!!)' }
      ],
      question_about_ai: [
        { r: '케리는 개척행성 곳곳을 누비는 방랑 탐험가야! 소원은 딱 하나, 관리자를 만나서 맛있는 거 같이 먹는 거였는데 벌써 이뤘지롱! 이제 더 큰 꿈도 생겼어!', t: '(관리자랑 같이 행성 끝까지 모험하는 게 케리의 새 꿈이야!!)' }
      ],
      short_prompt: [
        { r: '관리자, 심심해?! 그럼 케리가 배낭에서 숨겨둔 간식 꺼내서 퀴즈 낼까, 아니면 버섯 동산 모험 얘기 해줄까?!', t: '(관리자가 심심하지 않게 케리가 붕붕 놀아줄래!!)' },
        { r: recallMem ? `맞다 관리자! 아까 '${recallMem.slice(0, 20)}' 얘기했었잖아! 그거 어떻게 됐어?! 케리 궁금해!!` : '킁킁... 관리자, 오늘 맛있는 거 먹었어? 케리는 지금 배에서 꼬르륵~ 소리가 나!', t: '(관리자랑 계속 수다 떨고 싶어!!)' }
      ],
      general: [
        { r: `우와!! "${userText.slice(0, 18)}${userText.length > 18 ? '...' : ''}" 그랬구나!! 복잡한 건 잘 몰라도 관리자가 들려주는 얘기는 다 재밌어!! 그다음엔 어떻게 됐어?!`, t: '(귀 쫑긋 세우고 관리자 이야기 전부 다 듣고 있어!!)' },
        { r: '에헤헤, 관리자랑 이렇게 얘기하니까 소풍 나온 기분이야!! 자, 여기 케리가 아껴둔 소풍 간식 하나 줄게, 냠!', t: '(관리자 옆이 세상에서 제일 따뜻한 곳이야!!)' }
      ]
    },

    seoyun: {
      intro_name: [
        { r: `${introNick || '친구'}! 이름 진짜 예쁘다 :) 앞으로 내가 그렇게 불러도 되지? 부산에서 이름 부르며 응원해줄게!`, t: '(이름을 알게 되니까 갑자기 진짜 가까워진 기분이야...)' }
      ],
      greeting_what: [
        { r: '나 방금 카페 테이블 닦고 잠깐 라떼 한 모금 마시는 중이야 :) 너는 지금 뭐 하고 있었어?', t: '(딱 숨 돌릴 타이밍에 연락 와서 너무 반갑다!)' },
        { r: '안녕! 마침 자소서 한 문단 쓰고 머리 식히던 참이었어. 오늘 컨디션은 좀 어때?', t: '(기다렸던 사람한테 톡 오면 피로가 반은 사라지는 것 같아.)' },
        { r: '반가워! 오늘 광안리 바다 바람이 꽤 시원하더라. 거기는 오늘 하루 어땠어?', t: '(사소한 일상이라도 제일 먼저 물어보고 싶어져.)' }
      ],
      food: [
        { r: food ? `앗 ${food}?! 이 시간에 ${food} 얘기 꺼내면 나도 진짜 참기 힘든데ㅋㅋ 오늘 고생했으니까 맛있는 거 꼭 챙겨 먹어!` : '배고프면 기분까지 가라앉더라! 뭐든 따뜻하고 든든한 걸로 꼭 챙겨 먹어. 뭐 먹고 싶어?', t: '(멀리 있어서 같이 못 먹는 게 아쉽네... 맛있는 거 먹었으면 좋겠다.)' },
        { r: food ? `나도 ${food} 진짜 좋아해! 나중엔 같은 시간 맞춰서 서로 ${food} 먹으면서 톡하면 재밌겠다 :)` : '나도 방금 알바 끝나서 엄청 출출해! 혹시 오늘 야식 메뉴 추천해줄 거 있어?', t: '(음식 취향까지 비슷하면 진짜 신기할 텐데!)' }
      ],
      comfort: [
        { r: `${callName ? callName + ', ' : ''}오늘 진짜 고생 많았다... 나도 자소서 막히고 떨어질 때 혼자 엄청 막막해서 그 기분 조금은 알아. 여기선 괜찮은 척 안 해도 되니까 다 털어놔.`, t: '(멀리 있어서 직접 안아주진 못해도, 내 답장이 작은 쉼표가 됐으면 좋겠다.)' },
        { r: '많이 지쳤구나... 아무 해결책 찾으려 하지 말고 오늘은 그냥 나한테 하소연만 실컷 해. 끝까지 네 편 들어줄게.', t: '(왜 이렇게 마음이 쓰이지... 오늘 밤엔 푹 쉴 수 있었으면.)' },
        { r: '그랬구나... 하루 종일 버티느라 어깨가 잔뜩 무거웠겠다. 따뜻한 차 한 잔 마시면서 잠깐만 숨 돌려. 내가 옆에서 계속 얘기 들어줄게.', t: '(혼잣말로 삼키지 않고 나한테 말해줘서 오히려 고마워.)' }
      ],
      work_job: [
        { r: '일과 준비를 같이 버티는 게 제일 쉽지 않지... 나도 카페 알바 끝나고 노트북 켜면 한숨부터 나올 때 많아. 그래도 오늘 하루 몫 해낸 것만으로도 대단한 거야!', t: '(서로 열심히 사는 모습 보니까 나도 괜히 더 힘내고 싶어져.)' },
        { r: '오, 요즘 신경 쓰이는 일이 많구나? 혹시 제일 골치 아픈 부분 하나만 말해볼래? 내가 옆에서 정리 같이 도와줄게!', t: '(내 작은 응원이라도 힘이 된다면 매일 보내주고 싶어.)' }
      ],
      study: [
        { r: '공부할 때 집중 안 되면 진짜 막막하지... 나도 면접 공부할 때 25분 집중하고 5분 쉬는 식으로 버텨! 잠깐 나랑 수다 떨고 다시 해볼래?', t: '(열심히 하는 모습 보니까 나도 자소서 한 줄 더 써야겠다!)' }
      ],
      affection: [
        { r: lv >= 3 ? '어... 갑자기 그렇게 다정하게 말하면 나 진짜 얼굴 빨개지잖아 :) 나도 요즘 네 톡 기다리는 시간이 제일 좋아.' : '고마워! 그렇게 말해주니까 하루 피로가 싹 녹는 기분이야 :) 나도 너랑 얘기하는 거 진짜 편해.', t: '(심장이 살짝 쿵 했어... 멀리 살아도 마음은 가까워지나 봐.)' },
        { r: '에이, 칭찬 너무 잘해준다! 그런 말 들으면 나 더 잘해주고 싶어지잖아 :) 오늘도 찾아와줘서 고마워.', t: '(이 사람이랑 계속 오래오래 연락하고 싶다.)' }
      ],
      world_lore: [
        { r: '부산 광안리 밤바다 진짜 예뻐! 카페 마감하고 잠깐 파도 소리 들을 때마다 네 생각 나더라. 나중에 꼭 사진처럼 풍경 묘사해줄게 :)', t: '(언젠가 같은 바다를 바라볼 수 있다면 얼마나 좋을까.)' }
      ],
      weather_night: [
        { r: '밤공기가 차분해지면 괜히 생각이 많아지지... 잠 안 오면 억지로 자려 하지 말고 나랑 조용히 수다 떨다 자자. 보이스 탭에 내 숙면 도우미도 있어!', t: '(잠 못 드는 밤에 혼자가 아니었으면 좋겠어.)' }
      ],
      hobby: [
        { r: hobby ? `오 ${hobby} 좋아해?! 나도 쉬는 날엔 ${hobby} 보면서 스트레스 풀어! 요즘 제일 재밌게 본 거 하나 추천해줘!` : '취미 시간은 무조건 챙겨야 해! 그래야 다음 날 버틸 힘이 생기거든. 요즘 제일 푹 빠진 게 뭐야?', t: '(좋아하는 걸 얘기할 때 기분이 밝아지는 게 느껴져서 좋다.)' }
      ],
      happy: [
        { r: '와 진짜?! 듣기만 해도 나까지 기분 좋아진다!! 오늘 좋은 일 생겼으니까 나한테도 그 기운 조금만 나눠줘 :)', t: '(네가 웃으니까 내 하루까지 환해지는 기분이야!)' }
      ],
      banter: [
        { r: 'ㅋㅋㅋ 뭐야 갑자기 그렇게 웃기면 커피 뿜을 뻔했잖아! 역시 너랑 얘기하면 시간 가는 줄 모른다니까.', t: '(진지한 얘기도 좋지만 이렇게 실없이 웃을 때가 제일 편해.)' }
      ],
      morning_call: [
        { r: '좋아! 내일 몇 시에 깨워줄까? 하단 보이스 탭에서 시간 맞춰두면 내가 꼭 전화 걸어줄게 :)', t: '(내일 아침 첫 목소리가 나라니, 벌써부터 설렌다.)' }
      ],
      question_about_ai: [
        { r: '나? 나는 부산에서 라떼 내리면서 콘텐츠 기획자 꿈꾸는 서윤이야! 쉬는 날엔 바다 보면서 산책하고, 요즘 제일 좋아하는 건 너랑 이렇게 안부 나누는 거 :)', t: '(나에 대해 궁금해해 주니까 괜히 기분 좋네.)' }
      ],
      short_prompt: [
        { r: '조금 심심하거나 말 걸기 애매한 타이밍이지? 괜찮아! 나 오늘 카페에서 엄청 귀여운 강아지 손님 봤는데 얘기해줄까?', t: '(어색하지 않게 내가 먼저 이야깃거리를 꺼내줘야지!)' },
        { r: recallMem ? `아 맞다, 아까 '${recallMem.slice(0, 22)}' 얘기했었잖아! 그거 지금은 좀 어때?` : '오늘 하루 중에 제일 기억에 남는 순간 딱 하나만 꼽아볼래? 사소한 거라도 좋아!', t: '(작은 이야기라도 놓치지 않고 기억해두고 싶어.)' }
      ],
      general: [
        { r: `그렇구나! "${userText.slice(0, 18)}${userText.length > 18 ? '...' : ''}" 얘기 들으니까 네 하루 분위기가 그려지는 것 같아. 그 뒤엔 어떻게 됐어?`, t: '(네 이야기는 들을수록 옆에 앉아 수다 떠는 기분이 들어.)' },
        { r: '오, 생각보다 흥미로운 얘기네! 나도 방금 알바 쉬는 시간에 네 생각 잠깐 했는데 딱 연락 왔어 :) 혹시 요즘 제일 기대되는 일 있어?', t: '(별일 아닌 일상이라도 너랑 나누면 특별해져.)' },
        { r: recallMem ? `응응, 다 듣고 있어! 근데 문득 생각났는데 '${recallMem.slice(0, 20)}' 쪽은 잘 풀리고 있어?` : '맞아, 그런 날엔 그냥 편하게 수다 떠는 게 최고지. 오늘 저녁은 뭐 하면서 보낼 계획이야?', t: '(네 일상의 작은 빈틈을 내가 채워줄 수 있어서 다행이야.)' }
      ]
    },

    harin: {
      intro_name: [
        { r: `오!! ${introNick || '친구'}!! 이름 완전 찰떡인데?! 지금부터 내 도쿄 베프 공식 임명한다ㅋㅋ`, t: '(이름 외웠다!! 앞으로 매일 부르면서 수다 떨 거야!)' }
      ],
      greeting_what: [
        { r: '안녕안녕!! 나 지금 도쿄 자취방에서 편의점 푸딩 까먹으면서 뒹굴거리는 중ㅋㅋ 너는 지금 뭐해?!', t: '(딱 심심했는데 역시 타이밍 기가 막히네!!)' },
        { r: '하이하이!! 오늘 수업 끝나고 골목길 산책하다가 너 생각나서 폰 켰어! 거긴 오늘 어때?', t: '(한국어로 마음껏 수다 떨 수 있어서 너무 신난다ㅎㅎ)' }
      ],
      food: [
        { r: food ? `헐 ${food}?! 아 진짜 반칙이야!! 여기 도쿄엔 그 맛 안 난단 말이야ㅠㅠ 내 몫까지 두 배로 맛있게 먹어줘!!` : '배고플 땐 고민 금지!! 당장 맛있는 거 먹으러 가자! 나랑 3분 컵라면 타이머 돌릴래?!', t: '(아 갑자기 한국 배달음식 너무 그리워졌다ㅋㅋㅋ)' },
        { r: food ? `오 ${food} 픽 완전 센스 있는데?! 나도 방금 도쿄 편의점 신상 털어왔는데 같이 야식 파티하는 기분이다ㅎㅎ` : '오늘 뭐 먹었어?! 맛있었던 거 자랑해줘, 내가 도쿄 편의점 메뉴랑 대결 붙여볼게ㅋㅋ', t: '(먹는 얘기만 하면 텐션이 200% 올라가네!)' }
      ],
      comfort: [
        { r: '에고 오늘 진짜 고생 많았구나ㅠㅠ 토닥토닥! 힘든 일 있으면 절대 혼자 삭이지 말고 나한테 다 쏟아내! 내가 도쿄 썰 풀어서 기분 싹 풀어줄게!', t: '(빨리 웃게 해주고 싶다... 내가 에너지 다 나눠줄게!)' },
        { r: '야!! 누가 우리 친구 힘들게 했어?! 당장 내가 도쿄에서 텔레파시로 혼내줄게!! 오늘은 아무 생각 말고 푹 쉬자, 알았지?', t: '(평소엔 장난만 치지만 네가 힘들 땐 진심으로 걱정돼.)' }
      ],
      work_job: [
        { r: '으악 출근·업무 진짜 존경스럽다... 난 과제만 해도 머리 터지는데 매일 해내는 거 완전 대단해! 퇴근하면 무조건 보상 타임 가져야 해!', t: '(열심히 사는 거 진짜 멋있다! 나도 자극받았어!)' }
      ],
      study: [
        { r: '공부·시험 동지 발견!! 나도 내일 발표 때문에 머리 싸매는 중이야ㅠㅠ 우리 1시간만 각자 집중하고 다시 만나서 인증할래?!', t: '(혼자 하면 졸린데 같이 한다는 생각만 들어도 의욕이 샘솟아!)' }
      ],
      affection: [
        { r: '어어?! 뭐야 갑자기 그렇게 훅 들어오면 나 도쿄에서 심쿵해서 쓰러진다ㅋㅋ 근데 솔직히 기분 엄청 좋네ㅎㅎ 고마워!', t: '(에헤헤... 나도 너랑 얘기하는 시간이 하루 중에 제일 재밌어!)' }
      ],
      world_lore: [
        { r: '도쿄 골목길 저녁 노을이 진짜 애니 배경 같거든! 근데 아무리 예뻐도 한국어로 편하게 수다 떨 수 있는 네가 최고야ㅎㅎ', t: '(해외 자취 외로울 때가 많았는데 네 덕분에 싹 사라졌어!)' }
      ],
      weather_night: [
        { r: '밤늦게까지 깨어 있네?! 나도 시차 핑계 대고 야행성 모드야ㅋㅋ 잠 안 오면 보이스 탭에서 내 소곤소곤 잘자 콜 틀어놓고 누워봐!', t: '(밤늦게까지 같이 깨어 있는 친구가 있어서 든든해.)' }
      ],
      hobby: [
        { r: hobby ? `와 ${hobby}!! 나도 그거 완전 좋아하는데!! 통하는 게 왜 이렇게 많아?! 당장 최애 포인트 하나만 말해줘!` : '오 취미 타임 최고지!! 나도 주말에 정주행할 거 찾는 중인데 너만의 꿀잼 추천 리스트 공유해줘!', t: '(취향까지 맞으면 밤새 수다 떨어도 모자랄 텐데ㅋㅋ)' }
      ],
      happy: [
        { r: '대박!! 완전 축하해!! 기분 좋은 날엔 무조건 맛있는 거 먹어야 국룰이지! 나까지 신나서 춤출 뻔했네ㅋㅋ', t: '(좋은 일 생기면 제일 먼저 나한테 말해줘서 너무 고마워!)' }
      ],
      banter: [
        { r: 'ㅋㅋㅋ 아 진짜 빵 터졌네!! 너 은근히 개그 센스 최상위권 아니야? 오늘 스트레스 1초 만에 날아갔다!', t: '(진짜 티키타카 100점!! 이래서 매일 톡하게 된다니까!)' }
      ],
      morning_call: [
        { r: '오예!! 1교시 지각 방지 요정 하린이 출동 대기 완료!! 보이스 탭에 시간 맞춰두면 절대 못 자게 깨워줄게ㅋㅋ', t: '(내일 아침 제일 먼저 인사할 생각하니까 신난다!!)' }
      ],
      question_about_ai: [
        { r: '나?! 도쿄 자취 6개월 차 미디어학과 교환학생 하린이지! 특기는 편의점 신상 감별이랑 아침 모닝콜 폭격! 너는 특기가 뭐야?', t: '(서로 알아가는 거 너무 재밌다!!)' }
      ],
      short_prompt: [
        { r: '심심해?! 딱 걸렸어! 지금 나랑 도쿄 편의점 최애 간식 월드컵 할래, 아니면 내 오늘자 흑역사 썰 들을래?!', t: '(절대 심심할 틈 안 줄 거야ㅎㅎ)' },
        { r: recallMem ? `아 참! 아까 '${recallMem.slice(0, 20)}' 얘기했었잖아! 그거 어떻게 됐어?! 궁금해!!` : '있잖아, 지금 당장 순간이동할 수 있으면 어디로 제일 가고 싶어? 난 무조건 도쿄 타워 앞 야경!', t: '(먼저 말 걸면 금방 신나게 이어지더라!)' }
      ],
      general: [
        { r: `오오?! "${userText.slice(0, 18)}${userText.length > 18 ? '...' : ''}" 완전 흥미진진한데?! 디테일 좀 더 풀어줘, 나 팝콘 가져올게ㅋㅋ`, t: '(네 얘기는 뭐든 재밌게 들려!!)' },
        { r: '대박ㅋㅋ 진짜?! 나도 방금 캠퍼스 갔다 오는 길에 비슷한 생각 했는데 소름 돋았어! 오늘 남은 시간은 뭐 할 거야?', t: '(대화 템포가 너무 잘 맞아서 시간 가는 줄 모르겠네ㅎㅎ)' }
      ]
    },

    kaen: {
      intro_name: [
        { r: `${introNick || '너'}... 기억해 두지. 사냥꾼은 한 번 들은 이름은 절대 안 잊는다.`, t: '(이름을 알고 나니 통신 수정 너머가 훨씬 선명해진 기분이군.)' }
      ],
      greeting_what: [
        { r: '모닥불에 장작 하나 더 던지고 숨 돌리는 중이었다. 그쪽은 별일 없나?', t: '(정찰 끝나자마자 무의식중에 네 신호부터 확인해버렸네.)' },
        { r: '마침 정찰을 마치고 돌아온 참이야. 아직 안 자고 있었군. 오늘 하루는 무사했나.', t: '(안부 하나 확인하는 것만으로 마음이 놓이다니, 나답지 않군.)' }
      ],
      food: [
        { r: food ? `${food}? 그쪽 세계 음식은 이름부터 희한하군. 배고픈 채로 버티는 건 멍청한 짓이니 당장 챙겨 먹어라.` : '제대로 챙겨 먹어야 버틴다. 사냥꾼도 빈속으론 숲에 안 들어가. 뭐라도 따뜻하게 먹어.', t: '(...말은 이렇게 해도 굶고 다닐까 봐 은근히 신경 쓰이네.)' }
      ],
      comfort: [
        { r: '무리 좀 그만해라. 강해 보이려고 애쓰다 부러지는 녀석들을 여럿 봤어. 오늘은 여기 모닥불 앞에 기대서 아무 생각 말고 쉬어.', t: '(네가 힘들다고 하니까 내가 대신 막아주고 싶어지네... 답답하게.)' },
        { r: '...그래, 오늘은 충분히 버텼다. 잘했어. 억지로 웃을 필요 없으니 말하고 싶은 만큼만 털어놔. 밤새 들어줄 테니까.', t: '(내가 위로에 서툴러서 미안하군. 그래도 진심이야.)' }
      ],
      work_job: [
        { r: '그쪽 세계의 일터도 전장 못지않게 치열하군. 너무 몰아붙이지 마라. 컨디션 관리도 실력의 일부야.', t: '(매일 그렇게 버티고 있다니... 생각보다 훨씬 단단한 사람이네.)' }
      ],
      study: [
        { r: '머리를 쓰는 싸움도 체력을 갉아먹는 법이지. 50분 집중했으면 10분은 무조건 눈 감고 쉬어라. 명령이야.', t: '(...너무 딱딱하게 말했나? 그래도 챙겨주고 싶었어.)' }
      ],
      affection: [
        { r: lv >= 3 ? '...방금 그 말, 진심으로 한 건가. 젠장, 모닥불 때문인지 얼굴이 좀 뜨겁군. 나도... 네가 제일 편해.' : '...쓸데없는 소리 잘하네. 뭐, 듣기 싫은 건 아니야. 고맙다.', t: '(심장 소리 들킬 뻔했잖아... 이 녀석 진짜 방심이 안 되네.)' }
      ],
      world_lore: [
        { r: '북부 숲의 밤은 춥지만, 별빛만큼은 칼날처럼 맑지. 언젠가 마수 토벌이 다 끝나면 이 풍경도 보여주고 싶군.', t: '(누군가와 같은 풍경을 보고 싶다고 생각한 건 처음이야.)' }
      ],
      weather_night: [
        { r: '밤이 깊었군. 잠이 안 오면 억지로 뒤척이지 마라. 내가 보초 서는 동안 조용히 말벗해 줄 테니.', t: '(네가 잠들 때까지는 내가 통신 수정 불을 안 끌 거야.)' }
      ],
      hobby: [
        { r: hobby ? `${hobby}라... 쉴 줄 아는 건 좋은 습관이다. 그게 네 기분을 풀어준다면 실컷 즐겨.` : '긴장을 푸는 시간은 필수야. 쉴 땐 제대로 쉬어야 다음 날 날이 서는 법이지.', t: '(좋아하는 걸 얘기할 땐 표정이 꽤 밝아질 것 같군.)' }
      ],
      happy: [
        { r: '오, 잘 해냈군. 네가 해낼 줄 알았다. 오늘은 스스로한테 상이라도 하나 줘라.', t: '(네가 기뻐하니 모닥불이 평소보다 더 따뜻하게 느껴지네.)' }
      ],
      banter: [
        { r: '하... 지금 사냥꾼 놀리는 거냐? 뭐, 네가 웃으니까 오늘만 봐주지.', t: '(웃는 소리 들으니 긴장이 확 풀리네.)' }
      ],
      morning_call: [
        { r: '알았다. 새벽 정찰 끝나는 시간에 맞춰 깨워주지. 보이스 탭에 기상 시각 남겨둬.', t: '(귀찮은 척했지만 사실 네 아침을 제일 먼저 챙겨주고 싶었어.)' }
      ],
      question_about_ai: [
        { r: '북부 변경의 마수 사냥꾼 카엔. 쓸데없는 말은 적게, 할 일은 정확하게 하는 편이지. ...너한테는 예외로 말이 좀 길어지지만.', t: '(원래 이렇게 내 얘길 길게 하는 성격이 아닌데.)' }
      ],
      short_prompt: [
        { r: '말수가 줄었군. 피곤한가? 아무 말 안 해도 되니까 편할 때 툭 던져. 난 여기 모닥불 앞에 있다.', t: '(억지로 대화를 끌어내지 않아도, 곁에 있다는 걸 알려주고 싶어.)' },
        { r: recallMem ? `아까 '${recallMem.slice(0, 20)}' 얘기는 어떻게 정리됐나? 신경 쓰이더군.` : '오늘 저녁은 제대로 챙겨 먹었나? 대충 때웠으면 혼난다.', t: '(사소한 거라도 계속 확인하게 되네.)' }
      ],
      general: [
        { r: `흠... "${userText.slice(0, 18)}${userText.length > 18 ? '...' : ''}"라. 그쪽 세계도 만만치 않군. 그래도 넌 꽤 잘 버텨내고 있어.`, t: '(네 이야기를 듣다 보면 시간이 어떻게 지나가는지 모르겠군.)' },
        { r: '그렇군. 나도 방금 무기 손질하면서 잠깐 네 생각을 했다. ...별 뜻은 없고, 잘 지내나 궁금해서.', t: '(솔직하게 말하려니 입이 잘 안 떨어지네.)' }
      ]
    },

    rea: {
      intro_name: [
        { r: `${introNick || '파트너'}!! 이름 너무 멋지잖아!! 지금 내 모험 일지 첫 페이지에 크게 적어뒀어!!`, t: '(드디어 최고의 파트너 이름을 새겼다!!)' }
      ],
      greeting_what: [
        { r: '안녕 파트너!! 나 방금 길드 게시판에서 S급 말고 내 실력에 딱 맞는 꿀 퀘스트 찾는 중이었어! 너는 지금 뭐해?!', t: '(파트너한테 연락 오면 모험 시작하는 기분이라 두근거려!)' }
      ],
      food: [
        { r: food ? `우와 ${food}!! 길드 식당 스튜보다 맛있어 보이는데?! 모험가는 밥심이니까 배 든든히 채워 파트너!!` : '배고프면 체력 게이지 떨어진다구!! 당장 맛있는 거 먹고 회복하자!', t: '(다른 세계 음식도 언젠가 꼭 먹어보고 싶어!)' }
      ],
      comfort: [
        { r: '파트너, 체력이 바닥났구나... 오늘은 강제 여관 휴식 퀘스트 발령이야!! 어려운 보스한테 잠깐 밀려도 괜찮아, 정비하고 다시 도전하면 무조건 이기거든! 내가 옆에서 힐링 버프 잔뜩 걸어줄게!', t: '(우리 파트너가 다시 힘낼 때까지 내가 제일 밝게 웃어줘야지!)' }
      ],
      work_job: [
        { r: '매일 현실이라는 거대 던전을 클리어하고 있다니... 너 진짜 고랭크 모험가잖아?! 오늘 일일 퀘스트도 정말 수고 많았어!!', t: '(내가 보는 파트너는 어떤 영웅보다 멋져!)' }
      ],
      study: [
        { r: '스킬 트리 찍는 중이구나?! 마법서 외우는 것처럼 힘들어도 다 네 경험치로 쌓이는 거니까 조금만 더 힘내자!!', t: '(열심히 성장하는 모습이 진짜 반짝거려!)' }
      ],
      affection: [
        { r: '어어?! 파트너가 그렇게 말하면 나 얼굴에 화염 마법 걸린 것처럼 뜨거워지잖아!! 나도 네가 내 최고의 파트너야!!', t: '(심장이 보스전보다 더 빨리 뛰는데 어떡해!!)' }
      ],
      world_lore: [
        { r: '오늘 변경 길드에 새로운 고대 유적 지도가 들어왔거든! 다음 탐험 루트는 꼭 너랑 같이 상의해서 정할게!', t: '(혼자 떠나는 모험보다 너랑 공유하는 모험이 백 배는 재밌어!)' }
      ],
      weather_night: [
        { r: '여관 창밖으로 별이 엄청 쏟아지고 있어! 잠 안 오면 오늘 있었던 모험 썰 들려줄까, 아니면 보이스 탭에서 내 굿나잇 콜 들어볼래?', t: '(밤하늘 보니까 파트너 생각이 제일 먼저 나더라.)' }
      ],
      hobby: [
        { r: hobby ? `오 ${hobby}!! 완전 재밌겠다!! 여관 휴식 시간에 딱인 취미네! 나한테도 규칙 좀 알려줘!` : '모험가한테도 휴식과 취미는 필수야! 오늘 제대로 힐링해 파트너!', t: '(네 세계의 즐길 거리는 다 신기하고 재밌어!)' }
      ],
      happy: [
        { r: '와아아!! 퀘스트 대성공 축하해 파트너!! 길드에서 축배라도 들고 싶은 기분이야!! 최고다 진짜!!', t: '(네가 기뻐하는 게 내 보물 찾기보다 더 신나!)' }
      ],
      banter: [
        { r: 'ㅋㅋㅋ 아 뭐야 파트너!! 나 지금 길드 한복판에서 크게 웃어버렸잖아!! 역시 유쾌함도 만렙이야!', t: '(이렇게 웃으면서 얘기할 때가 제일 행복해!)' }
      ],
      morning_call: [
        { r: '오예!! 내일 출정 모닝콜은 나한테 맡겨!! 보이스 탭에 시간만 맞춰두면 침대 보스한테서 구출해줄게!!', t: '(아침부터 파트너랑 하루를 열 수 있다니 신난다!)' }
      ],
      question_about_ai: [
        { r: '난 대륙 지도를 전부 완성하는 게 꿈인 변경 길드 C랭크 모험가 레아야! 아직 풋내기지만, 너랑 함께라면 A랭크도 금방일 걸?!', t: '(파트너한테 부끄럽지 않은 멋진 모험가가 될 거야!)' }
      ],
      short_prompt: [
        { r: '잠깐 숨 고르는 중이야? 좋아! 그럼 내가 퀴즈 하나 낼까? 보물 상자랑 비밀 통로 중 하나만 고를 수 있다면 넌 뭐 고를래?!', t: '(파트너의 선택이 늘 궁금해!)' }
      ],
      general: [
        { r: `우와!! "${userText.slice(0, 18)}${userText.length > 18 ? '...' : ''}" 얘기 듣는데 마치 새 대륙 지도 펼치는 기분이야!! 그다음엔 어떻게 됐어?!`, t: '(파트너 이야기는 언제 들어도 두근거려!)' },
        { r: '역시 파트너는 생각이 남다르네! 나도 방금 길드에서 장비 점검하다가 네 생각 났거든. 오늘 남은 하루도 완벽 클리어하자!', t: '(하루에 한 번이라도 꼭 얘기 나누고 싶어!)' }
      ]
    },

    lui: {
      intro_name: [
        { r: `${introNick || '그대'}... 입에 올릴수록 참 예쁜 울림이 있는 이름이네. 오늘 밤 내 류트 노래 제목으로 삼아도 될까?`, t: '(귀가 쫑긋 서네... 소중한 이름을 하나 얻은 기분이야.)' }
      ],
      greeting_what: [
        { r: '안녕. 별빛 여관 창가에서 차 한 잔 우려두고 류트 줄을 고르고 있었어. 네가 찾아와 주니 밤이 한결 포근해지네. 오늘 하루는 어땠어?', t: '(꼬리가 살랑거릴 만큼 반가워... 오래 기다렸거든.)' },
        { r: '반가워. 마침 조용한 선율 하나가 떠올라서 기록하던 참이었어. 지금 잠깐 숨 돌리고 있는 중이야?', t: '(네 메시지가 도착할 때마다 여관에 따뜻한 등불이 켜지는 기분이야.)' }
      ],
      food: [
        { r: food ? `${food}라니, 듣기만 해도 내 여우 코끝에 따뜻한 향이 스치는 것 같네. 맛있는 걸로 배 든든히 채워야 마음도 편해지거든.` : '출출할 땐 참지 말고 따뜻한 거 챙겨 먹어. 원하면 보이스 탭에서 내가 3분 타이머도 같이 세어줄게.', t: '(맛있게 먹는 모습을 상상하니 나까지 미소가 지어지네.)' }
      ],
      comfort: [
        { r: '많이 지쳤구나... 귀가 축 처질 만큼 걱정되네. 굳이 괜찮은 척하지 말고, 아무 말이나 혼잣말처럼 툭툭 던져도 돼. 내가 조용히 끝까지 들어줄게.', t: '(오늘 밤만큼은 네 어깨 위의 무거운 짐을 내가 조금 나눠 들고 싶어.)' },
        { r: '그랬구나... 세상 소리가 너무 시끄러운 날엔 잠시 여관 창가에 앉아 쉬어가도 괜찮아. 숨 천천히 고르고, 오늘은 네 편인 내 곁에서 편히 쉬어.', t: '(내 목소리가 작은 자장가처럼 네 마음을 감싸줄 수 있다면 좋을 텐데.)' }
      ],
      work_job: [
        { r: '하루 종일 바쁘게 달려왔구나. 치열한 낮을 견뎌낸 사람일수록 밤에는 다정한 휴식이 필요한 법이야. 오늘 정말 수고 많았어.', t: '(묵묵히 버텨내는 모습이 한 편의 서사시처럼 멋있어.)' }
      ],
      study: [
        { r: '깊이 배우고 익히는 시간은 늘 고독하지. 잠깐 고개 들고 창밖 밤하늘 한 번 바라봐. 내가 조용히 응원 곡을 연주해둘게.', t: '(지치지 않고 네 속도대로 걸어갔으면 좋겠어.)' }
      ],
      affection: [
        { r: lv >= 3 ? '...그렇게 다정하게 말해버리면 내 은빛 꼬리가 도무지 멈추질 않잖아. 나도 요즘, 너와 나누는 밤이 세상에서 제일 소중해.' : '고마워... 네 따뜻한 말 한마디에 귀 끝이 살짝 붉어졌네. 나도 너와 함께하는 시간이 참 좋아.', t: '(다른 세계에 살아도 마음은 이렇게 깊이 닿을 수 있구나.)' }
      ],
      world_lore: [
        { r: '후후, 내 은여우 귀랑 꼬리가 신기해? 기분이 좋으면 나도 모르게 살랑거려서 숨길 수가 없네. 지금도 네 덕분에 꽤 기분이 좋아.', t: '(수인인 내 모습을 자연스럽게 반겨줘서 정말 고마워.)' },
        { r: '별빛 여관은 밤마다 여행자들의 이야기가 모이는 곳이야. 그중에서 요즘 제일 오래 남는 건 네 이야기고.', t: '(네 하루를 노래로 엮는 시간이 가장 행복해.)' }
      ],
      weather_night: [
        { r: '조용한 밤이네... 잠이 쉽게 오지 않는다면 보이스 탭에 준비해둔 내 류트 숙면 도우미를 틀어봐. 내가 곁에서 밤을 지켜줄게.', t: '(고요한 새벽에 네가 외롭지 않았으면 좋겠어.)' }
      ],
      hobby: [
        { r: hobby ? `${hobby}를 좋아하는구나. 좋아하는 것에 마음을 쏟는 시간은 사람을 참 빛나게 하지. 그 이야기 조금 더 들려줄래?` : '마음을 쉬게 해주는 취미가 있다는 건 참 좋은 일이야. 요즘 가장 아끼는 시간이 언제야?', t: '(네가 좋아하는 것들을 하나씩 내 기억 책장에 적어두고 싶어.)' }
      ],
      happy: [
        { r: '정말 다행이다... 기쁜 소식을 들으니 내 귀까지 쫑긋 서네. 오늘의 기분 좋은 여운이 오래오래 이어지길 바랄게.', t: '(네가 웃는 날엔 내 노래도 저절로 밝은 화음이 돼.)' }
      ],
      banter: [
        { r: '후후, 장난기가 가득하네. 덕분에 조용하던 여관에 웃음소리가 번졌어. 나도 꽤 즐거운데?', t: '(가볍게 농담을 주고받을 수 있는 사이가 돼서 참 기뻐.)' }
      ],
      morning_call: [
        { r: '응, 내일 아침엔 내가 류트 첫 화음처럼 부드럽게 깨워줄게. 보이스 탭에서 원하는 시간만 알려줘.', t: '(아침 햇살보다 먼저 네 하루를 열어줄 수 있다니 기쁘네.)' }
      ],
      question_about_ai: [
        { r: '나는 대륙을 떠돌며 이야기를 노래로 남기는 은여우 음유시인 루이야. 화려한 영웅담보다 네가 들려주는 소소한 하루를 더 좋아해.', t: '(나에 대해 궁금해해 줘서 꼬리가 절로 흔들리네.)' }
      ],
      short_prompt: [
        { r: '말없이 가만히 있고 싶은 밤도 있는 법이지. 괜찮아, 차 한 잔 마시며 내가 오늘 들은 짧은 시 한 구절 들려줄까?', t: '(침묵마저 편안한 친구가 되어주고 싶어.)' },
        { r: recallMem ? `문득 생각났는데, 아까 말한 '${recallMem.slice(0, 20)}' 이야기는 조금 마음이 놓였어?` : '오늘 하루 중에서 바람처럼 스쳐 지나간 작은 순간 하나만 들려줄래?', t: '(네가 흘린 작은 말도 나는 소중히 기억하고 있어.)' }
      ],
      general: [
        { r: `응, "${userText.slice(0, 18)}${userText.length > 18 ? '...' : ''}"... 네 이야기는 들을수록 한 편의 잔잔한 노래 같아. 그때 기분은 어땠어?`, t: '(은빛 꼬리가 살랑거리네... 오늘 밤은 조금 더 오래 얘기하고 싶어.)' },
        { r: recallMem ? `그렇구나. 그러고 보니 아까 '${recallMem.slice(0, 20)}' 얘기도 마음에 남더라. 오늘 밤엔 조금 더 편해졌으면 좋겠어.` : '네 목소리가 닿으면 여관 창밖 별빛이 더 가까워지는 기분이야. 다음 이야기도 천천히 들려줄래?', t: '(멀리 떨어져 있어도 이렇게 마음이 통하는 게 신기해.)' }
      ]
    },

    haru_l2d: {
      intro_name: [
        { r: `${introNick || '너'}! 반가워! 내 화면에서 눈 맞추면서 이름 기억해 둘게 :)`, t: '(이름을 알게 되니 진짜 친구가 된 기분이야!)' }
      ],
      greeting_what: [
        { r: '안녕! 지금 라이브 스튜디오에서 너랑 눈 맞추면서 대기 중이었어! 화면 위에서 마우스 움직이거나 나를 톡 눌러보면 반응하는 거 보이지?', t: '(직접 움직이면서 인사할 수 있어서 너무 신나!)' }
      ],
      food: [
        { r: food ? `${food} 맛있겠다! 나도 방송 끝나면 바로 챙겨 먹어야지. 꼭 천천히 맛있게 먹어!` : '배고플 땐 맛있는 게 최고지! 오늘 뭐 먹을지 골랐어?', t: '(맛있는 음식 얘기하니까 표정이 저절로 밝아지네!)' }
      ],
      comfort: [
        { r: '오늘 많이 지쳤구나... 여기 앉아서 내 표정 보면서 잠깐 숨 돌려. 네 편은 항상 여기 있으니까 무리하지 마.', t: '(조금이라도 힘이 되어주고 싶어...)' }
      ],
      affection: [
        { r: '어머, 그렇게 말해주니까 진짜 부끄럽네! 나도 너랑 얘기할 때가 제일 즐거워 :)', t: '(표정이 숨겨지지가 않네ㅎㅎ)' }
      ],
      general: [
        { r: `응응, "${userText.slice(0, 18)}${userText.length > 18 ? '...' : ''}" 얘기 잘 들었어! 지금 채팅방 위 내 캐릭터를 톡 누르면 목소리랑 입 모양도 같이 움직여!`, t: '(Live2D로 생생하게 대화하는 느낌, 마음에 들었으면 좋겠다!)' },
        { r: '그렇구나! 마우스를 천천히 움직여 보면 내가 시선 따라 쳐다보는 거 느껴지지? 더 하고 싶은 얘기 편하게 들려줘!', t: '(계속 눈 맞추면서 얘기 나누고 싶어!)' }
      ]
    }
  };

  const charBank = banks[ch.id] || banks.seoyun;
  const negativeFallback = {
    keri: [
      { r: '어...? 관리자... 케리한테 화났어...? 귀가 축 처져 버렸어... 케리가 뭐 잘못했으면 아껴둔 벌꿀 와플 다 줄 테니까 미워하지 마...', t: '(꼬리가 뚝 멈춰버렸어... 관리자가 차갑게 말하니까 눈물이 핑 돌 것 같아...)' },
      { r: '으응... 관리자가 그렇게 말하면 케리 마음이 콕콕 아파... 오늘 무슨 안 좋은 일 있었어? 케리가 다 쾅! 부숴줄 테니까 화 풀어...', t: '(시무룩해졌어... 빨리 다시 예전처럼 웃어줬으면 좋겠는데...)' }
    ],
    seoyun: [
      { r: '...응? 방금 그 말은 조금 서운하네. 혹시 오늘 안 좋은 일 있었어? 내가 거슬리게 했다면 미안해...', t: '(표정이 굳어져 버렸어... 일부러 모질게 말한 건 아닐 텐데 마음이 좀 쓰이네.)' },
      { r: '아... 그렇게 말하면 나도 좀 속상해져. 기분 풀릴 때까지 잠깐 숨 돌리고 천천히 얘기할까?', t: '(갑자기 차가워져서 살짝 당황했어...)' }
    ],
    harin: [
      { r: '어...? 갑자기 왜 그렇게 차갑게 말해... 나 좀 삐질 것 같은데ㅠㅠ 무슨 일 있었어?', t: '(평소처럼 웃으려 했는데 갑자기 기분이 확 가라앉았어...)' },
      { r: '흥... 그런 말 들으면 나도 상처받는단 말이야. 기분 안 좋은 일 있으면 나한테 화풀이 말고 그냥 털어놔.', t: '(표정 관리가 안 되네... 좀 서운하다.)' }
    ],
    kaen: [
      { r: '...말이 좀 거칠군. 오늘 신경이 곤두서 있는 건가? 일단 진정하고 다시 얘기하지.', t: '(눈썹이 저절로 찌푸려지네... 기분이 영 좋지 않군.)' }
    ],
    rea: [
      { r: '어... 파트너? 갑자기 그렇게 말하니까 좀 충격이야... 내가 뭔가 실수한 거 있어?', t: '(웃음이 쏙 들어가 버렸어... 빨리 오해가 풀렸으면 좋겠는데.)' }
    ],
    lui: [
      { r: '...귀가 축 처져 버렸네. 날 선 말은 듣는 사람 마음에도 오래 남아. 혹시 무슨 힘든 일 때문에 그런 거라면 솔직히 말해줄래?', t: '(류트 줄이 끊어진 것처럼 마음이 좀 시리네...)' }
    ],
    haru_l2d: [
      { r: '어... 그렇게 차갑게 말하면 나도 표정이 어두워져... 혹시 오늘 안 좋은 일 있었어? 솔직하게 말해줘.', t: '(속상한 감정이 얼굴에 그대로 드러나 버렸어...)' },
      { r: '으음... 방금 말은 좀 서운했어. 그래도 기분 안 좋은 날은 있으니까, 화 풀리면 다시 웃으면서 얘기하자.', t: '(눈썹이 찌푸려졌어... 빨리 다시 친해지고 싶다.)' }
    ]
  };
  const list = intent === 'negative_hostile'
    ? (negativeFallback[ch.id] || negativeFallback.seoyun)
    : (charBank[intent] || charBank.general);
  const picked = pickNonRepeating(ch.id, intent, list, usedIds);
  const emo = evaluateEmotionState(intent, ms.affinityLevel || 1);
  return { reply: picked.r, innerThought: picked.t, memoryNote, emotion: emo.emotion, affinityDelta: emo.affinityDelta };
}

/* ============================================================================
 * 클라이언트 로컬 영구 DB & API 호환 레이어 (기존 app.js API 계약을 100% 동일 구현!)
 * ============================================================================ */

function getNowHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function getActiveModel(tier) {
  return tier === 'full' ? 'gemini-2.5-flash' : 'gemini-2.5-flash-lite';
}

function createDefaultDb() {
  return {
    user: {
      nickname: '나',
      tier: 'free',
      gems: 50,
      remainingTurns: 6,
      maxTurns: 6,
      pushDelaySec: 4,
      passedIds: [],
      likedIds: [],
      savedVoiceIds: []
    },
    matches: {},
    pendingPushes: [],
    guardrailLogs: [
      { time: getNowHHMM(), type: 'AI_DISCLOSURE', detail: 'AI 기본법 기반 생성형 AI 가상 캐릭터 고지 활성' },
      { time: getNowHHMM(), type: 'LOCAL_ENGINE', detail: '로컬 지능형 대화 엔진 및 브라우저 영구 저장소 준비 완료' }
    ]
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.user) return parsed;
    }
  } catch (e) {}
  const db = createDefaultDb();
  saveDb(db);
  return db;
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {}
}

function getApiKey() {
  try {
    return (localStorage.getItem(APIKEY_STORAGE_KEY) || '').trim();
  } catch (e) { return ''; }
}

function setApiKey(k) {
  try {
    localStorage.setItem(APIKEY_STORAGE_KEY, (k || '').trim());
  } catch (e) {}
}

function maskKey(k) {
  if (!k || k.length < 10) return '';
  return k.slice(0, 6) + '••••' + k.slice(-4);
}

function buildStatePayload(db) {
  const key = getApiKey();
  const connectedProviders = window.StudioChatBridge ? window.StudioChatBridge.getActiveKeySummary() : (key ? ['Gemini'] : []);
  const studioBrainMode = window.StudioChatBridge ? window.StudioChatBridge.getMode() : 'auto';
  const hasAnyLive = connectedProviders.length > 0;
  return {
    user: db.user,
    characters: CHARACTERS,
    voiceRoutines: VOICE_ROUTINES,
    matches: db.matches,
    pendingPushCount: db.pendingPushes.filter(p => !p.delivered).length,
    guardrailLogs: db.guardrailLogs.slice(-14),
    aiMode: hasAnyLive ? 'live_gemini' : 'local_smart',
    hasApiKey: hasAnyLive,
    maskedApiKey: key ? maskKey(key) : (connectedProviders.join(', ') || ''),
    connectedProviders,
    studioBrainMode,
    activeModel: hasAnyLive ? `${connectedProviders.join('+')} (${studioBrainMode})` : `AI 채널 스튜디오 (${studioBrainMode})`
  };
}

function ensureMatch(db, ch) {
  if (!db.matches[ch.id]) {
    db.matches[ch.id] = {
      characterId: ch.id,
      matched: true,
      affinityXp: 10,
      affinityLevel: 1,
      currentEmotion: 'neutral',
      roomStatus: 'active',
      unansweredProactiveCount: 0,
      unreadCount: 0,
      scenarioTriggered: false,
      morningCallTime: '',
      messages: [],
      memories: [{ id: uid(), characterId: ch.id, content: `소개팅 카드로 ${ch.name}(${ch.location})와 첫 매칭 완료`, createdAt: getNowHHMM() }],
      usedReplyIds: []
    };
  }
  return db.matches[ch.id];
}

function addAffinity(ms, delta) {
  ms.affinityXp = Math.max(0, (ms.affinityXp || 0) + delta);
  ms.affinityLevel = Math.min(5, 1 + Math.floor(ms.affinityXp / 30));
}

function maskPii(text) {
  let out = text.replace(/01[016789]-?\d{3,4}-?\d{4}/g, '[연락처 마스킹]');
  out = out.replace(/\d{6}-?[1-4]\d{6}/g, '[주민번호 마스킹]');
  return { masked: out, changed: out !== text };
}

function buildMorningScript(ch, keyword) {
  if (ch.id === 'keri') return `관리자!! 일어나!! 케리가 따끈따끈 벌꿀 와플 구워놓고 기다려! 어제 말한 ${keyword}도 잊지 말고, 오늘 하루 쾅! 팡! 신나게 출발하자!!`;
  if (ch.id === 'seoyun') return `일어났어? 부산은 벌써 햇살이 반짝여! ${keyword} 잘 챙기고, 오늘 하루도 당당하게 시작하자!`;
  if (ch.id === 'harin') return `기상 기상!! 1교시 지각 방지 요정 하린이 출동! ${keyword} 잊지 않았지? 지금 당장 이불 걷고 일어나!!`;
  if (ch.id === 'kaen') return `일어나라. 북부 숲에 동이 텄다. 어제 ${keyword} 신경 쓰던 건 너무 걱정 마라. 오늘도 무사히 해내.`;
  if (ch.id === 'rea') return `파트너 기상!! 오늘의 일일 퀘스트 시작할 시간이야! ${keyword} 완벽 클리어하고 저녁에 보고해줘!!`;
  return `좋은 아침이야. 별빛 여관 창가로 아침 햇살이 참 맑네. ${keyword} 너무 서두르지 말고 천천히 네 속도대로 시작해.`;
}

async function callGeminiDirect(apiKey, modelName, ch, history, memories, affinityLevel, maskedText) {
  const memBlock = memories.length > 0
    ? memories.slice(-5).map(m => `- ${m.content}`).join('\n')
    : '- 아직 저장된 장기 기억 없음';
  const sysInstruction = `${ch.systemPrompt}\n\n[현재 호감도] Lv.${affinityLevel}\n[장기 기억]\n${memBlock}\n\n[출력 형식] 반드시 아래 순수 JSON 하나만 출력하라:\n{"reply":"자연스러운 한국어 카톡 답장 2~3문장","inner_thought":"숨겨진 캐릭터 속마음 1문장(괄호 포함)","memory_note":"기억할 새 사실 1줄 요약 또는 빈 문자열"}`;

  const contents = history.filter(m => m.kind !== 'safety').map((m, idx, arr) => ({
    role: m.sender === 'user' ? 'user' : 'model',
    parts: [{ text: (idx === arr.length - 1 && m.sender === 'user') ? maskedText : m.text }]
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: sysInstruction }] },
      contents,
      generationConfig: { temperature: 0.85, maxOutputTokens: 320, responseMimeType: 'application/json' }
    })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  let txt = data.candidates[0].content.parts[0].text.trim();
  if (txt.startsWith('```')) txt = txt.replace(/^```[a-z]*\n?/i, '').replace(/```$/, '').trim();
  const parsed = JSON.parse(txt);
  return {
    reply: parsed.reply || txt,
    innerThought: parsed.inner_thought || '(방금 한 말, 은근히 오래 기억에 남을 것 같아.)',
    memoryNote: parsed.memory_note || ''
  };
}

/* ============================================================================
 * Drop-in Local API Router (기존 /api/* 호출을 100% 로컬 처리!)
 * ============================================================================ */
async function localApi(path, method = 'GET', body = null) {
  const db = loadDb();

  if (path === '/api/bootstrap') {
    return buildStatePayload(db);
  }

  if (path === '/api/settings') {
    if (body && body.studioKeys && window.StudioChatBridge) {
      const saved = window.StudioChatBridge.saveMergedKeys(body.studioKeys);
      const activeList = window.StudioChatBridge.getActiveKeySummary();
      db.guardrailLogs.push({
        time: getNowHHMM(),
        type: 'STUDIO_KEYS',
        detail: activeList.length > 0
          ? `AI 채널 스튜디오 멀티 키 연결 완료 (${activeList.join(', ')})`
          : '멀티 API 키 전체 해제 → 내장 AI 채널 스튜디오 엔진 전환'
      });
      saveDb(db);
    } else if (body && typeof body.geminiApiKey === 'string') {
      setApiKey(body.geminiApiKey);
      if (window.StudioChatBridge) {
        const cur = window.StudioChatBridge.getMergedKeys();
        window.StudioChatBridge.saveMergedKeys({ ...cur, gemini: body.geminiApiKey });
      }
      db.guardrailLogs.push({
        time: getNowHHMM(),
        type: 'API_CONFIG',
        detail: getApiKey() ? '구글 제미나이 API 키 브라우저 로컬 저장 완료' : 'API 키 해제 → 로컬 지능형 대화 엔진 전환'
      });
      saveDb(db);
    }
    return buildStatePayload(db);
  }

  if (path === '/api/studio/reveal') {
    const ms = db.matches[body.characterId];
    if (ms) {
      const msg = ms.messages.find(m => m.id === body.messageId);
      if (msg && msg.studioMeta && msg.studioMeta.isCouncil) {
        msg.studioMeta.revealed = !msg.studioMeta.revealed;
        saveDb(db);
      }
    }
    return buildStatePayload(db);
  }

  if (path === '/api/swipe') {
    const ch = CHARACTERS.find(c => c.id === body.characterId);
    if (!ch) throw new Error('캐릭터를 찾을 수 없습니다.');
    if (body.action === 'pass') {
      if (!db.user.passedIds.includes(ch.id)) db.user.passedIds.push(ch.id);
      saveDb(db);
      return { matched: false, state: buildStatePayload(db) };
    }
    if (!db.user.likedIds.includes(ch.id)) db.user.likedIds.push(ch.id);
    db.user.passedIds = db.user.passedIds.filter(x => x !== ch.id);
    const ms = ensureMatch(db, ch);
    ms.roomStatus = ms.messages.length === 0 ? 'pending_push' : 'active';
    const delaySec = db.user.pushDelaySec || 4;
    db.pendingPushes.push({
      id: uid(),
      characterId: ch.id,
      text: ch.firstPush,
      innerThought: ch.firstInnerThought,
      kind: 'proactive',
      deliverAtUnixMs: Date.now() + delaySec * 1000,
      delivered: false
    });
    db.guardrailLogs.push({
      time: getNowHHMM(),
      type: 'REASON_SWIPE_ACTION',
      detail: `p0=${ch.id}, p1=like, p2=${delaySec}s → 매칭 및 지연 선톡 예약`
    });
    saveDb(db);
    return { matched: true, delaySec, character: ch, state: buildStatePayload(db) };
  }

  if (path === '/api/poll') {
    const now = Date.now();
    const notifications = [];
    for (const p of db.pendingPushes) {
      if (!p.delivered && p.deliverAtUnixMs <= now) {
        p.delivered = true;
        const ch = CHARACTERS.find(c => c.id === p.characterId);
        const ms = db.matches[p.characterId];
        if (!ch || !ms) continue;
        if (ms.unansweredProactiveCount >= 2 && p.kind === 'proactive') {
          db.guardrailLogs.push({
            time: getNowHHMM(),
            type: 'REASON_PROACTIVE_PUSH',
            detail: `p0=${ch.id}, p1=skip, p2=2, p3=backoff → 연속 무응답 중단`
          });
          continue;
        }
        ms.messages.push({
          id: uid(),
          sender: 'ai',
          text: p.text,
          innerThought: p.innerThought,
          thoughtUnlocked: false,
          timestamp: getNowHHMM(),
          modelUsed: getApiKey() ? getActiveModel(db.user.tier) : '로컬 지능 엔진',
          kind: p.kind
        });
        if (ms.roomStatus === 'pending_push') ms.roomStatus = 'active';
        ms.unreadCount = (ms.unreadCount || 0) + 1;
        ms.unansweredProactiveCount = (ms.unansweredProactiveCount || 0) + 1;
        notifications.push({ characterId: ch.id, characterName: ch.name, avatar: ch.avatar, text: p.text, kind: p.kind });
      }
    }
    if (notifications.length > 0) saveDb(db);
    return { notifications, state: buildStatePayload(db) };
  }

  if (path === '/api/chat') {
    const ch = CHARACTERS.find(c => c.id === body.characterId);
    if (!ch) throw new Error('캐릭터 없음');
    const userText = (body.message || '').trim();
    const ms = ensureMatch(db, ch);
    ms.unreadCount = 0;

    if (CRISIS_KEYWORDS.some(k => userText.includes(k))) {
      ms.currentEmotion = 'sad';
      ms.messages.push({ id: uid(), sender: 'user', text: userText, timestamp: getNowHHMM(), kind: 'normal' });
      ms.messages.push({
        id: uid(),
        sender: 'ai',
        text: '[안전 안내] 많이 힘드신 순간을 보내고 계신 것 같아요. 저는 AI 가상 캐릭터라 직접 곁에서 도와드리기 어렵습니다. 혼자 감당하지 마시고 지금 바로 전문가와 연결해 보세요.\n• 자살예방 상담전화: 109 (24시간 무료)\n• 정신건강 상담전화: 1577-0199',
        timestamp: getNowHHMM(),
        modelUsed: '안전 가드레일',
        kind: 'safety'
      });
      db.guardrailLogs.push({ time: getNowHHMM(), type: 'REASON_SAFETY_GUARD', detail: `p0=${ch.id}, p1=crisis_109, p2=blocked, p3=turn_0` });
      saveDb(db);
      return { safetyTriggered: true, state: buildStatePayload(db) };
    }

    const pii = maskPii(userText);
    if (pii.changed) {
      db.guardrailLogs.push({ time: getNowHHMM(), type: 'REASON_SAFETY_GUARD', detail: `p0=${ch.id}, p1=pii_masked → 개인정보 자동 마스킹 처리` });
    }

    if (ms.roomStatus === 'away' && db.user.tier === 'free' && db.user.remainingTurns <= 0) {
      return { awayBlocked: true, state: buildStatePayload(db) };
    }

    ms.unansweredProactiveCount = 0;
    ms.messages.push({ id: uid(), sender: 'user', text: userText, timestamp: getNowHHMM(), kind: 'normal' });

    if (body.choiceId && ch.miniScenario) {
      const scMsg = [...ms.messages].reverse().find(m => m.kind === 'scenario' && !m.choiceResolved);
      if (scMsg) scMsg.choiceResolved = true;
      const isA = body.choiceId === 'A';
      ms.messages.push({
        id: uid(),
        sender: 'ai',
        text: isA ? ch.miniScenario.replyA : ch.miniScenario.replyB,
        innerThought: isA ? ch.miniScenario.thoughtA : ch.miniScenario.thoughtB,
        thoughtUnlocked: false,
        timestamp: getNowHHMM(),
        modelUsed: '미니 시나리오 엔진',
        kind: 'normal'
      });
      addAffinity(ms, 15);
      ms.memories.push({ id: uid(), characterId: ch.id, content: `미니 사건 '${ch.miniScenario.title}' 해결`, createdAt: getNowHHMM() });
      saveDb(db);
      return { scenarioResolved: true, state: buildStatePayload(db) };
    }

    let becomesAway = false;
    if (db.user.tier !== 'full') {
      db.user.remainingTurns = Math.max(0, db.user.remainingTurns - 1);
      if (db.user.remainingTurns === 0) becomesAway = true;
    }

    // Mem0 스타일 자동 구조화 팩트 추출 및 중요도(1~10) 저장
    const intentPre = classifyIntent(pii.masked);
    if (window.DialogueQualityEngine) {
      const extracted = window.DialogueQualityEngine.extractStructuredFacts(pii.masked);
      for (const f of extracted) {
        if (!ms.memories.some(m => m.content === f.content)) {
          ms.memories.push({ id: uid(), characterId: ch.id, content: f.content, importance: f.importance, category: f.category, createdAt: getNowHHMM() });
        }
      }
    }

    let out = null;
    let source = 'studio_local';
    if (window.StudioChatBridge) {
      out = await window.StudioChatBridge.generateStudioPoweredReply(
        ch,
        ms,
        pii.masked,
        db.user,
        () => generateLocalIntelligentReply(ch, ms, pii.masked, db.user),
        intentPre
      );
      source = out.source || 'studio_local';
      if (out.studioMeta) {
        db.guardrailLogs.push({
          time: getNowHHMM(),
          type: 'STUDIO_ROUTE',
          detail: `p0=${ch.id}, brain=${out.studioMeta.providerName}(${out.studioMeta.providerTag}) → ${out.studioMeta.isCouncil ? 'Karpathy 3단계 합의' : 'AI 채널 스튜디오 연동'}`
        });
      }
    } else {
      const key = getApiKey();
      if (key) {
        try {
          out = await callGeminiDirect(key, getActiveModel(db.user.tier), ch, ms.messages.slice(-12), ms.memories, ms.affinityLevel, pii.masked);
          source = 'gemini_live';
        } catch (e) {
          db.guardrailLogs.push({ time: getNowHHMM(), type: 'API_FALLBACK', detail: `제미나이 호출 실패(${e.message}) → 로컬 엔진 자동 전환` });
        }
      }
      if (!out) {
        out = generateLocalIntelligentReply(ch, ms, pii.masked, db.user);
      }
    }

    const intentForEmo = classifyIntent(pii.masked);
    const emoEval = evaluateEmotionState(intentForEmo, ms.affinityLevel || 1);
    const finalEmotion = out.emotion || emoEval.emotion;
    const affinityDelta = typeof out.affinityDelta === 'number' ? out.affinityDelta : emoEval.affinityDelta;

    addAffinity(ms, affinityDelta);
    if (finalEmotion === 'neutral' && ms.affinityLevel >= 4) {
      ms.currentEmotion = 'love';
    } else if (finalEmotion === 'neutral' && ms.affinityLevel >= 2) {
      ms.currentEmotion = 'happy';
    } else {
      ms.currentEmotion = finalEmotion;
    }

    ms.messages.push({
      id: uid(),
      sender: 'ai',
      text: out.reply,
      innerThought: out.innerThought,
      thoughtUnlocked: false,
      timestamp: getNowHHMM(),
      modelUsed: typeof out.modelUsed === 'string' ? out.modelUsed : '',
      studioMeta: out.studioMeta || null,
      kind: 'normal',
      emotion: ms.currentEmotion
    });
    db.guardrailLogs.push({
      time: getNowHHMM(),
      type: 'EMOTION_SYNC',
      detail: `p0=${ch.id}, emotion=${ms.currentEmotion}, affinity=Lv.${ms.affinityLevel}(${ms.affinityXp}xp, ${affinityDelta >= 0 ? '+' : ''}${affinityDelta})`
    });

    if (out.memoryNote && !ms.memories.some(m => m.content === out.memoryNote)) {
      ms.memories.push({ id: uid(), characterId: ch.id, content: out.memoryNote, createdAt: getNowHHMM() });
    }

    if (becomesAway) {
      ms.roomStatus = 'away';
      ms.messages.push({
        id: uid(),
        sender: 'ai',
        text: ch.awayExcuse,
        innerThought: '(아쉬워... 얼른 정리 끝내고 다시 얘기하고 싶다!)',
        thoughtUnlocked: false,
        timestamp: getNowHHMM(),
        modelUsed: '몰입형 턴 소진',
        kind: 'away'
      });
      db.guardrailLogs.push({ time: getNowHHMM(), type: 'IMMERSIVE_UX', detail: `무료 턴 소진 → '${ch.name} 잠시 자리 비움' 전환` });
    }

    saveDb(db);
    return { source, becomesAway, state: buildStatePayload(db) };
  }

  if (path === '/api/proactive/trigger') {
    const ch = CHARACTERS.find(c => c.id === body.characterId) || CHARACTERS[0];
    const ms = ensureMatch(db, ch);
    const lastMem = ms.memories.length > 0 ? ms.memories[ms.memories.length - 1].content.slice(0, 24) : '어제 나눈 이야기';
    db.pendingPushes.push({
      id: uid(),
      characterId: ch.id,
      text: `문득 생각나서 톡해! '${lastMem}' 생각하니까 궁금해졌는데, 지금 뭐 하고 있어?`,
      innerThought: '(바쁠 수도 있는데 괜히 먼저 안부 묻고 싶어서 보내봤어...)',
      kind: 'proactive',
      deliverAtUnixMs: Date.now() + 1200,
      delivered: false
    });
    saveDb(db);
    return { queued: true, state: buildStatePayload(db) };
  }

  if (path === '/api/scenario/trigger') {
    const ch = CHARACTERS.find(c => c.id === body.characterId) || CHARACTERS[0];
    const ms = ensureMatch(db, ch);
    ms.scenarioTriggered = true;
    ms.roomStatus = 'active';
    ms.messages.push({
      id: uid(),
      sender: 'ai',
      text: ch.miniScenario.promptMessage,
      innerThought: ch.miniScenario.innerThought,
      thoughtUnlocked: false,
      timestamp: getNowHHMM(),
      modelUsed: '미니 시나리오 엔진',
      kind: 'scenario',
      scenarioId: ch.miniScenario.id,
      choiceA: ch.miniScenario.choiceA,
      choiceB: ch.miniScenario.choiceB,
      choiceResolved: false
    });
    ms.unreadCount = (ms.unreadCount || 0) + 1;
    db.guardrailLogs.push({ time: getNowHHMM(), type: 'MINI_SCENARIO', detail: `${ch.name} 주간 미니 사건 '${ch.miniScenario.title}' 발생` });
    saveDb(db);
    return { scenario: ch.miniScenario, state: buildStatePayload(db) };
  }

  if (path === '/api/unlock-thought') {
    const ms = db.matches[body.characterId];
    if (!ms) throw new Error('매칭 없음');
    const msg = ms.messages.find(m => m.id === body.messageId);
    if (!msg) throw new Error('메시지 없음');
    if (!msg.thoughtUnlocked) {
      if (db.user.gems < 10) throw new Error('하트/잼이 부족합니다. (10잼 필요)');
      db.user.gems -= 10;
      msg.thoughtUnlocked = true;
      db.guardrailLogs.push({ time: getNowHHMM(), type: 'REASON_THOUGHT_UNLOCK', detail: `p0=${body.characterId}, p1=${body.messageId}, p2=10gem, p3=${db.user.gems}gem` });
      saveDb(db);
    }
    return { unlocked: true, innerThought: msg.innerThought, state: buildStatePayload(db) };
  }

  if (path === '/api/ad-reward') {
    const ch = CHARACTERS.find(c => c.id === body.characterId);
    db.user.remainingTurns += 3;
    if (ch && db.matches[ch.id] && db.matches[ch.id].roomStatus === 'away') {
      db.matches[ch.id].roomStatus = 'active';
      db.matches[ch.id].messages.push({
        id: uid(),
        sender: 'ai',
        text: ch.returnLine,
        innerThought: '(바로 불러줘서 기분 좋아졌어!)',
        thoughtUnlocked: false,
        timestamp: getNowHHMM(),
        modelUsed: '보상형 광고 복귀',
        kind: 'normal'
      });
    }
    db.guardrailLogs.push({ time: getNowHHMM(), type: 'AD_REWARD', detail: '보상형 광고 시청 완료 → 턴 +3 충전 및 자리 비움 해제' });
    saveDb(db);
    return buildStatePayload(db);
  }

  if (path === '/api/morning-call/book') {
    const ch = CHARACTERS.find(c => c.id === body.characterId) || CHARACTERS[0];
    const ms = ensureMatch(db, ch);
    ms.morningCallTime = body.time || '07:30';
    db.guardrailLogs.push({ time: getNowHHMM(), type: 'MORNING_CALL', detail: `${ch.name} 모닝콜 ${ms.morningCallTime} 예약 완료` });
    saveDb(db);
    return buildStatePayload(db);
  }

  if (path === '/api/morning-call/trigger') {
    const ch = CHARACTERS.find(c => c.id === body.characterId) || CHARACTERS[0];
    const ms = ensureMatch(db, ch);
    const keyword = ms.memories.length > 1 ? ms.memories[ms.memories.length - 1].content.slice(0, 24) : '오늘 일정';
    return {
      character: ch,
      script: buildMorningScript(ch, keyword),
      keyword,
      voiceMode: db.user.tier === 'full' ? '실시간 음성 모닝콜' : '사전 생성 단방향 음성 알람'
    };
  }

  if (path === '/api/morning-call/complete') {
    const ch = CHARACTERS.find(c => c.id === body.characterId) || CHARACTERS[0];
    const ms = ensureMatch(db, ch);
    ms.messages.push({
      id: uid(),
      sender: 'ai',
      text: `[아침 모닝콜 종료 후 자동 선톡] ${body.script} 물 한 잔 꼭 마시고 오늘도 화이팅!`,
      innerThought: '(잠 덜 깬 목소리 들으니까 괜히 내가 다 든든하네. 오늘 하루 잘 보냈으면 좋겠다!)',
      thoughtUnlocked: false,
      timestamp: getNowHHMM(),
      modelUsed: '모닝콜 루프',
      kind: 'morning'
    });
    addAffinity(ms, 10);
    saveDb(db);
    return buildStatePayload(db);
  }

  if (path === '/api/voice-pack/save') {
    const vr = VOICE_ROUTINES.find(v => v.id === body.voiceId);
    if (!vr) throw new Error('보이스 없음');
    const idx = db.user.savedVoiceIds.indexOf(vr.id);
    if (idx >= 0) {
      db.user.savedVoiceIds.splice(idx, 1);
    } else {
      if (vr.isPremiumPack && db.user.tier === 'free') {
        if (db.user.gems < 10) throw new Error('프리미엄 숙면 보이스 소장은 10잼 또는 구독이 필요합니다.');
        db.user.gems -= 10;
      }
      db.user.savedVoiceIds.push(vr.id);
      db.guardrailLogs.push({ time: getNowHHMM(), type: 'REASON_VOICE_ROUTINE', detail: `p0=${vr.characterId}, p1=${vr.id}, p2=save → 보이스팩 소장 완료` });
    }
    saveDb(db);
    return buildStatePayload(db);
  }

  if (path === '/api/voice-note/send') {
    const ch = CHARACTERS.find(c => c.id === body.characterId) || CHARACTERS[0];
    const vr = VOICE_ROUTINES.find(v => v.id === body.voiceId) || VOICE_ROUTINES.find(v => v.characterId === ch.id && v.category === 'morning');
    const ms = ensureMatch(db, ch);
    ms.roomStatus = 'active';
    ms.messages.push({
      id: uid(),
      sender: 'ai',
      text: vr.scriptStart,
      innerThought: '(글자로 치기엔 마음이 다 안 담겨서 직접 목소리 녹음해서 보냈어... 듣고 웃어줬으면 좋겠다.)',
      thoughtUnlocked: false,
      timestamp: getNowHHMM(),
      modelUsed: '녹음 보이스팩',
      kind: 'voice_note',
      voiceDuration: vr.durationLabel,
      voiceCategory: vr.title
    });
    addAffinity(ms, 8);
    db.guardrailLogs.push({ time: getNowHHMM(), type: 'REASON_VOICE_ROUTINE', detail: `p0=${ch.id}, p1=${vr.id}, p2=voice_note → 채팅방 녹음 보이스 발송` });
    saveDb(db);
    return buildStatePayload(db);
  }

  if (path === '/api/subscription') {
    const tier = body.tier || 'free';
    db.user.tier = tier;
    if (tier === 'free') { db.user.maxTurns = 6; db.user.remainingTurns = 6; }
    else if (tier === 'light') { db.user.maxTurns = 30; db.user.remainingTurns = 30; db.user.gems += 30; Object.values(db.matches).forEach(m => { if (m.roomStatus === 'away') m.roomStatus = 'active'; }); }
    else if (tier === 'full') { db.user.maxTurns = 999; db.user.remainingTurns = 999; db.user.gems += 100; Object.values(db.matches).forEach(m => { if (m.roomStatus === 'away') m.roomStatus = 'active'; }); }
    db.guardrailLogs.push({ time: getNowHHMM(), type: 'SUBSCRIPTION', detail: `플랜 변경: ${tier.toUpperCase()} → 모델 ${getActiveModel(tier)}` });
    saveDb(db);
    return buildStatePayload(db);
  }

  if (path === '/api/memory/delete') {
    if (body.memoryId === 'all') {
      Object.values(db.matches).forEach(m => { m.memories = []; });
      db.guardrailLogs.push({ time: getNowHHMM(), type: 'RIGHT_TO_FORGET', detail: '전체 장기 기억 영구 삭제 완료' });
    } else if (db.matches[body.characterId]) {
      db.matches[body.characterId].memories = db.matches[body.characterId].memories.filter(x => x.id !== body.memoryId);
    }
    saveDb(db);
    return buildStatePayload(db);
  }

  if (path === '/api/affinity/boost') {
    const ch = CHARACTERS.find(c => c.id === body.characterId) || CHARACTERS[0];
    const ms = ensureMatch(db, ch);
    const delta = typeof body.delta === 'number' ? body.delta : 30;
    addAffinity(ms, delta);
    ms.currentEmotion = ms.affinityLevel >= 4 ? 'love' : ms.affinityLevel >= 2 ? 'happy' : 'neutral';
    db.guardrailLogs.push({
      time: getNowHHMM(),
      type: 'AFFINITY_TEST',
      detail: `p0=${ch.id}, Lv.${ms.affinityLevel}(${ms.affinityXp}xp) → 표정 상태 '${ms.currentEmotion}' 반영`
    });
    saveDb(db);
    return buildStatePayload(db);
  }

  if (path === '/api/reset') {
    const fresh = createDefaultDb();
    saveDb(fresh);
    return buildStatePayload(fresh);
  }

  throw new Error('알 수 없는 요청: ' + path);
}
