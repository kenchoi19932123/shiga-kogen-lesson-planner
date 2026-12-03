"use strict";

const { schools, courses } = window.ShigaData;
const reviewData = window.ShigaReviews;
const { pickup, analyses } = window.ShigaEvidence;
const schoolById = Object.fromEntries(schools.map(school => [school.id, school]));
const filters = document.querySelector("#filters");
const schoolArea = document.querySelector("#school-area");
const shortlistOnly = document.querySelector("#shortlist-only");
const inquirySchool = document.querySelector("#inquiry-school");
const inquiry = document.querySelector("#inquiry");
const pickupFilter = document.querySelector("#pickup-filter");
const reviewSchoolButtons = document.querySelector("#review-school-buttons");
const reviewPlatform = document.querySelector("#review-platform");
const reviewKind = document.querySelector("#review-kind");
const reviewOrder = document.querySelector("#review-order");
const reviewSearch = document.querySelector("#review-search");
const money = new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" });
const listKey = "shiga-schools-shortlist-v1";
const labels = { total: "每組", hour: "每雪上小時", person: "每人" };
const sessions = { any: "所有時段", am: "上午", pm: "下午", night: "夜間" };
const reviewTypes = { lesson: "課程／查詢", guiding: "導覽", rental: "裝備租借", discussion: "討論", "other-resort": "其他雪場" };
const pickupTypes = { vehicle: "有車輛接送方案", meeting: "可商議酒店／指定地點會合", self: "自行到場／未公布車接" };
const excerptByUrl = new Map(Object.values(analyses).flatMap(analysis => analysis.excerpts ?? []).map(excerpt => [excerpt.url, excerpt]));
let shortlist = readShortlist();
let metric = "total";
let reviewLimit = 18;
let reviewSchoolId = "siss";
let inquiryEdited = false;

function readShortlist() {
  try {
    const saved = JSON.parse(localStorage.getItem(listKey));
    return new Set(Array.isArray(saved) ? saved.filter(id => Object.hasOwn(schoolById, id)) : []);
  } catch {
    return new Set();
  }
}

function saveShortlist() {
  try { localStorage.setItem(listKey, JSON.stringify([...shortlist])); } catch { /* Still works for this visit. */ }
}

function escape(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function external(url, label, className = "") {
  const href = new URL(url);
  if (!["https:", "http:"].includes(href.protocol)) throw new Error("Invalid source URL");
  return `<a class="${className}" href="${escape(href.href)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`;
}

function selection() {
  const values = Object.fromEntries(new FormData(filters));
  return { ...values, people: Number(values.people), budget: values.budget === "any" ? Infinity : Number(values.budget) };
}

function quote(course, settings) {
  const school = schoolById[course.school];
  const base = course.prices?.[settings.people - 1] ?? course.base;
  const additional = Math.max(0, settings.people - (course.included ?? course.max)) * (course.extra ?? 0);
  const published = base + additional;
  const english = settings.language === "en";
  const pending = english && school.englishByQuote ? "英語價待確認" : course.session === "night" ? "旅行日期需確認" : "";
  return { ...course, id: courses.indexOf(course), published, price: pending ? null : published + (english ? course.englishFee ?? 0 : 0), pending };
}

function matches(course, settings) {
  if (settings.people > course.max || (settings.area !== "any" && schoolById[course.school].area !== settings.area)) return false;
  if (settings.duration === "full" && !course.full) return false;
  if (!["any", "full"].includes(settings.duration) && course.hours !== Number(settings.duration)) return false;
  if (course.session === "night") return settings.session === "night";
  if (settings.session === "any") return true;
  return course.session === settings.session || (settings.session !== "night" && ["flex", "unknown"].includes(course.session));
}

function options(settings, onlyShortlist = false) {
  return courses.filter(course => matches(course, settings) && (!onlyShortlist || shortlist.has(course.school)))
    .map(course => quote(course, settings))
    .filter(course => course.price === null || course.price <= settings.budget);
}

function valueOf(course, settings) {
  if (course.price === null) return null;
  if (metric === "hour") return course.snowCap ? null : course.price / course.snow;
  return metric === "person" ? course.price / settings.people : course.price;
}

function priceLabel(course) {
  return course.price === null
    ? `<span class="flag amber">${escape(course.pending)}</span><span class="secondary">公布價 ${money.format(course.published)}</span>`
    : `<span class="money">${money.format(course.price)}</span>`;
}

function renderFocusCourses() {
  const panels = [{ title: "全日團體課", rows: window.ShigaFullDayGroups }];
  for (const session of ["am", "pm"]) {
    const quotes = options({ session, duration: "3", people: 2, language: "en", area: "any", budget: Infinity })
      .sort((a, b) => (a.price ?? a.published) - (b.price ?? b.published));
    const rows = schools.map(school => {
      const course = quotes.find(quote => quote.school === school.id);
      if (!course) return { school: school.id, note: "未見公開價目" };
      const timing = course.session === "unknown" ? "時段需確認" : course.slot;
      const note = course.pending ? `每組公布價 · ${course.pending} · ${timing}` : `每組 · ${timing}`;
      return { school: school.id, price: course.price ?? course.published, note, source: course.source };
    });
    panels.push({ title: `${sessions[session]}私人課`, rows });
  }

  document.querySelector("#focus-course-tables").innerHTML = panels.map(({ title, rows }, index) => `
    <article class="panel focus-course-panel">
      <h3 id="focus-course-${index}">${escape(title)}</h3>
      <table aria-labelledby="focus-course-${index}"><thead><tr><th scope="col">學校</th><th scope="col">價格</th></tr></thead>
        <tbody>${rows.map(row => `<tr>
          <th scope="row"><a href="#school-${row.school}" data-school-link="${row.school}">${escape(schoolById[row.school].short)}</a></th>
          <td>${row.price === undefined ? "" : external(row.source, money.format(row.price), "money")}<span class="secondary">${escape(row.note)}</span></td>
        </tr>`).join("")}</tbody>
      </table>
    </article>`).join("");
}

function courseLabel(course) {
  return `${course.hours} 小時${course.label ? ` · ${course.label}` : ""}`;
}

function snowLabel(course) {
  return `${course.snowCap ? "最多 " : ""}${course.snow} 小時`;
}

function slotLabel(course, settings) {
  if (settings.session !== "any" && ["flex", "unknown"].includes(course.session)) return `${course.slot} · ${sessions[settings.session]}待確認`;
  return course.slot;
}

function shortlistButton(school, compact = false) {
  const saved = shortlist.has(school.id);
  return `<button type="button" class="btn outline ${compact ? "compact" : ""}" data-save="${school.id}" aria-pressed="${saved}" aria-label="${saved ? "移除" : "加入"}${escape(school.short)}候選">${saved ? "已加入候選" : "加入候選"}</button>`;
}

function renderPrices() {
  const settings = selection();
  const list = options(settings, shortlistOnly.checked).sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  const priced = list.filter(course => course.price !== null);
  const pending = list.filter(course => course.price === null);
  const uniqueSchools = new Set(list.map(course => course.school));
  const stats = [[priced.length ? money.format(priced[0].price) : "待查", "最低已核實每組價"], [uniqueSchools.size, "符合條件的學校"], [pending.length, "價格或日期待確認"]];
  document.querySelector("#price-stats").innerHTML = stats.map(([value, title]) => `<div class="stat"><strong>${value}</strong><span>${title}</span></div>`).join("");

  const chartOptions = priced.filter(course => valueOf(course, settings) !== null).sort((a, b) => valueOf(a, settings) - valueOf(b, settings));
  const bars = [...new Set(chartOptions.map(course => course.school))].map(id => chartOptions.find(course => course.school === id));
  const maximum = Math.max(1, ...bars.map(course => valueOf(course, settings)));
  const chart = document.querySelector("#chart");
  chart.innerHTML = bars.length ? bars.map(course => {
    const school = schoolById[course.school];
    const value = valueOf(course, settings);
    return `<div class="bar-row"><a href="#course-${course.id}" data-bar="${course.id}" title="${escape(`${courseLabel(course)} · ${slotLabel(course, settings)}`)}">${escape(school.short)}</a><span class="track" aria-hidden="true"><span style="width:${value / maximum * 100}%"></span></span><span class="bar-value">${money.format(value)}</span></div>`;
  }).join("") + `<p class="chart-info" id="chart-info">${labels[metric]} · 點選學校名稱可跳到價目明細。</p>`
    : `<p class="empty">這組條件暫無可繪製的價格。${settings.session === "night" ? "夜間課視雪場營運，請參考下方待確認方案。" : "試試其他時長、語言或預算。"}</p>`;
  chart.querySelectorAll("[data-bar]").forEach(link => {
    const course = bars.find(item => item.id === Number(link.dataset.bar));
    const describe = () => { document.querySelector("#chart-info").textContent = `${courseLabel(course)} · ${slotLabel(course, settings)} · 雪上 ${snowLabel(course)} · 每組 ${money.format(course.price)}`; };
    link.addEventListener("focus", describe);
    link.addEventListener("pointerenter", describe);
  });

  const typeNote = settings.duration === "full" ? "全日範圍包括校方全日方案及公布的 5–6 小時長課。" : "";
  const date = settings.date ? `${settings.date} · ` : "";
  document.querySelector("#price-helper").textContent = `${date} ${settings.people} 人 · ${settings.sport === "ski" ? "雙板" : "單板"} · ${settings.language === "en" ? "英語" : "語言不限"}。${typeNote} 所選日期用於規劃，空位仍需校方確認。`;
  const table = document.querySelector("#price-table");
  if (!list.length) {
    table.innerHTML = `<p class="empty">${shortlistOnly.checked ? "你的候選沒有符合這組條件的課程。可取消「只看候選學校」。" : "沒有符合這組條件的公開方案。試試調整人數、預算或時段。"}</p>`;
    return;
  }
  table.innerHTML = `<div class="table-scroll" tabindex="0" aria-label="課程價目橫向捲動表格"><table class="data-table"><thead><tr><th scope="col">學校</th><th scope="col">套票／時段</th><th scope="col">雪上教學</th><th scope="col">每組 JPY</th><th scope="col">官方來源</th></tr></thead><tbody>${list.map(course => {
    const school = schoolById[course.school];
    const courseSource = course.school === "ride" && settings.sport === "board" && course.session !== "night" ? "https://www.symplehost.rentals/sites/ride-shiga/book-service/86ebe5c0-f95f-4b69-b6f6-93a0acabdf8b" : course.source;
    const extra = course.note || (course.pending && settings.budget !== Infinity ? "總價未明，未能套用預算。" : "");
    const hour = course.price !== null && !course.snowCap ? `<span class="secondary">${money.format(course.price / course.snow)}／雪上小時</span>` : "";
    return `<tr id="course-${course.id}"><td><a href="#school-${school.id}" data-school-link="${school.id}">${escape(school.short)}</a><span class="secondary">${escape(school.areaName)}</span>${shortlistButton(school, true)}</td><td>${escape(courseLabel(course))}<span class="secondary">${escape(slotLabel(course, settings))}</span>${extra ? `<span class="secondary warning">${escape(extra)}</span>` : ""}</td><td>${snowLabel(course)}</td><td>${priceLabel(course)}${hour}</td><td>${external(courseSource, "查價目")}</td></tr>`;
  }).join("")}</tbody></table></div>`;
}

function item(label, value) {
  return value ? `<dt>${escape(label)}</dt><dd>${escape(value)}</dd>` : "";
}

function renderSchools() {
  const expanded = new Set([...document.querySelectorAll(".school-card details[open]")].map(detail => detail.closest(".school-card").id));
  const filtered = schools.filter(school => schoolArea.value === "any" || schoolArea.value === school.area);
  document.querySelector("#school-grid").innerHTML = filtered.map(school => `<article class="school-card" id="school-${school.id}" data-area="${school.area}">
    <header><span class="flag">${escape(school.areaName)}</span><h3>${escape(school.name)}</h3></header>
    <p>${escape(school.summary)}</p>
    <dl>${item("適合誰", school.fit)}${item("適合程度", school.audience)}${item("教學語言", school.language)}${item("集合點", school.meeting)}${item("教練資歷", school.coaches)}</dl>
    <div class="school-pickup"><strong>${escape(pickupTypes[pickup[school.id].type])}</strong><p>${escape(pickup[school.id].summary)}</p><a href="#pickup-${school.id}" data-pickup-link="${school.id}">完整接送條款</a></div>
    ${school.conditions ? `<p class="alert-text">${escape(school.conditions)}</p>` : ""}
    <details ${expanded.has(`school-${school.id}`) ? "open" : ""}><summary>查看時段、團課、費用和聯絡</summary><dl>
    ${item("上課安排", school.logistics)}${item("費用條款", school.costs)}${item("團體課", school.group)}${item("預約必問", school.ask)}
    <dt>聯絡</dt><dd>${school.email ? `<a href="mailto:${escape(school.email)}">${escape(school.email)}</a><br>` : ""}${school.phones.map(phone => `<a href="tel:${escape(phone.replace(/[^+＋\d]/g, "").replace("＋", "+"))}">${escape(phone)}</a>`).join("<br>")}${school.whatsapp ? `<br>${external(school.whatsapp, "WhatsApp")}` : ""}</dd></dl>
    <div class="source-links">${school.links.map(link => external(link.url, link.label)).join("")}</div></details>
    <div class="row">${external(school.booking, "校方預約", "btn dark")}${external(school.source, "校方課程頁", "btn outline")}${shortlistButton(school)}<a href="#reviews" data-reviews="${school.id}">看評論及分析</a></div></article>`).join("");
}

function renderCatalogue() {
  const selected = document.querySelector("#catalogue-school").value;
  const records = window.ShigaCatalogue;
  document.querySelector("#catalogue-list").innerHTML = schools.filter(school => selected === "any" || selected === school.id).map(school => {
    const record = records[school.id];
    return `<article class="school-card" id="catalogue-${school.id}"><header><span class="flag">${escape(school.areaName)}</span><h3>${escape(school.name)}</h3></header>
      <div class="table-scroll" tabindex="0" aria-label="${escape(school.short)} 各班價目"><table><thead><tr><th scope="col">班型／時段</th><th scope="col">費用／計價單位</th></tr></thead>
      <tbody>${record.prices.map(([label, price]) => `<tr><th scope="row">${escape(label)}</th><td>${escape(price)}</td></tr>`).join("")}</tbody></table></div>
      <p class="fineprint">${escape(record.note)}</p>
      <details><summary>查看校方分級及入班要求</summary><dl>${record.levels.map(([label, content]) => item(label, content)).join("")}</dl></details>
      <div class="source-links">${record.sources.map(([label, url]) => external(url, label)).join("")}</div></article>`;
  }).join("");
}

const catalogueSchool = document.querySelector("#catalogue-school");
schools.forEach(school => catalogueSchool.add(new Option(school.short, school.id)));
catalogueSchool.addEventListener("change", renderCatalogue);
renderCatalogue();

function renderPickup() {
  const matches = schools.filter(school => pickupFilter.value === "any" || pickup[school.id].type === pickupFilter.value);
  document.querySelector("#pickup-list").innerHTML = matches.map(school => {
    const policy = pickup[school.id];
    return `<article class="panel pickup-card" id="pickup-${school.id}"><header><span class="flag ${policy.type === "self" ? "amber" : ""}">${escape(policy.status ?? pickupTypes[policy.type])}</span><h3>${escape(school.short)}</h3></header><p>${escape(policy.summary)}</p>
      <details><summary>範圍、費用及例外</summary><dl>${policy.details.map(detail => item(detail.label, detail.value)).join("")}</dl></details>
      <div class="source-links">${policy.sources.map(source => external(source.url, source.label)).join("")}</div></article>`;
  }).join("");
}

function renderComparison() {
  document.querySelector("#shortlist-count").textContent = shortlist.size;
  document.querySelector("#clear-shortlist").disabled = shortlist.size === 0;
  const panel = document.querySelector("#shortlist");
  const selected = schools.filter(school => shortlist.has(school.id));
  if (!selected.length) {
    panel.innerHTML = '<p class="empty">你的清單還未有學校。<a href="#schools">查看學校</a>並加入想比較的選項。</p>';
    return;
  }
  const settings = selection();
  const quotes = options(settings, true);
  const row = (label, render) => `<tr><th scope="row">${label}</th>${selected.map(school => `<td>${render(school)}</td>`).join("")}</tr>`;
  panel.innerHTML = `<div class="table-scroll" tabindex="0" aria-label="候選學校橫向捲動比較表格"><table class="compare-table"><thead><tr><th scope="col">比較項目</th>${selected.map(school => `<th scope="col"><a href="#school-${school.id}" data-school-link="${school.id}">${escape(school.short)}</a></th>`).join("")}</tr></thead><tbody>
    ${row("符合條件最低價", school => {
      const matching = quotes.filter(course => course.school === school.id).sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity) || a.published - b.published);
      const course = matching[0];
      return course ? `${priceLabel(course)}<span class="secondary">${escape(courseLabel(course))} · ${escape(slotLabel(course, settings))}</span>` : "未見符合條件的公開方案";
    })}
    ${row("集合點", school => escape(school.meeting))}${row("接送", school => escape(pickup[school.id].summary))}${row("語言", school => escape(school.language))}
    ${row("私人課人數", school => `最多 ${Math.max(...courses.filter(course => course.school === school.id).map(course => course.max))} 人／教練`) }
    ${row("教練資料", school => escape(school.coaches))}${row("預約", school => external(school.booking, "校方預約"))}
    ${row("候選", school => shortlistButton(school, true))}</tbody></table></div>`;
}

function updateReviews(reset = true) {
  if (reset) reviewLimit = 18;
  const platform = reviewPlatform.value;
  const id = reviewSchoolId;
  const query = reviewSearch.value.trim().toLowerCase();
  const matchesFilter = record => (id === "any" || id === record.school) && (platform === "any" || platform === record.platform);
  const search = record => [record.platform, record.title, record.summary, record.coverage, record.date, excerptByUrl.get(record.url)?.original, schoolById[record.school]?.name].filter(Boolean).join(" ").toLowerCase().includes(query);
  const sources = reviewData.sources.filter(record => matchesFilter(record) && search(record));
  const kind = reviewKind.value;
  const byKind = record => kind === "any" || (kind === "lesson" && record.kind === "lesson") || (kind === "other" && record.kind !== "lesson") || (kind === "concern" && ["concern", "mixed"].includes(record.tone));
  const reviews = reviewData.reviews.filter(record => matchesFilter(record) && byKind(record) && search(record));
  const order = reviewOrder.value;
  if (order === "latest") reviews.sort((a, b) => String(b.date ?? "").localeCompare(String(a.date ?? "")));
  if (order === "oldest") reviews.sort((a, b) => String(a.date ?? "9999").localeCompare(String(b.date ?? "9999")));
  if (order === "concern") reviews.sort((a, b) => Number(["concern", "mixed"].includes(b.tone)) - Number(["concern", "mixed"].includes(a.tone)));
  if (order === "original") reviews.sort((a, b) => Number(excerptByUrl.has(b.url)) - Number(excerptByUrl.has(a.url)));
  const excerptCount = reviews.filter(record => excerptByUrl.has(record.url)).length;
  const count = document.querySelector("#review-count");
  count.textContent = `${reviews.length} 則符合 · ${excerptCount} 則有原文短摘 · 正顯示 ${Math.min(reviews.length, reviewLimit)} 則`;
  const gap = document.querySelector("#review-evidence-gap");
  const schoolRecords = reviewData.reviews.filter(record => record.school === id);
  gap.hidden = id === "any" || schoolRecords.some(record => record.kind === "lesson");
  if (!gap.hidden) gap.textContent = "這間學校未找到可逐則核對的志賀滑雪課評論。可在此查看查到的相關資料，以及下方對證據缺口的分析。";
  document.querySelector("#review-sources").innerHTML = sources.length ? `<details class="source-browser"><summary>平台清單及評論分頁（${sources.length}）</summary><div class="source-grid">${sources.map(record => `<article class="source"><small>${escape(schoolById[record.school]?.short ?? "志賀高原")} · ${escape(record.platform)}</small><br>${external(record.url, record.title)}<p>${escape(record.coverage)}</p></article>`).join("")}</div></details>` : "";
  document.querySelector("#review-list").innerHTML = reviews.slice(0, reviewLimit).map(record => {
    const excerpt = excerptByUrl.get(record.url);
    const kindName = reviewTypes[record.kind] ?? "相關資料";
    return `<article class="review-card"><small>${escape(schoolById[record.school]?.short)} · ${escape(record.platform)} · ${escape(record.date || "日期未公開")}${record.rating ? ` · ${escape(record.rating)}/5` : ""}</small><h3>${escape(record.title)}</h3><span class="flag ${record.tone === "concern" || record.kind === "other-resort" ? "amber" : ""}">${escape(kindName)}${record.tone === "concern" ? " · 負面經驗" : record.tone === "mixed" ? " · 評價有保留" : ""}</span><p>${escape(record.summary)}</p>${excerpt ? `<div class="original"><small>原文短摘及繁中翻譯</small><blockquote>${escape(excerpt.original)}</blockquote><p>${escape(window.ShigaExcerptTranslations[excerpt.original] ?? "")}</p></div>` : ""}${external(record.url, "到原平台讀全文")}</article>`;
  }).join("") || '<p class="empty">未找到符合篩選的逐則評論。可清除關鍵字，或在下方查看來源與證據分析。</p>';
  document.querySelector("#review-more").hidden = reviewLimit >= reviews.length;
  document.querySelector("#review-all").hidden = reviewLimit >= reviews.length;
}

function renderAnalysis() {
  const element = document.querySelector("#review-analysis");
  const id = reviewSchoolId;
  const analysis = analyses[id];
  if (!analysis) {
    element.innerHTML = '<h3>按學校查看 AI 分析</h3><p class="muted">揀一間學校，就可看評論共識、負評、證據限制及預約前值得問的問題。</p>';
    return;
  }
  element.innerHTML = `<p class="eyebrow">評論的 AI 分析</p><h3>${escape(schoolById[id].name)}</h3><p class="analysis-verdict">${escape(analysis.verdict)}</p>
    <div class="analysis-coverage"><strong>已核對的評論範圍</strong><p>${escape(analysis.coverage)}</p></div>
    <div class="analysis-grid">${analysis.sections.map(section => `<section><h4>${escape(section.label)}</h4><p>${escape(section.text)}</p></section>`).join("")}</div>
    <div class="analysis-questions"><h4>預約時要問清的問題</h4><ol>${analysis.questions.map(question => `<li>${escape(question)}</li>`).join("")}</ol></div>
    <div class="source-links">${analysis.sources.map(source => external(source.url, source.label)).join("")}</div>`;
}

function selectReviewSchool(id) {
  reviewSchoolId = id;
  reviewSchoolButtons.querySelectorAll("[data-review-school]").forEach(button => button.setAttribute("aria-pressed", button.dataset.reviewSchool === id));
  reviewSearch.value = "";
  reviewPlatform.value = "any";
  reviewKind.value = "any";
  updateReviews();
  renderAnalysis();
}

function updateInquiry() {
  const school = schoolById[inquirySchool.value];
  const settings = selection();
  const course = settings.duration === "full" ? "a full-day private lesson" : settings.duration === "any" ? "a private lesson" : `a ${settings.duration}-hour private lesson`;
  const session = { any: "", am: " starting in the morning", pm: " starting in the afternoon", night: " starting in the evening" }[settings.session];
  const sport = settings.sport === "ski" ? "skiing" : "snowboarding";
  if (!inquiryEdited) inquiry.value = `Hello ${school.name},\n\nCould you confirm availability for ${course}${session} ${settings.date ? `on ${settings.date}` : "on [preferred date]"} for ${settings.people} ${settings.people === 1 ? "person" : "people"}, for ${sport}${settings.language === "en" ? " in English" : ""}?\n\nExperience / ages: [fill in]\nAccommodation: [fill in]\n\nPlease tell me the meeting point, coach’s qualifications, actual on-snow hours and total price including extras. Could we keep the same coach on consecutive dates? If suitable terrain is closed, what are the options and refund terms?\n\nThank you.`;
  const send = document.querySelector("#send");
  send.href = school.email ? `mailto:${school.email}?subject=${encodeURIComponent("Shiga Kogen lesson enquiry")}&body=${encodeURIComponent(inquiry.value)}` : school.contact;
  send.textContent = school.email ? "開啟預填電郵" : "開啟校方聯絡頁";
}

function renderDecision() {
  renderPrices();
  renderComparison();
}

filters.addEventListener("change", () => { renderDecision(); updateInquiry(); });
filters.addEventListener("submit", event => event.preventDefault());
document.querySelector("#reset").addEventListener("click", () => {
  filters.reset();
  shortlistOnly.checked = false;
  document.querySelector('[data-metric="total"]').click();
  updateInquiry();
});
shortlistOnly.addEventListener("change", renderPrices);
schoolArea.addEventListener("change", renderSchools);
pickupFilter.addEventListener("change", renderPickup);
document.querySelectorAll("[data-metric]").forEach(button => button.addEventListener("click", () => {
  metric = button.dataset.metric;
  document.querySelectorAll("[data-metric]").forEach(other => other.setAttribute("aria-pressed", other === button));
  renderPrices();
}));
document.querySelector("#clear-shortlist").addEventListener("click", () => {
  shortlist.clear();
  saveShortlist();
  renderDecision();
  renderSchools();
});
document.addEventListener("click", event => {
  const target = event.target.closest("[data-save], [data-school-link], [data-reviews], [data-pickup-link], [data-review-school]");
  if (!target) return;
  if (target.dataset.save) {
    const id = target.dataset.save;
    const parent = target.closest("section")?.id;
    if (shortlist.has(id)) shortlist.delete(id);
    else shortlist.add(id);
    saveShortlist();
    renderDecision();
    renderSchools();
    const restored = document.querySelector(`#${parent} [data-save="${id}"]`);
    restored?.focus({ preventScroll: true });
  } else if (target.dataset.schoolLink) {
    const school = schoolById[target.dataset.schoolLink];
    if (schoolArea.value !== "any" && schoolArea.value !== school.area) {
      schoolArea.value = "any";
      renderSchools();
    }
    document.querySelector(`#school-${school.id} details`).open = true;
  } else if (target.dataset.pickupLink) {
    const id = target.dataset.pickupLink;
    if (pickupFilter.value !== "any" && pickupFilter.value !== pickup[id].type) {
      pickupFilter.value = "any";
      renderPickup();
    }
    document.querySelector(`#pickup-${id} details`).open = true;
  } else {
    selectReviewSchool(target.dataset.reviewSchool ?? target.dataset.reviews);
  }
});

const schoolOptions = schools.map(school => `<option value="${school.id}">${escape(school.short)}</option>`).join("");
inquirySchool.innerHTML = schoolOptions;
inquirySchool.value = "skiwi";
inquirySchool.addEventListener("change", updateInquiry);
inquiry.addEventListener("input", () => { inquiryEdited = true; updateInquiry(); });
document.querySelector("#copy").addEventListener("click", async () => {
  const status = document.querySelector("#copy-status");
  try {
    await navigator.clipboard.writeText(inquiry.value);
    status.textContent = "已複製查詢內容。";
  } catch {
    inquiry.focus();
    inquiry.select();
    status.textContent = "已選取查詢內容，可按 Ctrl+C 或 ⌘C 複製。";
  }
});
reviewSchoolButtons.innerHTML = [{ id: "any", short: "全部" }, ...schools].map(school => `<button class="btn outline" type="button" data-review-school="${school.id}" aria-pressed="${school.id === reviewSchoolId}">${escape(school.short)}</button>`).join("");
const platforms = [...new Set([...reviewData.sources, ...reviewData.reviews].map(record => record.platform))].sort();
reviewPlatform.insertAdjacentHTML("beforeend", platforms.map(platform => `<option>${escape(platform)}</option>`).join(""));
reviewPlatform.addEventListener("change", () => updateReviews());
reviewKind.addEventListener("change", () => updateReviews());
reviewOrder.addEventListener("change", () => updateReviews());
reviewSearch.addEventListener("input", () => updateReviews());
document.querySelector("#review-more").addEventListener("click", () => { reviewLimit += 24; updateReviews(false); });
document.querySelector("#review-all").addEventListener("click", () => { reviewLimit = Infinity; updateReviews(false); });

renderFocusCourses();
renderDecision();
renderSchools();
renderPickup();
updateReviews();
renderAnalysis();
updateInquiry();
