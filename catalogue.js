"use strict";

const tourismDirectory = "https://www.shigakogen.gr.jp/english/topics/ski-snowboard-schools.html";
const sugiyamaLessons = "https://www.sugiyama-ski.com/lesson/detail_permanent/";
const sissSki = "https://www.shigaskischool.com/ski-snowboard-lessons/ski-group-lessons/";
const sissBoard = "https://www.shigaskischool.com/ski-snowboard-lessons/snowboard-group-lessons/";
const canyonsShiga = "https://canyons.jp/en/winter-tours/shiga-kogen-ski-school/";
const rideLessons = "https://ride-shiga.com/experiences/ski-snowboarding-lessons/";

window.ShigaFullDayGroups = [
  { school: "sugiyama", price: 9500, note: "每人 · 4–12 歲雙板", source: sugiyamaLessons },
  { school: "siss", price: 16500, note: "每人 · 13 歲起雙板／單板", source: sissSki },
  { school: "siss", price: 17000, note: "每人 · 兒童雙板", source: sissSki },
  { school: "ride", price: 21000, note: "每人 · 一般團課", source: rideLessons },
  { school: "ride", price: 22000, note: "每人 · 4–12 歲兒童班", source: "https://ride-shiga.com/experiences/kids-group-lessons/" },
  { school: "ys", price: 45000, note: "海外客自組團 · 4 人起，計價單位待確認", source: "https://ys-outdoorschool.com/ski-school/" },
  { school: "skiwi", note: "校方只提供私人課" },
  { school: "canyons", note: "志賀分校只提供私人課" },
];

window.ShigaCatalogue = {
  ys: {
    prices: [
      ["私人課・1 人，1／2／3／4 小時", "¥10,000／¥12,000／¥16,000／¥20,000"],
      ["私人課・2 人，1／2／3／4 小時", "¥12,000／¥14,000／¥20,000／¥25,000"],
      ["私人課・3 人，1／2／3／4 小時", "¥14,000／¥18,000／¥24,000／¥28,000"],
      ["自組團・4 人起，2 小時／全日", "一般 ¥20,000／¥30,000；海外客 ¥30,000／¥45,000"],
      ["適應性雙板・2／4 小時", "¥25,000／¥35,000；特殊器材租金另計"],
    ],
    note: "私人課按同行人數每組計算，雪票另計。自組團及適應性課按校方方案列價，海外客須確認實際總額及可用語言。",
    levels: [
      ["私人課", "由初次接觸至技術提升，按年齡、體力、技術和目標調整。一般雙板和單板的正式級別表未找到。"],
      ["長者與兒童", "長者俱樂部按年齡、體力與現有技術分組。兒童設私人教學及另有技術檢定。"],
      ["適應性滑雪", "可按身體狀況及支援需要安排；報名前確認適用器材、教練及集合。"],
    ],
    sources: [["校方課程與價目", "https://ys-outdoorschool.com/ski-school/"], ["觀光協會名錄", tourismDirectory]],
  },
  skiwi: {
    prices: [
      ["私人課・1／2／3／4／5／6 小時", "Qualified ¥20,000／¥30,000／¥38,000／¥46,000／¥54,000／¥60,000"],
      ["Executive 同上", "¥23,000／¥33,000／¥41,000／¥49,000／¥57,000／¥63,000"],
      ["第 3–5 人・按 1／2／3／4／5／6 小時", "每人 +¥4,000／¥5,000／¥6,000／¥7,000／¥8,000／¥8,000"],
      ["英語／延長半小時", "每堂 +¥2,000；延長 Qualified +¥5,000、Executive +¥7,000"],
      ["攝影資料・1 小時", "¥15,000，只提供資料"],
    ],
    note: "基本價包括最多 2 人，每位教練最多 5 人。校方只辦私人課，雪票、器材另計。",
    levels: [
      ["學生能力", "接受初次接觸到進階。校方公開網站未找到學生分級表，可在預約時描述目前能滑的雪道及轉彎方式。"],
      ["教練級別", "Qualified 與 Executive 是師資及收費級別。Executive 名單及雙板／單板專長見課程頁。"],
      ["年齡", "5 歲起，5–6 歲建議一對一；雙板與單板分開安排教練。"],
    ],
    sources: [["校方私人課價目", "https://www.skiwi-ski-school.com/en/services-9"], ["校方 FAQ", "https://www.skiwi-ski-school.com/en/q-a"]],
  },
  sugiyama: {
    prices: [
      ["私人雙板／單板・1／2／3／4／5／6 小時", "每組 ¥10,000／¥18,000／¥26,000／¥33,000／¥39,000／¥46,000"],
      ["延長半小時／指定教練", "+¥7,000／課費 +10%"],
      ["中學生起雙板團課・平日 2 小時", "每人 ¥6,500；10:00 或 13:15，2026-12-21 至 2027-03-31"],
      ["中學生起單板團課・週末及假日 1.5 小時", "每人 ¥6,500；09:00、11:00 或 13:30，2026-12-19 至 2027-03-28"],
      ["兒童雙板 4–12 歲・半日／全日／兒童導覽", "每人 ¥6,500／¥9,500／¥11,000；2026-12-19 至 2027-03-31"],
      ["家長／兄姊雙板班・週末及假日 2 小時", "每人 ¥6,500；2026-12-19 至 2027-03-31"],
      ["志賀高原滑雪導覽", "按私人課價目；按能力設計路線"],
    ],
    note: "私人課最多 9 人，英語師資及可能附加費請向校方確認。雪場開放會影響團課日期。奧志賀度假村英語頁仍列 ¥17,000／2 小時等較低價，本表採校方 2026–27 價。一般兒童課的課堂雪票與觀光協會說法有出入，兒童導覽明列午餐及雪票另收。",
    levels: [
      ["私人雙板／單板", "初次接觸、初級、中級至高級均可安排。"],
      ["雙板團課", "中學生起。由初次接觸至能做半犁式轉彎（Stem turn）程度。"],
      ["單板團課", "中學生起。由初次接觸至能用板刃橫滑。"],
      ["兒童與家長班", "兒童雙板 4–12 歲。家長班供同日有子女參加兒童班的家長，或中學生以上兄姊，由初學至雙板尚未穩定平行，並由第一雪道開始。"],
    ],
    sources: [["校方 2026–27 常設課", sugiyamaLessons], ["校方兒童課", "https://www.sugiyama-ski.com/kids/"], ["奧志賀度假村英文頁", "https://okushigakogenresort.com/en/winter/ski/school/"]],
  },
  siss: {
    prices: [
      ["私人雙板／單板・2／3／4／5 小時", "每組 ¥28,000／¥37,000／¥49,000／¥58,000"],
      ["13 歲起雙板／單板團課・半日／全日", "每人 ¥11,500／¥16,500，半日 2 小時，全日共教 4 小時"],
      ["兒童雙板・上午／下午／全日", "每人 ¥12,000／¥10,500／¥17,000；上午 2.5 小時，下午 2 小時"],
    ],
    note: "私人課最多 4 人，團課最多 6 人。兒童雙板全日 09:30–15:00 含午餐，兒童雙板團課含上課期間雪票。午後不收從未滑雪的兒童。單板團課 13 歲起，較年幼可問私人課。私人 2／4 小時方案旺季或暫停。",
    levels: [
      ["雙板 1–2", "1 從未上雪；2 能在緩坡滑行和停下，開始學轉彎及連續轉彎。"],
      ["雙板 3–4", "3 緩坡能犁式控速及轉彎；4 能在較易紅線連續做犁式轉平行，開始學全平行。"],
      ["雙板 5–6", "5 可在紅線連續做基本平行轉彎；6 可在壓雪黑線以平行轉彎維持節奏及控速。"],
      ["單板 1–4", "1 從未上雪；2 初級、有滑行經驗；3 中級、能連續轉彎；4 高級、能在較陡雪道控制轉彎並學更進階技巧。"],
      ["分班", "預約時自評，教練首節再評估，可按實際程度調班。"],
    ],
    sources: [["校方雙板團課及分級", sissSki], ["校方單板團課及分級", sissBoard], ["校方私人課", "https://www.shigaskischool.com/ski-snowboard-lessons/private-lessons/"]],
  },
  canyons: {
    prices: [
      ["私人半日・上午／下午各 3 小時", "每教練 ¥45,000／¥36,000"],
      ["私人全日・普通／Premium（均最多 6 小時教學）", "每教練 ¥75,000／¥90,000；Premium 包本區住宿來回"],
      ["私人野雪導覽・最多 4 人", "¥120,000／組，第 5、6 人各 +¥30,000"],
      ["私人雪鞋導覽・3 小時", "¥33,000／組；每多 1 小時 +¥11,000"],
      ["女子雙板營", "另頁列行程及價格，依日期與方案"],
    ],
    note: "私人課每位教練同組最多 6 人，建議程度相近。雙板 3 歲起，單板 6 歲起。雪票與裝備另計。女子雙板營與野雪導覽另有日期及資格限制。",
    levels: [
      ["雙板 1–3", "1 從未滑過；2 能犁式滑行及停下；3 能在容易的綠線犁式轉彎。"],
      ["雙板 4–6", "4 能在綠線連續做犁式轉平行；5 能在綠線及部分紅線維持平行；6 可在各種壓雪及非壓雪地形調整平行轉彎。"],
      ["單板 1–3", "1 從未滑過；2 能用單一板刃橫滑；3 能以雙刃做落葉飄控速。"],
      ["單板 4–6", "4 在綠線連續 S 形轉彎；5 能改變轉彎幅度及做基本自由式；6 能在不同地形調整轉彎並做進階自由式。"],
      ["野雪", "校方另有野雪自評表，依雪況適應、地形經驗與控速能力評估。"],
    ],
    sources: [["校方志賀課程、價目及接送", canyonsShiga], ["校方能力分級表", "https://canyons.jp/en/winter-tours/what-level-am-i/"]],
  },
  ride: {
    prices: [
      ["私人課・1 小時", "每教練 ¥19,000"],
      ["私人課・2 小時上午／下午", "每教練 ¥29,000／¥26,000"],
      ["私人課・3 小時上午／下午", "每教練 ¥38,000／¥34,000"],
      ["私人課・4／5 小時", "每教練 ¥44,000／¥54,000；實教 3／4 小時"],
      ["私人夜課・2／3 小時", "每教練 ¥29,000／¥38,000；18:30，視夜滑開放"],
      ["一般團課・3／5 小時", "每人 ¥15,000／¥21,000；5 小時含午休"],
      ["兒童團課・4–12 歲，10:00–15:00", "每位 ¥22,000；4 小時雪上，包午餐"],
      ["私人班兒童午餐加購", "每位兒童 +¥5,000"],
    ],
    note: "以上日課採校方現行志賀產品頁及觀光協會。私人課區內可在酒店前台會合，區外接送費另詢。纜車票、裝備及保險另計。私人及團課的實際人數、語言及費用按訂位確認。",
    levels: [
      ["私人課", "按現有能力、目標和進度調整，可從首次上雪至進階技術。"],
      ["一般團課", "校方建議 3 小時團課給初學者；5 小時給希望練耐力或探索更多地形的學員。"],
      ["兒童班", "按年齡及能力安排；初次上課請提供孩子年齡、運動種類及經驗。現行課程頁可見分級提示，文字資料未能核實每級的完整門檻。"],
    ],
    sources: [["校方日課、團課及接送", rideLessons], ["校方兒童班", "https://ride-shiga.com/experiences/kids-group-lessons/"], ["夜課訂位與價格", "https://www.symplehost.rentals/sites/ride-shiga/book-service/night-ski-and-snowboard-lessons"]],
  },
};

window.ShigaExcerptTranslations = {
  "The instructor was very passive.": "教練很被動。",
  "our lesson on the 2nd day was cancelled abruptly.": "我們第二天的課突然被取消了。",
  "Without checking what I was able to do": "沒有先確認我能做到甚麼。",
  "able to accommodate changes the day before.": "能配合前一天提出的更改。",
  "no one picked us up.": "沒有人來接我們。",
  "tailored perfectly to her age and skill level.": "完全按她的年齡及程度設計。",
  "Every student received plenty of attention from the instructor": "每名學員都得到教練充足的關注。",
  "was charged almost the cost for a private lesson.": "付的費用幾乎等同私人課。",
  "The guides added immense value.": "嚮導讓體驗增色不少。",
  "장비 상태는 무난하였어요.": "器材的狀況尚可。",
  "一人で緩斜面を滑れるようになり": "後來已能獨自滑下緩坡。",
  "マンツーマン指導が良かったです。": "一對一指導很不錯。",
  "自分の悪いところが良く分かりました。": "我清楚知道自己的問題在哪裏。",
  "講師の方のユーモアと優しさ": "教練的幽默與親切。",
  "my email had gone into their spam box": "我的電郵進了他們的垃圾郵件匣。",
};