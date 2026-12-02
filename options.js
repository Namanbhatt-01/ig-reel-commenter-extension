const commentListEl = document.getElementById('commentList');
const smartRulesListEl = document.getElementById('smartRulesList');
const smartMatchInput = document.getElementById('smartMatch');
const toastEl = document.getElementById('toast');

const DEFAULT_COMMENTS = [
  'faa!! check out my account 😂😂',
  'wait this is actually so good 🔥',
  'me at 11:55 PM trying to find a last-minute gift 💀',
  "bro this reminded me I still haven't made their birthday gift 😭",
  'too real 😂🙌'
];

function showSaved() {
  toastEl.textContent = 'Saved ✓';
  setTimeout(() => { toastEl.textContent = 'All settings saved.'; }, 1200);
}

function getCommentValues() {
  return Array.from(commentListEl.querySelectorAll('input[type="text"]'))
    .map((i) => i.value.trim())
    .filter(Boolean);
}

function refreshRuleDropdowns() {
  const comments = getCommentValues();
  const selects = Array.from(smartRulesListEl.querySelectorAll('select'));
  for (const sel of selects) {
    const prev = sel.value;
    sel.innerHTML = '';
    comments.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c.length > 45 ? c.slice(0, 45) + '...' : c;
      sel.appendChild(opt);
    });
    if (comments.includes(prev)) sel.value = prev;
  }
}

function saveAllNow() {
  const lines = getCommentValues();
  const ruleRows = Array.from(smartRulesListEl.querySelectorAll('.item'));
  const smartRules = ruleRows
    .map((r) => {
      const kw = r.querySelector('input')?.value.trim();
      const reply = r.querySelector('select')?.value.trim();
      return kw && reply ? `${kw} => ${reply}` : '';
    })
    .filter(Boolean)
    .join('\n');

  chrome.storage.local.set({
    commentText: lines.join('\n'),
    smartRules,
    smartMatch: smartMatchInput.checked
  });
  showSaved();
}

function addCommentRow(value = '') {
  const row = document.createElement('div');
  row.className = 'item';

  const input = document.createElement('input');
  input.type = 'text';
  input.placeholder = 'Enter a comment...';
  input.value = value;
  input.addEventListener('input', () => {
    refreshRuleDropdowns();
    saveAllNow();
  });

  const delBtn = document.createElement('button');
  delBtn.className = 'remove-btn';
  delBtn.textContent = '✕';
  delBtn.addEventListener('click', () => {
    if (commentListEl.children.length > 1) {
      row.remove();
      refreshRuleDropdowns();
      saveAllNow();
    }
  });

  row.appendChild(input);
  row.appendChild(delBtn);
  commentListEl.appendChild(row);
}

function addSmartRuleRow(keywords = '', selectedReply = '') {
  const row = document.createElement('div');
  row.className = 'item';

  const kwInput = document.createElement('input');
  kwInput.type = 'text';
  kwInput.placeholder = 'keywords (e.g. bday, cake)';
  kwInput.value = keywords;
  kwInput.style.flex = '1';
  kwInput.addEventListener('input', saveAllNow);

  const arrow = document.createElement('span');
  arrow.textContent = '→';
  arrow.style.opacity = '0.6';

  const sel = document.createElement('select');
  sel.style.flex = '1.2';
  sel.addEventListener('change', saveAllNow);

  const delBtn = document.createElement('button');
  delBtn.className = 'remove-btn';
  delBtn.textContent = '✕';
  delBtn.addEventListener('click', () => {
    row.remove();
    saveAllNow();
  });

  row.appendChild(kwInput);
  row.appendChild(arrow);
  row.appendChild(sel);
  row.appendChild(delBtn);
  smartRulesListEl.appendChild(row);

  refreshRuleDropdowns();
  if (selectedReply && Array.from(sel.options).some((o) => o.value === selectedReply)) {
    sel.value = selectedReply;
  }
}

chrome.storage.local.get(['commentText', 'smartMatch', 'smartRules'], (data) => {
  const saved = data.commentText
    ? data.commentText.split('\n').map((s) => s.trim()).filter(Boolean)
    : DEFAULT_COMMENTS;

  (saved.length ? saved : DEFAULT_COMMENTS).forEach((c) => addCommentRow(c));

  const ruleLines = (data.smartRules || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (ruleLines.length) {
    ruleLines.forEach((line) => {
      const [kw, reply] = line.split('=>').map((s) => s.trim());
      if (kw) addSmartRuleRow(kw, reply || '');
    });
  } else {
    addSmartRuleRow('birthday, bday, cake', saved[0] || DEFAULT_COMMENTS[0]);
  }

  if (typeof data.smartMatch === 'boolean') smartMatchInput.checked = data.smartMatch;
});

document.getElementById('addComment').addEventListener('click', () => {
  addCommentRow('');
  refreshRuleDropdowns();
});

document.getElementById('addSmartRule').addEventListener('click', () => {
  addSmartRuleRow('', '');
  saveAllNow();
});

smartMatchInput.addEventListener('change', saveAllNow);
