/**
 * 千葉市「どこでもこどもカフェ」Webサイト アプリケーションスクリプト (app.js)
 * 
 * ==========================================================================
 * 【機能一覧】
 * 1. 多店舗管理・動的レンダリング・URLパラメータ同期
 * 2. 閲覧制限パスワード認証ゲート（関係者限定アクセス・セッション保持）
 * 3. Googleスプレッドシート/GAS Web API 双方向通信（GETで取得 / POSTで保存）
 * 4. 簡易CMS / インライン編集モード (テキスト直接編集・ローカル画像選択・保存)
 * 5. 動的コンテンツの安全ガード（未設定項目のフォールバック表示）
 * 6. お問い合わせ・参加相談（mailto: 自動生成起動 & Webデモ受付）
 * 7. データエクスポート (JSON出力・スプレッドシート用TSVコピー・初期化)
 * ==========================================================================
 */

(() => {
  "use strict";

  // セレクターショートカット
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const clone = obj => JSON.parse(JSON.stringify(obj));

  // ストレージキー
  const localKey = "chiba_kodomo_cafe_overrides_v2";


  // アプリケーション状態
  const state = {
    database: clone(typeof CAFE_DATABASE !== "undefined" ? CAFE_DATABASE : []),
    currentId: null,
    editing: false,
    activeEditingImageKey: null // 画像編集ダイアログで編集中の対象キー
  };

  const cafeSelect = $("#cafeSelect");
  const toast = $("#toast");
  let toastTimer;

  /**
   * トースト通知表示
   */
  function notify(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  /**
   * 現在選択中のカフェデータを取得
   */
  function current() {
    return state.database.find(c => c.id === state.currentId) || state.database[0] || {};
  }

  function safeText(value, fallback = "") {
    if (value == null || value === "") return fallback;
    return String(value);
  }

  function escapeHtml(s) {
    return safeText(s).replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));
  }

  /**
   * 単一フィールドのテキスト更新
   */
  function setField(name, value, fallback = "確認中") {
    $$(`[data-field="${name}"]`).forEach(el => {
      const val = safeText(value, fallback);
      if (el.tagName === "A") {
        el.textContent = val;
      } else {
        el.textContent = val;
      }
    });
  }

  /**
   * 店舗切り替えセレクトボックスのレンダリング
   */
  function renderSelect() {
    if (!cafeSelect) return;
    cafeSelect.innerHTML = state.database.map(c => 
      `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}（${escapeHtml(c.ward || "千葉市")}）</option>`
    ).join("");
    cafeSelect.value = state.currentId;
  }

  /**
   * YouTube動画IDの抽出
   */
  function extractYoutubeId(url) {
    if (!url) return "";
    const m = String(url).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/);
    return m ? m[1] : "";
  }

  /**
   * 画面全体のレンダリング（安全ガード付き）
   */
  function render() {
    const c = current();
    if (!c || !c.id) return;

    document.title = `${c.name || "カフェ"}｜どこでもこどもカフェ`;

    // 1. テキスト要素の反映
    setField("tagline", c.tagline, "「ただいま」と「やってみたい」がここにある。");
    setField("intro", c.intro, "子どもたちが安心して自分のペースで過ごせる地域の小さなカフェです。");
    setField("visualCaption", c.visualCaption, "みんなの「好き」が集まる場所");
    setField("name", c.name, "どこでもこどもカフェ");
    setField("shortDescription", c.shortDescription, "地域の人とつながりながら、ゆったり過ごせるみんなの居場所です。");
    setField("monthlyVisitors", c.monthlyVisitors, "約80");
    setField("hostRole", c.hostRole, "地域ボランティア・スタッフ");
    setField("hostName", c.hostName, "カフェスタッフ");
    setField("hostMessage", c.hostMessage, "いつでもふらっと遊びに来てくださいね。温かいお茶とおやつを用意して待っています。");
    setField("hostHistory", c.hostHistory, "地域の子どもたちの安全な居場所づくりや季節のイベント運営を行っています。");
    setField("videoCaption", c.videoCaption, "いつものカフェの温かい日常風景をお届けします。");
    setField("address", c.address, "千葉県千葉市内（お問い合わせください）");
    setField("accessDetail", c.accessDetail, "最寄り駅より徒歩すぐ。初めての方はお気軽にお問い合わせください。");
    setField("phone", c.phone, "お電話番号はお問い合わせください");

    // 見出しの強調・改行
    $$(".hero h1").forEach(el => {
      const raw = safeText(c.tagline, "「おかえり」と「やってみたい」がここにある。");
      el.innerHTML = escapeHtml(raw)
        .replace(/\\n|\n/g, "<br class=\"tagline-br\">")
        .replace(/と「/g, "と<wbr>「")
        .replace("ここにある。", "<em>ここにある。</em>");
    });

    // 特徴タグ
    const heroTags = $("#heroTags");
    if (heroTags) {
      const tags = (c.tags && c.tags.length) ? c.tags : ["参加無料", "地域の居場所", "見守りスタッフ常駐"];
      heroTags.innerHTML = tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join("");
    }

    // 画像の反映
    ["hero1", "hero2", "hero3", "hostPhoto"].forEach(k => {
      const el = $(`[data-image="${k}"]`);
      if (el && c[k]) el.src = c[k];
    });

    // 基本スペック表（安全ガード付き）
    const specList = $("#specList");
    if (specList) {
      const specs = [
        ["開催日時", c.schedule || "確認中（お問い合わせください）"],
        ["場所", c.address || "千葉県千葉市内"],
        ["料金", c.price || "高校生以下無料 / おやつあり"],
        ["保護者同伴", c.guardian || "未就学児は保護者同伴 / 小学生以上はお子様単独OK"],
        ["定員", c.capacity || "約15〜20名"],
        ["対象年齢", c.ageTarget || "幅広い年齢のこども（乳幼児〜中高生）"]
      ];
      specList.innerHTML = specs.map(([k, v]) => 
        `<div class="spec-row"><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`
      ).join("");
    }

    // 参加者年齢層グラフ（安全ガード付き）
    const ageBars = $("#ageBars");
    if (ageBars) {
      const groups = (c.ageGroups && c.ageGroups.length) ? c.ageGroups : [["未就学", 20], ["小学生", 50], ["中高生", 20], ["その他", 10]];
      ageBars.innerHTML = groups.map(([label, val]) => 
        `<div class="age-row">
          <span>${escapeHtml(label)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.max(0, Math.min(100, Number(val) || 0))}%"></div></div>
          <span>${escapeHtml(val)}%</span>
        </div>`
      ).join("");
    }

    // 男女比
    const g = c.gender || [50, 50];
    const genderBar = $("#genderBar");
    const genderLegend = $("#genderLegend");
    if (genderBar) {
      genderBar.innerHTML = `<span style="width:${Number(g[0]) || 50}%"></span><span style="width:${Number(g[1]) || 50}%"></span>`;
    }
    if (genderLegend) {
      genderLegend.innerHTML = `
        <span><i class="legend-dot" style="background:#91b69a"></i>男の子 ${Number(g[0]) || 50}%</span>
        <span><i class="legend-dot" style="background:#e7b9aa"></i>女の子 ${Number(g[1]) || 50}%</span>
      `;
    }

    // 雰囲気タグ
    const moodTags = $("#moodTags");
    if (moodTags) {
      const moods = (c.moods && c.moods.length) ? c.moods : ["あたたかい", "のんびり", "宿題サポート"];
      moodTags.innerHTML = moods.map(x => `<span># ${escapeHtml(x)}</span>`).join("");
    }

    // 設備リスト（空配列ガード付き）
    const facilityList = $("#facilityList");
    if (facilityList) {
      const facs = c.facilities || [];
      if (!facs.length) {
        facilityList.innerHTML = `<span class="empty-placeholder">設備情報を確認・準備中です</span>`;
      } else {
        facilityList.innerHTML = facs.map(([icon, label, yes]) => 
          `<div class="facility-item">
            <b>${icon}</b>${escapeHtml(label)}<small>${yes ? "あり" : "要確認"}</small>
          </div>`
        ).join("");
      }
    }

    // お知らせグリッド（空配列ガード付き）
    const newsGrid = $("#newsGrid");
    if (newsGrid) {
      const news = c.news || [];
      if (!news.length) {
        newsGrid.innerHTML = `
          <div class="empty-placeholder">
            現在、最新のお知らせを準備中です。定期的に更新されますのでお楽しみに！
          </div>`;
      } else {
        newsGrid.innerHTML = news.map(([date, cat, title, body]) => 
          `<article class="news-card">
            <div class="news-meta">
              <span class="news-category">${escapeHtml(cat)}</span>
              <time>${escapeHtml(date)}</time>
            </div>
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(body)}</p>
          </article>`
        ).join("");
      }
    }

    // 活動内容グリッド（空配列ガード付き）
    const activityGrid = $("#activityGrid");
    if (activityGrid) {
      const acts = c.activities || [];
      if (!acts.length) {
        activityGrid.innerHTML = `
          <div class="empty-placeholder">
            現在、具体的な活動プログラムを準備中です。
          </div>`;
      } else {
        activityGrid.innerHTML = acts.map(([num, title, body, img], index) => 
          `<article class="activity-card">
            <img data-image="activityImage${index}" src="${escapeHtml(img || 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80')}" alt="${escapeHtml(title)}">
            <div class="activity-body">
              <span class="activity-number">ACTIVITY ${escapeHtml(num)}</span>
              <h3>${escapeHtml(title)}</h3>
              <p>${escapeHtml(body)}</p>
            </div>
          </article>`
        ).join("");
      }
    }

    // 動画埋め込み（YouTube正規化）
    const videoId = extractYoutubeId(c.videoUrl);
    const videoFrame = $("#videoFrame");
    if (videoFrame) {
      videoFrame.innerHTML = videoId
        ? `<iframe src="https://www.youtube-nocookie.com/embed/${videoId}" title="紹介動画" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`
        : `<div class="video-placeholder"><span>▶</span><p>紹介動画</p><small>YouTube動画を設定してください</small></div>`;
    }

    // アクセスマップ
    const query = encodeURIComponent(c.address || "千葉市");
    const mapFrame = $("#mapFrame");
    if (mapFrame) {
      mapFrame.innerHTML = `<iframe title="Googleマップ" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${query}&output=embed"></iframe>`;
    }
    const mapLink = $("#mapLink");
    if (mapLink) mapLink.href = `https://www.google.com/maps/search/?api=1&query=${query}`;

    // リンク
    const official = $('[data-link="officialUrl"]');
    if (official) official.href = c.officialUrl || "https://www.city.chiba.jp/kodomomirai/kodomomirai/kikaku/cafe.html";
    
    const lineLink = $("#lineLink");
    if (lineLink) {
      lineLink.href = c.lineUrl || "#";
      lineLink.style.display = c.lineUrl ? "inline-flex" : "none";
    }

    const phoneLink = $("#phoneLink");
    if (phoneLink) {
      phoneLink.href = c.phone ? `tel:${c.phone.replace(/[^\d+]/g, "")}` : "#";
      phoneLink.style.opacity = c.phone ? "1" : ".65";
    }

    // 参加相談モーダル内の担当メールアドレスバインド
    const targetEmail = $("#applyTargetEmail");
    if (targetEmail) {
      targetEmail.textContent = c.email || "未設定（公開前に主催者へ確認）";
    }

    renderPageGalleries(c);
    renderSelect();
    if (state.editing) enableEditable();
  }

  // ==========================================================================
  // インライン編集モード (管理者向け簡易CMS)
  // ==========================================================================

  function enableEditable() {
    $$("[data-field]").forEach(el => {
      el.contentEditable = "true";
      el.spellcheck = false;
      el.setAttribute("data-editable", "true");
    });
    $$("[data-image]").forEach(el => {
      el.title = "クリックして写真を変更（ファイル選択 または URL入力）";
    });
  }

  function disableEditable() {
    $$("[contenteditable='true']").forEach(el => {
      el.removeAttribute("contenteditable");
      el.removeAttribute("spellcheck");
    });
    $$("[data-field]").forEach(el => el.removeAttribute("data-editable"));
  }

  function toggleEdit(force) {
    state.editing = typeof force === "boolean" ? force : !state.editing;
    document.body.classList.toggle("edit-mode", state.editing);
    
    const toolbar = $("#editorToolbar");
    const launcher = $("#editLauncher");
    if (toolbar) toolbar.hidden = !state.editing;
    if (launcher) launcher.style.display = state.editing ? "none" : "flex";

    if (state.editing) {
      enableEditable();
      notify("編集モードになりました。文字や写真をクリックして直接変更できます");
    } else {
      disableEditable();
      notify("通常表示に戻りました");
    }
  }

  function captureText(el) {
    const field = el.dataset.field;
    if (!field) return;
    let value = el.innerText.trim();
    if (field === "tagline") value = value.replace(/\n/g, "\\n");
    current()[field] = value;
  }

  document.addEventListener("input", e => {
    if (state.editing && e.target.matches("[data-field]")) {
      captureText(e.target);
    }
  });

  // 画像要素クリック時の画像編集ダイアログ起動
  document.addEventListener("click", e => {
    if (!state.editing) return;
    const img = e.target.closest("[data-image]");
    if (img) {
      e.preventDefault();
      const key = img.dataset.image;
      openImageDialog(key, img.src);
    }
  });

  // ==========================================================================
  // 画像編集ダイアログ制御（ローカルファイル選択 & URL入力）
  // ==========================================================================

  function openImageDialog(imageKey, currentSrc) {
    state.activeEditingImageKey = imageKey;
    const dialog = $("#imageDialog");
    const preview = $("#imageDialogPreview");
    const urlInput = $("#imageDialogUrl");
    const fileInput = $("#imageFileInput");

    if (preview) preview.src = currentSrc || "";
    if (urlInput) urlInput.value = currentSrc || "";
    if (fileInput) fileInput.value = "";

    if (dialog && typeof dialog.showModal === "function") {
      dialog.showModal();
    }
  }

  window.updateImageDialogPreview = function(url) {
    const preview = $("#imageDialogPreview");
    if (preview && url && url.trim()) {
      preview.src = url.trim();
    }
  };

  /**
   * ローカル画像ファイルが選択された時の処理 (DataURL変換)
   */
  window.handleLocalFileSelect = function(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      notify("画像ファイル（JPG, PNG, GIF, WebP等）を選択してください");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const source = new Image();
      source.onload = () => {
        const maxSide = 1600;
        const ratio = Math.min(1, maxSide / Math.max(source.width, source.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(source.width * ratio));
        canvas.height = Math.max(1, Math.round(source.height * ratio));
        canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        const urlInput = $("#imageDialogUrl");
        if (urlInput) urlInput.value = dataUrl;
        updateImageDialogPreview(dataUrl);
        notify("写真を取り込みました。サイズを調整してプレビューしています");
      };
      source.onerror = () => notify("画像を読み込めませんでした。別の画像をお試しください");
      source.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  /**
   * 写真変更の確定
   */
  window.confirmImageDialogChange = function() {
    const key = state.activeEditingImageKey;
    const urlInput = $("#imageDialogUrl");
    const newUrl = urlInput ? urlInput.value.trim() : "";

    if (!newUrl) {
      notify("画像のURLを入力するか、写真ファイルを選択してください");
      return;
    }

    const c = current();
    if (c && key) {
      const activityMatch = key.match(/^activityImage(\d+)$/);
      if (activityMatch && c.activities && c.activities[Number(activityMatch[1])]) {
        c.activities[Number(activityMatch[1])][3] = newUrl;
      } else {
        c[key] = newUrl;
      }
      const img = $(`[data-image="${key}"]`);
      if (img) img.src = newUrl;
      notify("写真を変更しました。「保存」を押すと確定します");
    }

    const dialog = $("#imageDialog");
    if (dialog) dialog.close();
  };

  // ==========================================================================
  // データ保存（GASスプレッドシートへのPOST書き戻し & localStorageフォールバック）
  // ==========================================================================

  function mergeCafe(target, source) {
    Object.keys(source || {}).forEach(k => {
      if (k !== "id") target[k] = source[k];
    });
  }

  function loadSaved() {
    try {
      const saved = JSON.parse(localStorage.getItem(localKey) || "{}");
      state.database.forEach(c => {
        if (saved[c.id]) mergeCafe(c, saved[c.id]);
      });
    } catch (e) {
      console.warn("ローカル保存データを読み込めませんでした", e);
    }
  }

  /**
   * 外部GASからのデータ非同期読込 (GET)
   */
  async function loadRemote() {
    const param = new URLSearchParams(location.search).get("api");
    const url = param || (typeof gasApiUrl !== "undefined" ? gasApiUrl : "");
    if (!url) return;

    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      
      const rows = Array.isArray(payload) 
        ? payload 
        : (payload.cafes || (payload.data ? (typeof payload.data === "string" ? JSON.parse(payload.data) : payload.data) : []));

      if (!Array.isArray(rows) || !rows.length) {
        throw new Error("JSONにカフェデータがありません");
      }

      const preferredId = state.currentId;
      state.database = rows.map(r => (typeof r === "string" ? JSON.parse(r) : r));
      state.currentId = state.database.some(c => c.id === preferredId)
        ? preferredId : state.database[0]?.id;
      notify("スプレッドシートの最新データを読み込みました");
    } catch (err) {
      console.warn("GAS連携に失敗。ローカルデータを使用します。", err);
      notify("外部データの取得に失敗したため、ローカルデータで表示します");
    }
  }

  /**
   * 変更を保存 (GAS POST ＆ localStorage)
   */
  async function saveLocal() {
    // 1. ローカルストレージに即時保存
    const payloadMap = {};
    state.database.forEach(c => { payloadMap[c.id] = c; });
    try {
      localStorage.setItem(localKey, JSON.stringify(payloadMap));
    } catch (storageError) {
      console.warn("localStorageへの保存に失敗しました", storageError);
      notify("ブラウザの保存容量を超えました。写真を小さくするかURL画像をご利用ください");
      return;
    }

    // 2. GAS Web API が設定されている場合はPOSTでスプレッドシートへ書き戻し
    const param = new URLSearchParams(location.search).get("api");
    const url = param || (typeof gasApiUrl !== "undefined" ? gasApiUrl : "");

    if (url && url.trim()) {
      notify("スプレッドシートへ保存中...");
      try {
        const postData = { cafes: payloadMap, timestamp: new Date().toISOString(), token: (typeof GAS_WRITE_TOKEN !== "undefined" ? GAS_WRITE_TOKEN : "") };
        const response = await fetch(url.trim(), {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(postData)
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const result = await response.json();
        if (result && result.error) throw new Error(result.message || "GAS保存エラー");
        notify("スプレッドシートへの保存が完了しました");
        return;
      } catch (err) {
        console.warn("スプレッドシートへのPOST保存失敗:", err);
        notify("スプレッドシート通信に失敗したため、このブラウザに保存しました");
        return;
      }
    }

    notify("このブラウザ（localStorage）に安全に保存しました");
  }

  /**
   * JSON書き出し
   */
  function exportJson() {
    const json = JSON.stringify(state.database, null, 2);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(json)
        .then(() => notify("JSONをクリップボードにコピーしました！"))
        .catch(() => downloadJson(json));
    } else {
      downloadJson(json);
    }
  }

  function downloadJson(json) {
    const blob = new Blob([json], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `CAFE_DATABASE_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    notify("JSONファイルをダウンロードしました");
  }

  /**
   * スプレッドシート用TSVコピー
   */
  function exportTsv() {
    const c = current();
    if (!c) return;

    const headers = ["id", "name", "ward", "tagline", "schedule", "address", "price", "guardian", "capacity", "phone", "email"];
    const row = [
      c.id || "",
      c.name || "",
      c.ward || "",
      (c.tagline || "").replace(/\n/g, " "),
      c.schedule || "",
      c.address || "",
      c.price || "",
      c.guardian || "",
      c.capacity || "",
      c.phone || "",
      c.email || ""
    ];

    const tsv = headers.join("\t") + "\n" + row.join("\t");

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(tsv).then(() => {
        notify(`【${c.name}】のデータをコピーしました！スプレッドシートに直接貼り付けられます`);
      }).catch(() => {
        notify("クリップボードへのアクセスに失敗しました");
      });
    } else {
      notify("お使いのブラウザはコピーに対応していません");
    }
  }

  /**
   * 初期データにリセット
   */
  function resetLocalData() {
    if (!confirm("これまでに保存した内容をすべて破棄し、初期サンプルデータに戻しますか？")) {
      return;
    }
    localStorage.removeItem(localKey);
    state.database = clone(typeof CAFE_DATABASE !== "undefined" ? CAFE_DATABASE : []);
    render();
    notify("初期データにリセットしました");
  }

  // ==========================================================================
  // お問い合わせモーダル (mailto: 連携 & Webデモ受付)
  // ==========================================================================

  function getApplyFormData() {
    return {
      name: $("#applyName")?.value || "未記入",
      contact: $("#applyContact")?.value || "未記入",
      childInfo: $("#applyChild")?.value || "未記入",
      subject: $("#applySubject")?.value || "参加・見学について",
      message: $("#applyMessage")?.value || "特になし"
    };
  }

  function sendViaMailto() {
    const c = current();
    const fd = getApplyFormData();
    const email = c.email || "";
    if (!email) { notify("連絡先は仮データのため、主催者に確認してから設定してください"); return; }

    const subject = encodeURIComponent(`【${c.name}】${fd.subject}`);
    const body = encodeURIComponent(
`【どこでもこどもカフェ 参加相談】

■ 希望店舗: ${c.name}（${c.ward || "千葉市"}）
■ お名前: ${fd.name}
■ ご連絡先: ${fd.contact}
■ お子様情報: ${fd.childInfo}
■ ご相談内容: ${fd.subject}

■ メッセージ:
${fd.message}

--------------------------------------------------
※このメールは「どこでもこどもカフェ」Webサイトから自動作成されました。
`
    );

    location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    const dialog = $("#applyDialog");
    if (dialog) dialog.close();
  }

  window.submitDemoDirect = function() {
    const c = current();
    const fd = getApplyFormData();
    alert(`【受付完了（デモ）】\n\n${fd.name} 様\n${c.name} への参加相談を受け付けました！\n\n（担当窓口: ${c.email || "未設定"}）`);
    const dialog = $("#applyDialog");
    if (dialog) dialog.close();
  };

  // イベント登録 & 初期化
  // ==========================================================================

  function initEvents() {
    // カフェ選択変更
    if (cafeSelect) {
      cafeSelect.addEventListener("change", () => {
        state.currentId = cafeSelect.value;
        render();
        const url = new URL(location.href);
        url.searchParams.set("cafe", state.currentId);
        history.replaceState({ cafeId: state.currentId }, "", url.toString());
      });
    }

    // 編集ツールバー各ボタン
    $("#editLauncher")?.addEventListener("click", () => toggleEdit());
    $("#closeEditor")?.addEventListener("click", () => toggleEdit(false));
    $("#saveLocal")?.addEventListener("click", saveLocal);
    $("#exportJson")?.addEventListener("click", exportJson);
    $("#exportTsv")?.addEventListener("click", exportTsv);
    $("#resetLocal")?.addEventListener("click", resetLocalData);

    // ショートカット: Ctrl+Shift+E で編集切替、Ctrl+S で保存
    document.addEventListener("keydown", e => {
      const isCtrlOrCmd = e.ctrlKey || e.metaKey;
      if (isCtrlOrCmd && e.shiftKey && e.key.toLowerCase() === "e") {
        e.preventDefault();
        toggleEdit();
      } else if (isCtrlOrCmd && e.key.toLowerCase() === "s" && state.editing) {
        e.preventDefault();
        saveLocal();
      }
    });

    // モバイルメニュー
    $("#mobileMenu")?.addEventListener("click", () => {
      $(".main-nav")?.classList.toggle("open");
    });
    $$(".main-nav a").forEach(a => {
      a.addEventListener("click", () => $(".main-nav")?.classList.remove("open"));
    });

    // 参加相談ダイアログ
    $("#openApply")?.addEventListener("click", () => {
      const dialog = $("#applyDialog");
      if (dialog && typeof dialog.showModal === "function") dialog.showModal();
    });
    $("#applyForm")?.addEventListener("submit", e => {
      e.preventDefault();
      sendViaMailto();
    });
  }

  function renderPageGalleries(c) {
    const pages = {
      news: { title: "カフェのアルバム", captions: ["みんなで過ごす午後", "つくってみよう！", "おやつの時間", "笑顔のひととき", "遊びに夢中！", "できたね！", "また来てね"] },
      about: { title: "カフェの中をのぞいてみよう", captions: ["ほっとできるリビング", "わくわく工作コーナー", "みんなのテーブル", "絵本のコーナー", "お気に入りの席", "遊びの道具がいっぱい", "おやつの準備中"] },
      host: { title: "スタッフと過ごす時間", captions: ["こんにちは！お迎えします", "いっしょに遊ぼう", "お話しできる休憩スペース", "工作をお手伝い", "今日のおすすめ遊び", "みんなでおしゃべり", "帰りもにこにこ"] },
      activities: { title: "きょうのあそびスナップ", captions: ["ボードゲームに挑戦", "カラフル工作タイム", "できた！を見せ合おう", "お気に入りの遊び", "お友だちといっしょ", "夢中でつくる時間", "今日の思い出"] },
      access: { title: "カフェのまわりと入り口", captions: ["カフェの目印はこちら", "明るいエントランス", "みんなの待ち合わせ場所", "近くの景色", "入口でお出迎え", "くつをぬいで入ろう", "まちの中のカフェ"] },
      join: { title: "はじめての日のようす", captions: ["スタッフがお出迎え", "好きな遊びを選ぼう", "帰る前にまたね！", "名札をつけてこんにちは", "お友だちとゲーム", "はじめての工作", "また遊びにきてね"] },
    };
    const photos = [c.hero1, c.hero2, c.hero3, c.hostPhoto, ...(c.activities || []).map(item => item?.[3])].filter(Boolean);
    for (const [page, config] of Object.entries(pages)) {
      const section = document.getElementById(page);
      if (!section) continue;
      let gallery = section.querySelector(`.page-gallery[data-page-gallery="${page}"]`);
      if (!gallery) {
        gallery = document.createElement("div"); gallery.className = "page-gallery"; gallery.dataset.pageGallery = page;
        const anchor = section.querySelector(".section-heading,.join-heading");
        if (anchor) anchor.insertAdjacentElement("afterend", gallery);
        else section.append(gallery);
      }
      const images = photos.length ? photos : [c.hero1, c.hero2, c.hero3].filter(Boolean);
      gallery.innerHTML = `<div class="gallery-heading"><span class="section-kicker">CAFE SNAPSHOTS</span><h3>${config.title}</h3><div class="gallery-controls"><button type="button" aria-label="写真を前へ" data-gallery-prev>‹</button><button type="button" aria-label="写真を次へ" data-gallery-next>›</button></div></div><div class="gallery-track">${images.map((src,index)=>`<article class="gallery-card"><img data-image="gallery_${page}_${index}" src="${escapeHtml(c[`gallery_${page}_${index}`] || src)}" alt="${escapeHtml(config.captions[index] || "カフェのようす")}"><p>${escapeHtml(config.captions[index] || "カフェのようす")}</p></article>`).join("")}</div>`;
      gallery.querySelector("[data-gallery-prev]")?.addEventListener("click",()=>gallery.querySelector(".gallery-track")?.scrollBy({left:-300,behavior:"smooth"}));
      gallery.querySelector("[data-gallery-next]")?.addEventListener("click",()=>gallery.querySelector(".gallery-track")?.scrollBy({left:300,behavior:"smooth"}));
    }
  }

  function setupPageNavigation() {
    const requestedPage = new URLSearchParams(location.search).get("page") || "home";
    const map = {home:[],news:["news"],about:["about"],host:["host"],activities:["activities"],access:["access"],join:["join"],faq:["faq"]};
    const page = map[requestedPage] ? requestedPage : "home";
    const allowed = new Set(map[page] || []);
    document.body.classList.toggle("page-home", page === "home");
    document.querySelectorAll("main > section").forEach(sec => { sec.hidden = page === "home" ? !sec.classList.contains("hero") : !allowed.has(sec.id); });
    document.querySelectorAll(".hero,.news-section").forEach(sec => { if (page === "home") sec.hidden = sec.classList.contains("news-section"); });
    const heroImg=document.querySelector(".photo-main img");
    if(heroImg){const parallax=()=>{if(page==="home")heroImg.style.transform=`translate3d(0,${Math.min(window.scrollY*.12,100)}px,0) scale(1.12)`;};window.addEventListener("scroll",parallax,{passive:true});parallax();}
    const labels={home:"ホーム",news:"お知らせ",about:"カフェについて",host:"主催者",activities:"活動内容",access:"アクセス",join:"参加案内",faq:"よくある質問"};
    let crumb=document.querySelector(".breadcrumbs");
    if(!crumb){crumb=document.createElement("nav");crumb.className="breadcrumbs";crumb.setAttribute("aria-label","パンくずリスト");document.querySelector("main").prepend(crumb);}
    crumb.innerHTML=`<a href="?">ホーム</a><span aria-hidden="true">›</span><span aria-current="page">${labels[page]||labels.home}</span>`;
    const nav=document.querySelector(".main-nav");
    const menuBtn=document.querySelector("#floatingMenu");
    const panel=document.querySelector("#floatingMenuPanel");
    const closePanel=()=>{if(!panel)return;panel.hidden=true;panel.classList.remove("open");menuBtn?.setAttribute("aria-expanded","false");};
    const togglePanel=()=>{if(!panel)return;const open=panel.hidden;panel.hidden=!open;panel.classList.toggle("open",open);menuBtn?.setAttribute("aria-expanded",String(open));};
    menuBtn?.addEventListener("click",togglePanel);
    document.querySelector("#closeFloatingMenu")?.addEventListener("click",closePanel);
    panel?.querySelectorAll("a").forEach(a=>a.addEventListener("click",closePanel));
    document.addEventListener("keydown",e=>{if(e.key==="Escape")closePanel();});
    document.addEventListener("click",e=>{if(panel&&!panel.hidden&&!panel.contains(e.target)&&e.target!==menuBtn&&!menuBtn?.contains(e.target))closePanel();});
    document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));
    const pageTop=document.querySelector("#pageTop");
    const update=()=>{document.body.classList.toggle("scrolled",window.scrollY>170);if(pageTop)pageTop.classList.toggle("visible",window.scrollY>350);};
    window.addEventListener("scroll",update,{passive:true});update();
    pageTop?.addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
    document.querySelectorAll(".hero-visual img").forEach(img=>{img.closest(".photo")?.classList.add("image-placeholder");});
    const video=document.querySelector("#videoFrame"), dialog=document.querySelector("#videoDialog");
    video?.addEventListener("click",()=>{const iframe=video.querySelector("iframe");const frame=document.querySelector("#videoModalFrame");if(iframe){const src=iframe.src.replace("autoplay=0","autoplay=1");frame.innerHTML=`<iframe src="${src}" title="カフェ紹介動画" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;}else{frame.innerHTML='<div class="mock-film"><span class="mock-film-sun">☀</span><span class="mock-film-cloud">☁</span><div class="mock-film-table">☕　🎨　🧸</div><h2>カフェの たのしい いちにち</h2><p>あそんで、つくって、ひとやすみ。</p><small>カフェの雰囲気を伝えるムービーイメージ</small></div>';}dialog?.showModal();});
    document.querySelector("#closeVideo")?.addEventListener("click",()=>dialog?.close());
    dialog?.addEventListener("close",()=>{document.querySelector("#videoModalFrame").innerHTML="";});
  }

  async function init() {


    // URLパラメータ ?cafe=... の反映
    const requestedCafe = new URLSearchParams(location.search).get("cafe");
    state.currentId = (requestedCafe && state.database.find(c => c.id === requestedCafe))
      ? requestedCafe : state.database[0]?.id;

    await loadRemote();
    loadSaved();
    if (requestedCafe && state.database.some(c => c.id === requestedCafe)) state.currentId = requestedCafe;
    initEvents();
    setupPageNavigation();
    render();
  }

  init();
})();
