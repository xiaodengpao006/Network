/* 峰的练习系统 - 跨端学习记忆云端 KV 同步器（节流防抖 + UTF-8 keepalive 刷盘） */
(function (global) {
  global.RKQuiz = global.RKQuiz || {};

  global.RKQuiz.createKvSync = function createKvSync(deps) {
    const {
      API_BASE,
      getToken,
      readScopedJson,
      writeScopedJson,
      api,
      getExamFlushDraft
    } = deps;

    const kvSyncTimers = {};
    const kvPendingPayloads = {};
    let suppressKVSync = false;

    function isKVSyncSuppressed() {
      return suppressKVSync;
    }
    function setSuppressKVSync(flag) {
      suppressKVSync = !!flag;
    }

    function getLocalKVTimestamp(kvKey) {
      const map = readScopedJson('rk_kv_timestamps_v1', {});
      return (map && typeof map === 'object' && typeof map[kvKey] === 'number') ? map[kvKey] : 0;
    }
    function setLocalKVTimestamp(kvKey, ts) {
      const map = readScopedJson('rk_kv_timestamps_v1', {}) || {};
      map[kvKey] = Number(ts) || Date.now();
      writeScopedJson('rk_kv_timestamps_v1', map);
    }
    function wrapTimedKV(data, ts = Date.now()) {
      return { data, updatedAt: Number(ts) || Date.now() };
    }
    function unwrapTimedKV(rawVal, fallbackVal) {
      if (rawVal && typeof rawVal === 'object' && !Array.isArray(rawVal) &&
          Object.prototype.hasOwnProperty.call(rawVal, 'data') &&
          typeof rawVal.updatedAt === 'number') {
        return { data: rawVal.data, updatedAt: rawVal.updatedAt, isWrapped: true };
      }
      return { data: (rawVal !== undefined ? rawVal : fallbackVal), updatedAt: 0, isWrapped: false };
    }
    function parseJsonSafe(rawStr) {
      if (typeof rawStr !== 'string') return rawStr;
      try { return JSON.parse(rawStr); } catch (_) { return rawStr; }
    }

    function pushUserKVState(key, val, delayMs = 600) {
      const authTok = getToken();
      if (suppressKVSync || !authTok || !key) return;
      if (kvSyncTimers[key]) clearTimeout(kvSyncTimers[key]);
      const serialized = typeof val === 'string' ? val : JSON.stringify(val);
      kvPendingPayloads[key] = serialized;
      kvSyncTimers[key] = setTimeout(() => {
        delete kvSyncTimers[key];
        const pendingVal = kvPendingPayloads[key];
        delete kvPendingPayloads[key];
        if (!getToken() || pendingVal === undefined) return;
        api('/user/states/' + encodeURIComponent(key), {
          method: 'PUT',
          body: JSON.stringify({ value: pendingVal })
        }).catch(() => {});
      }, delayMs);
    }

    function flushPendingKVStates() {
      const authTok = getToken();
      if (!authTok) return;
      const keys = Object.keys(kvPendingPayloads);
      keys.forEach((key) => {
        if (kvSyncTimers[key]) {
          clearTimeout(kvSyncTimers[key]);
          delete kvSyncTimers[key];
        }
        const serialized = kvPendingPayloads[key];
        delete kvPendingPayloads[key];
        if (serialized === undefined) return;
        const body = JSON.stringify({ value: serialized });
        try {
          fetch(API_BASE + '/user/states/' + encodeURIComponent(key), {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer ' + authTok
            },
            body,
            keepalive: new Blob([body]).size < 60000
          }).catch(() => {});
        } catch (_) {}
      });
      if (typeof getExamFlushDraft === 'function') {
        const examDraft = getExamFlushDraft();
        if (examDraft && examDraft.paperId && examDraft.payload) {
          const examBody = JSON.stringify(examDraft.payload);
          try {
            fetch(API_BASE + '/exam/session/' + encodeURIComponent(examDraft.paperId) + '/draft', {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + authTok
              },
              body: examBody,
              keepalive: new Blob([examBody]).size < 60000
            }).catch(() => {});
          } catch (_) {}
        }
      }
    }

    function deleteCloudKVState(key) {
      if (!getToken() || !key) return;
      if (kvSyncTimers[key]) {
        clearTimeout(kvSyncTimers[key]);
        delete kvSyncTimers[key];
      }
      delete kvPendingPayloads[key];
      api('/user/states/' + encodeURIComponent(key), { method: 'DELETE' }).catch(() => {});
    }

    function clearPendingKVStates() {
      Object.keys(kvSyncTimers).forEach((k) => {
        clearTimeout(kvSyncTimers[k]);
        delete kvSyncTimers[k];
      });
      Object.keys(kvPendingPayloads).forEach((k) => {
        delete kvPendingPayloads[k];
      });
    }

    return {
      isKVSyncSuppressed,
      setSuppressKVSync,
      getLocalKVTimestamp,
      setLocalKVTimestamp,
      wrapTimedKV,
      unwrapTimedKV,
      parseJsonSafe,
      pushUserKVState,
      flushPendingKVStates,
      deleteCloudKVState,
      clearPendingKVStates
    };
  };
})(window);
