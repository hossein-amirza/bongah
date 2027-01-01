const loginBtn = document.getElementById("loginBtn");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const addListingBtn = document.getElementById("addListingBtn");
const categories = document.querySelectorAll(".category");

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

// دریافت استان‌ها
const provinceSelect = document.getElementById("provinceSelect");

fetch("./provinces.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error("خطا در دریافت فایل استان‌ها");
    }
    return response.json();
  })
  .then((provinces) => {
    provinces.forEach((province) => {
      const option = document.createElement("option");
      option.value = province.id;
      option.textContent = province.name;
      provinceSelect.appendChild(option);
    });
  })
  .catch((error) => {
    console.error(error);
    provinceSelect.innerHTML =
      '<option value="">خطا در دریافت استان‌ها</option>';
  });

// سرویس‌ورکر
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch((error) => console.error("خطا:", error));
  });
}
