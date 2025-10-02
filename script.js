// Global o'zgaruvchilar
let editingEntry = null;
let editingDate = null;
let editingIndex = null;

// Sidebar toggle funksiyasi
function toggleSidebar() {
  const sidebar = document.querySelector('.sidebar');
  sidebar.classList.toggle('collapsed');
  
  // Toggle tugmasi matnini yangilash
  const toggleText = document.querySelector('.toggle-text');
  const toggleBottomBtn = document.getElementById('toggleBottomSidebar');
  
  if (sidebar.classList.contains('collapsed')) {
    toggleText.textContent = 'Ochish';
    // Ikonga aylantirish
    toggleBottomBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 18H21V16H3V18ZM3 13H21V11H3V13ZM3 6V8H21V6H3Z" fill="currentColor"/>
      </svg>
      <span class="toggle-text">Ochish</span>
    `;
  } else {
    toggleText.textContent = 'Yopish';
    // Ikonga aylantirish
    toggleBottomBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3 18H21V16H3V18ZM3 13H21V11H3V13ZM3 6V8H21V6H3Z" fill="currentColor"/>
      </svg>
      <span class="toggle-text">Yopish</span>
    `;
  }
}

// Sidebar toggle
document.getElementById('toggleSidebar').addEventListener('click', toggleSidebar);

// Logo ni bosganda sidebar toggle
document.getElementById('logo').addEventListener('click', toggleSidebar);

// Pastki toggle tugmasi
document.getElementById('toggleBottomSidebar').addEventListener('click', toggleSidebar);

// Section navigation
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', function(e) {
    e.preventDefault();
    
    // Remove active class from all nav items
    document.querySelectorAll('.nav-item').forEach(nav => {
      nav.classList.remove('active');
    });
    
    // Add active class to clicked nav item
    this.classList.add('active');
    
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
      section.classList.remove('active');
    });
    
    // Show the selected section
    const sectionId = this.getAttribute('data-section');
    document.getElementById(sectionId).classList.add('active');
    
    // If employees section is selected, load the table
    if (sectionId === 'employees') {
      const savedData = JSON.parse(localStorage.getItem("dailyData")) || {};
      renderTable(savedData);
    }
    
    // If dashboard is selected, update stats
    if (sectionId === 'dashboard') {
      const savedData = JSON.parse(localStorage.getItem("dailyData")) || {};
      updateSummary(savedData);
      renderRecentTable(savedData);
    }
  });
});

// Sana formatini o'zbek tilida ko'rsatish
function formatDate(dateString) {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    return dateString;
  }
  return date.toLocaleDateString('uz-UZ', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

// Bugungi sana
function getToday() {
  const d = new Date();
  return d.toISOString().split("T")[0];
}

// Modal oynani yopish
function closeModal() {
  document.getElementById('editModal').classList.remove('active');
}

// Modal oynani ochish
function openModal() {
  document.getElementById('editModal').classList.add('active');
}

// Ko'rish modalini yopish
function closeViewModal() {
  document.getElementById('viewModal').classList.remove('active');
}

// Ko'rish modalini ochish
function openViewModal() {
  document.getElementById('viewModal').classList.add('active');
}

// Sahifa ochilganda localStorage dan yuklash
document.addEventListener('DOMContentLoaded', function() {
  const savedData = JSON.parse(localStorage.getItem("dailyData")) || {};
  renderTable(savedData);
  updateSummary(savedData);
  renderRecentTable(savedData);
  
  // Enter tugmasi bilan qo'shish
  document.getElementById('department').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      if (document.getElementById('updateButton').classList.contains('hidden')) {
        addRow();
      } else {
        updateRow();
      }
    }
  });
  
  // Enter tugmasi bilan qidirish
  document.getElementById('searchInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      searchTable();
    }
  });
  
  // Rasm tanlanganda fayl nomini ko'rsatish
  document.getElementById('image').addEventListener('change', function(e) {
    const fileName = e.target.files[0] ? e.target.files[0].name : "Rasm tanlanmagan";
    document.getElementById('fileName').textContent = fileName;
  });
  
  // Modal oynadagi rasm tanlash
  document.getElementById('editImage').addEventListener('change', function(e) {
    const fileName = e.target.files[0] ? e.target.files[0].name : "Rasm tanlanmagan";
    document.getElementById('editFileName').textContent = fileName;
    
    // Rasmni oldindan ko'rsatish
    const previewContainer = document.getElementById('editImagePreview');
    previewContainer.innerHTML = '';
    
    if (e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = function(event) {
        const img = document.createElement('img');
        img.src = event.target.result;
        img.className = 'image-preview';
        img.style.maxWidth = '100px';
        img.style.marginTop = '10px';
        previewContainer.appendChild(img);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  });
  
  // Filtrlash o'zgarishlarida avtomatik qidirish
  document.getElementById('departmentFilter').addEventListener('change', searchTable);
  document.getElementById('dateFilter').addEventListener('change', searchTable);
});

// Jadvalga qo'shish
function addRow() {
  const name = document.getElementById('name').value.trim();
  const age = document.getElementById('age').value;
  const department = document.getElementById('department').value;
  const passport = document.getElementById('passport').value.trim();
  const inn = document.getElementById('inn').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const inps = document.getElementById('inps').value.trim();
  const region = document.getElementById('region').value;
  const district = document.getElementById('district').value.trim();
  const nationality = document.getElementById('nationality').value.trim();
  const birthDate = document.getElementById('birthDate').value;
  const imageFile = document.getElementById('image').files[0];

  // Majburiy maydonlarni tekshirish
  if (!name || !age || !department) {
    alert("Iltimos, barcha majburiy maydonlarni to'ldiring! (Ism, Yosh, Bo'lim)");
    return;
  }

  if (age < 1 || age > 120) {
    alert("Yosh 1 dan 120 gacha bo'lishi kerak!");
    return;
  }

  const today = getToday();
  let savedData = JSON.parse(localStorage.getItem("dailyData")) || {};

  if (!savedData[today]) {
    savedData[today] = [];
  }

  // Rasmni o'qish va base64 formatiga o'tkazish
  let imageData = null;
  if (imageFile) {
    const reader = new FileReader();
    reader.onload = function(e) {
      imageData = e.target.result;
      saveEntry(savedData, today, name, age, department, passport, inn, phone, inps, region, district, nationality, birthDate, imageData);
    };
    reader.readAsDataURL(imageFile);
  } else {
    saveEntry(savedData, today, name, age, department, passport, inn, phone, inps, region, district, nationality, birthDate, null);
  }
}

// Ma'lumotlarni saqlash
function saveEntry(savedData, date, name, age, department, passport, inn, phone, inps, region, district, nationality, birthDate, imageData) {
  savedData[date].push({ 
    name, 
    age: parseInt(age), 
    department, 
    passport,
    inn,
    phone,
    inps,
    region,
    district,
    nationality,
    birthDate,
    image: imageData 
  });
  
  localStorage.setItem("dailyData", JSON.stringify(savedData));
  renderTable(savedData);
  updateSummary(savedData);
  renderRecentTable(savedData);
  resetForm();
}

// Ma'lumotlarni tahrirlash
function editRow(date, index) {
  const savedData = JSON.parse(localStorage.getItem("dailyData")) || {};
  const entry = savedData[date][index];
  
  // Modal oynani to'ldirish
  document.getElementById('editName').value = entry.name;
  document.getElementById('editAge').value = entry.age;
  document.getElementById('editDepartment').value = entry.department;
  document.getElementById('editPassport').value = entry.passport || '';
  document.getElementById('editInn').value = entry.inn || '';
  document.getElementById('editPhone').value = entry.phone || '';
  document.getElementById('editInps').value = entry.inps || '';
  document.getElementById('editRegion').value = entry.region || '';
  document.getElementById('editDistrict').value = entry.district || '';
  document.getElementById('editNationality').value = entry.nationality || '';
  document.getElementById('editBirthDate').value = entry.birthDate || '';
  
  // Rasmni ko'rsatish
  const previewContainer = document.getElementById('editImagePreview');
  previewContainer.innerHTML = '';
  
  if (entry.image) {
    document.getElementById('editFileName').textContent = "Avvalgi rasm";
    const img = document.createElement('img');
    img.src = entry.image;
    img.className = 'image-preview';
    img.style.maxWidth = '100px';
    img.style.marginTop = '10px';
    previewContainer.appendChild(img);
  } else {
    document.getElementById('editFileName').textContent = "Rasm tanlanmagan";
  }
  
  // Tahrirlash rejimiga o'tish
  editingEntry = entry;
  editingDate = date;
  editingIndex = index;
  
  // Modal oynani ochish
  openModal();
}

// Xodim ma'lumotlarini ko'rish
function viewRow(date, index) {
  const savedData = JSON.parse(localStorage.getItem("dailyData")) || {};
  const entry = savedData[date][index];
  
  // Modal oynani to'ldirish
  document.getElementById('viewName').textContent = entry.name;
  document.getElementById('viewAge').textContent = entry.age;
  document.getElementById('viewDepartment').textContent = entry.department;
  document.getElementById('viewPassport').textContent = entry.passport || '';
  document.getElementById('viewInn').textContent = entry.inn || '';
  document.getElementById('viewPhone').textContent = entry.phone || '';
  document.getElementById('viewInps').textContent = entry.inps || '';
  document.getElementById('viewRegion').textContent = entry.region || '';
  document.getElementById('viewDistrict').textContent = entry.district || '';
  document.getElementById('viewNationality').textContent = entry.nationality || '';
  document.getElementById('viewBirthDate').textContent = entry.birthDate ? formatDate(entry.birthDate) : '';
  
  // Rasmni ko'rsatish
  const viewImage = document.getElementById('viewImage');
  if (entry.image) {
    viewImage.src = entry.image;
    viewImage.style.display = 'block';
  } else {
    viewImage.src = '';
    viewImage.style.display = 'none';
  }
  
  // Ko'rish modalini ochish
  openViewModal();
}

// Tahrirlangan ma'lumotlarni saqlash
function saveEditedRow() {
  const name = document.getElementById('editName').value.trim();
  const age = document.getElementById('editAge').value;
  const department = document.getElementById('editDepartment').value;
  const passport = document.getElementById('editPassport').value.trim();
  const inn = document.getElementById('editInn').value.trim();
  const phone = document.getElementById('editPhone').value.trim();
  const inps = document.getElementById('editInps').value.trim();
  const region = document.getElementById('editRegion').value;
  const district = document.getElementById('editDistrict').value.trim();
  const nationality = document.getElementById('editNationality').value.trim();
  const birthDate = document.getElementById('editBirthDate').value;
  const imageFile = document.getElementById('editImage').files[0];

  if (!name || !age || !department) {
    alert("Iltimos, barcha majburiy maydonlarni to'ldiring! (Ism, Yosh, Bo'lim)");
    return;
  }

  if (age < 1 || age > 120) {
    alert("Yosh 1 dan 120 gacha bo'lishi kerak!");
    return;
  }

  const savedData = JSON.parse(localStorage.getItem("dailyData")) || {};
  
  // Agar yangi rasm tanlangan bo'lsa
  if (imageFile) {
    const reader = new FileReader();
    reader.onload = function(e) {
      const imageData = e.target.result;
      updateEntry(savedData, name, age, department, passport, inn, phone, inps, region, district, nationality, birthDate, imageData);
    };
    reader.readAsDataURL(imageFile);
  } else {
    // Avvalgi rasmni saqlab qolish
    const imageData = savedData[editingDate][editingIndex].image;
    updateEntry(savedData, name, age, department, passport, inn, phone, inps, region, district, nationality, birthDate, imageData);
  }
}

// Ma'lumotlarni yangilash
function updateEntry(savedData, name, age, department, passport, inn, phone, inps, region, district, nationality, birthDate, imageData) {
  savedData[editingDate][editingIndex] = { 
    name, 
    age: parseInt(age), 
    department, 
    passport,
    inn,
    phone,
    inps,
    region,
    district,
    nationality,
    birthDate,
    image: imageData 
  };
  
  localStorage.setItem("dailyData", JSON.stringify(savedData));
  renderTable(savedData);
  updateSummary(savedData);
  renderRecentTable(savedData);
  closeModal();
  resetModalForm();
}

// Modal oynadagi formani tozalash
function resetModalForm() {
  document.getElementById('editName').value = '';
  document.getElementById('editAge').value = '';
  document.getElementById('editDepartment').value = '';
  document.getElementById('editPassport').value = '';
  document.getElementById('editInn').value = '';
  document.getElementById('editPhone').value = '';
  document.getElementById('editInps').value = '';
  document.getElementById('editRegion').value = '';
  document.getElementById('editDistrict').value = '';
  document.getElementById('editNationality').value = '';
  document.getElementById('editBirthDate').value = '';
  document.getElementById('editImage').value = '';
  document.getElementById('editFileName').textContent = 'Rasm tanlash';
  document.getElementById('editImagePreview').innerHTML = '';
}

// Tahrirlashni saqlash (eski funksiya)
function updateRow() {
  const name = document.getElementById('name').value.trim();
  const age = document.getElementById('age').value;
  const department = document.getElementById('department').value;
  const passport = document.getElementById('passport').value.trim();
  const inn = document.getElementById('inn').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const inps = document.getElementById('inps').value.trim();
  const region = document.getElementById('region').value;
  const district = document.getElementById('district').value.trim();
  const nationality = document.getElementById('nationality').value.trim();
  const birthDate = document.getElementById('birthDate').value;
  const imageFile = document.getElementById('image').files[0];

  if (!name || !age || !department) {
    alert("Iltimos, barcha majburiy maydonlarni to'ldiring! (Ism, Yosh, Bo'lim)");
    return;
  }

  if (age < 1 || age > 120) {
    alert("Yosh 1 dan 120 gacha bo'lishi kerak!");
    return;
  }

  const savedData = JSON.parse(localStorage.getItem("dailyData")) || {};
  
  // Agar yangi rasm tanlangan bo'lsa
  if (imageFile) {
    const reader = new FileReader();
    reader.onload = function(e) {
      const imageData = e.target.result;
      updateEntry(savedData, name, age, department, passport, inn, phone, inps, region, district, nationality, birthDate, imageData);
    };
    reader.readAsDataURL(imageFile);
  } else {
    // Avvalgi rasmni saqlab qolish
    const imageData = savedData[editingDate][editingIndex].image;
    updateEntry(savedData, name, age, department, passport, inn, phone, inps, region, district, nationality, birthDate, imageData);
  }
}

// Tahrirlashni bekor qilish
function cancelEdit() {
  editingEntry = null;
  editingDate = null;
  editingIndex = null;
  
  document.getElementById('addButton').classList.remove('hidden');
  document.getElementById('updateButton').classList.add('hidden');
  document.getElementById('cancelButton').classList.add('hidden');
  
  resetForm();
}

// Formani tozalash
function resetForm() {
  document.getElementById('name').value = '';
  document.getElementById('age').value = '';
  document.getElementById('department').value = '';
  document.getElementById('passport').value = '';
  document.getElementById('inn').value = '';
  document.getElementById('phone').value = '';
  document.getElementById('inps').value = '';
  document.getElementById('region').value = '';
  document.getElementById('district').value = '';
  document.getElementById('nationality').value = '';
  document.getElementById('birthDate').value = '';
  document.getElementById('image').value = '';
  document.getElementById('fileName').textContent = 'Rasm tanlash';
  document.getElementById('name').focus();
}

// Qidiruv funksiyasi
function searchTable() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase().trim();
  const departmentFilter = document.getElementById('departmentFilter').value;
  const dateFilter = document.getElementById('dateFilter').value;

  const savedData = JSON.parse(localStorage.getItem("dailyData")) || {};
  const filteredData = {};

  for (let date in savedData) {
    const filteredEntries = savedData[date].filter(item => {
      // Ism bo'yicha qidirish
      const nameMatch = !searchTerm || item.name.toLowerCase().includes(searchTerm);
      
      // Bo'lim bo'yicha filtrlash
      const departmentMatch = !departmentFilter || item.department === departmentFilter;
      
      // Sana bo'yicha filtrlash
      let dateMatch = true;
      if (dateFilter) {
        const entryDate = new Date(date);
        const today = new Date();
        
        if (dateFilter === 'today') {
          dateMatch = date === getToday();
        } else if (dateFilter === 'week') {
          const oneWeekAgo = new Date(today);
          oneWeekAgo.setDate(today.getDate() - 7);
          dateMatch = entryDate >= oneWeekAgo;
        } else if (dateFilter === 'month') {
          const oneMonthAgo = new Date(today);
          oneMonthAgo.setMonth(today.getMonth() - 1);
          dateMatch = entryDate >= oneMonthAgo;
        }
      }
      
      return nameMatch && departmentMatch && dateMatch;
    });

    if (filteredEntries.length > 0) {
      filteredData[date] = filteredEntries;
    }
  }

  renderTable(filteredData);
  updateSummary(filteredData);
}

// Qidiruvni tozalash
function clearSearch() {
  document.getElementById('searchInput').value = '';
  document.getElementById('departmentFilter').value = '';
  document.getElementById('dateFilter').value = '';
  
  const savedData = JSON.parse(localStorage.getItem("dailyData")) || {};
  renderTable(savedData);
  updateSummary(savedData);
}

// Jadvalni qayta chizish
function renderTable(data) {
  const tbody = document.querySelector("#myTable tbody");
  tbody.innerHTML = "";

  if (Object.keys(data).length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.className = "no-data";
    cell.innerHTML = `
      <div style="font-size: 48px; margin-bottom: 16px;">📭</div>
      <div>Ma'lumot topilmadi</div>
      <div style="font-size: 0.9rem; margin-top: 8px;">Qidiruv shartlariga mos ma'lumotlar mavjud emas</div>
    `;
    row.appendChild(cell);
    tbody.appendChild(row);
    return;
  }

  // Sanalar bo'yicha tartiblash (eng yangi sana birinchi)
  const sortedDates = Object.keys(data).sort((a, b) => new Date(b) - new Date(a));

  for (let date of sortedDates) {
    // Sana sarlavhasi
    const dateRow = document.createElement("tr");
    const dateCell = document.createElement("td");
    dateCell.colSpan = 5;
    dateCell.className = "date-header";
    dateCell.innerText = formatDate(date);
    dateRow.appendChild(dateCell);
    tbody.appendChild(dateRow);

    // Sana ichidagi yozuvlar
    data[date].forEach((item, index) => {
      const row = document.createElement("tr");

      const nameCell = document.createElement("td");
      const departmentCell = document.createElement("td");
      const imageCell = document.createElement("td");
      const dateCell = document.createElement("td");
      const actionCell = document.createElement("td");

      nameCell.innerText = item.name;
      departmentCell.innerText = item.department;
      dateCell.innerText = formatDate(date);

      // Rasmni ko'rsatish
      if (item.image) {
        const img = document.createElement("img");
        img.src = item.image;
        img.className = "image-preview";
        imageCell.appendChild(img);
      } else {
        const noImage = document.createElement("div");
        noImage.className = "no-image";
        noImage.innerText = "Rasm yo'q";
        imageCell.appendChild(noImage);
      }

      // Ko'rish tugmasi (faqat ikon)
      const viewBtn = document.createElement("button");
      viewBtn.className = "btn-info icon-btn";
      viewBtn.title = "Ko'rish";
      viewBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" fill="currentColor"/>
        </svg>
      `;
      viewBtn.onclick = () => viewRow(date, index);
      
      // Tahrirlash tugmasi (faqat ikon)
      const editBtn = document.createElement("button");
      editBtn.className = "btn-warning icon-btn";
      editBtn.title = "Tahrirlash";
      editBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 17.46V20.5C3 20.78 3.22 21 3.5 21H6.54C6.67 21 6.8 20.95 6.89 20.85L17.81 9.94L14.06 6.19L3.15 17.1C3.05 17.2 3 17.32 3 17.46ZM20.71 7.04C21.1 6.65 21.1 6.02 20.71 5.63L18.37 3.29C17.98 2.9 17.35 2.9 16.96 3.29L15.13 5.12L18.88 8.87L20.71 7.04Z" fill="currentColor"/>
        </svg>
      `;
      editBtn.onclick = () => editRow(date, index);
      
      // O'chirish tugmasi (faqat ikon)
      const delBtn = document.createElement("button");
      delBtn.className = "btn-danger icon-btn";
      delBtn.title = "O'chirish";
      delBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M6 19C6 20.1 6.9 21 8 21H16C17.1 21 18 20.1 18 19V7H6V19ZM19 4H15.5L14.5 3H9.5L8.5 4H5V6H19V4Z" fill="currentColor"/>
        </svg>
      `;
      delBtn.onclick = () => {
        if (confirm("Bu yozuvni o'chirishni xohlaysizmi?")) {
          const savedData = JSON.parse(localStorage.getItem("dailyData")) || {};
          if (savedData[date] && savedData[date][index]) {
            savedData[date].splice(index, 1);
            if (savedData[date].length === 0) {
              delete savedData[date];
            }
            localStorage.setItem("dailyData", JSON.stringify(savedData));
            
            const searchTerm = document.getElementById('searchInput').value;
            const departmentFilter = document.getElementById('departmentFilter').value;
            const dateFilter = document.getElementById('dateFilter').value;
            
            if (searchTerm || departmentFilter || dateFilter) {
              searchTable();
            } else {
              renderTable(savedData);
              updateSummary(savedData);
              renderRecentTable(savedData);
            }
          }
        }
      };
      
      actionCell.className = "action-buttons";
      actionCell.appendChild(viewBtn);
      actionCell.appendChild(editBtn);
      actionCell.appendChild(delBtn);

      row.appendChild(nameCell);
      row.appendChild(departmentCell);
      row.appendChild(imageCell);
      row.appendChild(dateCell);
      row.appendChild(actionCell);

      tbody.appendChild(row);
    });
  }
}

// So'nggi qo'shilgan xodimlar jadvali
function renderRecentTable(data) {
  const tbody = document.querySelector("#recentTable tbody");
  tbody.innerHTML = "";

  if (Object.keys(data).length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "no-data";
    cell.innerHTML = `
      <div style="font-size: 48px; margin-bottom: 16px;">📭</div>
      <div>Ma'lumot topilmadi</div>
    `;
    row.appendChild(cell);
    tbody.appendChild(row);
    return;
  }

  // Sanalar bo'yicha tartiblash (eng yangi sana birinchi)
  const sortedDates = Object.keys(data).sort((a, b) => new Date(b) - new Date(a));
  let count = 0;

  for (let date of sortedDates) {
    // Faqat so'nggi 5 ta yozuvni ko'rsatish
    for (let item of data[date]) {
      if (count >= 5) break;
      
      const row = document.createElement("tr");

      const nameCell = document.createElement("td");
      const ageCell = document.createElement("td");
      const departmentCell = document.createElement("td");
      const dateCell = document.createElement("td");

      nameCell.innerText = item.name;
      ageCell.innerText = item.age;
      departmentCell.innerText = item.department;
      dateCell.innerText = formatDate(date);

      row.appendChild(nameCell);
      row.appendChild(ageCell);
      row.appendChild(departmentCell);
      row.appendChild(dateCell);

      tbody.appendChild(row);
      count++;
    }
    
    if (count >= 5) break;
  }
}

// Jami yozuvlar sonini yangilash
function updateSummary(data) {
  let totalCount = 0;
  let todayCount = 0;
  const departments = new Set();
  const today = getToday();
  
  for (let date in data) {
    totalCount += data[date].length;
    
    if (date === today) {
      todayCount += data[date].length;
    }
    
    data[date].forEach(item => {
      departments.add(item.department);
    });
  }
  
  document.getElementById('totalCount').innerText = totalCount;
  document.getElementById('todayCount').innerText = todayCount;
  document.getElementById('departmentCount').innerText = departments.size;
}