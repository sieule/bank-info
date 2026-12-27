/* =========================================================
 * bank-info - i18n (vi/en/ja)
 * Từ điển mặc định được nhúng trực tiếp (không cần lang.json)
 * ========================================================= */

/* ---------- TỪ ĐIỂN MẶC ĐỊNH (thay cho lang.json) ---------- */
const DEFAULT_TRANSLATIONS = {
  vi: {
    page_title: "Tra cứu Ngân hàng Việt Nam",
    heading: "Tra cứu Ngân hàng Việt Nam",
    lang_label: "Ngôn ngữ",
    button_home: "Về trang chủ",
    label_field: "Chọn trường tra cứu:",
    field_full_vn_name: "Tên đầy đủ (VN)",
    field_full_name: "Tên đầy đủ (EN)",
    field_short_name: "Tên ngắn",
    field_swift_code: "Mã SWIFT",
    field_stock_code: "Mã chứng khoán",
    field_type: "Loại ngân hàng",
    placeholder_search: "Nhập từ khóa...",
    button_search: "Tra cứu",
    th_full_vn_name: "Tên đầy đủ (VN)",
    th_full_name: "Tên đầy đủ (EN)",
    th_short_name: "Tên ngắn",
    th_stock_swift: "Mã chứng khoán & SWIFT",
    th_type: "Loại ngân hàng",
    th_website: "Website",
    th_apps: "Ứng dụng",
    no_result: "Không tìm thấy kết quả",
    bank_types: {}
  },
  en: {
    page_title: "Vietnamese Bank Lookup",
    heading: "Vietnamese Bank Lookup",
    lang_label: "Language",
    button_home: "Back to Home",
    label_field: "Search field:",
    field_full_vn_name: "Full name (VN)",
    field_full_name: "Full name (EN)",
    field_short_name: "Short name",
    field_swift_code: "SWIFT code",
    field_stock_code: "Stock code",
    field_type: "Bank type",
    placeholder_search: "Enter keyword...",
    button_search: "Search",
    th_full_vn_name: "Full name (VN)",
    th_full_name: "Full name (EN)",
    th_short_name: "Short name",
    th_stock_swift: "Stock code & SWIFT",
    th_type: "Bank type",
    th_website: "Website",
    th_apps: "Apps",
    no_result: "No results found",
    bank_types: {
      "Ngân hàng Thương mại Nhà nước": "State-owned Commercial Bank",
      "Ngân hàng Thương mại Cổ phần": "Joint Stock Commercial Bank",
      "Ngân hàng Chính sách": "Policy Bank",
      "Ngân hàng Hợp tác xã": "Cooperative Bank",
      "Ngân hàng Liên doanh": "Joint Venture Bank",
      "Ngân hàng 100% vốn nước ngoài": "100% Foreign-owned Bank",
      "Ngân hàng Thương mại TNHH MTV": "One-Member Limited Liability Commercial Bank"
    }
  },
  ja: {
    page_title: "ベトナムの銀行検索",
    heading: "ベトナムの銀行検索",
    lang_label: "言語",
    button_home: "ホームに戻る",
    label_field: "検索項目:",
    field_full_vn_name: "正式名称（ベトナム語）",
    field_full_name: "正式名称（英語）",
    field_short_name: "略称",
    field_swift_code: "SWIFTコード",
    field_stock_code: "証券コード",
    field_type: "銀行種別",
    placeholder_search: "キーワードを入力...",
    button_search: "検索",
    th_full_vn_name: "正式名称（ベトナム語）",
    th_full_name: "正式名称（英語）",
    th_short_name: "略称",
    th_stock_swift: "証券コード & SWIFT",
    th_type: "銀行種別",
    th_website: "ウェブサイト",
    th_apps: "アプリ",
    no_result: "結果が見つかりません",
    bank_types: {
      "Ngân hàng Thương mại Nhà nước": "国有商業銀行",
      "Ngân hàng Thương mại Cổ phần": "股份商業銀行",
      "Ngân hàng Chính sách": "政策銀行",
      "Ngân hàng Hợp tác xã": "協同組合銀行",
      "Ngân hàng Liên doanh": "合弁銀行",
      "Ngân hàng 100% vốn nước ngoài": "100%外資銀行",
      "Ngân hàng Thương mại TNHH MTV": "一人有限責任商業銀行"
    }
  }
};

/* ---------- STATE ---------- */
let allBanks = [];
let translations = {};
let currentLang = localStorage.getItem('lang') || 'vi';
let lastFilteredBanks = null;   // null = chưa search; [] = không có kết quả; [...] = có kết quả
let selectedSuggestionIndex = -1;

/* ====================== i18n ====================== */

function t(key) {
    if (!translations[currentLang]) return key;
    const val = translations[currentLang][key];
    return val != null ? val : key;
}

/* Dịch cột `type` (key = chuỗi gốc tiếng Việt trong data.json) */
function getBankType(typeKey) {
    const map = (translations[currentLang] && translations[currentLang].bank_types) || {};
    return map[typeKey] || typeKey;
}

function loadLang() {
    translations = JSON.parse(JSON.stringify(DEFAULT_TRANSLATIONS));
    if (!translations[currentLang]) currentLang = 'vi';
}

function applyLanguage(lang) {
    if (!translations[lang]) lang = 'vi';
    currentLang = lang;
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;

    document.title = t('page_title');

    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });

    const sel = document.getElementById('langSelect');
    if (sel) sel.value = lang;

    // Re-render kết quả để dịch cột "type"
    if (lastFilteredBanks !== null) {
        renderResults(lastFilteredBanks);
    }
}

/* ====================== RENDER ====================== */

function escapeHtml(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderResults(filteredBanks) {
    const resultBody = document.getElementById('resultBody');
    resultBody.innerHTML = '';

    if (filteredBanks.length === 0) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 7;
        cell.className = 'no-result';
        cell.textContent = t('no_result');
        row.appendChild(cell);
        resultBody.appendChild(row);
        return;
    }

    filteredBanks.forEach(bank => {
        const row = document.createElement('tr');
        if (bank.next_name) row.classList.add('highlight-next-name');

        const td = (html) => {
            const cell = document.createElement('td');
            cell.innerHTML = html;
            return cell;
        };

        row.appendChild(td(escapeHtml(bank.full_vn_name)));
        row.appendChild(td(escapeHtml(bank.full_name)));
        row.appendChild(td(escapeHtml((bank.short_name || []).join(', '))));
        row.appendChild(td(
            `<span class="code-badge">${escapeHtml(bank.stock_code || '—')}</span>` +
            `<span class="code-sep">/</span>` +
            `<span class="code-badge swift">${escapeHtml(bank.swift_code || '—')}</span>`
        ));
        row.appendChild(td(`<span class="type-badge">${escapeHtml(getBankType(bank.type))}</span>`));
        row.appendChild(td(
            bank.website
                ? `<a href="${escapeHtml(bank.website)}" target="_blank" rel="noopener">${escapeHtml(bank.website)}</a>`
                : '—'
        ));

        const appsCell = document.createElement('td');
        const wrap = document.createElement('div');
        wrap.className = 'app-icons';
        if (bank.link_app_ios) {
            const a = document.createElement('a');
            a.href = bank.link_app_ios;
            a.target = '_blank';
            a.rel = 'noopener';
            a.className = 'app-icon app-store';
            a.title = 'App Store';
            a.innerHTML = '<i class="fa-brands fa-app-store-ios"></i>';
            wrap.appendChild(a);
        }
        if (bank.link_app_android) {
            const a = document.createElement('a');
            a.href = bank.link_app_android;
            a.target = '_blank';
            a.rel = 'noopener';
            a.className = 'app-icon google-play';
            a.title = 'Google Play';
            a.innerHTML = '<i class="fa-brands fa-google-play"></i>';
            wrap.appendChild(a);
        }
        appsCell.appendChild(wrap);
        row.appendChild(appsCell);

        resultBody.appendChild(row);
    });
}

/* ====================== SEARCH + SUGGESTIONS ====================== */

function searchBank() {
    const field = document.getElementById('field').value;
    const query = document.getElementById('searchInput').value.toLowerCase();
    const suggestionsList = document.getElementById('suggestions');

    const filteredBanks = allBanks.filter(bank => {
        const value = bank[field];
        if (Array.isArray(value)) {
            return value.some(item => String(item).toLowerCase().includes(query));
        }
        return value && String(value).toLowerCase().includes(query);
    });

    lastFilteredBanks = filteredBanks;
    renderResults(filteredBanks);
    suggestionsList.style.display = 'none';
    selectedSuggestionIndex = -1;
}

function showSuggestions() {
    const searchInput = document.getElementById('searchInput');
    const fieldSelect = document.getElementById('field');
    const suggestionsList = document.getElementById('suggestions');

    const field = fieldSelect.value;
    const query = searchInput.value.toLowerCase();
    suggestionsList.innerHTML = '';
    selectedSuggestionIndex = -1;

    if (!query) {
        suggestionsList.style.display = 'none';
        return;
    }

    const suggestions = new Set();
    allBanks.forEach(bank => {
        const value = bank[field];
        if (Array.isArray(value)) {
            value.forEach(item => {
                if (String(item).toLowerCase().includes(query)) suggestions.add(item);
            });
        } else if (value && String(value).toLowerCase().includes(query)) {
            suggestions.add(value);
        }
    });

    const suggestionArray = Array.from(suggestions).slice(0, 5);
    if (suggestionArray.length === 0) {
        suggestionsList.style.display = 'none';
        return;
    }

    suggestionArray.forEach((suggestion, index) => {
        const li = document.createElement('li');
        li.textContent = suggestion;
        li.addEventListener('click', () => {
            searchInput.value = suggestion;
            suggestionsList.style.display = 'none';
            searchBank();
        });
        if (index === selectedSuggestionIndex) li.classList.add('selected');
        suggestionsList.appendChild(li);
    });

    suggestionsList.style.display = 'block';
}

function updateSuggestionHighlight() {
    const suggestionsList = document.getElementById('suggestions');
    const suggestions = suggestionsList.getElementsByTagName('li');
    for (let i = 0; i < suggestions.length; i++) {
        suggestions[i].classList.toggle('selected', i === selectedSuggestionIndex);
        if (i === selectedSuggestionIndex) {
            suggestions[i].scrollIntoView({ block: 'nearest' });
        }
    }
}

/* ====================== DATA ====================== */

async function loadData() {
    try {
        const res = await fetch('data.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        allBanks = await res.json();
    } catch (error) {
        console.error('Lỗi khi tải dữ liệu:', error);
    }
}

/* ====================== INIT ====================== */

async function init() {
    loadLang(); // đồng bộ

    await loadData();

    const searchInput     = document.getElementById('searchInput');
    const fieldSelect     = document.getElementById('field');
    const suggestionsList = document.getElementById('suggestions');

    document.getElementById('searchBtn').addEventListener('click', searchBank);
    searchInput.addEventListener('input', showSuggestions);

    fieldSelect.addEventListener('change', () => {
        searchInput.value = '';
        suggestionsList.style.display = 'none';
        selectedSuggestionIndex = -1;
    });

    searchInput.addEventListener('keypress', e => {
        if (e.key === 'Enter') searchBank();
    });

    searchInput.addEventListener('keydown', e => {
        const suggestions = suggestionsList.getElementsByTagName('li');
        if (suggestions.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            selectedSuggestionIndex = Math.min(selectedSuggestionIndex + 1, suggestions.length - 1);
            updateSuggestionHighlight();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            selectedSuggestionIndex = Math.max(selectedSuggestionIndex - 1, -1);
            updateSuggestionHighlight();
        } else if (e.key === 'Enter' && selectedSuggestionIndex >= 0) {
            e.preventDefault();
            searchInput.value = suggestions[selectedSuggestionIndex].textContent;
            suggestionsList.style.display = 'none';
            searchBank();
        }
    });

    document.addEventListener('click', e => {
        if (!searchInput.contains(e.target) &&
            !suggestionsList.contains(e.target)) {
            suggestionsList.style.display = 'none';
        }
    });

    document.getElementById('langSelect')
        .addEventListener('change', e => applyLanguage(e.target.value));

    applyLanguage(currentLang);
}

init();