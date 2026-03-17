// 處理 GET 請求：隨機撈取 N 題
function doGet(e) {
  const count = parseInt(e.parameter.count) || 5;
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("題目");
  const data = sheet.getDataRange().getValues();
  const headers = data[0];

  // 轉為物件陣列
  let questions = data.slice(1).map((row) => {
    let q = {};
    headers.forEach((h, i) => (q[h] = row[i]));
    return q;
  });

  // 打亂並取指定的題目數量
  questions.sort(() => 0.5 - Math.random());
  questions = questions.slice(0, count);

  // 安全防護：剔除前端不該看到的解答
  questions = questions.map((q) => {
    delete q["解答"];
    return q;
  });

  return ContentService.createTextOutput(
    JSON.stringify({ success: true, data: questions }),
  ).setMimeType(ContentService.MimeType.JSON);
}

// 處理 POST 請求：對答案並結算成績寫入
function doPost(e) {
  // 迴避 CORS OPTIONS 請求，前端以 text/plain 發送 JSON 字串
  const body = JSON.parse(e.postData.contents);
  const { id, answers, threshold } = body;

  const sheetQ = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("題目");
  const dataQ = sheetQ.getDataRange().getValues();
  const headersQ = dataQ[0];

  // 建立解答對照表 (假設 '題號' 欄位存在且具唯一性)
  const ansMap = {};
  dataQ.slice(1).forEach((row) => {
    ansMap[row[headersQ.indexOf("題號")]] = row[headersQ.indexOf("解答")];
  });

  // 計算分數 (假設一題 10 分)
  let correctCount = 0;
  answers.forEach((a) => {
    if (ansMap[a.qId] === a.selected) correctCount++;
  });

  const passed = correctCount >= threshold;
  const score = correctCount * 10;

  const sheetAns = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("回答");
  const dataAns = sheetAns.getDataRange().getValues();
  const headersAns = dataAns[0]; // ID、闖關次數、總分、最高分、第一次通關分數、花了幾次通關、最近遊玩時間

  let userRowIndex = -1;
  for (let i = 1; i < dataAns.length; i++) {
    if (dataAns[i][0] == id) {
      userRowIndex = i + 1;
      break;
    }
  }

  const now = new Date();

  if (userRowIndex > 0) {
    // 舊玩家：更新紀錄
    let rowData = sheetAns.getRange(userRowIndex, 1, 1, 7).getValues()[0];
    let [_, times, total, highest, firstPass, tries, _time] = rowData;

    times = (times || 0) + 1;
    total = (total || 0) + score;
    highest = Math.max(highest || 0, score);

    // 如果這次過關，且之前從未過關，就紀錄首次過關狀態
    if (passed && !firstPass) {
      firstPass = score;
      tries = times;
    }

    sheetAns
      .getRange(userRowIndex, 2, 1, 6)
      .setValues([[times, total, highest, firstPass, tries, now]]);
  } else {
    // 新玩家：新增列 [ID, 闖關次數, 總分, 最高分, 第一次通關分數, 花了幾次通關, 最近遊玩時間]
    const firstPass = passed ? score : "";
    const tries = passed ? 1 : "";
    sheetAns.appendRow([id, 1, score, score, firstPass, tries, now]);
  }

  return ContentService.createTextOutput(
    JSON.stringify({
      success: true,
      correctCount,
      passed,
      score,
    }),
  ).setMimeType(ContentService.MimeType.JSON);
}
