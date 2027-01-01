const loginBtn = document.getElementById("loginBtn");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const categories = document.querySelectorAll(".category");

const provinceSelect = document.getElementById("provinceSelect");
const countySelect = document.getElementById("countySelect");
const citySelect = document.getElementById("citySelect");

const listingForm = document.getElementById("listingForm");
const propertyPhotos = document.getElementById("propertyPhotos");
const photoPreview = document.getElementById("photoPreview");

let counties = [];
let cities = [];
let selectedPhotos = [];
let mainPhotoIndex = 0;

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

// انتخاب تصاویر ملک
propertyPhotos.addEventListener("change", (event) => {
  const newFiles = Array.from(event.target.files);

  if (selectedPhotos.length + newFiles.length > 10) {
    alert("حداکثر می‌توانی ۱۰ تصویر برای هر آگهی انتخاب کنی.");
    event.target.value = "";
    return;
  }

  const validFiles = newFiles.filter((file) => {
    return file.type.startsWith("image/");
  });

  selectedPhotos = selectedPhotos.concat(validFiles);

  if (selectedPhotos.length > 0 && mainPhotoIndex === -1) {
    mainPhotoIndex = 0;
  }

  renderPhotoPreview();

  event.target.value = "";
});

// نمایش پیش‌نمایش تصاویر
function renderPhotoPreview() {
  photoPreview.innerHTML = "";

  selectedPhotos.forEach((file, index) => {
    const reader = new FileReader();

    reader.onload = () => {
      const photoCard = document.createElement("div");
      photoCard.className = "photo-card";

      if (index === mainPhotoIndex) {
        photoCard.classList.add("main-photo");
      }

      const image = document.createElement("img");
      image.src = reader.result;
      image.alt = "تصویر ملک " + (index + 1);

      const photoActions = document.createElement("div");
      photoActions.className = "photo-actions";

      const mainButton = document.createElement("button");
      mainButton.type = "button";
      mainButton.textContent =
        index === mainPhotoIndex ? "✓ عکس اصلی" : "انتخاب عکس اصلی";

      mainButton.addEventListener("click", () => {
        mainPhotoIndex = index;
        renderPhotoPreview();
      });

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.textContent = "حذف تصویر";

      deleteButton.addEventListener("click", () => {
        selectedPhotos.splice(index, 1);

        if (selectedPhotos.length === 0) {
          mainPhotoIndex = -1;
        } else if (index === mainPhotoIndex) {
          mainPhotoIndex = 0;
        } else if (index < mainPhotoIndex) {
          mainPhotoIndex--;
        }

        renderPhotoPreview();
      });

      photoActions.appendChild(mainButton);
      photoActions.appendChild(deleteButton);

      photoCard.appendChild(image);
      photoCard.appendChild(photoActions);

      photoPreview.appendChild(photoCard);
    };

    reader.readAsDataURL(file);
  });
}

// ثبت فرم آگهی
listingForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const listingTitle = document.getElementById("listingTitle").value.trim();
  const listingType = document.getElementById("listingType").value;
  const propertyType = document.getElementById("propertyType").value;
  const listingArea = document.getElementById("listingArea").value;
  const listingPrice = document.getElementById("listingPrice").value;

  if (!listingTitle || !listingType || !propertyType ||
      !listingArea || !listingPrice) {
    alert("لطفاً اطلاعات ضروری آگهی را کامل کن.");
    return;
  }

  if (selectedPhotos.length === 0) {
    alert("لطفاً حداقل یک تصویر از ملک انتخاب کن.");
    return;
  }

  alert(
    "اطلاعات آگهی آماده شد.\n" +
    "عنوان: " + listingTitle + "\n" +
    "نوع معامله: " + listingType + "\n" +
    "نوع ملک: " + propertyType + "\n" +
    "تعداد تصاویر: " + selectedPhotos.length + "\n" +
    "عکس اصلی: تصویر شماره " + (mainPhotoIndex + 1) +
    "\n\nذخیره دائمی آگهی در مرحله بعد فعال می‌شود."
  );
});

// ثبت سرویس‌ورکر
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch((error) => console.error("خطا:", error));
  });
}
