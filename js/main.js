
const sideNav = document.querySelector('.side-nav-menu');
const openCloseIcon = document.querySelector('.open-close-icon');
const linksLi = document.querySelectorAll('.links ul li');
const rowData = document.getElementById('rowData');
const searchContainer = document.getElementById('searchContainer');
const innerLoader = document.querySelector('.inner-loading-screen');
const loadingScreen = document.querySelector('.loading-screen'); 


function showInnerLoader() { if (innerLoader) innerLoader.style.display = 'flex'; }
function hideInnerLoader() { if (innerLoader) innerLoader.style.display = 'none'; }
function showLoadingScreen() { if (loadingScreen) { loadingScreen.style.display = 'flex'; document.body.style.overflow = 'hidden'; } }
function hideLoadingScreen() { if (loadingScreen) { loadingScreen.style.display = 'none'; document.body.style.overflow = 'visible'; } }


function openSideNav() {
  sideNav.style.left = '0px';
  openCloseIcon.classList.remove('fa-align-justify');
  openCloseIcon.classList.add('fa-x');

  linksLi.forEach((li, i) => {
    li.style.transition = `top 0.35s ease ${i * 0.08}s, opacity 0.25s ${i * 0.08}s`;
    li.style.top = '0px';
    li.style.opacity = '1';
  });
}

function closeSideNav() {
  const navTab = sideNav.querySelector('.nav-tab');
  const boxWidth = navTab ? navTab.offsetWidth : 256;
  sideNav.style.left = `-${boxWidth}px`;
  openCloseIcon.classList.remove('fa-x');
  openCloseIcon.classList.add('fa-align-justify');


  linksLi.forEach(li => {
    li.style.transition = `top 0.25s ease`;
    li.style.top = '300px';
    li.style.opacity = '0';
  });
}


openCloseIcon.addEventListener('click', () => {
  const left = window.getComputedStyle(sideNav).left;
  if (left === '0px') closeSideNav();
  else openSideNav();
});


closeSideNav();


const API = {
  searchByName: (name='') => `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(name)}`,
  searchByLetter: (letter) => `https://www.themealdb.com/api/json/v1/1/search.php?f=${encodeURIComponent(letter)}`,
  categories: `https://www.themealdb.com/api/json/v1/1/categories.php`,
  filterByCategory: (c) => `https://www.themealdb.com/api/json/v1/1/filter.php?c=${encodeURIComponent(c)}`,
  listAreas: `https://www.themealdb.com/api/json/v1/1/list.php?a=list`,
  filterByArea: (a) => `https://www.themealdb.com/api/json/v1/1/filter.php?a=${encodeURIComponent(a)}`,
  listIngredients: `https://www.themealdb.com/api/json/v1/1/list.php?i=list`,
  filterByIngredient: (i) => `https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(i)}`,
  lookup: (id) => `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(id)}`,
};


function displayMeals(arr, count = 20) {
  if (!arr || !Array.isArray(arr) || arr.length === 0) {
    rowData.innerHTML = `<p class="text-center w-100">No results.</p>`;
    return;
  }
  const slice = arr.slice(0, count);
  let html = '';
  slice.forEach(m => {
    const thumb = m.strMealThumb || m.strCategoryThumb || '';
    const title = m.strMeal || m.strCategory || m.strIngredient || '';
    const mealID = m.idMeal;  
    const category = m.strCategory; 

    let onClickAction = '';
    if (mealID) onClickAction = `getMealDetails('${mealID}')`;
    else if (category) onClickAction = `getCategoryMeals('${category}')`;
    else onClickAction = '';

    html += `
      <div class="col-md-3">
        <div class="meal position-relative overflow-hidden rounded-2 cursor-pointer" ${onClickAction ? `onclick="${onClickAction}"` : ''}>
          <img class="w-100" src="${thumb}" alt="${title}">
          <div class="meal-layer position-absolute d-flex align-items-center text-black p-2">
            <h3>${title}</h3>
          </div>
        </div>
      </div>`;
});

  rowData.innerHTML = html;
}


async function getJson(url) {
  try {
    showInnerLoader();
    const res = await fetch(url);
    const json = await res.json();
    hideInnerLoader();
    return json;
  } catch (e) {
    hideInnerLoader();
    console.error(e);
    return null;
  }
}

async function loadInitial25() {
  showLoadingScreen();
  const data = await getJson(API.searchByName('')); 
  hideLoadingScreen();
  if (data && data.meals) {
    const first25 = data.meals.slice(0, 25);
    displayMeals(first25, 25);
  } else {
    rowData.innerHTML = `<p class="text-center w-100">No data on home.</p>`;
  }
}


window.addEventListener('DOMContentLoaded', () => {
  loadInitial25();
});


window.showSearchInputs = function() {
  searchContainer.innerHTML = `
    <div class="row py-4">
      <div class="col-md-6">
        <input id="searchByNameInput" onkeyup="searchByName(this.value)" class="form-control bg-transparent text-white" type="text" placeholder="Search By Name">
      </div>
      <div class="col-md-6">
        <input id="searchByLetterInput" onkeyup="searchByFLetter(this.value)" maxlength="1" class="form-control bg-transparent text-white" type="text" placeholder="Search By First Letter">
      </div>
    </div>
  `;
  
  rowData.innerHTML = '';
};

window.getCategories = async function() {
  searchContainer.innerHTML = '';
  const data = await getJson(API.categories);
  if (!data || !data.categories) { rowData.innerHTML = `<p>No categories.</p>`; return; }
  displayMeals(data.categories, 20);
};

window.getArea = async function() {
  searchContainer.innerHTML = '';
  const data = await getJson(API.listAreas);
  if (!data || !data.meals) { rowData.innerHTML = `<p>No areas.</p>`; return; }
  const html = data.meals.slice(0,40).map(a => `
    <div class="col-md-3">
      <div class="rounded-2 text-center cursor-pointer area-card" onclick="getAreaMeals('${a.strArea}')">
        <i class="fa-solid fa-house-laptop fa-4x"></i>
        <h3>${a.strArea}</h3>
      </div>
    </div>`).join('');
  rowData.innerHTML = html;
};

window.getIngredients = async function() {
  searchContainer.innerHTML = '';
  const data = await getJson(API.listIngredients);
  if (!data || !data.meals) { rowData.innerHTML = `<p>No ingredients.</p>`; return; }
  const html = data.meals.slice(0,50).map(i => `
    <div class="col-md-3">
      <div class="rounded-2 text-center cursor-pointer ingredient-card" onclick="getIngredientsMeals('${i.strIngredient}')">
        <i class="fa-solid fa-drumstick-bite fa-4x"></i>
        <h3>${i.strIngredient}</h3>
      </div>
    </div>`).join('');
  rowData.innerHTML = html;
};

window.showContacts = function() {
  searchContainer.innerHTML = '';
  rowData.innerHTML = `
    <div class="contact min-vh-100 d-flex justify-content-center align-items-center">
      <div class="container w-75 text-center">
        <div class="row g-4">
          <div class="col-md-6"><input id="nameInput" onkeyup="inputsValidation()" type="text" class="form-control" placeholder="Enter Your Name"><div id="nameAlert" class="alert alert-danger w-100 mt-2 d-none">Special characters and numbers not allowed</div></div>
          <div class="col-md-6"><input id="emailInput" onkeyup="inputsValidation()" type="email" class="form-control" placeholder="Enter Your Email"><div id="emailAlert" class="alert alert-danger w-100 mt-2 d-none">Email not valid</div></div>
          <div class="col-md-6"><input id="phoneInput" onkeyup="inputsValidation()" type="text" class="form-control" placeholder="Enter Your Phone"><div id="phoneAlert" class="alert alert-danger w-100 mt-2 d-none">Enter valid Phone Number</div></div>
          <div class="col-md-6"><input id="ageInput" onkeyup="inputsValidation()" type="number" class="form-control" placeholder="Enter Your Age"><div id="ageAlert" class="alert alert-danger w-100 mt-2 d-none">Enter valid age</div></div>
          <div class="col-md-6"><input id="passwordInput" onkeyup="inputsValidation()" type="password" class="form-control" placeholder="Enter Your Password"><div id="passwordAlert" class="alert alert-danger w-100 mt-2 d-none">Password not valid</div></div>
          <div class="col-md-6"><input id="repasswordInput" onkeyup="inputsValidation()" type="password" class="form-control" placeholder="Repassword"><div id="repasswordAlert" class="alert alert-danger w-100 mt-2 d-none">Repassword not match</div></div>
        </div>
        <button id="submitBtn" disabled class="btn btn-outline-danger px-2 mt-3">Submit</button>
      </div>
    </div>
  `;
};


window.searchByName = async function(term) {
  
  if (!term) { loadInitial25(); return; }
  const data = await getJson(API.searchByName(term));
  displayMeals(data && data.meals ? data.meals : []);
};

window.searchByFLetter = async function(term) {
  if (!term) { loadInitial25(); return; }
  const letter = term[0] || 'a';
  const data = await getJson(API.searchByLetter(letter));
  displayMeals(data && data.meals ? data.meals : []);
};


window.getCategoryMeals = async function(category) {
  const data = await getJson(API.filterByCategory(category));
  displayMeals(data && data.meals ? data.meals : [], 20);
};


window.getAreaMeals = async function(area) {
  const data = await getJson(API.filterByArea(area));
  displayMeals(data && data.meals ? data.meals : [], 20);
};


window.getIngredientsMeals = async function(ingredient) {
  const data = await getJson(API.filterByIngredient(ingredient));
  displayMeals(data && data.meals ? data.meals : [], 20);
};


window.getMealDetails = async function(mealID) {
  if (!mealID) return;
  closeSideNav();
  searchContainer.innerHTML = '';
  const data = await getJson(API.lookup(mealID));
  if (!data || !data.meals) return;
  const meal = data.meals[0];

  
  let ingredientsHTML = '';
  for (let i=1;i<=20;i++){
    const ingr = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`] || '';
    if (ingr && ingr.trim() !== '') ingredientsHTML += `<li class="alert alert-info m-2 p-1">${measure} ${ingr}</li>`;
  }

  const tags = meal.strTags ? meal.strTags.split(',').map(t=>`<li class="alert alert-danger m-2 p-1">${t}</li>`).join('') : '';

  rowData.innerHTML = `
    <div class="col-md-4">
      <img class="w-100 rounded-3" src="${meal.strMealThumb}" alt="${meal.strMeal}">
      <h2>${meal.strMeal}</h2>
    </div>
    <div class="col-md-8">
      <h2>Instructions</h2>
      <p>${meal.strInstructions}</p>
      <h3><span class="fw-bolder">Area : </span>${meal.strArea}</h3>
      <h3><span class="fw-bolder">Category : </span>${meal.strCategory}</h3>
      <h3>Recipes :</h3>
      <ul class="list-unstyled d-flex g-3 flex-wrap">${ingredientsHTML}</ul>
      <h3>Tags :</h3>
      <ul class="list-unstyled d-flex g-3 flex-wrap">${tags}</ul>
      <a target="_blank" href="${meal.strSource || '#'}" class="btn btn-success">Source</a>
      <a target="_blank" href="${meal.strYoutube || '#'}" class="btn btn-danger">Youtube</a>
  </div>
  `;
};


function nameValidation() { return (/^[a-zA-Z ]+$/.test(document.getElementById("nameInput").value)); }
function emailValidation() { return (/^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(document.getElementById("emailInput").value)); }
function phoneValidation() { return (/^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(document.getElementById("phoneInput").value)); }
function ageValidation() { return (/^(0?[1-9]|[1-9][0-9]|1[0-9][0-9]|200)$/.test(document.getElementById("ageInput").value)); }
function passwordValidation() { return (/^(?=.*\d)(?=.*[a-z])[0-9a-zA-Z]{8,}$/.test(document.getElementById("passwordInput").value)); }
function repasswordValidation() { return document.getElementById("repasswordInput").value === document.getElementById("passwordInput").value; }

let nameTouched=false, emailTouched=false, phoneTouched=false, ageTouched=false, passTouched=false, repassTouched=false;

window.inputsValidation = function() {
  if (nameTouched) document.getElementById("nameAlert").classList.toggle('d-none', nameValidation());
  if (emailTouched) document.getElementById("emailAlert").classList.toggle('d-none', emailValidation());
  if (phoneTouched) document.getElementById("phoneAlert").classList.toggle('d-none', phoneValidation());
  if (ageTouched) document.getElementById("ageAlert").classList.toggle('d-none', ageValidation());
  if (passTouched) document.getElementById("passwordAlert").classList.toggle('d-none', passwordValidation());
  if (repassTouched) document.getElementById("repasswordAlert").classList.toggle('d-none', repasswordValidation());

  const allValid = nameValidation() && emailValidation() && phoneValidation() && ageValidation() && passwordValidation() && repasswordValidation();
  const submit = document.getElementById("submitBtn");
  if (submit) submit.disabled = !allValid;
};


document.addEventListener('focusin', (e) => {
  if (e.target && e.target.id === 'nameInput') nameTouched = true;
  if (e.target && e.target.id === 'emailInput') emailTouched = true;
  if (e.target && e.target.id === 'phoneInput') phoneTouched = true;
  if (e.target && e.target.id === 'ageInput') ageTouched = true;
  if (e.target && e.target.id === 'passwordInput') passTouched = true;
  if (e.target && e.target.id === 'repasswordInput') repassTouched = true;
});

window.closeSideNav = closeSideNav;
