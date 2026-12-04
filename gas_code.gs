/**
 * 千葉市「どこでもこどもカフェ」データ連携 GAS
 *
 * スプレッドシートに「cafes」シートを作成し、1行目を
 * id | name | ward | data
 * としてください。data列にはカフェ1件分のJSON文字列を保存します。
 *
 * GET : シートのカフェデータを { cafes: [...] } 形式で返します。
 * POST: { cafes: { id: cafeObject }, timestamp, token } を受け取り全件更新します。
 *
 * セキュリティ上の注意:
 * - このWebアプリはサンプル実装です。公開サイトに書込トークンを埋め込む方式は
 *   強固な認証ではありません。トークンはブラウザから確認できます。
 * - 実運用ではGoogle Workspace認証付きの管理画面や、認証済みサーバーを介してください。
 * - 個人情報・参加者名簿・センシティブ情報はこの公開JSONに保存しないでください。
 */
const SHEET_NAME = 'cafes';

function doGet() {
  try {
    const sheet = getCafeSheet_();
    const values = sheet.getDataRange().getValues();
    if (values.length < 2) return jsonOutput_({ cafes: [], updatedAt: new Date().toISOString() });
    const headers = values.shift().map(String);
    const idIndex = headers.indexOf('id');
    const dataIndex = headers.indexOf('data');
    if (dataIndex < 0) throw new Error('data列がありません。');
    const cafes = values.filter(row => row[dataIndex]).map(row => {
      const cafe = JSON.parse(String(row[dataIndex]));
      if (!cafe.id && idIndex >= 0) cafe.id = String(row[idIndex]);
      return cafe;
    });
    return jsonOutput_({ cafes, updatedAt: new Date().toISOString() });
  } catch (error) {
    return jsonOutput_({ error: true, message: String(error.message || error) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const expectedToken = PropertiesService.getScriptProperties().getProperty('WRITE_TOKEN') || '';
    if (expectedToken && body.token !== expectedToken) {
      throw new Error('書き込み権限を確認できませんでした。');
    }
    if (!body.cafes || typeof body.cafes !== 'object') {
      throw new Error('cafesデータがありません。');
    }
    const cafes = Array.isArray(body.cafes) ? body.cafes : Object.values(body.cafes);
    if (!cafes.length || cafes.length > 200) throw new Error('カフェ件数が不正です。');
    cafes.forEach(cafe => {
      if (!cafe || !cafe.id || !cafe.name) throw new Error('idまたはnameがないデータがあります。');
    });

    lock.waitLock(15000);
    const sheet = getCafeSheet_();
    const rows = [['id', 'name', 'ward', 'data']];
    cafes.forEach(cafe => rows.push([
      String(cafe.id), String(cafe.name || ''), String(cafe.ward || ''), JSON.stringify(cafe)
    ]));
    sheet.clearContents();
    sheet.getRange(1, 1, rows.length, 4).setValues(rows);
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, 4);
    return jsonOutput_({ ok: true, count: cafes.length, updatedAt: new Date().toISOString() });
  } catch (error) {
    return jsonOutput_({ error: true, message: String(error.message || error) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function getCafeSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('スプレッドシートに紐づいたGASとして作成してください。');
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.getRange(1, 1, 1, 4).setValues([['id', 'name', 'ward', 'data']]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function jsonOutput_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

/** 初回セットアップ用。シートと見出し行を準備します。 */
function setupSheet() {
  const sheet = getCafeSheet_();
  sheet.autoResizeColumns(1, 4);
}
