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
// فشرده‌سازی تصاویر برای کاهش حجم
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const reader = new FileReader();

    reader.onload = () => {
      image.src = reader.result;
    };

    reader.onerror = () => reject(new Error("خطا در خواندن تصویر"));

    image.onload = () => {
      const maxSize = 2000;
      let width = image.width;
      let height = image.height;

      if (width > maxSize || height > maxSize) {
        const scale = Math.min(maxSize / width, maxSize / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0, width, height);

      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error("فشرده‌سازی تصویر انجام نشد"));
          return;
        }

        const compressedFile = new File(
          [blob],
          file.name.replace(/\.[^/.]+$/, "") + ".jpg",
          {
            type: "image/jpeg",
            lastModified: Date.now()
          }
        );

        resolve(compressedFile);
      }, "image/jpeg", 0.85);
    };

    image.onerror = () => reject(new Error("فرمت تصویر قابل پردازش نیست"));

    reader.readAsDataURL(file);
  });
}

// انتخاب و فشرده‌سازی تصاویر ملک
propertyPhotos.addEventListener("change", async (event) => {
  const newFiles = Array.from(event.target.files);

  if (selectedPhotos.length + newFiles.length > 10) {
    alert("حداکثر می‌توانی ۱۰ تصویر برای هر آگهی انتخاب کنی.");
    event.target.value = "";
    return;
  }

  const validFiles = newFiles.filter((file) =>
    file.type.startsWith("image/")
  );

  if (validFiles.length === 0) {
    alert("لطفاً فایل تصویری انتخاب کن.");
    event.target.value = "";
    return;
  }

  try {
    const compressedFiles = await Promise.all(
      validFiles.map((file) => compressImage(file))
    );

    selectedPhotos = selectedPhotos.concat(compressedFiles);

    if (mainPhotoIndex === -1) {
      mainPhotoIndex = 0;
    }

    renderPhotoPreview();

    alert("تصاویر با موفقیت آماده و کم‌حجم شدند.");
  } catch (error) {
    console.error(error);
    alert("در آماده‌سازی تصاویر مشکلی پیش آمد. دوباره تلاش کن.");
  }

  event.target.value = "";
});

// نمایش بزرگ تصویر با کلیک
function openLargePhoto(src) {
  const overlay = document.createElement("div");

  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.92);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 99999;
    padding: 20px;
    cursor: zoom-out;
  `;

  const largeImage = document.createElement("img");
  largeImage.src = src;
  largeImage.alt = "نمایش بزرگ تصویر ملک";

  largeImage.style.cssText = `
    max-width: 95%;
    max-height: 90vh;
    object-fit: contain;
    border-radius: 12px;
    cursor: default;
  `;

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.textContent = "✕";

  closeButton.style.cssText = `
    position: absolute;
    top: 20px;
    right: 25px;
    font-size: 30px;
    color: white;
    background: #8b4513;
    border: none;
    border-radius: 50%;
    width: 50px;
    height: 50px;
    cursor: pointer;
  `;

  closeButton.addEventListener("click", () => overlay.remove());

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      overlay.remove();
    }
  });

  largeImage.addEventListener("click", (event) => {
    event.stopPropagation();
  });

  overlay.appendChild(largeImage);
  overlay.appendChild(closeButton);
  document.body.appendChild(overlay);
}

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
      image.style.cursor = "zoom-in";

      image.addEventListener("click", () => {
        openLargePhoto(reader.result);
      });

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
// اطلاعات آگهی‌های نمونه و گالری تصاویر
const sampleProperties = [
  {
    title: "ویلای مدرن و زیبا",
    location: "مازندران، نوشهر",
    area: "۲۵۰ متر زمین | ۱۸۰ متر بنا",
    price: "۸ میلیارد تومان",
    type: "فروش ویلا",
    description: "ویلای مدرن و زیبا در منطقه نوشهر.",
  },
  {
    title: "آپارتمان نوساز",
    location: "تهران، منطقه ۲۲",
    area: "۱۲۰ متر | ۲ خواب",
    price: "۹ میلیارد تومان",
    type: "فروش آپارتمان",
    description: "آپارتمان نوساز با دو اتاق خواب.",
  },
  {
    title: "خانه حیاط‌دار",
    location: "اصفهان، سپاهان‌شهر",
    area: "۲۰۰ متر زمین | ۱۵۰ متر بنا",
    price: "۶ میلیارد تومان",
    type: "فروش خانه",
    description: "خانه حیاط‌دار در سپاهان‌شهر اصفهان.",
  }
];

let activeGalleryImages = [];
let activeGalleryIndex = 0;

const propertyCards = document.querySelectorAll(".property-card");
const propertyDetails = document.getElementById("propertyDetails");
const listingsSection = document.querySelector(".listings-section");
const publishSection = document.getElementById("publishSection");

const galleryMainImage = document.getElementById("galleryMainImage");
const galleryThumbnails = document.getElementById("galleryThumbnails");

function showGalleryImage(index) {
  if (activeGalleryImages.length === 0) return;

  activeGalleryIndex =
    (index + activeGalleryImages.length) % activeGalleryImages.length;

  galleryMainImage.src = activeGalleryImages[activeGalleryIndex];
  galleryMainImage.style.cursor = "zoom-in";

  galleryMainImage.onclick = () => {
    openLargePhoto(activeGalleryImages[activeGalleryIndex]);
  };

  galleryThumbnails.innerHTML = "";

  activeGalleryImages.forEach((src, imageIndex) => {
    const thumbnail = document.createElement("img");

    thumbnail.src = src;
    thumbnail.alt = "تصویر شماره " + (imageIndex + 1);

    if (imageIndex === activeGalleryIndex) {
      thumbnail.classList.add("active-thumbnail");
    }

    thumbnail.addEventListener("click", () => {
      showGalleryImage(imageIndex);
    });

    galleryThumbnails.appendChild(thumbnail);
  });

  document.getElementById("previousPhoto").disabled =
    activeGalleryImages.length <= 1;

  document.getElementById("nextPhoto").disabled =
    activeGalleryImages.length <= 1;
}

// باز کردن جزئیات آگهی
propertyCards.forEach((card, index) => {
  card.style.cursor = "pointer";

  card.addEventListener("click", () => {
    const property = sampleProperties[index];

    if (!property) return;

    const cardImage = card.querySelector("img");

    activeGalleryImages = cardImage ? [cardImage.src] : [];
    activeGalleryIndex = 0;

    document.getElementById("detailTitle").textContent =
      property.title;

    document.getElementById("detailLocation").textContent =
      "📍 " + property.location;

    document.getElementById("detailArea").textContent =
      "📐 " + property.area;

    document.getElementById("detailPrice").textContent =
      "💰 " + property.price;

    document.getElementById("detailType").textContent =
      property.type;

    document.getElementById("detailDescription").textContent =
      property.description;

    showGalleryImage(0);

    listingsSection.hidden = true;
    publishSection.hidden = true;
    propertyDetails.hidden = false;

    propertyDetails.scrollIntoView({ behavior: "smooth" });
  });
});

// تصویر قبلی
document.getElementById("previousPhoto").addEventListener("click", () => {
  showGalleryImage(activeGalleryIndex - 1);
});

// تصویر بعدی
document.getElementById("nextPhoto").addEventListener("click", () => {
  showGalleryImage(activeGalleryIndex + 1);
});

// بازگشت به فهرست آگهی‌ها
document.getElementById("backToListings").addEventListener("click", () => {
  propertyDetails.hidden = true;
  listingsSection.hidden = false;
  publishSection.hidden = false;

  listingsSection.scrollIntoView({ behavior: "smooth" });
});
// ثبت سرویس‌ورکر
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch((error) => console.error("خطا:", error));
  });
}
