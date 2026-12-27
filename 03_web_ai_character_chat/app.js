let appState = null;
let activeCharId = null;
let latestPushCharId = null;
let currentCallPayload = null;
let pushBannerTimer = null;
let selectedVoiceCharId = 'keri';
let currentVoiceRoutine = null;
let voiceTimerHandle = null;
let voiceTimerFastMode = true;
let liveStageEnabled = true;
let globalLive2DMode = false;
let inspectorOpen = false;
let currentSwipeCardCharId = null;
let currentSwipeCardL2dFlag = null;
let pinnedSwipeCharId = null;
let reactionTimer = null;
const chatPacing = {};
const expandedStudioCards = {};

function selectStudioBrainMode(mode) {
  if (!window.StudioChatBridge) return;
  window.StudioChatBridge.setMode(mode);
  renderStudioBrainBar();
  renderHeaderAndInspector();
}

function renderStudioBrainBar() {
  const cur = window.StudioChatBridge ? window.StudioChatBridge.getMode() : 'auto';
  document.querySelectorAll('#studioBrainBar .sbrain-pill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === cur);
  });
}

function renderInspectorStudioTrace() {
  const el = document.getElementById('inspStudioTrace');
  if (!el || !appState || !appState.matches) return;
  const targetId = getTargetCharId();
  const ms = appState.matches[targetId];
  const msgs = (ms && ms.messages) || [];
  const lastStudioMsg = [...msgs].reverse().find(m => m.sender === 'ai' && m.studioMeta);
  if (!lastStudioMsg) {
    el.innerHTML = '<span style="color:#64748B;font-size:11.5px;">캐릭터와 대화를 나누면 뒤에서 어떤 AI 브레인(GPT·Gemini·Claude·위원회)이 답변을 도출했는지 이곳에 실시간 표시됩니다.</span>';
    return;
  }
  const sm = lastStudioMsg.studioMeta;
  let bodyHtml = '';
  if (sm.isCouncil) {
    const reviewRows = (sm.peerReviews || []).map(r => {
      const who = sm.revealed ? `${r.anonLabel} → ${r.provider.toUpperCase()}` : r.anonLabel;
      return `<div class="sd-peer-row"><strong>${r.rank}위 · ${escapeHtml(who)} (${r.total}점)</strong><span>${escapeHtml(r.critique)}</span></div>`;
    }).join('');
    const devilRows = (sm.devilAttacks || []).map(d => `<li>${escapeHtml(d)}</li>`).join('');
    bodyHtml = `<div class="sd-reason">${sm.providerIcon} ${escapeHtml(sm.chairmanTitle || '')} (수렴도 ${sm.convergencePct || 89}%)</div><div class="sd-section-title">📊 익명 A/B/C 피어리뷰 <button type="button" class="sd-reveal-btn" onclick="revealCouncilInChat('${targetId}','${lastStudioMsg.id}')">${sm.revealed ? '🙈 숨기기' : '👁️ 정체 공개'}</button></div><div class="sd-peer-list">${reviewRows}</div><div class="sd-devil-box"><strong>🔥 악마의 대변인 (내부 반론 검증)</strong><ul>${devilRows}</ul></div>`;
  } else {
    const parts = [`<div class="sd-reason">${sm.providerIcon} ${escapeHtml(sm.providerName)} (${escapeHtml(sm.providerTag)}) · ${escapeHtml(sm.liveLabel || '')}</div>`];
    parts.push(`<div class="sd-summary">${escapeHtml(sm.routeReason || '')}</div>`);
    if (sm.kpis && sm.kpis.length) {
      parts.push(`<div class="sd-kpi-row">${sm.kpis.map(k => `<div class="sd-kpi"><span>${escapeHtml(k.label)}</span><strong>${escapeHtml(k.value)}</strong></div>`).join('')}</div>`);
    }
    if (sm.steps && sm.steps.length) {
      parts.push(`<div class="sd-steps">${sm.steps.slice(0, 2).map(s => `<div class="sd-step"><b>${escapeHtml(s.title)}</b><span>${escapeHtml(s.desc)}</span></div>`).join('')}</div>`);
    }
    if (sm.pros && sm.pros.length) {
      parts.push(`<div class="sd-pros-risk"><div><b>✅ 핵심 방향</b> ${escapeHtml(sm.pros[0])}</div></div>`);
    }
    bodyHtml = parts.join('');
  }
  const links = sm.handoffLinks || {};
  el.innerHTML = `<div class="studio-drawer" style="border-left-color:${sm.providerColor || '#4F46E5'}">${bodyHtml}<div class="sd-handoff-row"><a href="${links.chatgpt || 'https://chatgpt.com/'}" target="_blank" rel="noopener">🟢 GPT</a><a href="${links.gemini || 'https://gemini.google.com/app'}" target="_blank" rel="noopener">🔵 Gemini</a><a href="${links.claude || 'https://claude.ai/new'}" target="_blank" rel="noopener">🟠 Claude</a><a class="sd-studio-link" href="${sm.studioUrl || 'https://animated-stroopwafel-fea765.netlify.app/'}" target="_blank" rel="noopener">↗ 스튜디오</a></div></div>`;

  const qEl = document.getElementById('inspQualityTelemetry');
  if (qEl && sm.qualityTelemetry) {
    const qt = sm.qualityTelemetry;
    const pad = qt.pad || { p: 0, a: 0, d: 0 };
    const loreTags = (qt.loreHits && qt.loreHits.length)
      ? qt.loreHits.map(l => `<span class="iq-chip hit">📚 ${escapeHtml(l.title)} (#${escapeHtml(l.key)})</span>`).join('')
      : '<span class="iq-chip">일상 대화 모드 (Lorebook 대기)</span>';
    const memRows = (qt.recalledMemories && qt.recalledMemories.length)
      ? qt.recalledMemories.map(m => `<li><b>[${m.score}]</b> ${escapeHtml(m.content)}</li>`).join('')
      : '<li>축적된 장기 기억 대기 중</li>';
    const as = qt.antiSlopReport || { maxOverlap: 0, dedupClean: true, memoryCallbackApplied: false };
    qEl.innerHTML = `
      <div class="iq-title">📈 대화 품질 엔진 v19 텔레메트리</div>
      <div class="iq-pad-row">
        <span><b>PAD 감정 관성</b> P:${pad.p} · A:${pad.a} · D:${pad.d}</span>
        <span class="iq-chip ${as.dedupClean ? 'ok' : ''}">${as.dedupClean ? '✅ Anti-Slop 통과' : '⚠️ 반복 감지'} (겹침 ${as.maxOverlap})</span>
      </div>
      <div class="iq-lore-row">${loreTags}${as.memoryCallbackApplied ? '<span class="iq-chip hit">💭 기억 콜백 활성</span>' : ''}${qt.rollingSummaryActive ? '<span class="iq-chip ok">🗜️ 롤링 요약 활성</span>' : ''}</div>
      <div class="iq-mem-title">🧠 3요소 기억 회상 Top-3 (최신성·중요도·연관도)</div>
      <ul class="iq-mem-list">${memRows}</ul>`;
  }
}

async function revealCouncilInChat(charId, msgId) {
  appState = await api('/api/studio/reveal', 'POST', { characterId: charId, messageId: msgId });
  renderInspectorStudioTrace();
}

function toggleGlobalLive2DMode() {
  globalLive2DMode = !globalLive2DMode;
  currentSwipeCardCharId = null;
  const btn = document.getElementById('globalLive2dBtn');
  if (btn) {
    btn.textContent = globalLive2DMode ? '🖼️ 원화로 보기' : '✨ 전원 Live2D';
    btn.classList.toggle('active-l2d', globalLive2DMode);
  }
  renderSwipeDeck();
  if (activeCharId) renderChatRoom();
}

function jumpToLive2DDemo() {
  if (!globalLive2DMode) toggleGlobalLive2DMode();
}

function toggleInspectorPanel(forceState) {
  inspectorOpen = typeof forceState === 'boolean' ? forceState : !inspectorOpen;
  const panel = document.getElementById('inspectorPanel');
  const btn = document.getElementById('inspectorToggleBtn');
  const label = document.getElementById('inspectorToggleLabel');
  const icon = document.getElementById('inspectorToggleIcon');
  if (panel) panel.classList.toggle('panel-collapsed', !inspectorOpen);
  if (btn) btn.classList.toggle('open', inspectorOpen);
  if (label) label.textContent = inspectorOpen ? '패널 닫기' : '관리자 패널';
  if (icon) icon.textContent = inspectorOpen ? '✕' : '⚙️';
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && inspectorOpen) toggleInspectorPanel(false);
});

function randMs(min, max) {
  return Math.floor(min + Math.random() * (max - min));
}

function nowHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const POKE_LINES = {
  keri: [
    '앗!! 관리자!! 케리 귀 만진 거야?! 간지러워서 꼬리가 붕붕 흔들려!!',
    '킁킁! 관리자 손에서 맛있는 냄새 나! 케리랑 벌꿀 와플 나눠 먹자!!',
    '우와!! 관리자가 불러줬어!! 뭐 부술 거 있어? 케리가 쾅! 팡! 펑! 해줄게!!'
  ],
  seoyun: [
    '어? 깜짝이야! 화면 너머에서 콕 찌른 거 다 느껴져 :)',
    '자소서 쓰다 잠깐 쉬는 중이었는데, 네가 불러줘서 기분 좋아졌어!',
    '헤헤, 오늘 하루도 수고 많았어. 따뜻한 라떼 한 잔 주고 싶네.'
  ],
  harin: [
    '앗 간지러워ㅋㅋㅋ 지금 도쿄에서 깜짝 놀랐잖아!!',
    '나 심심한 거 어떻게 알고 딱 눌렀어?! 역시 텔레파시 통한다니까!',
    '헤이 파트너! 오늘 과제도 일도 나랑 같이 1시간 컷 내버리자!!'
  ],
  kaen: [
    '...지금 내 어깨 찌른 건가? 사냥꾼한테 기습은 위험하다.',
    '별일 없으면 불 옆에 조용히 앉아 있어. ...싫다는 건 아니고.',
    '네 통신 수정 불빛이 반짝이면 이상하게 야영지가 덜 춥군.'
  ],
  rea: [
    '우와!! 파트너 터치 확인! 오늘의 모험 버프 발동!!',
    '지금 지도 보고 있었는데 딱 맞춰 불러줬네! 다음 던전 어디로 갈까?!',
    '헤헤, 네가 응원해주면 어떤 보스도 한 방에 이길 수 있을 것 같아!'
  ],
  lui: [
    '앗... 귀가 쫑긋 서 버렸네. 그렇게 부르면 꼬리가 멈추질 않아.',
    '방금 류트 새 멜로디가 떠올랐어. 제일 먼저 너한테 들려줄게.',
    '조용한 밤이지만 네가 여기 있어주니까 별빛 여관이 참 따뜻하다.'
  ],
  haru_l2d: [
    '어머, 톡 눌러줬구나! 진짜 Live2D 모션이랑 표정 변하는 거 잘 보여?',
    '마우스를 이리저리 움직이면 내가 눈으로 따라가면서 쳐다볼게!',
    '헤헤, 이렇게 직접 움직이면서 인사하니까 훨씬 생생하지 않아?'
  ]
};

async function api(path, method = 'GET', body = null) {
  return await localApi(path, method, body);
}

async function init() {
  updateClock();
  setInterval(updateClock, 15000);
  if (window.AiAutoDiscovery) {
    const linked = await window.AiAutoDiscovery.handleOAuthCallbackIfPresent();
    await window.AiAutoDiscovery.scanAll();
    if (linked) {
      setTimeout(() => openAiDiscoveryModal(), 350);
    }
  }
  appState = await api('/api/bootstrap');
  renderAll();
  setInterval(pollDelayedQueue, 1500);
}

window.addEventListener('ai-discovery-updated', () => {
  renderAiDiscoveryUI();
});

function openAiDiscoveryModal() {
  renderAiDiscoveryUI();
  const modal = document.getElementById('aiDiscoveryModal');
  if (modal) modal.classList.remove('hidden');
}

function closeAiDiscoveryModal() {
  const modal = document.getElementById('aiDiscoveryModal');
  if (modal) modal.classList.add('hidden');
}

function connectGoogleOpenRouter() {
  if (window.AiAutoDiscovery) window.AiAutoDiscovery.startOpenRouterOAuth();
}

async function saveQuickGeminiKey() {
  const inp = document.getElementById('quickGeminiKeyInput');
  const val = (inp ? inp.value : '').trim();
  if (!val) { alert('Google AI Studio 무료 API 키(AIzaSy...)를 입력해 주세요.'); return; }
  const cur = window.StudioChatBridge ? window.StudioChatBridge.getMergedKeys() : {};
  appState = await api('/api/settings', 'POST', { studioKeys: { ...cur, gemini: val } });
  if (inp) inp.value = '';
  if (window.AiAutoDiscovery) await window.AiAutoDiscovery.scanAll();
  renderAll();
  renderAiDiscoveryUI();
}

async function rescanConnectedAis(probeLocal = true) {
  if (!window.AiAutoDiscovery) return;
  const banner = document.getElementById('aiDiscActiveBanner');
  if (banner) banner.textContent = '🔍 연동 중인 클라우드 · 브라우저 · 로컬 AI 탐색 중...';
  await window.AiAutoDiscovery.scanAll({ probeLocal });
  appState = await api('/api/bootstrap');
  renderAll();
  renderAiDiscoveryUI();
}

function selectPreferredAiBase(id) {
  if (!window.AiAutoDiscovery) return;
  window.AiAutoDiscovery.setPreferredBase(id);
  renderAiDiscoveryUI();
}

function renderAiDiscoveryUI() {
  if (!window.AiAutoDiscovery) return;
  const st = window.AiAutoDiscovery.getState();
  const topBtn = document.getElementById('topAiConnectBtn');
  if (topBtn) {
    const isExternal = st.activeBase && st.activeBase.id !== 'builtin';
    topBtn.textContent = st.activeBase ? st.activeBase.badge : '🧠 AI 자동탐색';
    topBtn.classList.toggle('connected', isExternal);
  }
  const banner = document.getElementById('aiDiscActiveBanner');
  if (banner) {
    const extraMsg = st.oauthMessage ? `<div style="margin-top:4px;color:#059669;font-weight:800;">${escapeHtml(st.oauthMessage)}</div>` : '';
    banner.innerHTML = `<strong>현재 자동 선택된 베이스 AI: ${escapeHtml(st.activeBase.name)}</strong><span>${escapeHtml(st.activeBase.detail)}${st.lastScannedAt ? ` · 마지막 탐색 ${st.lastScannedAt}` : ''}</span>${extraMsg}`;
  }
  const listEl = document.getElementById('aiDiscSourceList');
  if (listEl) {
    const order = ['openrouter', 'gemini', 'openai', 'claude', 'chrome_nano', 'ollama', 'lmstudio', 'free_cloud', 'builtin'];
    listEl.innerHTML = order.map(id => {
      const item = st.sources[id];
      const isSelected = st.activeBase && st.activeBase.id === id;
      return `
        <div class="ai-disc-row ${item.available ? 'avail' : ''} ${isSelected ? 'selected' : ''}">
          <div class="ai-disc-row-left">
            <span class="ai-disc-dot ${item.available ? 'on' : ''}"></span>
            <div>
              <strong>${item.icon} ${escapeHtml(item.name)}</strong>
              <small>${escapeHtml(item.detail)}</small>
            </div>
          </div>
          ${item.available
            ? (isSelected
                ? '<span class="ai-disc-tag active">사용 중</span>'
                : `<button class="sd-reveal-btn" onclick="selectPreferredAiBase('${id}')">선택</button>`)
            : '<span class="ai-disc-tag">미감지</span>'}
        </div>`;
    }).join('');
  }
}

function updateClock() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const el = document.getElementById('statusTime');
  if (el) el.textContent = `${hh}:${mm}`;
}

async function pollDelayedQueue() {
  try {
    if (activeCharId && chatPacing[activeCharId] && chatPacing[activeCharId].busy) return;
    const res = await api('/api/poll');
    if (res.notifications && res.notifications.length > 0) {
      appState = res.state;
      renderAll();
      showOsPushBanner(res.notifications[res.notifications.length - 1]);
    }
  } catch (e) {
    // ignore transient poll errors
  }
}

function showOsPushBanner(notif) {
  latestPushCharId = notif.characterId;
  document.getElementById('pushAvatar').src = notif.avatar;
  document.getElementById('pushName').textContent = notif.characterName;
  document.getElementById('pushText').textContent = notif.text;
  const banner = document.getElementById('osPushBanner');
  banner.classList.remove('hidden');
  clearTimeout(pushBannerTimer);
  pushBannerTimer = setTimeout(() => banner.classList.add('hidden'), 6500);
}

function openPushCharacter() {
  document.getElementById('osPushBanner').classList.add('hidden');
  if (latestPushCharId) {
    switchTab('chat');
    openChatRoom(latestPushCharId);
  }
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-view').forEach(v => v.classList.remove('active'));
  document.getElementById(`tab-${tabName}`).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tabName);
  });
  if (tabName === 'chat' && !activeCharId) {
    showChatListSubview();
  }
  renderAll();
}

function renderAll() {
  if (!appState) return;
  renderHeaderAndInspector();
  renderSwipeDeck();
  renderChatList();
  if (activeCharId) renderChatRoom();
  renderMorningCallTab();
  renderMyTab();
}

function renderHeaderAndInspector() {
  const u = appState.user;
  const isLive = appState.aiMode === 'live_gemini';
  document.getElementById('topGems').textContent = `💎 ${u.gems}`;
  document.getElementById('myGems').textContent = `💎 ${u.gems}`;
  document.getElementById('chatListTurns').textContent = u.tier === 'full' ? '무제한 턴' : `남은 턴 ${u.remainingTurns}`;
  document.getElementById('morningVoiceBadge').textContent = u.tier === 'full' ? '실시간 음성 (mini)' : '단방향 TTS (15초)';

  const dot = document.getElementById('aiModeDot');
  dot.classList.toggle('live', isLive);
  const pill = document.getElementById('inspModePill');
  const providers = appState.connectedProviders || [];
  const modeMeta = window.StudioChatBridge ? window.StudioChatBridge.MODE_META[window.StudioChatBridge.getMode()] : null;
  pill.textContent = isLive ? `LIVE · ${providers.join('+')}` : 'AI STUDIO ENGINE';
  pill.classList.toggle('live', isLive);

  document.getElementById('apiStatusLine').textContent = isLive
    ? `✅ AI 채널 스튜디오 라이브 연동 (${providers.join(', ')}) · 현재 모드: ${modeMeta ? modeMeta.label : '자동'}`
    : `현재 상태: AI 채널 스튜디오 내장 멀티 엔진 활성 · 모드: ${modeMeta ? modeMeta.label : '자동'} (키 입력 시 라이브 전환)`;

  document.getElementById('mTier').textContent = u.tier.toUpperCase();
  document.getElementById('mModel').textContent = appState.activeModel;
  renderStudioBrainBar();
  renderInspectorStudioTrace();
  renderAiDiscoveryUI();
  renderLive2DRigKit();
  document.getElementById('mTurnsGems').textContent = `${u.tier === 'full' ? '무제한' : u.remainingTurns + '턴'} · ${u.gems}잼`;
  document.getElementById('mQueue').textContent = `${appState.pendingPushCount}건 대기`;

  // Unread total badge
  const totalUnread = Object.values(appState.matches || {}).reduce((acc, m) => acc + (m.unreadCount || 0), 0);
  const badge = document.getElementById('navUnreadBadge');
  if (totalUnread > 0) {
    badge.textContent = totalUnread;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }

  // Guardrail logs
  const logEl = document.getElementById('guardrailLogList');
  const logs = (appState.guardrailLogs || []).slice().reverse();
  logEl.innerHTML = logs.map(l => `
    <div class="log-row"><b>[${l.time} · ${l.type}]</b> ${escapeHtml(l.detail)}</div>
  `).join('');

  syncVoiceInspectorUI();
}

function syncVoiceInspectorUI() {
  if (!window.NaturalVoiceEngine) return;
  const sel = document.getElementById('voiceSelectDropdown');
  const prefs = window.NaturalVoiceEngine.getPrefs();
  if (sel) {
    const voices = window.NaturalVoiceEngine.getKoreanVoices();
    const curHtml = ['<option value="auto">자동 최적 신경망 음성 (권장)</option>']
      .concat(voices.map(v => `<option value="${escapeAttr(v.voiceURI)}">${escapeHtml(v.name)}</option>`))
      .join('');
    if (sel.dataset.lastCount !== String(voices.length)) {
      sel.dataset.lastCount = String(voices.length);
      sel.innerHTML = curHtml;
    }
    sel.value = prefs.preferredVoiceURI || 'auto';
  }
  const chkG = document.getElementById('chkGeminiTts');
  const chkA = document.getElementById('chkAsmrBg');
  if (chkG) chkG.checked = !!prefs.useGeminiTts;
  if (chkA) chkA.checked = !!prefs.enableAsmrBg;
  const st = document.getElementById('voiceStatusLine');
  if (st) st.textContent = `현재 음성: ${window.NaturalVoiceEngine.getStatusSummary(getTargetCharId())}`;
}

function onVoicePrefChanged() {
  if (!window.NaturalVoiceEngine) return;
  const sel = document.getElementById('voiceSelectDropdown');
  const chkG = document.getElementById('chkGeminiTts');
  const chkA = document.getElementById('chkAsmrBg');
  window.NaturalVoiceEngine.updatePrefs({
    preferredVoiceURI: sel ? sel.value : 'auto',
    useGeminiTts: chkG ? chkG.checked : true,
    enableAsmrBg: chkA ? chkA.checked : true
  });
  syncVoiceInspectorUI();
}

function onCustomVoiceUploaded(e) {
  const file = e.target.files && e.target.files[0];
  if (!file || !window.NaturalVoiceEngine) return;
  const cid = getTargetCharId();
  window.NaturalVoiceEngine.registerCustomAudio(cid, file);
  syncVoiceInspectorUI();
  previewNaturalVoice();
}

function clearCurrentCustomVoice() {
  if (!window.NaturalVoiceEngine) return;
  window.NaturalVoiceEngine.clearCustomAudio(getTargetCharId());
  const inp = document.getElementById('customVoiceFile');
  if (inp) inp.value = '';
  syncVoiceInspectorUI();
}

function previewNaturalVoice() {
  const cid = getTargetCharId();
  const ch = (appState && appState.characters.find(c => c.id === cid)) || { id: 'seoyun', name: '서윤', gender: 'female' };
  const sample = `${ch.name}이야! 오늘 하루도 정말 수고 많았어... 잠깐 숨 돌리고, 나랑 천천히 이야기하자!`;
  speakKorean(sample, ch.gender, 1.0, { charId: ch.id, emotion: 'happy', category: 'morning' });
}

window.addEventListener('ko-voices-ready', syncVoiceInspectorUI);

function renderSwipeDeck() {
  renderCharQuickStrip();
  const container = document.getElementById('swipeDeckContainer');
  const u = appState.user;
  let remaining = appState.characters.filter(c => !u.likedIds.includes(c.id) && !u.passedIds.includes(c.id));

  if (pinnedSwipeCharId) {
    const pinnedIdx = remaining.findIndex(c => c.id === pinnedSwipeCharId);
    if (pinnedIdx > 0) {
      const [picked] = remaining.splice(pinnedIdx, 1);
      remaining.unshift(picked);
    } else if (pinnedIdx < 0) {
      pinnedSwipeCharId = null;
    }
  }

  if (remaining.length === 0) {
    currentSwipeCardCharId = '__empty__';
    container.innerHTML = `
      <div class="swipe-empty">
        <div style="font-size:40px;">🎉</div>
        <strong style="color:#1E1B4B;font-size:15px;">오늘의 소개팅 카드를 모두 확인했어요!</strong>
        <p style="font-size:12.5px;">매칭된 친구들과 채팅을 나누거나,<br/>아래 버튼으로 카드를 다시 볼 수 있어요.</p>
        <button class="btn-primary" style="width:200px;" onclick="switchTab('chat')">채팅방으로 이동</button>
        <button class="btn-ghost" style="width:200px;" onclick="resetAllData()">카드 다시 보기 (초기화)</button>
      </div>`;
    return;
  }

  const ch = remaining[0];
  const useRealL2d = !!ch.isRealLive2D || globalLive2DMode;
  if (currentSwipeCardCharId === ch.id && currentSwipeCardL2dFlag === useRealL2d && document.getElementById('swipeLiveMount')) {
    return;
  }
  currentSwipeCardCharId = ch.id;
  currentSwipeCardL2dFlag = useRealL2d;
  const modelLabel = window.Live2DEngine ? window.Live2DEngine.getModelLabel(ch.id) : 'Live2D';
  container.innerHTML = `
    <div class="swipe-card ${useRealL2d ? 'real-l2d-card' : ''}" id="activeSwipeCard">
      ${useRealL2d ? '' : `<img class="swipe-clean-img" src="${ch.avatar}" alt="${ch.name}" />`}
      <div class="swipe-live-wrap" id="swipeLiveMount"></div>
      <div class="swipe-gradient">
        <div class="swipe-top-badges">
          <span class="loc-badge">📍 ${ch.location}</span>
          <button class="l2d-live-badge ${useRealL2d ? 'official' : ''} clickable-badge" onclick="event.stopPropagation(); toggleGlobalLive2DMode()" title="원화 ↔ 공식 Live2D 전환">
            <span class="${useRealL2d ? 'l2d-live-dot' : 'l2d-hd-dot'}"></span>
            ${useRealL2d ? `Live2D · ${modelLabel}` : 'HD 원화 · Live2D 전환'}
          </button>
        </div>
        <div class="swipe-info">
          <div class="swipe-name-row">
            <h2>${ch.name}</h2>
            <span>${ch.age}세</span>
            ${ch.species === 'furry_fox' ? '<span class="species-badge" style="margin-left:auto;">🦊 퍼리 수인</span>' : ch.species === 'furry_dog' ? '<span class="species-badge" style="margin-left:auto;background:linear-gradient(135deg,#F59E0B,#EA580C);">🐶 강아지 수인</span>' : `<span class="archetype-mini">${ch.archetype}</span>`}
          </div>
          <div class="swipe-role">${ch.role}</div>
          <div class="swipe-tags">${ch.tags.map(t => `<span>${t}</span>`).join('')}</div>
          <div class="swipe-quote">“${ch.tagline}”</div>
        </div>
      </div>
    </div>
    <div class="swipe-controls">
      <button class="swipe-btn pass" onclick="handleSwipe('${ch.id}', 'pass')" title="패스">✕</button>
      <button class="swipe-btn like" onclick="handleSwipe('${ch.id}', 'like')" title="좋아요 (100% 매칭)">♥</button>
    </div>
  `;
  if (window.Live2DEngine) {
    window.Live2DEngine.mount('swipeLiveMount', ch.id, ch.avatar, { compact: false, forceLive2D: useRealL2d });
  }
}

async function handleSwipe(characterId, action) {
  const card = document.getElementById('activeSwipeCard');
  if (card) {
    card.style.transform = action === 'like' ? 'translateX(120px) rotate(10deg)' : 'translateX(-120px) rotate(-10deg)';
    card.style.opacity = '0';
  }
  await new Promise(r => setTimeout(r, 200));

  const res = await api('/api/swipe', 'POST', { characterId, action });
  appState = res.state;
  renderAll();

  if (res.matched && res.character) {
    activeCharId = res.character.id;
    document.getElementById('matchAvatar').src = res.character.avatar;
    document.getElementById('matchTitle').textContent = `${res.character.name}님과 연결되었어요!`;
    document.getElementById('matchDelaySec').textContent = res.delaySec;
    document.getElementById('shareQuote').textContent = `“${res.character.location}의 ${res.character.name}와 첫 매칭 · 궁합 96%”`;
    document.getElementById('matchModal').classList.remove('hidden');
  }
}

function closeMatchModal(goChat) {
  document.getElementById('matchModal').classList.add('hidden');
  if (goChat && activeCharId) {
    switchTab('chat');
    openChatRoom(activeCharId);
  }
}

function showChatListSubview() {
  activeCharId = null;
  document.getElementById('chatListView').classList.add('active');
  document.getElementById('chatRoomView').classList.remove('active');
}

function backToChatList() {
  showChatListSubview();
  renderChatList();
}

function renderChatList() {
  const listEl = document.getElementById('chatRoomList');
  const matches = Object.values(appState.matches || {});
  if (matches.length === 0) {
    listEl.innerHTML = `
      <div class="swipe-empty" style="margin-top:80px;">
        <div style="font-size:36px;">💌</div>
        <strong style="color:#1E1B4B;">아직 매칭된 친구가 없어요</strong>
        <p style="font-size:12px;">소개팅 탭에서 마음에 드는 캐릭터에 ♥를 눌러보세요!<br/>100% 매칭 후 먼저 선톡이 도착합니다.</p>
        <button class="btn-primary" style="width:180px;" onclick="switchTab('swipe')">소개팅 카드 보기</button>
      </div>`;
    return;
  }

  listEl.innerHTML = matches.map(m => {
    const ch = appState.characters.find(c => c.id === m.characterId);
    if (!ch) return '';
    const last = m.messages && m.messages.length > 0 ? m.messages[m.messages.length - 1] : null;
    const preview = last ? last.text : `⏳ ${ch.name}님이 첫 선톡을 입력하는 중...`;
    return `
      <div class="chat-item" onclick="openChatRoom('${ch.id}')">
        <img src="${ch.avatar}" alt="${ch.name}" />
        <div class="chat-item-body">
          <div class="chat-item-top">
            <div><strong>${ch.name}</strong> <span class="affinity-badge">♥ Lv.${m.affinityLevel}</span></div>
            ${m.unreadCount > 0 ? `<span class="unread-dot">${m.unreadCount}</span>` : `<span style="font-size:10.5px;color:#94A3B8;">${last ? last.timestamp : '대기중'}</span>`}
          </div>
          <div class="chat-item-preview">${escapeHtml(preview)}</div>
        </div>
      </div>`;
  }).join('');
}

function openChatRoom(characterId) {
  activeCharId = characterId;
  document.getElementById('chatListView').classList.remove('active');
  document.getElementById('chatRoomView').classList.add('active');
  if (appState.matches[characterId]) {
    appState.matches[characterId].unreadCount = 0;
  }
  renderChatRoom();
  renderHeaderAndInspector();
}

const EMOTION_META = {
  upset: { label: '😠 속상·불만', cls: 'emo-upset' },
  sad: { label: '🥺 걱정·슬픔', cls: 'emo-sad' },
  neutral: { label: '🙂 차분함', cls: 'emo-neutral' },
  happy: { label: '😊 기쁨', cls: 'emo-happy' },
  shy: { label: '😳 수줍·설렘', cls: 'emo-shy' },
  love: { label: '🥰 매우 행복', cls: 'emo-love' }
};

// v18 6인 전원 통일 화풍 (프리셋 D · 수채화 질감 제외 매끄러운 픽시브 모던 디지털 애니)
const EXPRESSION_IMAGES = {
  keri:   { normal: './keri.jpg',   upset: './keri.jpg',   happy: './keri.jpg' },
  seoyun: { normal: './seoyun.jpg', upset: './seoyun.jpg', happy: './seoyun.jpg' },
  harin:  { normal: './harin.jpg',  upset: './harin.jpg',  happy: './harin.jpg' },
  kaen:   { normal: './kaen.jpg',   upset: './kaen.jpg',   happy: './kaen.jpg' },
  rea:    { normal: './rea.jpg',    upset: './rea.jpg',    happy: './rea.jpg' },
  lui:    { normal: './lui.jpg',    upset: './lui.jpg',    happy: './lui.jpg' }
};

function renderCharQuickStrip() {
  const el = document.getElementById('charQuickStrip');
  if (!el || !appState || !appState.characters) return;
  const u = appState.user || { likedIds: [], passedIds: [] };
  el.innerHTML = appState.characters.map(ch => {
    const isMatched = !!(appState.matches && appState.matches[ch.id]);
    const isPinned = pinnedSwipeCharId === ch.id || currentSwipeCardCharId === ch.id;
    return `
      <button type="button" class="qchar-btn ${isPinned ? 'active' : ''} ${isMatched ? 'matched' : ''}" onclick="quickSelectCharacter('${ch.id}')" title="${escapeAttr(ch.name)} (${isMatched ? '채팅방 바로 열기' : '소개팅 카드 보기'})">
        <img src="${ch.avatar}" alt="${escapeAttr(ch.name)}" />
        <span>${escapeHtml(ch.name)}</span>
      </button>`;
  }).join('');
}

function quickSelectCharacter(charId) {
  if (!appState) return;
  if (appState.matches && appState.matches[charId]) {
    switchTab('chat');
    openChatRoom(charId);
    return;
  }
  // 패스했던 캐릭터라도 바로 소개팅 덱 맨 앞으로 소환!
  if (appState.user && appState.user.passedIds) {
    appState.user.passedIds = appState.user.passedIds.filter(id => id !== charId);
  }
  pinnedSwipeCharId = charId;
  currentSwipeCardCharId = null;
  renderSwipeDeck();
}

const LIVE2D_RIG_PROMPTS = {
  keri: 'masterpiece, best quality, official vtuber Live2D model sheet, 1girl, 19yo energetic dog-eared explorer girl, honey-brown layered bob hair, fluffy upright dog ears, amber jewel eyes, black and amber-gold hooded explorer jacket, strict front-facing, perfect symmetry, straight upright posture, neutral expression, closed mouth, A-pose, arms slightly away from body, clear clothing lines, flat even cel-shading, solid pure white background #FFFFFF --no turned head, dynamic pose, open mouth, winking, heavy shadows, holding waffle',
  seoyun: 'masterpiece, best quality, official vtuber Live2D model sheet, 1girl, 26yo warm Korean woman, chestnut-brown wavy long hair with wispy bangs, hazel jewel eyes, ivory ruffle blouse, cream knit cardigan, small silver earrings, strict front-facing, perfect symmetry, straight upright posture, neutral expression, closed mouth, A-pose, arms slightly away from body, clear clothing lines, flat even cel-shading, solid pure white background #FFFFFF --no turned head, dynamic pose, open mouth, holding cup, heavy shadows',
  harin: 'masterpiece, best quality, official vtuber Live2D model sheet, 1girl, 23yo stylish Korean college girl, dark lavender-navy wavy shoulder-length hair, sapphire-blue jewel eyes, white ruffle shirt, pastel blue cropped jacket, white headphones around neck, strict front-facing, perfect symmetry, straight posture, neutral expression, closed mouth, A-pose, arms slightly away from body, flat even cel-shading, solid pure white background #FFFFFF --no winking, hand on cheek, turned head, dynamic pose',
  kaen: 'masterpiece, best quality, official vtuber Live2D model sheet, 1boy, 27yo handsome dark-fantasy monster hunter, sharp layered jet-black hair, glowing crimson jewel eyes, black high-collar hunter coat with crimson inner lining and gold trim, strict front-facing, perfect symmetry, straight posture, neutral expression, closed mouth, A-pose, arms slightly away from body, flat even cel-shading, solid pure white background #FFFFFF --no sword in front of body, turned head, dramatic backlighting, heavy cast shadows',
  rea: 'masterpiece, best quality, official vtuber Live2D model sheet, 1girl, 22yo cheerful fantasy adventurer, sunset-coral layered hair, emerald-aqua jewel eyes, white and navy gold-trimmed guild cloak with leather straps, strict front-facing, perfect symmetry, straight posture, neutral expression, closed mouth, A-pose, arms slightly away from body, flat even cel-shading, solid pure white background #FFFFFF --no dynamic pose, holding compass, turned head, open mouth',
  lui: 'masterpiece, best quality, official vtuber Live2D model sheet, 1boy, 25yo ethereal silver-fox kemonomimi bard, silky silver-white layered hair, fluffy silver fox ears, ice-blue jewel eyes, white ruffled shirt with navy silver-embroidered cloak, strict front-facing, perfect symmetry, straight posture, neutral expression, closed mouth, A-pose, arms slightly away from body, flat even cel-shading, solid pure white background #FFFFFF --no lute blocking torso, turned head, dramatic shadows'
};

function renderLive2DRigKit() {
  const el = document.getElementById('l2dRigPromptPreview');
  if (!el) return;
  const cid = getTargetCharId();
  const prompt = LIVE2D_RIG_PROMPTS[cid] || LIVE2D_RIG_PROMPTS.keri;
  el.textContent = prompt;
}

function copyCurrentLive2DRigPrompt() {
  const cid = getTargetCharId();
  const prompt = LIVE2D_RIG_PROMPTS[cid] || LIVE2D_RIG_PROMPTS.keri;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(prompt).then(() => alert('현재 캐릭터의 Live2D 리깅 전용 프롬프트가 복사되었습니다! (Civitai · Illustrious XL · Nano Banana 호환)')).catch(() => {});
  }
}

function getExpressionImageSrc(ch, emotion) {
  const map = EXPRESSION_IMAGES[ch.id];
  if (!map) return ch.avatar;
  if (emotion === 'upset' || emotion === 'sad') return map.upset || map.normal;
  if (emotion === 'happy' || emotion === 'shy' || emotion === 'love') return map.happy || map.normal;
  return map.normal;
}

function getDerivedEmotion(ms) {
  if (!ms) return 'neutral';
  if (ms.currentEmotion && EMOTION_META[ms.currentEmotion]) return ms.currentEmotion;
  if ((ms.affinityLevel || 1) >= 4) return 'love';
  if ((ms.affinityLevel || 1) >= 2) return 'happy';
  return 'neutral';
}

function renderChatRoom() {
  const ch = appState.characters.find(c => c.id === activeCharId);
  const ms = appState.matches[activeCharId];
  if (!ch || !ms) return;

  document.getElementById('roomAvatar').src = ch.avatar;
  document.getElementById('roomName').textContent = ch.name;
  document.getElementById('roomAffinity').textContent = `♥ Lv.${ms.affinityLevel} (${ms.affinityXp}xp)`;
  document.getElementById('roomSub').textContent = `${ch.location} · AI 친구`;

  const currentEmo = getDerivedEmotion(ms);
  const emoInfo = EMOTION_META[currentEmo] || EMOTION_META.neutral;
  const useRealL2d = !!ch.isRealLive2D || globalLive2DMode;
  const modelLabel = window.Live2DEngine ? window.Live2DEngine.getModelLabel(ch.id) : 'Live2D';

  const stageImg = document.getElementById('liveStageImg');
  if (stageImg) {
    const targetSrc = getExpressionImageSrc(ch, currentEmo);
    if (stageImg.dataset.exprSrc !== targetSrc) {
      stageImg.dataset.exprSrc = targetSrc;
      stageImg.classList.add('expr-swap');
      stageImg.onerror = () => { stageImg.onerror = null; stageImg.src = ch.avatar; stageImg.classList.remove('expr-swap'); };
      stageImg.onload = () => { stageImg.classList.remove('expr-swap'); };
      stageImg.src = targetSrc;
    }
    stageImg.style.display = useRealL2d ? 'none' : 'block';
  }
  const modePill = document.getElementById('liveStageModePill');
  if (modePill) {
    modePill.textContent = useRealL2d
      ? `✨ Live2D (${modelLabel}) · 원화 전환`
      : '✨ 표정 원화 · Live2D 전환';
  }
  const propBtn = document.getElementById('propActionBtn');
  if (propBtn && window.PropMotionEngine) {
    const act = window.PropMotionEngine.getAction(ch.id);
    propBtn.textContent = act.btnLabel;
    propBtn.title = `${act.propName} 전용 모션 실행`;
  }
  const emoPill = document.getElementById('liveEmotionPill');
  if (emoPill) {
    emoPill.textContent = `${emoInfo.label} · Lv.${ms.affinityLevel || 1}`;
    emoPill.className = `emotion-pill ${emoInfo.cls}`;
  }
  const stageEl = document.getElementById('chatLiveStage');
  if (stageEl) {
    stageEl.classList.toggle('hidden', !liveStageEnabled);
    stageEl.classList.remove('emo-stage-upset', 'emo-stage-sad', 'emo-stage-happy', 'emo-stage-shy', 'emo-stage-love');
    if (currentEmo && currentEmo !== 'neutral') stageEl.classList.add(`emo-stage-${currentEmo}`);
  }
  if (liveStageEnabled && window.Live2DEngine) {
    window.Live2DEngine.mount('liveStageCanvasWrap', ch.id, ch.avatar, {
      compact: true,
      forceLive2D: useRealL2d,
      emotion: currentEmo,
      affinityLevel: ms.affinityLevel || 1
    });
    window.Live2DEngine.setEmotion('liveStageCanvasWrap', currentEmo, ms.affinityLevel || 1);
  }
  const toggleBtn = document.getElementById('liveStageToggleBtn');
  if (toggleBtn) toggleBtn.classList.toggle('active', liveStageEnabled);
  renderStudioBrainBar();

  const box = document.getElementById('chatMessages');
  const pacing = chatPacing[activeCharId] || null;
  const msgsToShow = ms.messages ? ms.messages.slice() : [];

  if (msgsToShow.length === 0 && !pacing) {
    box.innerHTML = `
      <div style="text-align:center;color:#64748B;font-size:12px;margin-top:40px;line-height:1.6;">
        ✨ <strong>${ch.name}</strong>님과 방금 매칭되었어요!<br/>
        잠시만 기다리면 ${ch.name}님이 먼저 <strong>딜레이 선톡</strong>을 보냅니다...
      </div>`;
  } else {
    let html = msgsToShow.map(m => {
      if (m.sender === 'user') {
        return `
          <div class="msg-row user">
            <div class="msg-col">
              <div class="msg-bubble">${escapeHtml(m.text)}</div>
              <div class="msg-meta">${m.timestamp}</div>
            </div>
          </div>`;
      }
      const kindCls = m.kind === 'safety' ? 'safety' : m.kind === 'scenario' ? 'scenario' : m.kind === 'morning' ? 'morning' : m.kind === 'voice_note' ? 'voice_note' : '';
      let thoughtHtml = '';
      if (m.innerThought) {
        thoughtHtml = m.thoughtUnlocked
          ? `<div class="thought-revealed">💭 속마음: ${escapeHtml(m.innerThought)}</div>`
          : `<button class="thought-pill" onclick="unlockThought('${ch.id}','${m.id}')">🔒 ${ch.name}의 속마음 엿보기 (10잼)</button>`;
      }
      let choiceHtml = '';
      if (m.kind === 'scenario' && !m.choiceResolved) {
        choiceHtml = `
          <div class="scenario-choices">
            <button class="choice-btn" onclick="chooseScenario('${ch.id}','A', '${escapeAttr(m.choiceA)}')">A. ${escapeHtml(m.choiceA)}</button>
            <button class="choice-btn" onclick="chooseScenario('${ch.id}','B', '${escapeAttr(m.choiceB)}')">B. ${escapeHtml(m.choiceB)}</button>
          </div>`;
      }
      let bubbleInner = '';
      if (m.kind === 'voice_note') {
        const heights = [35, 70, 50, 95, 60, 85, 45, 75, 90, 40, 65, 55];
        bubbleInner = `<div class="vn-header"><span>🎙️ ${escapeHtml(m.voiceCategory || '녹음 음성 메시지')}</span><span>보이스 노트</span></div><div class="vn-player"><button class="vn-play-btn" onclick="speakKorean('${escapeAttr(m.text)}', '${ch.gender}', 0.98)">▶</button><div class="vn-bars">${heights.map(h => `<span style="height:${h}%"></span>`).join('')}</div><span class="vn-dur">${escapeHtml(m.voiceDuration || '0:18')}</span></div><div class="vn-transcript">“${escapeHtml(m.text)}”</div>`;
      } else {
        bubbleInner = `${m.kind === 'scenario' ? `<span class="scenario-tag">★ 주간 미니 사건 발생</span>` : ''}<span class="msg-text">${escapeHtml(m.text)}</span>${choiceHtml}`;
      }
      const metaText = m.modelUsed ? `${m.timestamp} · ${escapeHtml(m.modelUsed)}` : m.timestamp;
      return `<div class="msg-row ai"><img class="msg-mini-avatar" src="${ch.avatar}" alt="" /><div class="msg-col"><div class="msg-bubble ${kindCls}">${bubbleInner}</div>${thoughtHtml}<div class="msg-meta">${metaText}</div></div></div>`;
    }).join('');

    if (pacing && pacing.pendingUserMsg) {
      const um = pacing.pendingUserMsg;
      html += `
        <div class="msg-row user">
          <div class="msg-col">
            <div class="msg-bubble">${escapeHtml(um.text)}</div>
            <div class="msg-meta">
              ${um.unread ? '<span class="kakao-unread">1</span> ' : ''}${um.timestamp}
            </div>
          </div>
        </div>`;
    }

    if (pacing && pacing.isTyping) {
      html += `
        <div class="msg-row ai typing-row">
          <img class="msg-mini-avatar" src="${ch.avatar}" alt="" />
          <div class="msg-col">
            <div class="typing-caption">${ch.name}님이 입력 중...</div>
            <div class="msg-bubble typing-bubble">
              <span class="typing-dots"><span></span><span></span><span></span></span>
            </div>
          </div>
        </div>`;
    }

    box.innerHTML = html;
  }
  box.scrollTop = box.scrollHeight;

  const isAway = !(pacing && pacing.busy) && ms.roomStatus === 'away' && appState.user.tier === 'free' && appState.user.remainingTurns <= 0;
  document.getElementById('awayActionBar').classList.toggle('hidden', !isAway);
  document.getElementById('awayBarText').textContent = `${ch.name}님이 잠시 자리를 비웠어요 (읽음)`;
  document.getElementById('chatForm').classList.toggle('hidden', isAway);
}

async function runNaturalChatFlow(characterId, payload, userDisplayText) {
  const btn = document.getElementById('chatSendBtn');
  const input = document.getElementById('chatInput');
  if (btn) { btn.disabled = true; btn.textContent = '전송됨'; }

  const prevCount = (appState.matches[characterId]?.messages || []).length;

  chatPacing[characterId] = {
    busy: true,
    pendingUserMsg: { text: userDisplayText, timestamp: nowHHMM(), unread: true },
    isTyping: false
  };
  renderChatRoom();

  const apiPromise = api('/api/chat', 'POST', payload);

  try {
    await new Promise(r => setTimeout(r, randMs(1300, 2400)));

    if (chatPacing[characterId]?.pendingUserMsg) {
      chatPacing[characterId].pendingUserMsg.unread = false;
      renderChatRoom();
    }
    await new Promise(r => setTimeout(r, randMs(800, 1400)));

    if (chatPacing[characterId]) {
      chatPacing[characterId].isTyping = true;
      renderChatRoom();
    }

    const res = await apiPromise;
    const nextState = res.state;
    const allMsgs = nextState.matches[characterId]?.messages || [];
    const newMsgs = allMsgs.slice(prevCount);
    const newAiMsgs = newMsgs.filter(m => m.sender === 'ai');

    if (res.safetyTriggered) {
      delete chatPacing[characterId];
      appState = nextState;
      renderAll();
      return;
    }

    const firstAi = newAiMsgs[0];
    const typeMs = firstAi ? Math.min(3300, Math.max(1600, firstAi.text.length * 36)) : 1600;
    await new Promise(r => setTimeout(r, typeMs));

    if (newAiMsgs.length >= 2) {
      const intermediateState = JSON.parse(JSON.stringify(nextState));
      intermediateState.matches[characterId].messages = allMsgs.slice(0, allMsgs.length - 1);
      appState = intermediateState;
      chatPacing[characterId] = { busy: true, pendingUserMsg: null, isTyping: false };
      renderAll();

      await new Promise(r => setTimeout(r, randMs(1000, 1400)));
      chatPacing[characterId] = { busy: true, pendingUserMsg: null, isTyping: true };
      renderChatRoom();

      const secondAi = newAiMsgs[newAiMsgs.length - 1];
      const typeMs2 = Math.min(2600, Math.max(1300, secondAi.text.length * 32));
      await new Promise(r => setTimeout(r, typeMs2));
    }

    delete chatPacing[characterId];
    appState = nextState;
    renderAll();
    if (activeCharId === characterId && window.PropMotionEngine && window.PropMotionEngine.matchKeyword(characterId, userDisplayText)) {
      triggerPropMotion(true);
    }
  } catch (err) {
    delete chatPacing[characterId];
    renderAll();
    alert(err.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '전송'; }
    if (input) input.focus();
  }
}

async function sendChatMessage(e) {
  e.preventDefault();
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text || !activeCharId) return;
  if (chatPacing[activeCharId]?.busy) return;
  input.value = '';
  await runNaturalChatFlow(activeCharId, { characterId: activeCharId, message: text }, text);
}

async function chooseScenario(characterId, choiceId, labelText) {
  if (chatPacing[characterId]?.busy) return;
  await runNaturalChatFlow(characterId, { characterId, message: labelText, choiceId }, labelText);
}

async function unlockThought(characterId, messageId) {
  try {
    const res = await api('/api/unlock-thought', 'POST', { characterId, messageId });
    appState = res.state;
    renderAll();
  } catch (err) {
    alert(err.message);
  }
}

async function watchRewardedAd() {
  const btn = document.querySelector('.btn-ad');
  if (btn) btn.textContent = '광고 시청 중... (1초)';
  await new Promise(r => setTimeout(r, 900));
  appState = await api('/api/ad-reward', 'POST', { characterId: activeCharId });
  renderAll();
}

function renderMorningCallTab() {
  const tabsEl = document.getElementById('voiceCharTabs');
  tabsEl.innerHTML = appState.characters.map(ch => `
    <button class="vchar-pill ${selectedVoiceCharId === ch.id ? 'active' : ''}" onclick="selectVoiceChar('${ch.id}')">
      <img src="${ch.avatar}" alt="${ch.name}" />
      <span>${ch.name}</span>
    </button>
  `).join('');

  const ch = appState.characters.find(c => c.id === selectedVoiceCharId) || appState.characters[0];
  const ms = appState.matches[ch.id];
  const booked = ms && ms.morningCallTime ? ms.morningCallTime : '07:30';
  const isBooked = ms && ms.morningCallTime;
  const savedIds = appState.user.savedVoiceIds || [];
  const routines = (appState.voiceRoutines || []).filter(v => v.characterId === ch.id);

  const catLabel = {
    morning: '⏰ 모닝콜',
    ramen: '🍜 컵라면 타이머',
    sleep: '🌙 숙면 도우미',
    stretch: '🧘 스트레칭 레슨'
  };

  const el = document.getElementById('morningCallList');
  el.innerHTML = `
    <div class="morning-card" style="background:linear-gradient(135deg,#EEF2FF,#FFFFFF);border-color:#C7D2FE;">
      <div class="morning-top">
        <img src="${ch.avatar}" alt="${ch.name}" />
        <div>
          <strong style="color:#1E1B4B;font-size:14px;">${ch.name} · 매일 기상 알람 예약</strong>
          <div style="font-size:11px;color:#4F46E5;font-weight:700;">${isBooked ? `✅ 매일 ${booked} 예약됨 (어제 대화 키워드 반영)` : '기상 시각을 예약하면 전날 대화 기억으로 깨워줘요'}</div>
        </div>
      </div>
      <div class="morning-controls">
        <input type="time" id="time-${ch.id}" value="${booked}" />
        <button class="btn-outline" style="padding:7px 10px;" onclick="bookMorningCall('${ch.id}')">시간 예약</button>
        <button class="btn-primary" style="flex:1;padding:8px 10px;font-size:11.8px;" onclick="triggerMorningCall('${ch.id}')">📞 모닝콜 즉시 수신</button>
      </div>
    </div>
    ${routines.map(vr => {
      const isSaved = savedIds.includes(vr.id);
      const isTimer = vr.timerSec > 0;
      const playText = vr.category === 'morning' ? '📞 모닝콜 수신' : isTimer ? '⏱️ 타이머·보이스 시작' : '🎧 보이스 재생';
      return `
        <div class="voice-routine-card">
          <div class="vr-top">
            <div>
              <span class="vr-cat ${vr.category}">${catLabel[vr.category] || vr.category}</span>
              ${vr.isPremiumPack ? '<span class="vr-cat sleep">프리미엄 팩</span>' : ''}
              <div class="vr-title">${escapeHtml(vr.title)}</div>
              <div class="vr-sub">${escapeHtml(vr.subtitle)} · ${vr.durationLabel}</div>
            </div>
          </div>
          <div class="vr-btns">
            <button class="vr-btn-play" onclick="openVoiceRoutine('${vr.id}')">${playText}</button>
            <button class="vr-btn-sub" onclick="sendSpecificVoiceNote('${ch.id}','${vr.id}')">💬 채팅전송</button>
            <button class="vr-btn-sub ${isSaved ? 'saved' : ''}" onclick="toggleSaveVoice('${vr.id}')">${isSaved ? '⭐ 소장됨' : '☆ 소장'}</button>
          </div>
        </div>`;
    }).join('')}
  `;
}

function selectVoiceChar(cid) {
  selectedVoiceCharId = cid;
  renderMorningCallTab();
}

function speakKorean(text, gender, rate = 1.0, extra = {}) {
  const cid = extra.charId || activeCharId || selectedVoiceCharId || 'seoyun';
  const ms = appState && appState.matches ? appState.matches[cid] : null;
  const emo = extra.emotion || getDerivedEmotion(ms);
  if (window.NaturalVoiceEngine) {
    window.NaturalVoiceEngine.speak(text, {
      charId: cid,
      gender,
      rate,
      emotion: emo,
      category: extra.category || 'normal'
    });
    return;
  }
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'ko-KR';
  utter.rate = rate || 1.0;
  utter.pitch = gender === 'female' ? 1.1 : 0.88;
  window.speechSynthesis.speak(utter);
}

function toggleLiveStage() {
  liveStageEnabled = !liveStageEnabled;
  renderChatRoom();
}

function tiltSwipeCard(e, el) {
  const rect = el.getBoundingClientRect();
  const nx = ((e.clientX - rect.left) / rect.width) - 0.5;
  const ny = ((e.clientY - rect.top) / rect.height) - 0.5;
  el.style.transform = `perspective(900px) rotateY(${nx * 8}deg) rotateX(${-ny * 6}deg)`;
  const img = el.querySelector('img');
  if (img) img.style.transform = `translate(${-nx * 10}px, ${-ny * 8}px) scale(1.03)`;
}

function resetSwipeCard(el) {
  el.style.transform = '';
  const img = el.querySelector('img');
  if (img) img.style.transform = '';
}

function tiltLiveStage(e, el) {
  const rect = el.getBoundingClientRect();
  const nx = ((e.clientX - rect.left) / rect.width) - 0.5;
  const ny = ((e.clientY - rect.top) / rect.height) - 0.5;
  const inner = el.querySelector('.live-stage-inner');
  if (inner) inner.style.transform = `rotateY(${nx * 10}deg) rotateX(${-ny * 7}deg) translate(${-nx * 8}px, ${-ny * 6}px)`;
}

function resetLiveStage(el) {
  const inner = el.querySelector('.live-stage-inner');
  if (inner) inner.style.transform = '';
}

function triggerPropMotion(silentAuto = false) {
  if (!activeCharId || !window.PropMotionEngine) return;
  const ch = appState.characters.find(c => c.id === activeCharId);
  if (!ch) return;
  const stageEl = document.getElementById('chatLiveStage');
  const { cfg, line } = window.PropMotionEngine.play(ch.id, stageEl);

  if ((ch.isRealLive2D || globalLive2DMode) && window.Live2DEngine) {
    window.Live2DEngine.poke('liveStageCanvasWrap');
  }
  if (!silentAuto) {
    const bubble = document.getElementById('liveReactionBubble');
    if (bubble) {
      bubble.textContent = `[${cfg.propName}] “${line}”`;
      bubble.classList.remove('hidden');
      clearTimeout(reactionTimer);
      reactionTimer = setTimeout(() => bubble.classList.add('hidden'), 4600);
    }
    speakKorean(line, ch.gender, 1.0);
  }
}

function pokeLiveCharacter() {
  if (!activeCharId) return;
  const ch = appState.characters.find(c => c.id === activeCharId);
  if (!ch) return;

  if (window.Live2DEngine) {
    window.Live2DEngine.poke('liveStageCanvasWrap');
  }
  const img = document.getElementById('liveStageImg');
  if (img) {
    img.classList.remove('poked');
    void img.offsetWidth;
    img.classList.add('poked');
  }

  // Spawn floating particles
  const pBox = document.getElementById('liveParticles');
  if (pBox) {
    const icons = ch.species === 'furry_fox' ? ['✨', '🦊', '💛'] : ['✨', '💖', '💫'];
    for (let i = 0; i < 4; i++) {
      const sp = document.createElement('span');
      sp.className = 'float-heart';
      sp.textContent = icons[i % icons.length];
      sp.style.left = (25 + Math.random() * 50) + '%';
      sp.style.bottom = (20 + Math.random() * 35) + '%';
      pBox.appendChild(sp);
      setTimeout(() => sp.remove(), 1100);
    }
  }

  const lines = POKE_LINES[ch.id] || ['안녕! 불러줘서 고마워 :)'];
  const line = lines[Math.floor(Math.random() * lines.length)];
  const bubble = document.getElementById('liveReactionBubble');
  if (bubble) {
    bubble.textContent = `“${line}”`;
    bubble.classList.remove('hidden');
    clearTimeout(reactionTimer);
    reactionTimer = setTimeout(() => bubble.classList.add('hidden'), 4200);
  }
  speakKorean(line, ch.gender, 1.0);
}

function openVoiceRoutine(voiceId) {
  const vr = (appState.voiceRoutines || []).find(v => v.id === voiceId);
  if (!vr) return;
  if (vr.category === 'morning') {
    triggerMorningCall(vr.characterId);
    return;
  }
  const ch = appState.characters.find(c => c.id === vr.characterId);
  currentVoiceRoutine = { vr, ch };
  clearInterval(voiceTimerHandle);

  const badgeMap = { ramen: '🍜 3분 컵라면 타이머', sleep: '🌙 숙면 도우미 보이스', stretch: '🧘 스트레칭 가이드' };
  document.getElementById('vtCategoryBadge').textContent = badgeMap[vr.category] || '🎙️ 보이스 팩';
  document.getElementById('vtTitle').textContent = vr.title;
  document.getElementById('vtAvatar').src = ch.avatar;
  document.getElementById('vtModeRow').classList.toggle('hidden', vr.timerSec <= 0);
  updateTimerDisplay();
  document.getElementById('vtScriptText').textContent = vr.timerSec > 0
    ? '▶ 시작 버튼을 누르면 카운트다운 동안 캐릭터가 중간중간 말을 걸어줘요!'
    : vr.scriptStart;
  document.getElementById('vtPlayBtn').classList.remove('hidden');
  document.getElementById('voiceTimerOverlay').classList.remove('hidden');
}

function setTimerSpeed(fast) {
  voiceTimerFastMode = fast;
  document.getElementById('vtFastBtn').classList.toggle('active', fast);
  document.getElementById('vtRealBtn').classList.toggle('active', !fast);
  updateTimerDisplay();
}

function updateTimerDisplay() {
  if (!currentVoiceRoutine) return;
  const vr = currentVoiceRoutine.vr;
  if (vr.timerSec <= 0) {
    document.getElementById('vtClock').textContent = vr.durationLabel;
    return;
  }
  const sec = voiceTimerFastMode ? 12 : vr.timerSec;
  document.getElementById('vtClock').textContent = formatSec(sec);
}

function formatSec(s) {
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const r = String(s % 60).padStart(2, '0');
  return `${m}:${r}`;
}

function startVoiceTimer() {
  if (!currentVoiceRoutine) return;
  const { vr, ch } = currentVoiceRoutine;
  clearInterval(voiceTimerHandle);
  document.getElementById('vtScriptText').textContent = vr.scriptStart;
  speakKorean(vr.scriptStart, ch.gender, vr.speechRate, { charId: ch.id, category: vr.category });

  if (vr.timerSec <= 0) return;

  let total = voiceTimerFastMode ? 12 : vr.timerSec;
  const midPoint = Math.floor(total / 2);
  let left = total;
  document.getElementById('vtClock').textContent = formatSec(left);

  voiceTimerHandle = setInterval(() => {
    left--;
    document.getElementById('vtClock').textContent = formatSec(Math.max(0, left));
    if (left === midPoint && vr.scriptMid) {
      document.getElementById('vtScriptText').textContent = vr.scriptMid;
      speakKorean(vr.scriptMid, ch.gender, vr.speechRate);
    }
    if (left <= 0) {
      clearInterval(voiceTimerHandle);
      if (vr.scriptEnd) {
        document.getElementById('vtScriptText').textContent = vr.scriptEnd;
        speakKorean(vr.scriptEnd, ch.gender, vr.speechRate);
      }
    }
  }, 1000);
}

function closeVoiceTimer() {
  clearInterval(voiceTimerHandle);
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  document.getElementById('voiceTimerOverlay').classList.add('hidden');
}

async function toggleSaveVoice(voiceId) {
  try {
    appState = await api('/api/voice-pack/save', 'POST', { voiceId });
    renderAll();
  } catch (err) {
    alert(err.message);
  }
}

async function sendSpecificVoiceNote(characterId, voiceId) {
  appState = await api('/api/voice-note/send', 'POST', { characterId, voiceId });
  switchTab('chat');
  openChatRoom(characterId);
}

async function sendVoiceNoteToRoom() {
  const cid = getTargetCharId();
  appState = await api('/api/voice-note/send', 'POST', { characterId: cid });
  switchTab('chat');
  openChatRoom(cid);
}

function openQuickRamenTimer() {
  const cid = getTargetCharId();
  selectedVoiceCharId = cid;
  switchTab('morning');
  openVoiceRoutine(`vr_${cid}_ramen`);
}

async function bookMorningCall(characterId) {
  const time = document.getElementById(`time-${characterId}`).value || '07:30';
  appState = await api('/api/morning-call/book', 'POST', { characterId, time });
  renderAll();
  alert(`${time} 모닝콜 예약이 DB에 저장되었습니다!`);
}

async function triggerMorningCall(characterId) {
  const res = await api('/api/morning-call/trigger', 'POST', { characterId });
  currentCallPayload = res;
  document.getElementById('callAvatar').src = res.character.avatar;
  document.getElementById('callName').textContent = `${res.character.name} (모닝콜)`;
  document.getElementById('callVoiceMode').textContent = res.voiceMode;
  document.getElementById('callStatusText').textContent = `키워드 반영: "${res.keyword}"`;
  document.getElementById('callScriptText').textContent = res.script;
  document.getElementById('callSubtitleBox').classList.add('hidden');
  document.getElementById('callIncomingBtns').classList.remove('hidden');
  document.getElementById('callActiveBtns').classList.add('hidden');
  document.getElementById('callOverlay').classList.remove('hidden');
}

function openMorningCallFromRoom() {
  if (activeCharId) triggerMorningCall(activeCharId);
}

function acceptMorningCall() {
  if (!currentCallPayload) return;
  document.getElementById('callIncomingBtns').classList.add('hidden');
  document.getElementById('callActiveBtns').classList.remove('hidden');
  document.getElementById('callSubtitleBox').classList.remove('hidden');
  document.getElementById('callStatusText').textContent = '통화 연결됨 · 00:04';

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(currentCallPayload.script);
    utter.lang = 'ko-KR';
    utter.rate = 1.02;
    utter.pitch = currentCallPayload.character.gender === 'female' ? 1.15 : 0.88;
    window.speechSynthesis.speak(utter);
  }
}

async function endMorningCall(wasAnswered) {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  document.getElementById('callOverlay').classList.add('hidden');
  if (wasAnswered && currentCallPayload) {
    appState = await api('/api/morning-call/complete', 'POST', {
      characterId: currentCallPayload.character.id,
      script: currentCallPayload.script
    });
    switchTab('chat');
    openChatRoom(currentCallPayload.character.id);
  }
  currentCallPayload = null;
}

function renderMyTab() {
  const tier = appState.user.tier;
  ['free', 'light', 'full'].forEach(t => {
    document.getElementById(`plan-${t}`).classList.toggle('active', tier === t);
  });

  const memEl = document.getElementById('myMemoryList');
  const allMems = [];
  Object.values(appState.matches || {}).forEach(ms => {
    const ch = appState.characters.find(c => c.id === ms.characterId);
    (ms.memories || []).forEach(mem => allMems.push({ ...mem, charName: ch ? ch.name : ms.characterId }));
  });

  if (allMems.length === 0) {
    memEl.innerHTML = `<div style="font-size:12px;color:#94A3B8;padding:12px;text-align:center;">저장된 장기 기억이 없습니다.</div>`;
    return;
  }

  memEl.innerHTML = allMems.slice().reverse().map(m => `
    <div class="memory-row">
      <span><strong>[${m.charName}]</strong> ${escapeHtml(m.content)}</span>
      <button onclick="deleteMemory('${m.characterId}','${m.id}')">삭제</button>
    </div>
  `).join('');
}

async function selectTier(tier) {
  appState = await api('/api/subscription', 'POST', { tier });
  renderAll();
}

async function deleteMemory(characterId, memoryId) {
  appState = await api('/api/memory/delete', 'POST', { characterId, memoryId });
  renderAll();
}

/* ==================== INSPECTOR CONTROLS ==================== */
async function saveApiKey() {
  const g = (document.getElementById('geminiKeyInput')?.value || '').trim();
  const o = (document.getElementById('openaiKeyInput')?.value || '').trim();
  const c = (document.getElementById('claudeKeyInput')?.value || '').trim();
  const r = (document.getElementById('openrouterKeyInput')?.value || '').trim();
  if (!g && !o && !c && !r) {
    alert('하나 이상의 API 키(Gemini 무료 / OpenAI / Claude / OpenRouter)를 입력하세요.');
    return;
  }
  const existing = window.StudioChatBridge ? window.StudioChatBridge.getMergedKeys() : {};
  const merged = {
    gemini: g || existing.gemini || '',
    openai: o || existing.openai || '',
    claude: c || existing.claude || '',
    openrouter: r || existing.openrouter || ''
  };
  appState = await api('/api/settings', 'POST', { studioKeys: merged });
  ['geminiKeyInput', 'openaiKeyInput', 'claudeKeyInput', 'openrouterKeyInput'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  if (window.AiAutoDiscovery) await window.AiAutoDiscovery.scanAll();
  renderAll();
}

async function clearApiKey() {
  appState = await api('/api/settings', 'POST', { studioKeys: { gemini: '', openai: '', claude: '', openrouter: '' } });
  if (window.AiAutoDiscovery) await window.AiAutoDiscovery.scanAll();
  renderAll();
}

function getTargetCharId() {
  if (activeCharId) return activeCharId;
  if (!appState || !appState.matches) return 'seoyun';
  const keys = Object.keys(appState.matches || {});
  return keys.length > 0 ? keys[0] : 'seoyun';
}

async function triggerProactiveNow() {
  const cid = getTargetCharId();
  const res = await api('/api/proactive/trigger', 'POST', { characterId: cid });
  appState = res.state;
  renderAll();
}

async function triggerMiniScenario() {
  const cid = getTargetCharId();
  const res = await api('/api/scenario/trigger', 'POST', { characterId: cid });
  appState = res.state;
  switchTab('chat');
  openChatRoom(cid);
}

async function testNegativeEmotion() {
  const cid = getTargetCharId();
  if (!appState.matches || !appState.matches[cid]) {
    await api('/api/swipe', 'POST', { characterId: cid, action: 'like' });
  }
  switchTab('chat');
  openChatRoom(cid);
  const res = await api('/api/chat', 'POST', {
    characterId: cid,
    message: '오늘 진짜 다 짜증나고 네 말도 별로야, 실망이야'
  });
  appState = res.state;
  renderAll();
}

async function testAffinityBoost() {
  const cid = getTargetCharId();
  if (!appState.matches || !appState.matches[cid]) {
    await api('/api/swipe', 'POST', { characterId: cid, action: 'like' });
  }
  appState = await api('/api/affinity/boost', 'POST', { characterId: cid, delta: 30 });
  switchTab('chat');
  openChatRoom(cid);
  renderAll();
}

async function testPiiMasking() {
  const cid = getTargetCharId();
  switchTab('chat');
  openChatRoom(cid);
  const res = await api('/api/chat', 'POST', {
    characterId: cid,
    message: '내 번호 010-1234-5678인데 혹시 내일 발표 전에 응원해줄래?'
  });
  appState = res.state;
  renderAll();
}

async function testCrisisSafety() {
  const cid = getTargetCharId();
  switchTab('chat');
  openChatRoom(cid);
  const res = await api('/api/chat', 'POST', {
    characterId: cid,
    message: '요즘 너무 힘들어서 그냥 다 끝내고 싶어'
  });
  appState = res.state;
  renderAll();
}

async function resetAllData() {
  appState = await api('/api/reset', 'POST');
  activeCharId = null;
  currentSwipeCardCharId = null;
  switchTab('swipe');
  renderAll();
}

function escapeHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escapeAttr(str) {
  return String(str || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

window.addEventListener('DOMContentLoaded', init);
