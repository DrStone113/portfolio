/* 9Router & real NCKH dataset bridge for the authentic HealthApp Flutter Web build.
 * Intercepts both window.fetch and XMLHttpRequest (package:http BrowserClient uses XHR)
 * plus window.WebSocket so AIChatProvider talks directly to MalPDF's hosted 9Router.
 */
(function () {
  'use strict';

  var API_HOST_RE = /healthapp-9router\.invalid|https?:\/\/(?:localhost|127\.0\.0\.1):8080/i;
  var WS_RE = /healthapp-9router\.invalid\/chat\/stream|\/chat\/stream\?/i;
  var LLM_URL = 'https://drstone113-malpdfdetection.hf.space/api/v1/llm/chat';

  var dishesCache = null;
  var foodsCache = null;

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

  function routeHttp(urlStr, method) {
    var m = (method || 'GET').toUpperCase();
    var u;
    try {
      u = new URL(urlStr, window.location.href);
    } catch (_) {
      return Promise.resolve({ status: 200, body: {} });
    }
    var path = u.pathname;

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
    if (path.indexOf('/api/plan-v2/plans/active/') === 0) {
      return Promise.resolve({ status: 404, body: { detail: 'PLAN_NOT_FOUND' } });
    }
    if (path === '/api/plan-v2/plans' || path === '/api/plan-v2/previews') {
      return Promise.resolve({ status: 200, body: { plans: [] } });
    }
    if (path.indexOf('/api/plan-v2/plans/') === 0 && path.indexOf('/history') > -1) {
      return Promise.resolve({ status: 200, body: { events: [] } });
    }
    if (path === '/workouts/plans') {
      return Promise.resolve({ status: 200, body: [] });
    }
    if (path === '/chat/sessions') {
      return Promise.resolve({ status: 200, body: [] });
    }
    if (path.indexOf('/chat/sessions/') === 0 && path.indexOf('/messages') > -1) {
      return Promise.resolve({ status: 200, body: [] });
    }
    if (path.indexOf('/chat/sessions/') === 0 && m === 'DELETE') {
      return Promise.resolve({ status: 200, body: { deleted: true } });
    }
    if (path === '/checkin/active') {
      return Promise.resolve({ status: 200, body: null });
    }
    if (path === '/checkin/settings') {
      return Promise.resolve({ status: 200, body: { enabled: false } });
    }
    if (path === '/chat/evidence/retry') {
      return Promise.resolve({ status: 200, body: { evidence_notice: { status: 'ok', source: '9router-demo' } } });
    }
    if (m === 'DELETE') {
      return Promise.resolve({ status: 200, body: { deleted: true } });
    }
    return Promise.resolve({ status: 200, body: {} });
  }

  /* 1. Intercept window.fetch */
  var origFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (API_HOST_RE.test(url)) {
      var method = (init && init.method) || (input && input.method) || 'GET';
      return routeHttp(url, method).then(function (resp) {
        return new Response(JSON.stringify(resp.body), {
          status: resp.status,
          headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
      });
    }
    return origFetch(input, init);
  };

  /* 2. Intercept XMLHttpRequest (Dart package:http BrowserClient uses XHR on web) */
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
    xhr.send = function () {
      if (!mockUrl) return origSend.apply(xhr, arguments);
      var targetUrl = mockUrl;
      var targetMethod = mockMethod;
      routeHttp(targetUrl, targetMethod).then(function (resp) {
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
  window.XMLHttpRequest = PatchedXHR;

  /* 3. Intercept WebSocket -> bridge AIChatProvider /chat/stream to MalPDF 9Router */
  var OrigWS = window.WebSocket;

  function buildCompactContext(rawCtx) {
    var src = (rawCtx && typeof rawCtx === 'object') ? rawCtx : {};
    var compact = {
      name: src.name || 'Demo User',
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
    var et = new EventTarget();
    this.url = String(url);
    this.readyState = 0; // CONNECTING
    this.protocol = 'health-auth-v1';
    this.extensions = '';
    this.bufferedAmount = 0;
    this.binaryType = 'blob';
    this.onopen = null;
    this.onmessage = null;
    this.onerror = null;
    this.onclose = null;

    this.addEventListener = function (t, fn, opts) { et.addEventListener(t, fn, opts); };
    this.removeEventListener = function (t, fn, opts) { et.removeEventListener(t, fn, opts); };
    this.dispatchEvent = function (ev) { return et.dispatchEvent(ev); };

    function emitEvent(type, ev) {
      et.dispatchEvent(ev);
      var handler = self['on' + type];
      if (typeof handler === 'function') {
        try { handler.call(self, ev); } catch (e) { console.error(e); }
      }
    }

    function sendJson(obj) {
      if (self.readyState !== 1) return;
      emitEvent('message', new MessageEvent('message', { data: JSON.stringify(obj) }));
    }

    function streamAnswer(turnId, answerText) {
      var chunks = splitIntoChunks(answerText, 8);
      var idx = 0;
      function nextChunk() {
        if (self.readyState !== 1) return;
        if (idx < chunks.length) {
          sendJson({ type: 'token', turn_id: turnId, content: chunks[idx++] });
          window.setTimeout(nextChunk, 25);
        } else {
          sendJson({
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
    }

    window.setTimeout(function () {
      if (self.readyState !== 0) return;
      self.readyState = 1; // OPEN
      emitEvent('open', new Event('open'));
    }, 25);

    this.send = function (raw) {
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

      sendJson({ type: 'status', turn_id: turnId });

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
        streamAnswer(turnId, answer);
      }).catch(function () {
        window.clearTimeout(timer);
        var fallback = 'Tạm thời chưa kết nối được 9Router trên Hugging Face Spaces. Theo nguyên tắc an toàn của HealthApp (THS2025-78), các chỉ số RMR/TDEE được tính bằng công thức xác định (khoảng 2,450 kcal/ngày cho hồ sơ mẫu), và mọi đề xuất kế hoạch mới đều nằm ở kho Plan V2 (Pending) cho tới khi bạn xác nhận lưu vào Cloud Firestore.';
        streamAnswer(turnId, fallback);
      });
    };

    this.close = function (code, reason) {
      if (self.readyState === 3) return;
      self.readyState = 3; // CLOSED
      emitEvent('close', new CloseEvent('close', { code: code || 1000, reason: reason || '', wasClean: true }));
    };
  }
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
  window.WebSocket = PatchedWS;

  /* 4. Conditional Back Pill when opened standalone (hidden inside portfolio iframe) */
  if (window.self === window.top) {
    document.addEventListener('DOMContentLoaded', function () {
      var pill = document.createElement('a');
      pill.href = '../../index.html';
      pill.textContent = '← Portfolio';
      pill.style.cssText = 'position:fixed;top:12px;left:12px;z-index:99999;padding:6px 12px;border-radius:999px;background:rgba(10,10,10,.82);color:#fff;font:600 12px/1.2 system-ui,sans-serif;text-decoration:none;border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(8px)';
      document.body.appendChild(pill);
    });
  }
})();
