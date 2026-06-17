/* ============================================
   应急避难场所 · 新媒体工具箱
   Application Logic
   ============================================ */

// ===== NAVIGATION =====
function openTool(toolId) {
  document.getElementById('viewHome').style.display = 'none';
  document.querySelectorAll('.tool-panel').forEach(p => p.classList.remove('active'));
  const panel = document.getElementById('tool-' + toolId);
  if (panel) {
    panel.classList.add('active');
  }
  document.getElementById('btnBack').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goHome() {
  document.getElementById('viewHome').style.display = 'block';
  document.querySelectorAll('.tool-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('btnBack').classList.add('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== TOAST =====
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
}

// ===== 1. 字数统计 =====
function wordCount() {
  const text = document.getElementById('wcInput').value;
  const total = text.length;
  const cn = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const en = (text.match(/[a-zA-Z]/g) || []).length;
  const num = (text.match(/[0-9]/g) || []).length;
  const punct = (text.match(/[^\w\s\u4e00-\u9fff]/g) || []).length;
  const paras = text.split(/\n\s*\n/).filter(p => p.trim()).length;
  const lines = text.split('\n').filter(l => l.trim()).length;
  const spaces = (text.match(/\s/g) || []).length;

  document.getElementById('wcTotal').textContent = total;
  document.getElementById('wcCn').textContent = cn;
  document.getElementById('wcEn').textContent = en;
  document.getElementById('wcNum').textContent = num;
  document.getElementById('wcPunct').textContent = punct;
  document.getElementById('wcPara').textContent = paras || 1;
  document.getElementById('wcLine').textContent = lines;
  document.getElementById('wcSpace').textContent = spaces;
}

// ===== 2. 敏感词检测 =====
const DEFAULT_SENSITIVE_WORDS = [
  '违禁', '赌博', '博彩', '色情', '裸聊', '诈骗', '传销', '吸毒', '枪支',
  '弹药', '管制刀具', '假币', '发票', '代购', '走私', '刷单', '刷粉', '刷赞',
  '买粉', '诱导分享', '恶意营销', '虚假宣传', '夸大宣传', '绝对化用语',
  '第一品牌', '顶级', '最', '第一', '唯一', '首个', '首选', '极致', '永久',
  '国家级', '世界级', '全球级', '全网', '史上', '100%', '纯天然', '无副作用',
  '不反弹', '根治', '神效', '奇效', '万能', '包治', '治愈率', '有效率',
  '点击领取', '点击有奖', '免费领取', '领取红包', '恭喜获得', '恭喜中奖',
  '抽奖', '刮奖', '有奖', '中奖', '大奖', '红包', '现金', '话费赠送',
  '加群', '加V', '微信号', 'QQ群', 'QQ号', '手机号', '私信', '私聊',
];

let customWords = [];

function sensitiveCheck() {
  const text = document.getElementById('swInput').value;
  const allWords = [...DEFAULT_SENSITIVE_WORDS, ...customWords];
  const found = [];

  for (const word of allWords) {
    let idx = 0;
    while (idx < text.length) {
      const pos = text.indexOf(word, idx);
      if (pos === -1) break;
      found.push({ word, pos });
      idx = pos + 1;
    }
  }

  found.sort((a, b) => a.pos - b.pos);

  const countEl = document.getElementById('swContent');
  if (found.length === 0) {
    countEl.innerHTML = '<span style="color:var(--color-success)">✅ 未检测到敏感词</span>';
    return;
  }

  const uniqueWords = [...new Set(found.map(f => f.word))];
  let html = '<span style="color:var(--color-danger)">⚠️ 发现 ' + found.length + ' 处敏感词</span><br><br>';
  html += '<div style="display:flex;flex-wrap:wrap;gap:4px">';
  for (const w of uniqueWords) {
    html += '<span class="sw-found-item">' + w + '</span>';
  }
  html += '</div>';

  html += '<div class="result-title mt-16">原文标记</div>';
  let highlighted = text;
  for (const w of uniqueWords) {
    highlighted = highlighted.split(w).join('<span class="highlight">' + w + '</span>');
  }
  html += '<div class="result-content">' + highlighted + '</div>';

  countEl.innerHTML = html;
}

function addCustomWord() {
  const input = document.getElementById('swCustomWord');
  const word = input.value.trim();
  if (!word) return;
  if (!customWords.includes(word)) {
    customWords.push(word);
  }
  input.value = '';
  renderCustomWords();
  sensitiveCheck();
}

function renderCustomWords() {
  const el = document.getElementById('swCustomList');
  if (customWords.length === 0) {
    el.innerHTML = '';
    return;
  }
  el.innerHTML = customWords.map((w, i) =>
    '<span class="sw-found-item" style="cursor:pointer;background:rgba(107,142,58,0.2);border-color:var(--color-olive);color:var(--color-olive)" onclick="removeCustomWord(' + i + ')">' + w + ' ✕</span>'
  ).join('');
}

function removeCustomWord(idx) {
  customWords.splice(idx, 1);
  renderCustomWords();
  sensitiveCheck();
}

// ===== 3. / 4. Image Helpers =====
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function downloadCanvas(canvas, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ===== 3. 封面裁剪 =====
let coverImg = null;
let coverRatio = { w: 900, h: 383 };
let coverState = { imgX: 0, imgY: 0, imgW: 0, imgH: 0, canvasW: 0, canvasH: 0 };

function coverLoad(event) {
  const file = event.target.files[0];
  if (!file) return;
  loadImage(file).then(img => {
    coverImg = img;
    document.getElementById('coverCanvasWrap').style.display = 'block';
    document.getElementById('coverToolbar').style.display = 'flex';
    coverResetView();
    coverDraw();
  });
}

function coverResetView() {
  const canvas = document.getElementById('coverCanvas');
  const maxW = Math.min(coverImg.naturalWidth, 600);
  const maxH = Math.min(coverImg.naturalHeight, 500);
  const scale = Math.min(maxW / coverImg.naturalWidth, maxH / coverImg.naturalHeight, 1);
  coverState.canvasW = Math.round(coverImg.naturalWidth * scale);
  coverState.canvasH = Math.round(coverImg.naturalHeight * scale);
  canvas.width = coverState.canvasW;
  canvas.height = coverState.canvasH;
  coverState.imgX = 0;
  coverState.imgY = 0;
  coverState.imgW = coverState.canvasW;
  coverState.imgH = coverState.canvasH;
}

function coverSetRatio(w, h) {
  coverRatio = { w, h };
  document.querySelectorAll('[id^="cr"]').forEach(b => { b.className = 'btn btn-sm btn-outline'; });
  const idMap = { '900,383': 'cr900', '200,200': 'cr200', '1080,1080': 'cr1080' };
  const btnId = idMap[w + ',' + h];
  if (btnId) {
    document.getElementById(btnId).className = 'btn btn-sm btn-primary';
  }
  coverDraw();
}

function coverDraw() {
  const canvas = document.getElementById('coverCanvas');
  const ctx = canvas.getContext('2d');
  if (!coverImg) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(coverImg, 0, 0, canvas.width, canvas.height);

  const dispW = (coverRatio.w / coverImg.naturalWidth) * canvas.width;
  const dispH = (coverRatio.h / coverImg.naturalHeight) * canvas.height;
  const cropX = (canvas.width - dispW) / 2;
  const cropY = (canvas.height - dispH) / 2;

  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.clearRect(cropX, cropY, dispW, dispH);

  ctx.strokeStyle = '#20a060';
  ctx.lineWidth = 2;
  ctx.strokeRect(cropX, cropY, dispW, dispH);

  ctx.strokeStyle = 'rgba(32, 160, 96, 0.3)';
  ctx.lineWidth = 0.5;
  const thirdX = dispW / 3;
  const thirdY = dispH / 3;
  ctx.beginPath();
  ctx.moveTo(cropX + thirdX, cropY); ctx.lineTo(cropX + thirdX, cropY + dispH);
  ctx.moveTo(cropX + thirdX * 2, cropY); ctx.lineTo(cropX + thirdX * 2, cropY + dispH);
  ctx.moveTo(cropX, cropY + thirdY); ctx.lineTo(cropX + dispW, cropY + thirdY);
  ctx.moveTo(cropX, cropY + thirdY * 2); ctx.lineTo(cropX + dispW, cropY + thirdY * 2);
  ctx.stroke();

  const handleSize = 8;
  ctx.fillStyle = '#20a060';
  [[cropX, cropY], [cropX + dispW, cropY], [cropX, cropY + dispH], [cropX + dispW, cropY + dispH]].forEach(function(p) {
    ctx.fillRect(p[0] - handleSize / 2, p[1] - handleSize / 2, handleSize, handleSize);
  });
}

function coverCrop() {
  if (!coverImg) return;
  const canvas = document.getElementById('coverCanvas');
  const scaleX = coverImg.naturalWidth / canvas.width;
  const scaleY = coverImg.naturalHeight / canvas.height;

  const dispW = (coverRatio.w / coverImg.naturalWidth) * canvas.width;
  const dispH = (coverRatio.h / coverImg.naturalHeight) * canvas.height;
  const cropX = (canvas.width - dispW) / 2;
  const cropY = (canvas.height - dispH) / 2;

  const sx = cropX * scaleX;
  const sy = cropY * scaleY;
  const sw = dispW * scaleX;
  const sh = dispH * scaleY;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = coverRatio.w;
  outCanvas.height = coverRatio.h;
  const outCtx = outCanvas.getContext('2d');
  outCtx.drawImage(coverImg, sx, sy, sw, sh, 0, 0, coverRatio.w, coverRatio.h);
  downloadCanvas(outCanvas, 'cover_' + coverRatio.w + 'x' + coverRatio.h + '.png');
  showToast('✅ 已下载 ' + coverRatio.w + 'x' + coverRatio.h);
}

function coverReset() {
  document.getElementById('coverCanvasWrap').style.display = 'none';
  document.getElementById('coverToolbar').style.display = 'none';
  coverImg = null;
}

// ===== 4. 九宫格切图 =====
let nineGridImg = null;
let nineGridPieces = [];

function nineGridLoad(event) {
  const file = event.target.files[0];
  if (!file) return;
  loadImage(file).then(img => {
    nineGridImg = img;
    document.getElementById('nineToolbar').style.display = 'flex';
    nineGridSplit();
  });
}

function nineGridSplit() {
  if (!nineGridImg) return;
  nineGridPieces = [];

  const size = Math.min(nineGridImg.naturalWidth, nineGridImg.naturalHeight);
  const ox = (nineGridImg.naturalWidth - size) / 2;
  const oy = (nineGridImg.naturalHeight - size) / 2;
  const pieceSize = size / 3;

  const resultEl = document.getElementById('nineGridResult');
  resultEl.innerHTML = '<div class="grid-preview"></div>';
  const grid = resultEl.querySelector('.grid-preview');

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const c = document.createElement('canvas');
      c.width = pieceSize;
      c.height = pieceSize;
      const ctx = c.getContext('2d');
      ctx.drawImage(nineGridImg, ox + col * pieceSize, oy + row * pieceSize, pieceSize, pieceSize, 0, 0, pieceSize, pieceSize);
      nineGridPieces.push(c);

      const img = document.createElement('img');
      img.src = c.toDataURL();
      img.alt = 'piece_' + (row * 3 + col + 1);
      grid.appendChild(img);
    }
  }
}

function nineGridDownload() {
  if (nineGridPieces.length === 0) return;

  if (typeof JSZip !== 'undefined') {
    const zip = new JSZip();
    nineGridPieces.forEach(function(c, i) {
      zip.file('piece_' + (i + 1) + '.png', c.toDataURL('image/png').split(',')[1], { base64: true });
    });
    zip.generateAsync({ type: 'blob' }).then(function(blob) {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'nine_grid.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
      showToast('✅ 已下载 nine_grid.zip');
    });
  } else {
    nineGridPieces.forEach(function(c, i) {
      downloadCanvas(c, 'piece_' + (i + 1) + '.png');
    });
    showToast('✅ 已逐张下载');
  }
}

function nineGridReset() {
  document.getElementById('nineGridResult').innerHTML = '';
  document.getElementById('nineToolbar').style.display = 'none';
  nineGridImg = null;
  nineGridPieces = [];
}

// ===== 5. 二维码生成 =====
var qrSize = 280;

function qrSetSize(size) {
  qrSize = size;
  document.querySelectorAll('#tool-qrcode .btn-outline').forEach(function(b) { b.className = 'btn btn-sm btn-outline'; });
  var idMap = { 200: 'qs200', 280: 'qs280', 360: 'qs360' };
  if (idMap[size]) document.getElementById(idMap[size]).className = 'btn btn-sm btn-primary';
  qrGenerate();
}

function qrGenerate() {
  const val = document.getElementById('qrInput').value.trim();
  const display = document.getElementById('qrDisplay');

  if (!val) {
    display.innerHTML = '<span style="color:#999;font-size:0.8125rem">输入内容后生成二维码</span>';
    document.getElementById('qrToolbar').style.display = 'none';
    return;
  }

  display.innerHTML = '';
  const div = document.createElement('div');
  div.id = 'qrCodeEl';
  display.appendChild(div);

  if (typeof QRCode !== 'undefined') {
    new QRCode(div, {
      text: val,
      width: qrSize,
      height: qrSize,
      colorDark: '#000000',
      colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H
    });
  }

  document.getElementById('qrToolbar').style.display = 'flex';
}

function qrDownload() {
  const canvas = document.querySelector('#qrDisplay canvas');
  if (!canvas) {
    showToast('请先生成二维码');
    return;
  }
  const link = document.createElement('a');
  link.download = 'qrcode.png';
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('✅ 已下载二维码');
}

// ===== 6. Markdown 转微信 =====
var mdTimer = null;

function mdRender() {
  clearTimeout(mdTimer);
  mdTimer = setTimeout(function() {
    const input = document.getElementById('mdInput').value;
    const preview = document.getElementById('mdPreview');
    if (!input.trim()) {
      preview.innerHTML = '<div style="color:#999;padding:20px;text-align:center">在此预览 Markdown 渲染效果</div>';
      return;
    }
    preview.innerHTML = simpleMdToHtml(input);
  }, 200);
}

function simpleMdToHtml(md) {
  let html = md;

  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, function(_, lang, code) {
    return '<pre><code>' + escapeHtml(code.trim()) + '</code></pre>';
  });

  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');

  html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');

  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">');
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  html = html.replace(/^> (.+)$/gm, '<blockquote><p>$1</p></blockquote>');
  html = html.replace(/^- (.+)$/gm, '<li>$1</li>');
  html = html.replace(/^\d+\.\s+(.+)$/gm, '<li>$1</li>');

  html = html.replace(/(<li>.*?(?:\n<li>.*?)*)/g, function(match) {
    return '<ul>' + match.split('\n').map(function(l) { return l.trim(); }).join('') + '</ul>';
  });
  html = html.replace(/<\/ul>\s*<ul>/g, '');

  html = html.replace(/^---$/gm, '<hr>');

  const lines = html.split('\n');
  const result = [];
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) { result.push(''); continue; }
    if (/^<(h[123]|pre|blockquote|ul|ol|li|hr|div)/.test(trimmed) || /^<\/(ul|ol)>/.test(trimmed)) {
      result.push(trimmed);
    } else {
      result.push('<p>' + trimmed + '</p>');
    }
  }
  html = result.join('\n');

  return html;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function mdCopyHtml() {
  const preview = document.getElementById('mdPreview');
  const html = preview.innerHTML;
  if (!html || html.indexOf('此预览 Markdown') !== -1) {
    showToast('请先输入 Markdown 内容');
    return;
  }

  const blob = new Blob([html], { type: 'text/html' });
  const clipboardItem = new ClipboardItem({ 'text/html': blob });
  navigator.clipboard.write([clipboardItem]).then(function() {
    showToast('✅ 已复制到剪贴板，粘贴到公众号编辑器');
  }).catch(function() {
    const textarea = document.createElement('textarea');
    textarea.value = preview.textContent;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    showToast('✅ 已复制纯文本');
  });
}

function mdClear() {
  document.getElementById('mdInput').value = '';
  document.getElementById('mdPreview').innerHTML = '<div style="color:#999;padding:20px;text-align:center">在此预览 Markdown 渲染效果</div>';
}

// ===== 7. 阅读量换算 =====
function readCalc() {
  const fans = parseFloat(document.getElementById('rcFans').value) || 0;
  const read = parseFloat(document.getElementById('rcRead').value) || 0;
  const share = parseFloat(document.getElementById('rcShare').value) || 0;
  const like = parseFloat(document.getElementById('rcLike').value) || 0;

  const readRate = fans > 0 ? ((read / fans) * 100) : 0;
  const shareRate = read > 0 ? ((share / read) * 100) : 0;
  const likeRate = read > 0 ? ((like / read) * 100) : 0;
  const interactRate = read > 0 ? (((share + like) / read) * 100) : 0;

  document.getElementById('rcRate').textContent = readRate.toFixed(2) + '%';
  document.getElementById('rcShareRate').textContent = shareRate.toFixed(2) + '%';
  document.getElementById('rcLikeRate').textContent = likeRate.toFixed(2) + '%';
  document.getElementById('rcInteractRate').textContent = interactRate.toFixed(2) + '%';

  ['rcRate', 'rcShareRate', 'rcLikeRate', 'rcInteractRate'].forEach(function(id) {
    const el = document.getElementById(id);
    const val = parseFloat(el.textContent) || 0;
    if (val > 10) el.style.color = 'var(--color-success)';
    else if (val > 3) el.style.color = 'var(--color-accent)';
    else el.style.color = 'var(--color-danger)';
  });
}

// ===== 8. 发布时间计算 =====
function timeCalc() {
  const val = document.getElementById('tcDatetime').value;
  if (!val) {
    document.getElementById('tcCountdown').textContent = '--';
    document.getElementById('tcWeekday').textContent = '--';
    document.getElementById('tcRec').textContent = '--';
    document.getElementById('tcTip').textContent = '选择推送时间后，查看建议';
    return;
  }

  const target = new Date(val);
  const now = new Date();
  const diff = target - now;

  if (diff <= 0) {
    document.getElementById('tcCountdown').textContent = '已过';
  } else {
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    document.getElementById('tcCountdown').textContent =
      (days > 0 ? days + '天 ' : '') + hours + '时 ' + mins + '分';
  }

  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  const wd = target.getDay();
  document.getElementById('tcWeekday').textContent = '周' + weekdays[wd];

  const hour = target.getHours();
  let rec = '';
  let tip = '';

  if (wd >= 1 && wd <= 5) {
    if (hour >= 7 && hour < 9) { rec = '早高峰'; tip = '通勤时间段阅读量大，适合短平快内容推送。'; }
    else if (hour >= 11 && hour < 13) { rec = '午休'; tip = '午休刷手机高峰，适合轻松有趣的内容。'; }
    else if (hour >= 17 && hour < 19) { rec = '晚高峰'; tip = '下班通勤时段，适合信息型内容。'; }
    else if (hour >= 20 && hour < 22) { rec = '黄金时段 ⭐'; tip = '晚间黄金时段，用户停留时间长，适合深度长文。'; }
    else if (hour >= 22) { rec = '深夜'; tip = '深夜推送打开率偏低，建议调整到黄金时段。'; }
    else { rec = '非高峰'; tip = '这个时间段用户活跃度较低，建议调整到晚8-10点推送。'; }
  } else {
    if (hour >= 8 && hour < 10) { rec = '周末晨间'; tip = '周末早晨用户有充裕时间阅读，适合长文。'; }
    else if (hour >= 10 && hour < 12) { rec = '周末上午 ⭐'; tip = '周末上午是阅读高峰期，推荐此时推送。'; }
    else if (hour >= 19 && hour < 22) { rec = '周末晚间 ⭐'; tip = '周末晚间放松时间，适合推荐和互动类内容。'; }
    else if (hour >= 22) { rec = '深夜'; tip = '周末深夜推送效果一般，建议提前到晚间。'; }
    else { rec = '非高峰'; tip = '下午用户活跃度较低，建议调整到上午或晚上。'; }
  }

  document.getElementById('tcRec').textContent = rec;
  document.getElementById('tcTip').textContent = tip;
}

// ===== PROMO: Copy WeChat Name =====
function promoCopy() {
  navigator.clipboard.writeText('应急避难场所').then(function() {
    showToast('✅ 已复制「应急避难场所」');
  }).catch(function() {
    showToast('请手动搜索：应急避难场所');
  });
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', function() {
  wordCount();
  document.getElementById('qs280').className = 'btn btn-sm btn-primary';
  coverSetRatio(900, 383);
});
