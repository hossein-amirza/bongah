
const loginBtn = document.getElementById("loginBtn");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const addListingBtn = document.getElementById("addListingBtn");
const categories = document.querySelectorAll(".category");

const provinceSelect = document.getElementById("provinceSelect");
const countySelect = document.getElementById("countySelect");
const citySelect = document.getElementById("citySelect");

let counties = [];
let cities = [];

// ورود و ثبت‌نام
loginBtn.addEventListener("click", () => {
  alert("بخش ورود و ثبت‌نام به‌زودی راه‌اندازی می‌شود.");
});

// جست‌وجوی ملک
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const searchValue = searchInput.value.trim();

  if (!searchValue) {
    alert("لطفاً نام ملک یا شهر موردنظر را وارد کن.");
    return;
  }

  alert("جست‌وجوی «" + searchValue + "» به‌زودی فعال می‌شود.");
});

// ثبت آگهی
addListingBtn.addEventListener("click", () => {
  alert("بخش ثبت آگهی و بارگذاری عکس در حال آماده‌سازی است.");
});

// دسته‌بندی املاک
categories.forEach((category) => {
  category.addEventListener("click", () => {
    alert("دسته‌بندی انتخاب‌شده: " + category.dataset.type);
  });
});

// دریافت اطلاعات استان‌ها، شهرستان‌ها و شهرها
Promise.all([
  fetch("./provinces.json").then((response) => {
    if (!response.ok) throw new Error("خطا در دریافت استان‌ها");
    return response.json();
  }),

  fetch("./counties.json").then((response) => {
    if (!response.ok) throw new Error("خطا در دریافت شهرستان‌ها");
    return response.json();
  }),

  fetch("./cities-filtered.json").then((response) => {
    if (!response.ok) throw new Error("خطا در دریافت شهرها");
    return response.json();
  })
])
.then(([provincesData, countiesData, citiesData]) => {
  counties = countiesData;
  cities = citiesData;

  provincesData.forEach((province) => {
    const option = document.createElement("option");
    option.value = province.id;
    option.textContent = province.name;
    provinceSelect.appendChild(option);
  });

  console.log("اطلاعات مکانی با موفقیت دریافت شد.");
})
.catch((error) => {
  console.error("خطا در دریافت اطلاعات مکانی:", error);

  provinceSelect.innerHTML =
    '<option value="">خطا در دریافت اطلاعات</option>';
});

// انتخاب استان و نمایش شهرستان‌ها
provinceSelect.addEventListener("change", () => {
  const provinceId = Number(provinceSelect.value);

  countySelect.innerHTML =
    '<option value="">انتخاب شهرستان</option>';

  citySelect.innerHTML =
    '<option value="">ابتدا شهرستان را انتخاب کن</option>';

  countySelect.disabled = true;
  citySelect.disabled = true;

  if (!provinceId) return;

  const provinceCounties = counties.filter(
    (county) => Number(county.province_id) === provinceId
  );

  provinceCounties.forEach((county) => {
    const option = document.createElement("option");
    option.value = county.id;
    option.textContent = county.name;
    countySelect.appendChild(option);
  });

  countySelect.disabled = provinceCounties.length === 0;

  if (provinceCounties.length === 0) {
    countySelect.innerHTML =
      '<option value="">شهرستانی پیدا نشد</option>';
  }
});

// انتخاب شهرستان و نمایش شهرهای آن
countySelect.addEventListener("change", () => {
  const countyId = Number(countySelect.value);

  citySelect.innerHTML =
    '<option value="">انتخاب شهر</option>';

  citySelect.disabled = true;

  if (!countyId) return;

  const countyCities = cities.filter(
    (city) => Number(city.county_id) === countyId
  );

  countyCities.forEach((city) => {
    const option = document.createElement("option");
    option.value = city.id;
    option.textContent = city.name;
    citySelect.appendChild(option);
  });

  citySelect.disabled = countyCities.length === 0;

  if (countyCities.length === 0) {
    citySelect.innerHTML =
      '<option value="">شهری پیدا نشد</option>';
  }
});

// ثبت سرویس‌ورکر
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch((error) => console.error("خطا:", error));
  });
}
