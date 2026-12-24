/* HealthApp Web Demo Bridge
 * - Prevents google_sign_in_web network/runtime errors in static hosting
 * - Patches fetch, XHR, and WebSocket with genuine prototype inheritance so dart2js
 *   type checks (ws instanceof WebSocket, toString === "[object WebSocket]") succeed
 * - Persists Plan V2 previews/saves/lifecycle and chat sessions in sessionStorage
 * - Streams AI replies from the hosted LLM endpoint with grounded deterministic Vietnamese guidance
 */
(function () {
  'use strict';

  var API_HOST_RE = /healthapp-9router\.invalid|https?:\/\/(?:localhost|127\.0\.0\.1):8080|^\/api\/(?:plan-v2|nutrition)\/|^\/(?:workouts|chat|checkin)\//i;
  var WS_RE = /healthapp-9router\.invalid\/chat\/stream|\/chat\/stream\?/i;
  var GSI_RE = /accounts\.google\.com\/gsi\/client/i;
  var LLM_URL = 'https://drstone113-malpdfdetection.hf.space/api/v1/llm/chat';
  var STATE_KEY = 'healthapp_demo_state_v1';

  /* 0. Safe no-op Google Identity Services shim + local script loader intercept */
  (function installGsiShim() {
    var noop = function () {};
    window.google = window.google || {};
    window.google.accounts = window.google.accounts || {};
    window.google.accounts.id = window.google.accounts.id || {
      initialize: noop,
      prompt: function (cb) {
        if (typeof cb === 'function') {
          try {
            cb({
              isNotDisplayed: function () { return true; },
              isSkippedMoment: function () { return false; },
              isDismissedMoment: function () { return false; },
              getNotDisplayedReason: function () { return 'opt_out_or_no_session'; },
              getMomentType: function () { return 'display'; }
            });
          } catch (_) {}
        }
      },
      renderButton: noop,
      disableAutoSelect: noop,
      storeCredential: noop,
      cancel: noop,
      revoke: function (_hint, cb) { if (typeof cb === 'function') cb({ successful: true }); }
    };
    window.google.accounts.oauth2 = window.google.accounts.oauth2 || {
      initTokenClient: function () {
        return { requestAccessToken: noop };
      },
      initCodeClient: function () {
        return { requestCode: noop };
      },
      hasGrantedAllScopes: function () { return false; },
      hasGrantedAnyScope: function () { return false; },
      revoke: function (_token, cb) { if (typeof cb === 'function') cb(); }
    };

    var origAppendChild = Node.prototype.appendChild;
    Node.prototype.appendChild = function (child) {
      if (child && child.tagName === 'SCRIPT' && GSI_RE.test(String(child.src || ''))) {
        window.setTimeout(function () {
          if (typeof window.onGoogleLibraryLoad === 'function') {
            try { window.onGoogleLibraryLoad(); } catch (_) {}
          }
          if (typeof child.onload === 'function') {
            try { child.onload(new Event('load')); } catch (_) {}
          }
          try { child.dispatchEvent(new Event('load')); } catch (_) {}
        }, 0);
        return child;
      }
      return origAppendChild.call(this, child);
    };
  })();

  /* Local dataset caches */
  var dishesCache = null;
  var foodsCache = null;
  var origFetch = window.fetch.bind(window);

  function loadLocalJson(relPath) {
    return origFetch(relPath).then(function (r) {
      if (!r.ok) return [];
      return r.json();
    }).catch(function () { return []; });
  }

  function getDishes() {
    if (dishesCache) return Promise.resolve(dishesCache);
    return loadLocalJson('./data/vietnamese_dishes.json').then(function (data) {
      dishesCache = Array.isArray(data) ? data : [];
      return dishesCache;
    });
  }

  function getFoods() {
    if (foodsCache) return Promise.resolve(foodsCache);
    return loadLocalJson('./data/vietnamese_foods.json').then(function (data) {
      foodsCache = Array.isArray(data) ? data : [];
      return foodsCache;
    });
  }

  /* Session-persisted demo state for Plan V2 & Chat Sessions */
  function loadState() {
    try {
      var raw = window.sessionStorage.getItem(STATE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            previews: Array.isArray(parsed.previews) ? parsed.previews : [],
            plans: Array.isArray(parsed.plans) ? parsed.plans : [],
            sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
            messages: (parsed.messages && typeof parsed.messages === 'object') ? parsed.messages : {},
            events: (parsed.events && typeof parsed.events === 'object') ? parsed.events : {},
            seq: Number(parsed.seq || 1)
          };
        }
      }
    } catch (_) {}
    return { previews: [], plans: [], sessions: [], messages: {}, events: {}, seq: 1 };
  }

  function saveState(st) {
    try {
      window.sessionStorage.setItem(STATE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  function nextId(prefix) {
    var st = loadState();
    var id = prefix + '-' + st.seq;
    st.seq += 1;
    saveState(st);
    return id;
  }

  function parseJsonBody(raw) {
    if (!raw) return {};
    if (typeof raw === 'string') {
      try { return JSON.parse(raw); } catch (_) { return {}; }
    }
    if (raw instanceof URLSearchParams) {
      var o = {};
      raw.forEach(function (v, k) { o[k] = v; });
      return o;
    }
    if (typeof raw === 'object') return raw;
    return {};
  }

  function isoDate(d) {
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function dateList(startStr, endStr) {
    var start = startStr ? new Date(startStr + 'T00:00:00') : new Date();
    var end = endStr ? new Date(endStr + 'T00:00:00') : new Date(start.getTime() + 6 * 86400000);
    if (isNaN(start.getTime())) start = new Date();
    if (isNaN(end.getTime()) || end < start) end = new Date(start.getTime() + 6 * 86400000);
    var out = [];
    var cur = new Date(start.getTime());
    var guard = 0;
    while (cur <= end && guard < 14) {
      out.push(isoDate(cur));
      cur.setDate(cur.getDate() + 1);
      guard += 1;
    }
    return out;
  }

  var DAY_MEALS = [
    [
      { slot: 'breakfast', name: 'Phở bò tái ít bánh', cal: 460, p: 32, c: 54, f: 12 },
      { slot: 'lunch', name: 'Cơm gạo lứt ức gà áp chảo', cal: 640, p: 46, c: 68, f: 16 },
      { slot: 'dinner', name: 'Cá hồi nướng măng tây và khoai lang', cal: 580, p: 40, c: 48, f: 22 },
      { slot: 'snack', name: 'Sữa chua Hy Lạp và chuối', cal: 240, p: 16, c: 28, f: 6 }
    ],
    [
      { slot: 'breakfast', name: 'Bánh mì nguyên cám trứng ốp la', cal: 430, p: 24, c: 46, f: 15 },
      { slot: 'lunch', name: 'Bún thịt nướng ít mỡ kèm rau sống', cal: 620, p: 38, c: 70, f: 18 },
      { slot: 'dinner', name: 'Đậu hũ sốt cà, canh rau ngót thịt bằm', cal: 560, p: 34, c: 52, f: 20 },
      { slot: 'snack', name: 'Hạnh nhân rang và táo', cal: 250, p: 8, c: 26, f: 14 }
    ],
    [
      { slot: 'breakfast', name: 'Cháo yến mạch thịt bằm nấm hương', cal: 420, p: 26, c: 52, f: 10 },
      { slot: 'lunch', name: 'Cơm tấm sườn nạc bì chả hấp', cal: 670, p: 40, c: 76, f: 20 },
      { slot: 'dinner', name: 'Tôm hấp sả, salad rau trộn dầu ô liu', cal: 520, p: 38, c: 36, f: 20 },
      { slot: 'snack', name: 'Sinh tố chuối bơ đậu phộng nhẹ', cal: 270, p: 10, c: 32, f: 12 }
    ]
  ];

  var DAY_WORKOUTS = [
    { name: 'Thân trên (Push)', mins: 45, kcal: 290, desc: 'Chống đẩy, đẩy ngực tạ đơn, vai và tay sau (3 hiệp x 10-12 lần).' },
    { name: 'Cardio đi bộ nhanh / chạy nhẹ', mins: 35, kcal: 260, desc: 'Khởi động 5 phút, duy trì nhịp tim vùng 2 khoảng 25 phút, giãn cơ.' },
    { name: 'Thân dưới (Legs & Core)', mins: 45, kcal: 330, desc: 'Squat, RDL, lunge và plank 3 hiệp x 45 giây.' },
    { name: 'Phục hồi chủ động', mins: 25, kcal: 120, desc: 'Giãn cơ toàn thân, mở khớp hông và đi bộ thư giãn.' },
    { name: 'Thân trên (Pull)', mins: 45, kcal: 285, desc: 'Kéo xô, row tạ đơn, tay trước và core.' }
  ];

  function buildDemoPlan(payload) {
    var domain = String(payload.domain || 'nutrition').toLowerCase();
    var dates = dateList(payload.period_start, payload.period_end);
    var planId = nextId('plan-v2');
    var revId = 'rev-1';
    var nowIso = new Date().toISOString();
    var includeMeals = domain === 'nutrition' || domain === 'combined' || domain === 'all';
    var includeWorkouts = domain === 'workout' || domain === 'exercise' || domain === 'combined' || domain === 'all';

    var days = dates.map(function (dateStr, idx) {
      var items = [];
      if (includeMeals) {
        var meals = DAY_MEALS[idx % DAY_MEALS.length];
        meals.forEach(function (m, mi) {
          items.push({
            item_id: planId + '-d' + idx + '-m' + mi,
            item_type: 'meal',
            domain: 'nutrition',
            meal_type: m.slot,
            title: m.name,
            name: m.name,
            total_calories: m.cal,
            total_protein: m.p,
            total_carbs: m.c,
            total_fat: m.f,
            nutrition: {
              total_calories: m.cal,
              total_protein: m.p,
              total_carbs: m.c,
              total_fat: m.f
            },
            serving_text: '1 phần tiêu chuẩn',
            rationale: 'Phân bổ cân bằng đạm và năng lượng theo hồ sơ mẫu.'
          });
        });
      }
      if (includeWorkouts) {
        var w = DAY_WORKOUTS[idx % DAY_WORKOUTS.length];
        items.push({
          item_id: planId + '-d' + idx + '-w0',
          item_type: 'workout',
          domain: 'workout',
          title: w.name,
          name: w.name,
          estimated_duration_minutes: w.mins,
          duration_minutes: w.mins,
          calories_burned: w.kcal,
          estimated_calories: w.kcal,
          description: w.desc,
          notes: w.desc,
          content: {
            e4_presentation: {
              estimated_duration_minutes: w.mins,
              calories_burned: w.kcal
            }
          }
        });
      }
      return {
        date: dateStr,
        day_index: idx + 1,
        label: 'Ngày ' + (idx + 1),
        items: items
      };
    });

    var hash = 'demo-hash-' + planId + '-' + dates.length;
    var title = domain === 'workout'
      ? 'Kế hoạch tập luyện ' + dates.length + ' ngày'
      : (domain === 'combined' || domain === 'all')
        ? 'Kế hoạch dinh dưỡng & tập luyện ' + dates.length + ' ngày'
        : 'Thực đơn cân bằng ' + dates.length + ' ngày';

    return {
      plan_id: planId,
      revision_id: revId,
      revision_number: 1,
      revision_content_hash: hash,
      domain: domain,
      artifact_kind: 'PLAN_PREVIEW',
      lifecycle_status: 'PENDING_CONFIRMATION',
      period_start: dates[0],
      period_end: dates[dates.length - 1],
      timezone: payload.timezone || 'Asia/Ho_Chi_Minh',
      title: title,
      summary: 'Bản kế hoạch mẫu ' + dates.length + ' ngày theo mục tiêu duy trì năng lượng khoảng 2.200 đến 2.450 kcal/ngày.',
      created_at: nowIso,
      updated_at: nowIso,
      days: days
    };
  }

  function findPlanOrPreview(st, planId) {
    var i;
    for (i = 0; i < st.plans.length; i++) {
      if (st.plans[i].plan_id === planId) return { list: st.plans, idx: i, item: st.plans[i] };
    }
    for (i = 0; i < st.previews.length; i++) {
      if (st.previews[i].plan_id === planId) return { list: st.previews, idx: i, item: st.previews[i] };
    }
    return null;
  }

  function recordEvent(st, planId, operation, afterPayload) {
    st.events[planId] = st.events[planId] || [];
    st.events[planId].unshift({
      event_id: 'evt-' + Date.now() + '-' + st.events[planId].length,
      plan_id: planId,
      operation: operation,
      event_type: operation,
      created_at: new Date().toISOString(),
      after_payload: afterPayload || {}
    });
  }

  function routeHttp(urlStr, method, rawBody) {
    var m = (method || 'GET').toUpperCase();
    var u;
    try {
      u = new URL(urlStr, window.location.href);
    } catch (_) {
      return Promise.resolve({ status: 200, body: {} });
    }
    var path = u.pathname;
    var body = parseJsonBody(rawBody);

    if (path === '/api/nutrition/vietnamese-dishes') {
      return getDishes().then(function (list) {
        return { status: 200, body: list };
      });
    }
    if (path === '/api/nutrition/vietnamese-foods') {
      return getFoods().then(function (list) {
        return { status: 200, body: list };
      });
    }

    /* Plan V2 endpoints */
    if (path === '/api/plan-v2/previews' && m === 'POST') {
      var stPre = loadState();
      var previewPlan = buildDemoPlan(body);
      stPre.previews.unshift(previewPlan);
      saveState(stPre);
      return Promise.resolve({
        status: 200,
        body: {
          status: 'READY',
          preview_persistence_status: 'PERSISTED',
          presentation: previewPlan,
          plan: previewPlan,
          clarification_codes: [],
          components: {}
        }
      });
    }

    if (path === '/api/plan-v2/previews' && m === 'GET') {
      return Promise.resolve({ status: 200, body: { plans: loadState().previews } });
    }

    if (path === '/api/plan-v2/plans/save' && m === 'POST') {
      var stSave = loadState();
      var foundSave = findPlanOrPreview(stSave, body.plan_id);
      if (foundSave) {
        var saved = Object.assign({}, foundSave.item, {
          artifact_kind: 'SAVED_PLAN',
          lifecycle_status: 'SAVED',
          updated_at: new Date().toISOString()
        });
        stSave.previews = stSave.previews.filter(function (p) { return p.plan_id !== saved.plan_id; });
        stSave.plans = stSave.plans.filter(function (p) { return p.plan_id !== saved.plan_id; });
        stSave.plans.unshift(saved);
        recordEvent(stSave, saved.plan_id, 'SAVE', { lifecycle_status: 'SAVED' });
        saveState(stSave);
        return Promise.resolve({ status: 200, body: { status: 'OK', plan: saved, presentation: saved } });
      }
      var fallbackPlan = buildDemoPlan({ domain: 'nutrition' });
      fallbackPlan.artifact_kind = 'SAVED_PLAN';
      fallbackPlan.lifecycle_status = 'SAVED';
      stSave.plans.unshift(fallbackPlan);
      saveState(stSave);
      return Promise.resolve({ status: 200, body: { status: 'OK', plan: fallbackPlan, presentation: fallbackPlan } });
    }

    if (path === '/api/plan-v2/plans' && m === 'GET') {
      var stList = loadState();
      var kind = u.searchParams.get('artifact_kind');
      var merged = stList.plans.slice();
      if (kind === 'PLAN_PREVIEW') merged = stList.previews.slice();
      return Promise.resolve({ status: 200, body: { plans: merged } });
    }

    if (path.indexOf('/api/plan-v2/plans/active/') === 0) {
      var domainReq = path.slice('/api/plan-v2/plans/active/'.length).toLowerCase();
      var stAct = loadState();
      var activeMatch = stAct.plans.find(function (p) {
        return p.lifecycle_status === 'ACTIVE' && (p.domain === domainReq || p.domain === 'combined' || p.domain === 'all');
      });
      if (!activeMatch) {
        return Promise.resolve({ status: 404, body: { detail: 'PLAN_NOT_FOUND' } });
      }
      return Promise.resolve({ status: 200, body: { plan: activeMatch } });
    }

    var lifecycleMatch = path.match(/^\/api\/plan-v2\/plans\/([^/]+)\/revisions\/([^/]+)\/([^/]+)$/);
    if (lifecycleMatch && m === 'POST') {
      var stLc = loadState();
      var lpId = lifecycleMatch[1];
      var op = lifecycleMatch[3].toUpperCase();
      var foundLc = findPlanOrPreview(stLc, lpId);
      if (foundLc) {
        var nextStatus = op === 'ACTIVATE' || op === 'RESUME'
          ? 'ACTIVE'
          : op === 'PAUSE'
            ? 'PAUSED'
            : op === 'CANCEL'
              ? 'CANCELLED'
              : op === 'COMPLETE'
                ? 'COMPLETED'
                : foundLc.item.lifecycle_status;
        var updated = Object.assign({}, foundLc.item, {
          artifact_kind: 'SAVED_PLAN',
          lifecycle_status: nextStatus,
          updated_at: new Date().toISOString()
        });
        stLc.previews = stLc.previews.filter(function (p) { return p.plan_id !== updated.plan_id; });
        stLc.plans = stLc.plans.filter(function (p) { return p.plan_id !== updated.plan_id; });
        stLc.plans.unshift(updated);
        recordEvent(stLc, updated.plan_id, op, { lifecycle_status: nextStatus });
        saveState(stLc);
        return Promise.resolve({ status: 200, body: { status: 'OK', plan: updated } });
      }
      return Promise.resolve({ status: 404, body: { detail: 'PLAN_NOT_FOUND' } });
    }

    var histMatch = path.match(/^\/api\/plan-v2\/plans\/([^/]+)\/history$/);
    if (histMatch) {
      var stH = loadState();
      var foundH = findPlanOrPreview(stH, histMatch[1]);
      return Promise.resolve({ status: 200, body: { history: foundH ? [foundH.item] : [], events: stH.events[histMatch[1]] || [] } });
    }

    var evtMatch = path.match(/^\/api\/plan-v2\/plans\/([^/]+)\/change-events$/);
    if (evtMatch) {
      var stE = loadState();
      return Promise.resolve({ status: 200, body: { events: stE.events[evtMatch[1]] || [] } });
    }

    var readMatch = path.match(/^\/api\/plan-v2\/plans\/([^/]+)$/);
    if (readMatch && m === 'GET') {
      var stR = loadState();
      var foundR = findPlanOrPreview(stR, readMatch[1]);
      if (!foundR) return Promise.resolve({ status: 404, body: { detail: 'PLAN_NOT_FOUND' } });
      return Promise.resolve({ status: 200, body: { plan: foundR.item } });
    }

    if (path === '/workouts/plans') {
      var stW = loadState();
      var workoutPlans = stW.plans.filter(function (p) {
        return p.domain === 'workout' || p.domain === 'combined' || p.domain === 'all';
      });
      return Promise.resolve({ status: 200, body: workoutPlans });
    }

    /* Chat sessions */
    if (path === '/chat/sessions' && m === 'GET') {
      return Promise.resolve({ status: 200, body: loadState().sessions });
    }
    if (path === '/chat/sessions' && m === 'POST') {
      var stS = loadState();
      var sid = body.id || nextId('sess');
      var nowS = new Date().toISOString();
      var session = { id: sid, title: body.title || 'Cuộc trò chuyện mới', created_at: nowS, updated_at: nowS };
      stS.sessions.unshift(session);
      stS.messages[sid] = [];
      saveState(stS);
      return Promise.resolve({ status: 200, body: session });
    }
    var msgMatch = path.match(/^\/chat\/sessions\/([^/]+)\/messages$/);
    if (msgMatch && m === 'GET') {
      return Promise.resolve({ status: 200, body: loadState().messages[msgMatch[1]] || [] });
    }
    if (msgMatch && m === 'POST') {
      var stM = loadState();
      var msid = msgMatch[1];
      stM.messages[msid] = stM.messages[msid] || [];
      var msgEntry = Object.assign({ id: nextId('msg'), created_at: new Date().toISOString() }, body);
      stM.messages[msid].push(msgEntry);
      saveState(stM);
      return Promise.resolve({ status: 200, body: msgEntry });
    }
    var delSessMatch = path.match(/^\/chat\/sessions\/([^/]+)$/);
    if (delSessMatch && m === 'DELETE') {
      var stD = loadState();
      var dsid = delSessMatch[1];
      stD.sessions = stD.sessions.filter(function (s) { return s.id !== dsid; });
      delete stD.messages[dsid];
      saveState(stD);
      return Promise.resolve({ status: 200, body: { deleted: true } });
    }

    if (path === '/checkin/active') {
      return Promise.resolve({ status: 200, body: null });
    }
    if (path === '/checkin/settings') {
      return Promise.resolve({ status: 200, body: { enabled: false } });
    }
    if (path === '/chat/evidence/retry') {
      return Promise.resolve({ status: 200, body: { evidence_notice: { status: 'ok', source: 'local-knowledge' } } });
    }
    if (m === 'DELETE') {
      return Promise.resolve({ status: 200, body: { deleted: true } });
    }
    return Promise.resolve({ status: 200, body: {} });
  }

  /* 1. Intercept window.fetch (forwarding POST body cleanly) */
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (API_HOST_RE.test(url)) {
      var method = (init && init.method) || (input && input.method) || 'GET';
      var rawBody = init && init.body;
      return routeHttp(url, method, rawBody).then(function (resp) {
        return new Response(JSON.stringify(resp.body), {
          status: resp.status,
          headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
      });
    }
    return origFetch(input, init);
  };

  /* 2. Intercept XMLHttpRequest with proper prototype link & POST body forwarding */
  var OrigXHR = window.XMLHttpRequest;
  function PatchedXHR() {
    var xhr = new OrigXHR();
    var mockUrl = null;
    var mockMethod = 'GET';
    var aborted = false;

    var origOpen = xhr.open;
    xhr.open = function (method, url) {
      mockMethod = method || 'GET';
      if (API_HOST_RE.test(String(url || ''))) {
        mockUrl = String(url);
        return;
      }
      mockUrl = null;
      return origOpen.apply(xhr, arguments);
    };

    var origSetHeader = xhr.setRequestHeader;
    xhr.setRequestHeader = function () {
      if (mockUrl) return;
      return origSetHeader.apply(xhr, arguments);
    };

    var origAbort = xhr.abort;
    xhr.abort = function () {
      aborted = true;
      if (mockUrl) return;
      return origAbort.apply(xhr, arguments);
    };

    var origSend = xhr.send;
    xhr.send = function (rawBody) {
      if (!mockUrl) return origSend.apply(xhr, arguments);
      var targetUrl = mockUrl;
      var targetMethod = mockMethod;
      routeHttp(targetUrl, targetMethod, rawBody).then(function (resp) {
        if (aborted) return;
        var text = JSON.stringify(resp.body);
        var buf = new TextEncoder().encode(text).buffer;
        Object.defineProperty(xhr, 'readyState', { configurable: true, get: function () { return 4; } });
        Object.defineProperty(xhr, 'status', { configurable: true, get: function () { return resp.status; } });
        Object.defineProperty(xhr, 'statusText', { configurable: true, get: function () { return resp.status === 200 ? 'OK' : 'Not Found'; } });
        Object.defineProperty(xhr, 'responseText', { configurable: true, get: function () { return text; } });
        Object.defineProperty(xhr, 'responseURL', { configurable: true, get: function () { return targetUrl; } });
        Object.defineProperty(xhr, 'response', {
          configurable: true,
          get: function () {
            if (xhr.responseType === 'arraybuffer') return buf;
            if (xhr.responseType === 'blob') return new Blob([buf], { type: 'application/json' });
            if (xhr.responseType === 'json') return resp.body;
            return text;
          }
        });
        xhr.getResponseHeader = function (name) {
          return /^content-type$/i.test(String(name || '')) ? 'application/json; charset=utf-8' : null;
        };
        xhr.getAllResponseHeaders = function () {
          return 'content-type: application/json; charset=utf-8\r\n';
        };
        xhr.dispatchEvent(new Event('readystatechange'));
        xhr.dispatchEvent(new ProgressEvent('load', { loaded: buf.byteLength, total: buf.byteLength }));
        xhr.dispatchEvent(new Event('loadend'));
      });
    };

    return xhr;
  }
  PatchedXHR.UNSENT = 0;
  PatchedXHR.OPENED = 1;
  PatchedXHR.HEADERS_RECEIVED = 2;
  PatchedXHR.LOADING = 3;
  PatchedXHR.DONE = 4;
  PatchedXHR.prototype = OrigXHR.prototype;
  window.XMLHttpRequest = PatchedXHR;

  /* 3. Genuine WebSocket prototype chain so dart2js accepts MockHealthWS instances */
  var OrigWS = window.WebSocket;

  function buildCompactContext(rawCtx) {
    var src = (rawCtx && typeof rawCtx === 'object') ? rawCtx : {};
    var compact = {
      name: src.name || 'Nguyễn Văn A',
      age: src.age || 25,
      height_cm: src.height || 170,
      weight_kg: src.weight || 68,
      target_weight_kg: src.target_weight || 65,
      activity_level: src.activity_level || 'moderate',
      health_goal: src.health_goal || 'maintain',
      tdee_kcal: src.tdee || 2450,
      bmr_kcal: src.bmr || 1580,
      today_calories_consumed: src.today_calories_consumed || 0,
      today_calories_burned: src.today_calories_burned || 0,
      profile_context_domains: Array.isArray(src.profile_context_domains) ? src.profile_context_domains : ['general']
    };
    if (Array.isArray(src.today_meals) && src.today_meals.length) {
      compact.today_meals = src.today_meals.slice(0, 8);
    }
    if (Array.isArray(src.today_exercises) && src.today_exercises.length) {
      compact.today_exercises = src.today_exercises.slice(0, 8);
    }
    return compact;
  }

  function buildDeterministicFallback(question, ctx) {
    var q = String(question || '').toLowerCase();
    var tdee = Math.round(Number((ctx && ctx.tdee_kcal) || 2450));
    var bmr = Math.round(Number((ctx && ctx.bmr_kcal) || 1580));

    if (/tdee|bmr|rmr|calo|năng lượng|chỉ số/.test(q)) {
      return 'Theo công thức xác định của HealthApp cho hồ sơ hiện tại:\n'
        + '- BMR (chuyển hóa cơ bản): khoảng ' + bmr + ' kcal/ngày.\n'
        + '- TDEE (tổng tiêu hao): khoảng ' + tdee + ' kcal/ngày.\n'
        + '- Gợi ý duy trì: ăn gần ' + tdee + ' kcal với 1,6 đến 2,0 g đạm/kg cân nặng; nếu muốn giảm cân lành mạnh, giữ mức thâm hụt nhẹ 300 đến 400 kcal/ngày.';
    }

    if (/tập|workout|lịch tập|gym|cardio|buổi/.test(q)) {
      return 'Gợi ý lịch tập 3 buổi/tuần cân bằng cho người mới:\n'
        + '- Thứ 2 (Thân trên, 45 phút): Chống đẩy, row tạ đơn, đẩy vai và plank (3 hiệp x 10-12 lần).\n'
        + '- Thứ 4 (Thân dưới & Core, 45 phút): Squat, Romanian Deadlift tạ đơn, lunge và dead bug.\n'
        + '- Thứ 6 (Toàn thân & Cardio, 40 phút): Circuit nhẹ 20 phút + đi bộ nhanh vùng nhịp tim 2 khoảng 20 phút.\n'
        + 'Bạn có thể mở nút "Kế hoạch 7 ngày" để tạo bản xem trước và lưu vào mục Kế hoạch.';
    }

    if (/kế hoạch|7 ngày|tuần|lộ trình/.test(q)) {
      return 'Gợi ý cấu trúc kế hoạch 7 ngày (~2.200 kcal/ngày):\n'
        + '- 3 buổi kháng lực (Push, Pull, Legs), 2 buổi cardio nhẹ 30 phút và 2 ngày phục hồi chủ động.\n'
        + '- Mỗi bữa ưu tiên nguồn đạm rõ ràng (ức gà, cá hồi, bò nạc, trứng, đậu hũ) kết hợp tinh bột hấp thu chậm và rau xanh.\n'
        + 'Hãy chọn "Kế hoạch 7 ngày" ngay trong giao diện để xem chi tiết từng ngày và xác nhận lưu vào kho Plan V2.';
    }

    return 'Gợi ý thực đơn mẫu ~2.200 kcal cân bằng đạm (hồ sơ TDEE khoảng ' + tdee + ' kcal/ngày):\n'
      + '- Sáng: Phở bò tái ít bánh (460 kcal · 32g đạm, 54g tinh bột, 12g béo).\n'
      + '- Trưa: Cơm gạo lứt ức gà áp chảo và rau củ (640 kcal · 46g đạm, 68g tinh bột, 16g béo).\n'
      + '- Chiều: Sữa chua Hy Lạp kèm chuối (240 kcal · 16g đạm, 28g tinh bột, 6g béo).\n'
      + '- Tối: Cá hồi nướng, khoai lang và măng tây (580 kcal · 40g đạm, 48g tinh bột, 22g béo).\n'
      + 'Bạn cũng có thể hỏi về chỉ số TDEE hoặc lịch tập 3 buổi/tuần.';
  }

  function splitIntoChunks(text, targetParts) {
    var words = String(text || '').split(/(\s+)/);
    var per = Math.max(1, Math.ceil(words.length / targetParts));
    var out = [];
    for (var i = 0; i < words.length; i += per) {
      out.push(words.slice(i, i + per).join(''));
    }
    return out.filter(Boolean);
  }

  function MockHealthWS(url) {
    var self = this;
    this._et = new EventTarget();
    this._url = String(url);
    this._readyState = 0; // CONNECTING
    this._protocol = 'health-auth-v1';
    this._extensions = '';
    this._bufferedAmount = 0;
    this._binaryType = 'blob';
    this._onopen = null;
    this._onmessage = null;
    this._onerror = null;
    this._onclose = null;

    window.setTimeout(function () {
      if (self._readyState !== 0) return;
      self._readyState = 1; // OPEN
      self._emit('open', new Event('open'));
    }, 30);
  }

  MockHealthWS.prototype = Object.create(OrigWS.prototype);
  Object.defineProperty(MockHealthWS.prototype, Symbol.toStringTag, {
    value: 'WebSocket',
    configurable: true
  });

  Object.defineProperties(MockHealthWS.prototype, {
    readyState: {
      configurable: true,
      get: function () { return this._readyState; }
    },
    url: {
      configurable: true,
      get: function () { return this._url; }
    },
    protocol: {
      configurable: true,
      get: function () { return this._protocol; }
    },
    extensions: {
      configurable: true,
      get: function () { return this._extensions; }
    },
    bufferedAmount: {
      configurable: true,
      get: function () { return this._bufferedAmount; }
    },
    binaryType: {
      configurable: true,
      get: function () { return this._binaryType; },
      set: function (v) { this._binaryType = v; }
    },
    onopen: {
      configurable: true,
      get: function () { return this._onopen; },
      set: function (fn) { this._onopen = typeof fn === 'function' ? fn : null; }
    },
    onmessage: {
      configurable: true,
      get: function () { return this._onmessage; },
      set: function (fn) { this._onmessage = typeof fn === 'function' ? fn : null; }
    },
    onerror: {
      configurable: true,
      get: function () { return this._onerror; },
      set: function (fn) { this._onerror = typeof fn === 'function' ? fn : null; }
    },
    onclose: {
      configurable: true,
      get: function () { return this._onclose; },
      set: function (fn) { this._onclose = typeof fn === 'function' ? fn : null; }
    }
  });

  MockHealthWS.prototype.addEventListener = function (t, fn, opts) {
    this._et.addEventListener(t, fn, opts);
  };
  MockHealthWS.prototype.removeEventListener = function (t, fn, opts) {
    this._et.removeEventListener(t, fn, opts);
  };
  MockHealthWS.prototype.dispatchEvent = function (ev) {
    return this._et.dispatchEvent(ev);
  };
  MockHealthWS.prototype._emit = function (type, ev) {
    this._et.dispatchEvent(ev);
    var handler = this['_on' + type];
    if (typeof handler === 'function') {
      try { handler.call(this, ev); } catch (e) { console.error(e); }
    }
  };
  MockHealthWS.prototype._sendJson = function (obj) {
    if (this._readyState !== 1) return;
    this._emit('message', new MessageEvent('message', { data: JSON.stringify(obj) }));
  };
  MockHealthWS.prototype._streamAnswer = function (turnId, answerText) {
    var self = this;
    var chunks = splitIntoChunks(answerText, 8);
    var idx = 0;
    function nextChunk() {
      if (self._readyState !== 1) return;
      if (idx < chunks.length) {
        self._sendJson({ type: 'token', turn_id: turnId, content: chunks[idx++] });
        window.setTimeout(nextChunk, 25);
      } else {
        self._sendJson({
          type: 'done',
          turn_id: turnId,
          full_response: answerText,
          suggestions: [
            'Gợi ý thực đơn 2200 kcal cân bằng đạm',
            'Lịch tập 3 buổi/tuần cho người mới',
            'Giải thích chỉ số TDEE của tôi'
          ]
        });
      }
    }
    nextChunk();
  };
  MockHealthWS.prototype.send = function (raw) {
    var self = this;
    var msg;
    try {
      msg = JSON.parse(String(raw || '{}'));
    } catch (_) {
      return;
    }
    if (msg.type === 'semantic_shadow' || msg.type === 'tool_result') return;
    if (msg.type !== 'chat') return;

    var turnId = msg.turn_id;
    var text = String(msg.message || '').trim();
    var compactCtx = buildCompactContext(msg.user_context);

    self._sendJson({ type: 'status', turn_id: turnId });

    var controller = new AbortController();
    var timer = window.setTimeout(function () { controller.abort(); }, 22000);

    origFetch(LLM_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        app: 'healthapp',
        message: text,
        context: compactCtx,
        lang: 'vi'
      }),
      signal: controller.signal
    }).then(function (res) {
      window.clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (data) {
      var answer = String((data && data.answer) || '').trim();
      if (!answer) throw new Error('empty_answer');
      self._streamAnswer(turnId, answer);
    }).catch(function () {
      window.clearTimeout(timer);
      self._streamAnswer(turnId, buildDeterministicFallback(text, compactCtx));
    });
  };
  MockHealthWS.prototype.close = function (code, reason) {
    if (this._readyState === 3) return;
    this._readyState = 3; // CLOSED
    this._emit('close', new CloseEvent('close', { code: code || 1000, reason: reason || '', wasClean: true }));
  };

  MockHealthWS.CONNECTING = 0;
  MockHealthWS.OPEN = 1;
  MockHealthWS.CLOSING = 2;
  MockHealthWS.CLOSED = 3;

  function PatchedWS(url, protocols) {
    if (WS_RE.test(String(url || ''))) {
      return new MockHealthWS(url);
    }
    return protocols !== undefined ? new OrigWS(url, protocols) : new OrigWS(url);
  }
  PatchedWS.CONNECTING = OrigWS.CONNECTING;
  PatchedWS.OPEN = OrigWS.OPEN;
  PatchedWS.CLOSING = OrigWS.CLOSING;
  PatchedWS.CLOSED = OrigWS.CLOSED;
  PatchedWS.prototype = OrigWS.prototype;
  MockHealthWS.prototype.constructor = PatchedWS;
  window.WebSocket = PatchedWS;

  /* 4. Conditional Back Pill when opened standalone on tablet/desktop (hidden inside iframe and narrow phones) */
  if (window.self === window.top && window.innerWidth >= 640) {
    document.addEventListener('DOMContentLoaded', function () {
      var pill = document.createElement('a');
      pill.href = '../../index.html';
      pill.textContent = '← Portfolio';
      pill.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:99999;padding:6px 12px;border-radius:999px;background:rgba(10,10,10,.82);color:#fff;font:600 12px/1.2 system-ui,sans-serif;text-decoration:none;border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(8px)';
      document.body.appendChild(pill);
    });
  }
})();
