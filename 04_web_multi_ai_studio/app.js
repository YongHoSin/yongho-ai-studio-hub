/* ============================================================================
 * AI 채널 스튜디오 — 메인 UI 컨트롤러 (자율 릴레이 상호 토론 + 3사 비교 + 자동 라우팅)
 * ============================================================================ */

const HISTORY_KEY = 'multi_ai_visual_hub_history_v3';

const CHANNEL_INFO = {
  council: {
    badge: '🏛️',
    bg: 'linear-gradient(135deg, #F59E0B, #7C3AED)',
    title: 'LLM 위원회 (Karpathy 3단계 + 악마의 대변인)',
    desc: '1단계 독립 의견 → 2단계 익명 A/B/C 상호 채점 & 아첨 금지 반론 → 3단계 의장 최종 종합 및 합의·충돌 매트릭스!'
  },
  relay: {
    badge: '🔄',
    bg: 'linear-gradient(135deg, #10A37F, #3B82F6 52%, #D97757)',
    title: 'AI 자율 릴레이 토론 채널',
    desc: '제안자 → 악마의 대변인(반론) → 통합 조정자 순서로 서로 바통 질문을 던지며 합의안을 도출합니다.'
  },
  auto: {
    badge: '⚡',
    bg: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
    title: '스마트 자동 추천 채널',
    desc: '질문을 분석해 실행·기획은 ChatGPT, 비교·분석은 Gemini, 스토리·글쓰기는 Claude가 자동 배정됩니다.'
  },
  arena: {
    badge: '⚔️',
    bg: 'linear-gradient(135deg, #EC4899, #F59E0B)',
    title: '3대 AI 동시 비교 채널',
    desc: '하나의 질문에 ChatGPT · Gemini · Claude 3개 AI가 각자의 비주얼 카드로 동시에 답변합니다.'
  },
  chatgpt: {
    badge: 'G',
    bg: 'linear-gradient(135deg, #10A37F, #059669)',
    title: 'ChatGPT 실행 · 기획 채널',
    desc: '단계별 로드맵, 클릭형 체크리스트, 바로 쓰는 실행 템플릿 카드에 특화되어 있습니다.'
  },
  gemini: {
    badge: '✦',
    bg: 'linear-gradient(135deg, #3B82F6, #7C3AED)',
    title: 'Gemini 데이터 · 리서치 채널',
    desc: '핵심 지표(KPI), 한눈에 보는 비교표, 시각적 막대 차트로 정보를 구조화합니다.'
  },
  claude: {
    badge: 'A',
    bg: 'linear-gradient(135deg, #D97757, #B45309)',
    title: 'Claude 스토리 · 심층 코칭 채널',
    desc: '사고 흐름 요약, 핵심 통찰 인용구, 강점·주의점 분석, 감성 문장 퇴고에 특화되어 있습니다.'
  }
};

let activeChannel = 'council';
let busy = false;
let stopRelayRequested = false;
let historyByChannel = { council: [], relay: [], auto: [], arena: [], chatgpt: [], gemini: [], claude: [] };

function loadHistory() {
  try {
    const raw = JSON.parse(localStorage.getItem(HISTORY_KEY) || '{}');
    historyByChannel = { council: [], relay: [], auto: [], arena: [], chatgpt: [], gemini: [], claude: [], ...raw };
  } catch (e) {}
}
function saveHistory() {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(historyByChannel)); } catch (e) {}
}

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escapeAttr(s) {
  return String(s || '').replace(/'/g, "\\'").replace(/"/g, '&quot;').replace(/\n/g, ' ');
}

function showToast(msg) {
  const el = document.getElementById('toastEl');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2400);
}

function toggleSidebar(open) {
  const sb = document.getElementById('sidebar');
  if (sb) sb.classList.toggle('open', open);
}

function selectChannel(ch) {
  activeChannel = ch;
  toggleSidebar(false);
  document.querySelectorAll('.ch-btn').forEach(b => b.classList.toggle('active', b.dataset.channel === ch));
  const pCouncil = document.getElementById('pillCouncil');
  const pRelay = document.getElementById('pillRelay');
  const pAuto = document.getElementById('pillAuto');
  const pArena = document.getElementById('pillArena');
  if (pCouncil) pCouncil.classList.toggle('active', ch === 'council');
  if (pRelay) pRelay.classList.toggle('active', ch === 'relay');
  if (pAuto) pAuto.classList.toggle('active', ch === 'auto');
  if (pArena) pArena.classList.toggle('active', ch === 'arena');

  const info = CHANNEL_INFO[ch] || CHANNEL_INFO.council;
  const badge = document.getElementById('headerBadge');
  badge.textContent = info.badge;
  badge.style.background = info.bg;
  document.getElementById('headerTitle').textContent = info.title;
  document.getElementById('headerDesc').textContent = info.desc;

  renderFeed();
}

function renderApiStatus() {
  const keys = window.MultiAiEngine.loadKeys();
  const activeNames = [];
  if (keys.gemini) activeNames.push('Gemini');
  if (keys.openai) activeNames.push('OpenAI');
  if (keys.claude) activeNames.push('Claude');
  if (keys.openrouter) activeNames.push('OpenRouter');

  const dot = document.getElementById('apiLiveDot');
  const label = document.getElementById('apiLiveLabel');
  const sub = document.getElementById('apiLiveSub');
  const isLive = activeNames.length > 0;
  if (dot) dot.classList.toggle('live', isLive);
  if (label) label.textContent = isLive ? '라이브 API 연결됨' : '내장 비주얼 AI 모드';
  if (sub) sub.textContent = isLive
    ? `연동 완료: ${activeNames.join(' · ')} (실시간 자율 토론)`
    : '무료 API 키 연동 시 실제 라이브 응답 전환';
}

function renderVisualCard(card, question) {
  const meta = window.MultiAiEngine.AI_META[card.provider] || window.MultiAiEngine.AI_META.chatgpt;
  const sourceBadge = card.source === 'live'
    ? `<span class="source-chip live">${escapeHtml(card.liveLabel || 'LIVE API')}</span>`
    : `<span class="source-chip">무료 비주얼 엔진</span>`;

  let bodyHtml = `<div class="ai-summary">${escapeHtml(card.summary)}</div>`;

  if (card.provider === 'chatgpt') {
    const stepsHtml = (card.steps || []).map((st, idx) => `
      <div class="gpt-step-box">
        <span class="gpt-step-num">STEP ${idx + 1}</span>
        <strong>${escapeHtml(st.title)}</strong>
        <span>${escapeHtml(st.desc)}</span>
      </div>`).join('');
    const chkHtml = (card.checklist || []).map(c => `
      <label class="chk-item" onclick="this.classList.toggle('done', this.querySelector('input').checked)">
        <input type="checkbox" />
        <span>${escapeHtml(c)}</span>
      </label>`).join('');
    bodyHtml += stepsHtml ? `<div class="gpt-steps">${stepsHtml}</div>` : '';
    bodyHtml += chkHtml ? `<div class="gpt-checklist">${chkHtml}</div>` : '';
    if (card.template) bodyHtml += `<div class="gpt-code-box">${escapeHtml(card.template)}</div>`;
  } else if (card.provider === 'gemini') {
    const kpisHtml = (card.kpis || []).map(k => `
      <div class="gem-kpi"><span>${escapeHtml(k.label)}</span><strong>${escapeHtml(k.value)}</strong></div>`).join('');
    bodyHtml += kpisHtml ? `<div class="gem-kpi-row">${kpisHtml}</div>` : '';
    if (card.tableHeaders && card.tableRows) {
      bodyHtml += `
        <div class="gem-table-wrap">
          <table class="gem-table">
            <thead><tr>${card.tableHeaders.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
            <tbody>${card.tableRows.map(r => `<tr>${r.map(c => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
        </div>`;
    }
    if (card.bars && card.bars.length) {
      bodyHtml += `<div class="gem-bars">${card.bars.map(b => `
        <div class="gem-bar-row">
          <div class="gem-bar-head"><span>${escapeHtml(b.label)}</span><span>${b.pct}%</span></div>
          <div class="gem-bar-track"><div class="gem-bar-fill" style="width:${Math.min(100, Math.max(8, Number(b.pct) || 70))}%"></div></div>
        </div>`).join('')}</div>`;
    }
  } else if (card.provider === 'claude') {
    if (card.thinking) {
      bodyHtml = `<details class="cld-thinking"><summary>💭 Claude 사고 흐름 펼쳐보기</summary><p>${escapeHtml(card.thinking)}</p></details>` + bodyHtml;
    }
    if (card.quote) bodyHtml += `<blockquote class="cld-quote">${escapeHtml(card.quote)}</blockquote>`;
    if ((card.pros && card.pros.length) || (card.risks && card.risks.length)) {
      bodyHtml += `
        <div class="cld-two-col">
          <div class="cld-panel"><h4>✦ 핵심 강점</h4><ul>${(card.pros || []).map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul></div>
          <div class="cld-panel"><h4>△ 놓치기 쉬운 점</h4><ul>${(card.risks || []).map(r => `<li>${escapeHtml(r)}</li>`).join('')}</ul></div>
        </div>`;
    }
    if (card.draft) bodyHtml += `<div class="cld-draft-box">${escapeHtml(card.draft)}</div>`;
  }

  // 자율 토론에서 다음 AI에게 던지는 바통터치 질문 박스!
  if (card.nextTarget && card.nextQuestion) {
    const nextMeta = window.MultiAiEngine.AI_META[card.nextTarget];
    bodyHtml += `
      <div class="relay-ask-box">
        <strong>💬 ${nextMeta ? nextMeta.name : '다음 AI'}에게 바통 질문 →</strong>
        “${escapeHtml(card.nextQuestion)}”
      </div>`;
  }

  const handoffUrl = meta.getHandoffUrl(question);
  const plainCopy = `${meta.name} 답변: ${card.summary}`;
  const icoCls = card.provider === 'chatgpt' ? 'ch-gpt' : card.provider === 'gemini' ? 'ch-gemini' : 'ch-claude';

  const roleBadgeHtml = card.roleInfo
    ? `<span class="role-tag-pill role-${card.roleInfo.id}">${escapeHtml(card.roleInfo.label)}</span>`
    : '';

  return `
    <article class="ai-card theme-${card.provider}">
      <div class="ai-card-head">
        <div class="ai-id-row">
          <span class="ch-ico ${icoCls}" style="width:30px;height:30px;font-size:13px;">${meta.badge}</span>
          <div>
            <div class="ai-brand-name">${meta.name}${roleBadgeHtml}</div>
            <div class="ai-role-tag">${meta.role}</div>
          </div>
        </div>
        ${sourceBadge}
      </div>
      <div class="ai-card-body">${bodyHtml}</div>
      <div class="ai-card-foot">
        <div class="foot-left">
          <button class="mini-act" onclick="copyText('${escapeAttr(plainCopy)}')">📋 요약 복사</button>
          <button class="mini-act" onclick="speakSummary('${escapeAttr(card.summary)}')">🔊 듣기</button>
        </div>
        <div class="foot-right">
          <a class="mini-act handoff-${card.provider}" href="${handoffUrl}" target="_blank" rel="noopener noreferrer" onclick="prepareFreeWebHandoff('${escapeAttr(question)}', '${meta.name}')">↗ ${meta.handoffLabel}</a>
        </div>
      </div>
    </article>`;
}

function toggleRevealPeerReview(turnIdx) {
  const turn = (historyByChannel.council || [])[turnIdx];
  if (!turn || !turn.peerReview) return;
  turn.peerReview.revealed = !turn.peerReview.revealed;
  saveHistory();
  renderFeed();
}

function renderPeerReviewSection(pr, turnIdx) {
  if (!pr) return '';
  return `
    <section class="peer-review-box">
      <div class="peer-head">
        <h3>⚖️ 2단계 · 익명 피어 리뷰 채점표 (편향 방지 블라인드 평가)</h3>
        <button class="reveal-btn" onclick="toggleRevealPeerReview(${turnIdx})">
          ${pr.revealed ? '🙈 모델명 다시 숨기기' : '👁️ 익명 A/B/C 모델 정체 공개'}
        </button>
      </div>
      <div class="peer-score-grid">
        ${pr.reviews.map(r => {
          const realName = window.MultiAiEngine.AI_META[r.provider]?.name || r.provider;
          const displayTitle = pr.revealed ? `${r.anonLabel} = ${realName}` : `${r.anonLabel} (블라인드)`;
          return `
            <div class="peer-score-card ${r.rank === 1 ? 'rank-1' : ''}">
              <div class="peer-rank-top">
                <span>${r.rank === 1 ? '🥇 ' : r.rank === 2 ? '🥈 ' : '🥉 '}${escapeHtml(displayTitle)}</span>
                <span class="peer-total-score">${r.total}점</span>
              </div>
              <div class="peer-rubric-line"><span>정확성</span><strong>${r.accuracy}</strong></div>
              <div class="peer-rubric-line"><span>실행력</span><strong>${r.actionability}</strong></div>
              <div class="peer-rubric-line"><span>통찰·깊이</span><strong>${r.depth}</strong></div>
              <div class="peer-critique">${escapeHtml(r.critique)}</div>
            </div>`;
        }).join('')}
      </div>
      <div class="devil-attack-box">
        <strong>🔥 악마의 대변인 (MIT/DeepMind 아첨 방지 강제 반론)</strong>
        <ul>${(pr.devilAttacks || []).map(a => `<li>${escapeHtml(a)}</li>`).join('')}</ul>
      </div>
    </section>`;
}

function renderChairmanCard(chCard) {
  if (!chCard) return '';
  return `
    <section class="consensus-card">
      <div class="consensus-head">
        <span class="consensus-badge">CHAIRMAN SYNTHESIS · 3단계 의장 최종 종합</span>
        <span class="consensus-badge" style="background:rgba(52,211,153,0.2);color:#6EE7B7;border-color:rgba(52,211,153,0.4);">수렴도 ${chCard.convergencePct}%</span>
      </div>
      <div class="consensus-title">${escapeHtml(chCard.title)}</div>
      <div class="convergence-wrap">
        <span>합의 수렴 게이지</span>
        <div class="convergence-track"><div class="convergence-fill" style="width:${chCard.convergencePct}%"></div></div>
        <strong>${chCard.convergencePct}%</strong>
      </div>
      <div class="consensus-summary">${escapeHtml(chCard.summary)}</div>
      <div class="matrix-grid">
        <div class="matrix-col agree">
          <h4>✅ 3대 AI 만장일치 포인트</h4>
          <ul>${(chCard.agreements || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
        <div class="matrix-col conflict">
          <h4>⚡ 정면 충돌 쟁점 & 의장 절충안</h4>
          <ul>${(chCard.conflicts || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
      </div>
      <div class="consensus-actions-list">
        ${(chCard.pillars || []).map(p => `<div class="consensus-pill"><b>${escapeHtml(p.who)}</b>${escapeHtml(p.text)}</div>`).join('')}
      </div>
    </section>`;
}

function renderConsensusCard(cons, turnIdx) {
  if (!cons) return '';
  return `
    <section class="consensus-card">
      <div class="consensus-head">
        <span class="consensus-badge">CONSENSUS · ${cons.roundNum}차 합의 완료</span>
        <button class="relay-next-btn" ${busy ? 'disabled' : ''} onclick="continueAutonomousRelay(${turnIdx})">➕ 다음 라운드 자율 토론 이어가기</button>
      </div>
      <div class="consensus-title">${escapeHtml(cons.title)}</div>
      <div class="consensus-summary">${escapeHtml(cons.summary)}</div>
      <div class="consensus-actions-list">
        ${(cons.pillars || []).map(p => `<div class="consensus-pill"><b>${escapeHtml(p.who)}</b>${escapeHtml(p.text)}</div>`).join('')}
      </div>
    </section>`;
}

function renderFeed() {
  const feed = document.getElementById('chatFeed');
  const turns = historyByChannel[activeChannel] || [];

  if (turns.length === 0) {
    feed.innerHTML = `
      <section class="welcome-hero">
        <h2>질문 1개만 던지면 3대 AI가 서로 묻고 답합니다</h2>
        <p><strong>AI 자율 릴레이 토론</strong>에서는 질문 성격에 따라 가장 적합한 AI가 먼저 발제하고,<br/>나머지 AI들에게 직접 꼬리 질문을 넘기며 <strong>비주얼 카드와 최종 합의안</strong>을 스스로 완성합니다.</p>
        <div class="hero-trio-grid">
          <div class="trio-card gpt" onclick="selectChannel('chatgpt')">
            <div class="trio-head"><span class="ch-ico ch-gpt">G</span><strong>ChatGPT · 실행 설계</strong></div>
            <p>3단계 액션 로드맵과 체크리스트를 짜고, Gemini에게 데이터 검증을 요청합니다.</p>
            <div class="trio-tags"><span>#체크리스트</span><span>#실행로드맵</span><span>#아이디어</span></div>
          </div>
          <div class="trio-card gemini" onclick="selectChannel('gemini')">
            <div class="trio-head"><span class="ch-ico ch-gemini">✦</span><strong>Gemini · 데이터 검증</strong></div>
            <p>핵심 지표와 비교표·막대 차트로 검증한 뒤, Claude에게 스토리·차별화 해법을 묻습니다.</p>
            <div class="trio-tags"><span>#비교표</span><span>#트렌드</span><span>#지표차트</span></div>
          </div>
          <div class="trio-card claude" onclick="selectChannel('claude')">
            <div class="trio-head"><span class="ch-ico ch-claude">A</span><strong>Claude · 심층 보완</strong></div>
            <p>사고 흐름과 장단점을 정리해 감성·논리 빈틈을 메우고 최종 합의 결론을 이끕니다.</p>
            <div class="trio-tags"><span>#사고흐름</span><span>#스토리퇴고</span><span>#최종합의</span></div>
          </div>
        </div>
      </section>`;
    return;
  }

  feed.innerHTML = turns.map((turn, idx) => {
    let contentHtml = '';
    if (turn.isCouncil) {
      const s = turn.stage || 1;
      contentHtml += `
        <div class="council-stage-bar">
          <div class="stage-pill ${s > 1 ? 'done' : 'active'}">1단계 · 3사 독립 초안 발산</div>
          <div class="stage-pill ${s > 2 ? 'done' : s === 2 ? 'active' : ''}">2단계 · 익명 A/B/C 피어리뷰 & 반론</div>
          <div class="stage-pill ${s >= 4 ? 'done' : s === 3 ? 'active' : ''}">3단계 · 의장 최종 종합 & 매트릭스</div>
        </div>`;
      if (turn.cards && turn.cards.length) {
        contentHtml += `<div class="arena-grid">${turn.cards.map(c => renderVisualCard(c, turn.question)).join('')}</div>`;
      }
      if (turn.peerReview) contentHtml += renderPeerReviewSection(turn.peerReview, idx);
      if (turn.chairman) contentHtml += renderChairmanCard(turn.chairman);
      if (turn.inProgressMsg) {
        contentHtml += `<div class="loading-card"><span class="pulse-dots"><span></span><span></span><span></span></span><span>${escapeHtml(turn.inProgressMsg)}</span></div>`;
      }
    } else if (turn.isRelay) {
      contentHtml = turn.cards.map((c, cIdx) => {
        const connector = cIdx > 0 && c.incomingPrompt
          ? `<div class="relay-connector"><strong>↪ 바통 수신 (${window.MultiAiEngine.AI_META[c.provider].name})</strong><span>“${escapeHtml(c.incomingPrompt)}”</span></div>`
          : '';
        return connector + renderVisualCard(c, turn.question);
      }).join('');
      if (turn.consensus) {
        contentHtml += renderConsensusCard(turn.consensus, idx);
      }
      if (turn.inProgressMsg) {
        contentHtml += `
          <div class="relay-controls-bar">
            <div class="loading-card"><span class="pulse-dots"><span></span><span></span><span></span></span><span>${escapeHtml(turn.inProgressMsg)}</span></div>
            <button class="relay-stop-btn" onclick="requestStopRelay()">⏸️ 토론 멈추기</button>
          </div>`;
      }
    } else if (turn.cards.length > 1) {
      contentHtml = `<div class="arena-grid">${turn.cards.map(c => renderVisualCard(c, turn.question)).join('')}</div>`;
    } else {
      contentHtml = turn.cards.map(c => renderVisualCard(c, turn.question)).join('');
    }

    return `
      <div class="turn-block">
        <div class="user-q-row"><div class="user-q-bubble">${escapeHtml(turn.question)}</div></div>
        ${turn.routeReason ? `<div class="route-banner">🔄 ${escapeHtml(turn.routeReason)}</div>` : ''}
        ${contentHtml}
      </div>`;
  }).join('');

  feed.scrollTop = feed.scrollHeight;
}

function requestStopRelay() {
  stopRelayRequested = true;
  showToast('현재 턴 마무리 후 토론을 멈춥니다.');
}

async function runRelayRound(turnObj, roundNum) {
  const order = window.MultiAiEngine.chooseRelayOrder(turnObj.question);
  const rotatedOrder = roundNum % 2 === 1 ? order : [order[1], order[2], order[0]];
  let incoming = roundNum === 1
    ? turnObj.question
    : `1차 합의안에서 놓친 리스크나 더 파격적인 대안을 짚어줘 (${turnObj.question})`;

  for (let i = 0; i < rotatedOrder.length; i++) {
    if (stopRelayRequested) break;
    const curr = rotatedOrder[i];
    const next = i < rotatedOrder.length - 1 ? rotatedOrder[i + 1] : null;
    const currName = window.MultiAiEngine.AI_META[curr].name;

    turnObj.inProgressMsg = `${roundNum}차 릴레이 (${i + 1}/3): ${currName}이(가) 앞선 의견을 분석하며 비주얼 카드를 작성 중...`;
    renderFeed();

    const card = await window.MultiAiEngine.askRelayTurn(
      curr, next, turnObj.question, incoming, turnObj.cards, roundNum
    );
    turnObj.cards.push(card);
    incoming = card.nextQuestion || incoming;
    saveHistory();
    renderFeed();
  }

  turnObj.inProgressMsg = '';
  turnObj.roundCount = roundNum;
  if (!stopRelayRequested && turnObj.cards.length >= 3) {
    turnObj.consensus = window.MultiAiEngine.buildConsensusCard(turnObj.question, turnObj.cards, roundNum);
  }
  saveHistory();
  renderFeed();
}

async function continueAutonomousRelay(turnIdx) {
  if (busy) return;
  const turnObj = (historyByChannel.relay || [])[turnIdx];
  if (!turnObj) return;
  busy = true;
  stopRelayRequested = false;
  const sendBtn = document.getElementById('sendBtn');
  if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = '토론 중...'; }
  try {
    await runRelayRound(turnObj, (turnObj.roundCount || 1) + 1);
  } finally {
    busy = false;
    if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = '전송 ↑'; }
    renderFeed();
  }
}

async function submitQuestion(rawQuestion) {
  const q = rawQuestion.trim();
  if (!q || busy) return;
  busy = true;
  stopRelayRequested = false;
  const sendBtn = document.getElementById('sendBtn');
  if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = '생성 중...'; }

  const ch = activeChannel;
  historyByChannel[ch] = historyByChannel[ch] || [];

  try {
    if (ch === 'council') {
      const turnObj = {
        question: q,
        isCouncil: true,
        stage: 1,
        routeReason: 'Karpathy LLM 위원회 프로토콜 + MIT 악마의 대변인 반론 모드 가동',
        cards: [],
        peerReview: null,
        chairman: null,
        inProgressMsg: '1단계: ChatGPT · Gemini · Claude가 서로 보지 않고 독립 초안을 작성 중...',
        at: Date.now()
      };
      historyByChannel[ch].push(turnObj);
      renderFeed();

      turnObj.cards = await Promise.all([
        window.MultiAiEngine.askProvider('chatgpt', q),
        window.MultiAiEngine.askProvider('gemini', q),
        window.MultiAiEngine.askProvider('claude', q)
      ]);
      turnObj.stage = 2;
      turnObj.inProgressMsg = '2단계: 모델 이름을 A/B/C로 블라인드 처리하고 상호 채점 및 악마의 대변인 반론 생성 중...';
      renderFeed();

      await new Promise(r => setTimeout(r, 750));
      turnObj.peerReview = window.MultiAiEngine.buildBlindPeerReview(q, turnObj.cards);
      turnObj.stage = 3;
      turnObj.inProgressMsg = '3단계: 의장(Chairman)이 만장일치·충돌 매트릭스와 최종 결론을 종합 중...';
      renderFeed();

      await new Promise(r => setTimeout(r, 650));
      turnObj.chairman = window.MultiAiEngine.buildChairmanSynthesis(q, turnObj.peerReview);
      turnObj.stage = 4;
      turnObj.inProgressMsg = '';
      saveHistory();
      renderFeed();
      return;
    }

    if (ch === 'relay') {
      const order = window.MultiAiEngine.chooseRelayOrder(q);
      const orderLabel = order.map(id => window.MultiAiEngine.AI_META[id].name).join(' → ');
      const turnObj = {
        question: q,
        isRelay: true,
        roundCount: 1,
        routeReason: `질문 성격 자동 분석 → 최적 토론 순서 배정: ${orderLabel}`,
        cards: [],
        consensus: null,
        inProgressMsg: '자율 토론 시작 중...',
        at: Date.now()
      };
      historyByChannel[ch].push(turnObj);
      renderFeed();
      await runRelayRound(turnObj, 1);
      return;
    }

    // 기존 자동 / 3사 동시 비교 / 개별 채널
    const feed = document.getElementById('chatFeed');
    const tempWrap = document.createElement('div');
    tempWrap.className = 'turn-block';
    tempWrap.innerHTML = `
      <div class="user-q-row"><div class="user-q-bubble">${escapeHtml(q)}</div></div>
      <div class="loading-card"><span class="pulse-dots"><span></span><span></span><span></span></span><span>${ch === 'arena' ? 'ChatGPT · Gemini · Claude 3대 AI 비주얼 응답 생성 중...' : '최적 AI가 비주얼 응답 카드를 구성하는 중...'}</span></div>`;
    if (historyByChannel[ch].length === 0) feed.innerHTML = '';
    feed.appendChild(tempWrap);
    feed.scrollTop = feed.scrollHeight;

    let routeReason = '';
    let cards = [];
    if (ch === 'arena') {
      routeReason = '3대 AI 동시 비교 모드: ChatGPT · Gemini · Claude의 시각화된 관점을 한눈에 비교합니다.';
      cards = await Promise.all([
        window.MultiAiEngine.askProvider('chatgpt', q),
        window.MultiAiEngine.askProvider('gemini', q),
        window.MultiAiEngine.askProvider('claude', q)
      ]);
    } else if (ch === 'auto') {
      const decision = window.MultiAiEngine.routeQuestion(q);
      routeReason = decision.reason;
      cards = [await window.MultiAiEngine.askProvider(decision.provider, q)];
    } else {
      cards = [await window.MultiAiEngine.askProvider(ch, q)];
    }

    historyByChannel[ch].push({ question: q, isRelay: false, routeReason, cards, at: Date.now() });
    saveHistory();
    renderFeed();
  } catch (err) {
    showToast('응답 생성 중 오류가 발생했습니다.');
    renderFeed();
  } finally {
    busy = false;
    if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = '전송 ↑'; }
    renderFeed();
  }
}

function handleSubmit(e) {
  e.preventDefault();
  const inp = document.getElementById('promptInput');
  const q = inp.value;
  if (!q.trim()) return;
  inp.value = '';
  inp.style.height = 'auto';
  submitQuestion(q);
}

function handleInputKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    document.getElementById('composerForm').requestSubmit();
  }
}

function useQuickPrompt(text) {
  if (text.includes('3대 AI') || text.includes('ChatGPT, Gemini, Claude')) {
    selectChannel('arena');
  }
  submitQuestion(text);
}

function copyText(text) {
  navigator.clipboard?.writeText(text).then(() => showToast('클립보드에 복사되었습니다!')).catch(() => showToast('복사 완료'));
}

function prepareFreeWebHandoff(question, aiName) {
  navigator.clipboard?.writeText(question).catch(() => {});
  showToast(`질문을 복사했습니다! ${aiName} 무료 웹에서 바로 이어 물어보세요.`);
}

function speakSummary(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR';
  u.rate = 1.0;
  window.speechSynthesis.speak(u);
}

function clearCurrentChannel() {
  historyByChannel[activeChannel] = [];
  saveHistory();
  renderFeed();
  showToast('현재 채널 대화를 비웠습니다.');
}

function openApiModal() {
  const keys = window.MultiAiEngine.loadKeys();
  document.getElementById('inpGeminiKey').value = keys.gemini || '';
  document.getElementById('inpOpenAiKey').value = keys.openai || '';
  document.getElementById('inpClaudeKey').value = keys.claude || '';
  document.getElementById('inpOpenRouterKey').value = keys.openrouter || '';
  document.getElementById('apiModal').classList.remove('hidden');
}

function closeApiModal() {
  document.getElementById('apiModal').classList.add('hidden');
}

function saveAllKeys() {
  window.MultiAiEngine.saveKeys({
    gemini: document.getElementById('inpGeminiKey').value.trim(),
    openai: document.getElementById('inpOpenAiKey').value.trim(),
    claude: document.getElementById('inpClaudeKey').value.trim(),
    openrouter: document.getElementById('inpOpenRouterKey').value.trim()
  });
  renderApiStatus();
  closeApiModal();
  showToast('API 키가 이 브라우저에 안전하게 저장되었습니다.');
}

function clearAllKeys() {
  window.MultiAiEngine.saveKeys({});
  renderApiStatus();
  closeApiModal();
  showToast('저장된 모든 API 키를 삭제했습니다.');
}

window.addEventListener('DOMContentLoaded', () => {
  loadHistory();
  renderApiStatus();
  selectChannel('council');
});
