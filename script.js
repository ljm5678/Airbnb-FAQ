const houseFolders = [
  "houses/peregrine",
  "houses/eagle-nest",
  "houses/garden-suite"
];

const translations = {
  zh: {
    htmlLang: "zh-CN",
    pageTitle: "Airbnb 民宿 FAQ",
    brand: "民宿 FAQ",
    navHouses: "房源",
    navQuick: "快速信息",
    navFaq: "常见问题",
    navContact: "联系房东",
    eyebrow: "住客指南 · 房源信息",
    heroPrimary: "查看常见问题",
    heroSecondary: "需要帮助？",
    houseEyebrow: "选择房源",
    houseTitle: "请选择你预订的房子",
    houseSubtitle: "点击不同房源，页面内容会自动切换，但整体 UI 保持一致。",
    checkInLabel: "标准入住时间",
    checkOutLabel: "标准退房时间",
    parkingLabel: "免费停车位",
    quietLabel: "安静时段开始",
    faqTitle: "常见问题",
    faqSubtitle: "你可以搜索关键词，或按照类别筛选。",
    searchPlaceholder: "搜索：入住、停车、Wi-Fi、洗衣、宠物……",
    expandAll: "展开全部",
    collapseAll: "收起全部",
    tabAll: "全部",
    tabArrival: "入住/退房",
    tabHome: "房屋设施",
    tabRules: "房屋规则",
    tabLocal: "周边信息",
    contactTitle: "还有其他问题？",
    contactText: "入住前请给房东发送消息。我们很乐意帮助你顺利入住。",
    contactButton: "邮件联系房东",
    footer: "© 2026 民宿 FAQ。此页面为示例模板，发布前请替换所有临时内容。",
    loading: "正在读取房源信息……",
    loadError: "房源信息读取失败。请确认 JSON 文件路径正确，并使用 Live Server 或本地服务器打开网页。"
  },

  en: {
    htmlLang: "en",
    pageTitle: "Airbnb Housing FAQ",
    brand: "Stay FAQ",
    navHouses: "Houses",
    navQuick: "Quick Info",
    navFaq: "FAQ",
    navContact: "Contact",
    eyebrow: "Guest Guide · Property Info",
    heroPrimary: "Read FAQ",
    heroSecondary: "Need Help?",
    houseEyebrow: "Choose Property",
    houseTitle: "Choose your booked house",
    houseSubtitle: "Click a property to switch the content while keeping the same UI style.",
    checkInLabel: "Standard check-in time",
    checkOutLabel: "Standard check-out time",
    parkingLabel: "Parking spaces included",
    quietLabel: "Quiet hours begin",
    faqTitle: "Frequently Asked Questions",
    faqSubtitle: "Search by keyword or filter by category.",
    searchPlaceholder: "Search: check-in, parking, Wi-Fi, laundry, pets...",
    expandAll: "Expand All",
    collapseAll: "Collapse All",
    tabAll: "All",
    tabArrival: "Arrival",
    tabHome: "Home",
    tabRules: "Rules",
    tabLocal: "Local Area",
    contactTitle: "Still have questions?",
    contactText: "Send the host a message before arrival. We are happy to help you prepare for a smooth stay.",
    contactButton: "Email Host",
    footer: "© 2026 Stay FAQ. Demo template only. Replace all temporary content before publishing.",
    loading: "Loading property information...",
    loadError: "Failed to load property information. Please check the JSON file paths and open the page with Live Server or a local server."
  }
};

let houses = [];

function detectDefaultLanguage() {
  const browserLanguages = navigator.languages || [navigator.language || "en"];

  const hasChinese = browserLanguages.some((language) => {
    const lang = language.toLowerCase();
    return lang.startsWith("zh");
  });

  return hasChinese ? "zh" : "en";
}

let currentLanguage = detectDefaultLanguage();

let currentHouseId = null;
let activeCategory = "all";
let allExpanded = false;
let currentImageIndex = 0;

const houseTabs = document.getElementById("houseTabs");
const faqList = document.getElementById("faqList");
const faqSearch = document.getElementById("faqSearch");
const expandAllButton = document.getElementById("expandAll");
const zhButton = document.getElementById("zhButton");
const enButton = document.getElementById("enButton");
const imageControls = document.getElementById("imageControls");
const prevImageButton = document.getElementById("prevImage");
const nextImageButton = document.getElementById("nextImage");
const imageCount = document.getElementById("imageCount");

function getCurrentHouse() {
  return houses.find((house) => house.id === currentHouseId) || houses[0];
}

function getHouseText() {
  const house = getCurrentHouse();

  if (!house) {
    return null;
  }

  return house[currentLanguage] || house.zh || house.en;
}

async function loadHouses() {
  faqList.innerHTML = `<div class="loading">${translations[currentLanguage].loading}</div>`;

  try {
    const loadedHouses = await Promise.all(
      houseFolders.map(async (folderPath) => {
        const response = await fetch(`${folderPath}/house.json`);

        if (!response.ok) {
          throw new Error(`Cannot load ${folderPath}/house.json`);
        }

        const house = await response.json();

        house.folderPath = folderPath;

        return house;
      })
    );

    houses = loadedHouses;

    if (!houses.length) {
      throw new Error("No house data found.");
    }

    currentHouseId = houses[0].id;
    currentImageIndex = 0;

    renderPage();
  } catch (error) {
    console.error(error);
    faqList.innerHTML = `<div class="error">${translations[currentLanguage].loadError}</div>`;
  }
}

function applyStaticTranslations() {
  const dict = translations[currentLanguage];

  document.documentElement.lang = dict.htmlLang;
  document.title = dict.pageTitle;

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.getAttribute("data-i18n");

    if (dict[key]) {
      element.textContent = dict[key];
    }
  });

  faqSearch.placeholder = dict.searchPlaceholder;

  expandAllButton.textContent = allExpanded
    ? dict.collapseAll
    : dict.expandAll;

  zhButton.classList.toggle("active", currentLanguage === "zh");
  enButton.classList.toggle("active", currentLanguage === "en");
}

function renderHouseTabs() {
  houseTabs.innerHTML = "";

  houses.forEach((house) => {
    const text = house[currentLanguage] || house.zh || house.en;

    const button = document.createElement("button");
    button.className = `house-tab ${house.id === currentHouseId ? "active" : ""}`;
    button.type = "button";

    button.innerHTML = `
      <div class="house-tab-top">
        <h3>${escapeHtml(text.shortName || text.name)}</h3>
        <span class="house-chip">${escapeHtml(text.chip || "")}</span>
      </div>
      <p>${escapeHtml(text.shortDescription || text.description || "")}</p>
    `;

    button.addEventListener("click", () => {
      currentHouseId = house.id;
      currentImageIndex = 0;
      allExpanded = false;
      faqSearch.value = "";
      resetCategoryTabs();
      renderPage();
    });

    houseTabs.appendChild(button);
  });
}

function renderHeroAndQuickInfo() {
  const text = getHouseText();

  if (!text) {
    return;
  }

  document.getElementById("heroTitle").textContent = text.heroTitle || text.name;
  document.getElementById("heroText").textContent = text.heroText || text.description;

  document.getElementById("propertyTitle").textContent = text.name;
  document.getElementById("propertyText").textContent = text.description;
  document.getElementById("propertyAddress").textContent = text.address || "";

  document.getElementById("checkInTime").textContent = text.checkIn || "-";
  document.getElementById("checkOutTime").textContent = text.checkOut || "-";
  document.getElementById("parkingCount").textContent = text.parking || "-";
  document.getElementById("quietTime").textContent = text.quietHours || "-";

  const contactButton = document.getElementById("contactButton");

  if (text.contactEmail) {
    contactButton.href = `mailto:${text.contactEmail}`;
  }

  const propertyMeta = document.getElementById("propertyMeta");
  const tags = text.tags || [];

  propertyMeta.innerHTML = tags
    .map((tag) => `<span class="pill">${escapeHtml(tag)}</span>`)
    .join("");

  renderPropertyImage();
}

function getGallery() {
  const house = getCurrentHouse();

  if (!house || !Array.isArray(house.gallery)) {
    return [];
  }

  return house.gallery;
}

function renderPropertyImage() {
  const house = getCurrentHouse();
  const propertyCard = document.getElementById("propertyCard");
  const gallery = getGallery();

  if (!house || !propertyCard) {
    return;
  }

  if (!gallery.length) {
    propertyCard.style.backgroundImage = `
      linear-gradient(to top, rgba(0, 0, 0, 0.64), rgba(0, 0, 0, 0.05))
    `;

    imageControls.classList.add("hidden");
    return;
  }

  if (currentImageIndex < 0 || currentImageIndex >= gallery.length) {
    currentImageIndex = 0;
  }

  const imagePath = `${house.folderPath}/${gallery[currentImageIndex]}`;

  propertyCard.style.backgroundImage = `
    linear-gradient(to top, rgba(0, 0, 0, 0.64), rgba(0, 0, 0, 0.05)),
    url("${imagePath}")
  `;

  imageCount.textContent = `${currentImageIndex + 1} / ${gallery.length}`;
  imageControls.classList.toggle("hidden", gallery.length <= 1);
}

function renderFAQ() {
  const text = getHouseText();

  if (!text || !Array.isArray(text.faq)) {
    faqList.innerHTML = "";
    return;
  }

  faqList.innerHTML = text.faq
    .map((item, index) => {
      const number = String(index + 1).padStart(2, "0");
      const category = item.category || "home";
      const question = item.question || "";
      const answer = item.answer || "";
      const keywords = item.keywords || "";

      return `
        <article
          class="faq-item"
          data-category="${escapeHtml(category)}"
          data-keywords="${escapeHtml(question + " " + answer + " " + keywords)}"
        >
          <button class="faq-question" type="button">
            <span>
              <span class="badge">${number}</span>
              ${escapeHtml(question)}
            </span>
            <span class="icon">+</span>
          </button>

          <div class="faq-answer">
            <div class="faq-answer-inner">
              ${formatAnswer(answer)}
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  document.querySelectorAll(".faq-question").forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.closest(".faq-item");
      toggleFAQ(item);
    });
  });

  const firstItem = document.querySelector(".faq-item");

  if (firstItem) {
    openFAQ(firstItem);
  }
}

function formatAnswer(answer) {
  if (Array.isArray(answer)) {
    return `
      <ul>
        ${answer.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}
      </ul>
    `;
  }

  return `<p>${escapeHtml(answer)}</p>`;
}

function openFAQ(item) {
  item.classList.add("open");

  const answer = item.querySelector(".faq-answer");
  answer.style.maxHeight = answer.scrollHeight + "px";
}

function closeFAQ(item) {
  item.classList.remove("open");

  const answer = item.querySelector(".faq-answer");
  answer.style.maxHeight = null;
}

function toggleFAQ(item) {
  if (item.classList.contains("open")) {
    closeFAQ(item);
  } else {
    openFAQ(item);
  }
}

function filterFAQ() {
  const query = faqSearch.value.trim().toLowerCase();

  document.querySelectorAll(".faq-item").forEach((item) => {
    const category = item.dataset.category;
    const text = item.innerText.toLowerCase() + " " + (item.dataset.keywords || "").toLowerCase();

    const matchesCategory = activeCategory === "all" || category === activeCategory;
    const matchesSearch = !query || text.includes(query);
    const shouldShow = matchesCategory && matchesSearch;

    item.classList.toggle("hidden", !shouldShow);

    if (!shouldShow) {
      closeFAQ(item);
    }
  });
}

function resetCategoryTabs() {
  activeCategory = "all";

  document.querySelectorAll(".tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.category === "all");
  });
}

function renderPage() {
  applyStaticTranslations();
  renderHouseTabs();
  renderHeroAndQuickInfo();
  renderFAQ();
  filterFAQ();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((button) => {
      button.classList.remove("active");
    });

    tab.classList.add("active");
    activeCategory = tab.dataset.category;

    filterFAQ();
  });
});

faqSearch.addEventListener("input", filterFAQ);

expandAllButton.addEventListener("click", () => {
  allExpanded = !allExpanded;

  document.querySelectorAll(".faq-item:not(.hidden)").forEach((item) => {
    if (allExpanded) {
      openFAQ(item);
    } else {
      closeFAQ(item);
    }
  });

  expandAllButton.textContent = allExpanded
    ? translations[currentLanguage].collapseAll
    : translations[currentLanguage].expandAll;
});

zhButton.addEventListener("click", () => {
  currentLanguage = "zh";
  renderPage();
});

enButton.addEventListener("click", () => {
  currentLanguage = "en";
  renderPage();
});

prevImageButton.addEventListener("click", () => {
  const gallery = getGallery();

  if (!gallery.length) {
    return;
  }

  currentImageIndex =
    (currentImageIndex - 1 + gallery.length) % gallery.length;

  renderPropertyImage();
});

nextImageButton.addEventListener("click", () => {
  const gallery = getGallery();

  if (!gallery.length) {
    return;
  }

  currentImageIndex =
    (currentImageIndex + 1) % gallery.length;

  renderPropertyImage();
});

loadHouses();