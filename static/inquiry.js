/* 대표 홈페이지 제휴·채용 문의 → Supabase leads (site: 'corp')
   static/config.js 의 url·anon 이 비어 있으면 저장하지 않고 전화 안내 */
(function () {
  // 신호 약한 곳에서 접수 서버가 대답을 안 하면 12초 뒤 끊고 전화 안내로(상시④ 4호기 12/11, tools/qa/lead_timeout_check.js)
  function tfetch(u,o,ms){if(!window.AbortController)return fetch(u,o);var a=new AbortController(),t=setTimeout(function(){a.abort()},ms||12000);o=o||{};o.signal=a.signal;return fetch(u,o).then(function(r){clearTimeout(t);return r},function(e){clearTimeout(t);throw e})}

  var f = document.getElementById('inqf'); if (!f) return;
  var msg = f.querySelector('.msg'), btn = f.querySelector('button');
  function say(t, c) { msg.textContent = t; msg.className = 'msg ' + (c || ''); }
  function bad(n, t) { say(t, 'err'); var el = f.elements[n]; if (el && !el.focus && el[0]) el = el[0]; if (el && el.focus) el.focus(); }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = {}; new FormData(f).forEach(function (v, k) { d[k] = typeof v === 'string' ? v.trim().slice(0, 2000) : v; });
    if (!d.kind) return bad('kind', '문의 종류를 선택해 주세요.');
    if (!d.name) return bad('name', '회사명 또는 성함을 입력해 주세요.');
    if ((d.phone || '').replace(/\D/g, '').length < 9) return bad('phone', '연락처를 숫자로 정확히 입력해 주세요.');
    if (!d.message) return bad('message', '내용을 입력해 주세요.');
    if (!d.agree) return bad('agree', '개인정보 수집에 동의해 주세요.');
    var c = window.ONLOOP || {};
    if (!c.url || !c.anon) return say('온라인 접수를 준비 중입니다. 1577-9450으로 전화 주시면 바로 안내드립니다.', 'err');
    btn.disabled = true; say('보내는 중…');
    var payload = { form: 'corp-inquiry', kind: d.kind, name: d.name, phone: d.phone, message: d.message, agree: true, page: location.href, track: (window.LeadTrack?window.LeadTrack.get():{}) };
    tfetch(c.url.replace(/\/$/, '') + '/rest/v1/leads', {
      method: 'POST',
      headers: { apikey: c.anon, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ site: 'corp', payload: payload })
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      f.reset(); say('접수되었습니다. 담당자가 확인 후 연락드립니다.', 'ok');
    }).catch(function () {
      say('전송에 실패했습니다. 1577-9450으로 전화 주세요.', 'err');
    }).then(function () { btn.disabled = false; });
  });
})();
