// ============================================================
// Project 7: URL Parameters and a Rich Disclosure Page
// Builds on the Project 6 dashboard (all of Projects 1-6):
//   Project 1  - console output of every record
//   Project 2  - HTML cards with click-to-expand details
//   Project 3  - writing new records into the arrays (Create)
//   Project 4  - deleting records by array index (Delete)
//   Project 5  - editing records in a popup modal (Update)
//   Project 6  - ONE popup per table handles both Add and Edit
//   Project 7  - each card gets a thumbnail and a "View details" link.
//                The link embeds the record's data as URL parameters
//                (URLSearchParams), and discloseItem.html reads them
//                back to show a full detail page. Follows app7.js.
// ============================================================

// --------------------------------------------------------
// INITIAL DATA (customers now include an imageUrl, like app7.js)
// --------------------------------------------------------
const rawCustomerData = `
[
  { "customerId": "CUST-001", "firstName": "Alice", "lastName": "Smith",
    "email": "alice.smith@example.com", "phone": "555-0101",
    "address": "123 Maple St", "city": "Springfield", "state": "IL",
    "zipCode": "62701", "status": "Active",
    "imageUrl": "https://i.pravatar.cc/150?img=1" },
  { "customerId": "CUST-002", "firstName": "Bob", "lastName": "Johnson",
    "email": "bob.j@example.com", "phone": "555-0102",
    "address": "456 Oak Ave", "city": "Metropolis", "state": "NY",
    "zipCode": "10001", "status": "Inactive",
    "imageUrl": "https://i.pravatar.cc/150?img=11" },
  { "customerId": "CUST-003", "firstName": "Carol", "lastName": "Williams",
    "email": "carol.w@example.com", "phone": "555-0103",
    "address": "789 Pine Rd", "city": "Gotham", "state": "NJ",
    "zipCode": "07001", "status": "Active",
    "imageUrl": "https://i.pravatar.cc/150?img=5" },
  { "customerId": "CUST-004", "firstName": "David", "lastName": "Brown",
    "email": "dbrown@example.com", "phone": "555-0104",
    "address": "321 Elm St", "city": "Star City", "state": "CA",
    "zipCode": "90210", "status": "Active",
    "imageUrl": "https://i.pravatar.cc/150?img=12" },
  { "customerId": "CUST-005", "firstName": "Eve", "lastName": "Davis",
    "email": "eve.davis@example.com", "phone": "555-0105",
    "address": "654 Birch Blvd", "city": "Central City", "state": "OH",
    "zipCode": "43215", "status": "Pending",
    "imageUrl": "https://i.pravatar.cc/150?img=9" }
]
`;

const rawProductData = `
[
  { "productId": "PROD-001", "name": "Wireless Mouse", "category": "Electronics",
    "price": 24.99, "quantityInStock": 150, "supplier": "TechGear Inc." },
  { "productId": "PROD-002", "name": "Mechanical Keyboard", "category": "Electronics",
    "price": 79.99, "quantityInStock": 85, "supplier": "TechGear Inc." },
  { "productId": "PROD-003", "name": "Standing Desk", "category": "Furniture",
    "price": 349.00, "quantityInStock": 20, "supplier": "OfficeWorks Ltd." },
  { "productId": "PROD-004", "name": "Ergonomic Chair", "category": "Furniture",
    "price": 219.50, "quantityInStock": 35, "supplier": "OfficeWorks Ltd." },
  { "productId": "PROD-005", "name": "27-inch Monitor", "category": "Electronics",
    "price": 189.99, "quantityInStock": 60, "supplier": "ViewTech Displays" }
]
`;

const rawOfficeData = `
[
  { "officeId": "OFC-001", "officeName": "Headquarters", "city": "Chicago",
    "state": "IL", "employeeCount": 240, "isHeadquarters": true },
  { "officeId": "OFC-002", "officeName": "West Coast Branch", "city": "San Diego",
    "state": "CA", "employeeCount": 95, "isHeadquarters": false },
  { "officeId": "OFC-003", "officeName": "East Coast Branch", "city": "Boston",
    "state": "MA", "employeeCount": 110, "isHeadquarters": false },
  { "officeId": "OFC-004", "officeName": "Southern Regional Office", "city": "Austin",
    "state": "TX", "employeeCount": 60, "isHeadquarters": false }
]
`;

// Parse into global arrays. 'const' still works because we push
// to the arrays; we never reassign the variables themselves.
const customers = JSON.parse(rawCustomerData);
const products = JSON.parse(rawProductData);
const offices = JSON.parse(rawOfficeData);

// Grab the HTML containers
const customerContainer = document.getElementById('customer-container');
const productContainer = document.getElementById('product-container');
const officeContainer = document.getElementById('office-container');
const summaryDiv = document.getElementById('summary');

// Global variables that track what each popup is doing:
// an index number = editing that item, null = adding a new item
let currentCustomerEditIndex = null;
let currentProductEditIndex = null;
let currentOfficeEditIndex = null;

// Builds 1-2 letter initials ("Wireless Mouse" -> "WM") for records
// that have no photo, so every card still gets a thumbnail
function getInitials(text) {
  const words = text.split(' ');
  let initials = '';
  for (const word of words) {
    if (initials.length < 2 && word.length > 0) {
      initials += word[0].toUpperCase();
    }
  }
  return initials;
}

// Clicking a card toggles "expanded", which reveals .extra-details
// (the click-to-expand interaction carried over from Project 2)
function handleCardClick(event) {
  event.currentTarget.classList.toggle('expanded');
}

// ============================================================
// 1. RENDER FUNCTIONS (READ from the arrays)
// Each one clears its container first so re-rendering
// never prints duplicates, then loops over the current array.
// ============================================================

function renderCustomers() {
  customerContainer.innerHTML = '';
  console.log("=== CUSTOMER DATA REPORT ===");

  // Keep track of the index so the delete button knows WHICH item to remove
  let currentIndex = 0;

  for (const customer of customers) {
    const id = customer.customerId;
    const fullName = `${customer.firstName} ${customer.lastName}`;
    const email = customer.email;
    const phone = customer.phone;
    const address = `${customer.address}, ${customer.city}, ${customer.state} ${customer.zipCode}`;
    const status = customer.status;

    // Console output
    console.log(`Customer ID: ${id} | Name: ${fullName} | Status: ${status}`);

    // HTML output
    const cardDiv = document.createElement('div');
    cardDiv.className = 'customer-card';
    const statusClass = `status-${status.toLowerCase()}`;

    // Thumbnail: the customer's photo, or their initials if there's no imageUrl
    let thumbnail = `<div class="thumb thumb-initials">${getInitials(fullName)}</div>`;
    if (customer.imageUrl) {
      thumbnail = `<img class="thumb" src="${customer.imageUrl}" alt="${fullName}">`;
    }

    // --- PROJECT 7: build URL parameters from the JS object ---
    // URLSearchParams turns every key/value in the object into
    // key=value pairs and encodes special characters (spaces, @, etc.)
    const queryParams = new URLSearchParams(customer);
    queryParams.append('type', 'customer'); // tells the disclosure page which layout to use
    const disclosureLink = `discloseItem.html?${queryParams.toString()}`;

    cardDiv.innerHTML = `
      ${thumbnail}
      <div class="card-body">
      <h4>${fullName} <span>(#${id})</span></h4>
      <div class="action-buttons">
        <button class="edit-btn" onclick="openCustomerModal(event, ${currentIndex})">Edit</button>
        <button class="delete-btn" onclick="deleteCustomer(event, ${currentIndex})">Delete</button>
      </div>
      <p><strong>Email:</strong> ${email}</p>
      <span class="status ${statusClass}">${status}</span>
      <div class="extra-details">
        <strong>Phone:</strong> ${phone}<br>
        <strong>Address:</strong> ${address}
      </div>
      <!-- Navigates to the disclosure page; stopPropagation keeps the card from expanding -->
      <a class="details-link" href="${disclosureLink}" onclick="event.stopPropagation()">View details →</a>
      </div>
    `;

    cardDiv.addEventListener('click', handleCardClick);
    customerContainer.appendChild(cardDiv);

    // Increment our manual counter for the next loop iteration
    currentIndex++;
  }

  console.log(`Total Customers: ${customers.length}\n`);
}

function renderProducts() {
  productContainer.innerHTML = '';
  console.log("=== PRODUCT DATA REPORT ===");

  // Keep track of the index so the delete button knows WHICH item to remove
  let currentIndex = 0;

  for (const product of products) {
    const id = product.productId;
    const name = product.name;
    const category = product.category;
    const price = product.price.toFixed(2);
    const stock = product.quantityInStock;
    const supplier = product.supplier;

    console.log(`Product ID: ${id} | Name: ${name} | Price: $${price}`);

    const cardDiv = document.createElement('div');
    cardDiv.className = 'product-card';

    // Products have no photo, so the thumbnail shows initials
    const thumbnail = `<div class="thumb thumb-initials">${getInitials(name)}</div>`;

    // --- PROJECT 7: build URL parameters from the JS object ---
    const queryParams = new URLSearchParams(product);
    queryParams.append('type', 'product');
    const disclosureLink = `discloseItem.html?${queryParams.toString()}`;

    cardDiv.innerHTML = `
      ${thumbnail}
      <div class="card-body">
      <h4>${name} <span>(#${id})</span></h4>
      <div class="action-buttons">
        <button class="edit-btn" onclick="openProductModal(event, ${currentIndex})">Edit</button>
        <button class="delete-btn" onclick="deleteProduct(event, ${currentIndex})">Delete</button>
      </div>
      <p><strong>Category:</strong> ${category}</p>
      <p><strong>Price:</strong> $${price}</p>
      <div class="extra-details">
        <strong>In stock:</strong> ${stock} units<br>
        <strong>Supplier:</strong> ${supplier}
      </div>
      <a class="details-link" href="${disclosureLink}" onclick="event.stopPropagation()">View details →</a>
      </div>
    `;

    cardDiv.addEventListener('click', handleCardClick);
    productContainer.appendChild(cardDiv);

    // Increment our manual counter for the next loop iteration
    currentIndex++;
  }

  console.log(`Total Products: ${products.length}\n`);
}

function renderOffices() {
  officeContainer.innerHTML = '';
  console.log("=== OFFICE DATA REPORT ===");

  // Keep track of the index so the delete button knows WHICH item to remove
  let currentIndex = 0;

  for (const office of offices) {
    const id = office.officeId;
    const name = office.officeName;
    const location = `${office.city}, ${office.state}`;
    const employees = office.employeeCount;
    const hqFlag = office.isHeadquarters ? "Yes" : "No";

    console.log(`Office ID: ${id} | Name: ${name} | Location: ${location}`);

    const cardDiv = document.createElement('div');
    cardDiv.className = 'office-card';

    const thumbnail = `<div class="thumb thumb-initials">${getInitials(name)}</div>`;

    // --- PROJECT 7: build URL parameters from the JS object ---
    const queryParams = new URLSearchParams(office);
    queryParams.append('type', 'office');
    const disclosureLink = `discloseItem.html?${queryParams.toString()}`;

    cardDiv.innerHTML = `
      ${thumbnail}
      <div class="card-body">
      <h4>${name} <span>(#${id})</span></h4>
      <div class="action-buttons">
        <button class="edit-btn" onclick="openOfficeModal(event, ${currentIndex})">Edit</button>
        <button class="delete-btn" onclick="deleteOffice(event, ${currentIndex})">Delete</button>
      </div>
      <p><strong>Location:</strong> ${location}</p>
      <p><strong>Headquarters:</strong> ${hqFlag}</p>
      <div class="extra-details">
        <strong>Employees:</strong> ${employees}
      </div>
      <a class="details-link" href="${disclosureLink}" onclick="event.stopPropagation()">View details →</a>
      </div>
    `;

    cardDiv.addEventListener('click', handleCardClick);
    officeContainer.appendChild(cardDiv);

    // Increment our manual counter for the next loop iteration
    currentIndex++;
  }

  console.log(`Total Offices: ${offices.length}\n`);
}

function renderSummary() {
  const total = customers.length + products.length + offices.length;
  summaryDiv.textContent =
    `Customers: ${customers.length} | Products: ${products.length} | ` +
    `Offices: ${offices.length} | Total Records: ${total}`;
}

// ============================================================
// 2. INITIAL RENDER (runs once when the page loads)
// ============================================================
renderCustomers();
renderProducts();
renderOffices();
renderSummary();


// ============================================================
// 3. DELETE FUNCTIONS (REMOVE from the arrays)
// Each receives the index of the card the user clicked.
// event.stopPropagation() stops the click from also reaching
// the card underneath and triggering click-to-expand.
// ============================================================

// --- DELETE CUSTOMER ---
function deleteCustomer(event, indexToRemove) {
  event.stopPropagation();

  // Save the name before removing it so we can log it
  const removed = customers[indexToRemove];

  // Array.splice() removes items from an array.
  // It takes two arguments: the index to start at, and how many items to remove.
  customers.splice(indexToRemove, 1);

  // Re-generate the divs on the screen based on the updated array
  renderCustomers();
  renderSummary();

  console.log("Deleted " + removed.customerId + " at index " + indexToRemove +
              "! Total array length is now: " + customers.length);
}

// --- DELETE PRODUCT ---
function deleteProduct(event, indexToRemove) {
  event.stopPropagation();

  const removed = products[indexToRemove];

  products.splice(indexToRemove, 1);

  renderProducts();
  renderSummary();

  console.log("Deleted " + removed.productId + " at index " + indexToRemove +
              "! Total array length is now: " + products.length);
}

// --- DELETE OFFICE ---
function deleteOffice(event, indexToRemove) {
  event.stopPropagation();

  const removed = offices[indexToRemove];

  offices.splice(indexToRemove, 1);

  renderOffices();
  renderSummary();

  console.log("Deleted " + removed.officeId + " at index " + indexToRemove +
              "! Total array length is now: " + offices.length);
}


// ============================================================
// 4. UNIFIED MODAL LOGIC (CREATE & UPDATE)
// Each table has one popup that works in two modes:
//   open...Modal(event)        -> Add mode (empty form)
//   open...Modal(event, index) -> Edit mode (pre-filled form)
// ============================================================

// ---------------- CUSTOMERS ----------------

// A. Open the popup. If an index is passed it's an Edit; if not, it's an Add.
function openCustomerModal(event, index = null) {
  event.stopPropagation(); // don't also trigger click-to-expand

  currentCustomerEditIndex = index;
  const modalTitle = document.getElementById('customerModalTitle');
  document.getElementById('formCustMessage').textContent = '';

  if (index !== null) {
    // EDIT MODE: populate the fields with the existing data
    modalTitle.innerText = 'Edit customer';
    const customer = customers[index];

    document.getElementById('formCustId').value = customer.customerId;
    document.getElementById('formCustFirstName').value = customer.firstName;
    document.getElementById('formCustLastName').value = customer.lastName;
    document.getElementById('formCustEmail').value = customer.email;
    document.getElementById('formCustPhone').value = customer.phone;
    document.getElementById('formCustAddress').value = customer.address;
    document.getElementById('formCustCity').value = customer.city;
    document.getElementById('formCustState').value = customer.state;
    document.getElementById('formCustZip').value = customer.zipCode;
    document.getElementById('formCustStatus').value = customer.status;
    document.getElementById('formCustImage').value = customer.imageUrl || '';
  } else {
    // ADD MODE: clear all fields for a fresh entry
    modalTitle.innerText = 'Add new customer';

    document.querySelectorAll('#customerModal input').forEach(input => input.value = '');
    document.getElementById('formCustStatus').value = 'Active'; // default
    // Provide a random default avatar (same idea as app7.js)
    document.getElementById('formCustImage').value = `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70) + 1}`;
  }

  // Show the popup
  document.getElementById('customerModal').style.display = 'flex';
}

// B. Save: one function handles both Create and Update
function saveCustomer() {
  // Build the object from the form fields
  const formData = {
    customerId: document.getElementById('formCustId').value,
    firstName: document.getElementById('formCustFirstName').value,
    lastName: document.getElementById('formCustLastName').value,
    email: document.getElementById('formCustEmail').value,
    phone: document.getElementById('formCustPhone').value,
    address: document.getElementById('formCustAddress').value,
    city: document.getElementById('formCustCity').value,
    state: document.getElementById('formCustState').value,
    zipCode: document.getElementById('formCustZip').value,
    status: document.getElementById('formCustStatus').value,
    imageUrl: document.getElementById('formCustImage').value
  };

  // Make sure the required boxes are filled in
  if (formData.customerId === '' || formData.firstName === '' || formData.lastName === '') {
    document.getElementById('formCustMessage').textContent = 'Enter a customer ID, first name, and last name.';
    document.getElementById('formCustMessage').className = 'form-message error';
    return;
  }

  // Make sure the ID doesn't belong to a DIFFERENT customer
  // (when editing, skip the item's own position in the array)
  let checkIndex = 0;
  for (const customer of customers) {
    if (checkIndex !== currentCustomerEditIndex && customer.customerId === formData.customerId) {
      document.getElementById('formCustMessage').textContent = `${formData.customerId} already exists. Use a different ID.`;
      document.getElementById('formCustMessage').className = 'form-message error';
      return;
    }
    checkIndex++;
  }

  if (currentCustomerEditIndex !== null) {
    // UPDATE: overwrite the existing array element
    customers[currentCustomerEditIndex] = formData;
    console.log("Customer updated at index " + currentCustomerEditIndex);
  } else {
    // CREATE: push the new element to the end of the array
    customers.push(formData);
    console.log("Customer added! Total array length is now: " + customers.length);
  }

  // Cleanup: close the popup and refresh the UI
  closeCustomerModal();
  renderCustomers();
  renderSummary();
}

// C. Close the popup without saving (Cancel)
function closeCustomerModal() {
  document.getElementById('customerModal').style.display = 'none';
  currentCustomerEditIndex = null;
}

// ---------------- PRODUCTS ----------------

// A. Open the popup. If an index is passed it's an Edit; if not, it's an Add.
function openProductModal(event, index = null) {
  event.stopPropagation(); // don't also trigger click-to-expand

  currentProductEditIndex = index;
  const modalTitle = document.getElementById('productModalTitle');
  document.getElementById('formProdMessage').textContent = '';

  if (index !== null) {
    // EDIT MODE: populate the fields with the existing data
    modalTitle.innerText = 'Edit product';
    const product = products[index];

    document.getElementById('formProdId').value = product.productId;
    document.getElementById('formProdName').value = product.name;
    document.getElementById('formProdCategory').value = product.category;
    document.getElementById('formProdPrice').value = product.price;
    document.getElementById('formProdStock').value = product.quantityInStock;
    document.getElementById('formProdSupplier').value = product.supplier;
  } else {
    // ADD MODE: clear all fields for a fresh entry
    modalTitle.innerText = 'Add new product';

    document.querySelectorAll('#productModal input').forEach(input => input.value = '');
    document.getElementById('formProdCategory').value = 'Electronics'; // default
  }

  // Show the popup
  document.getElementById('productModal').style.display = 'flex';
}

// B. Save: one function handles both Create and Update
function saveProduct() {
  // Build the object from the form fields
  const formData = {
    productId: document.getElementById('formProdId').value,
    name: document.getElementById('formProdName').value,
    category: document.getElementById('formProdCategory').value,
    price: parseFloat(document.getElementById('formProdPrice').value),
    quantityInStock: parseInt(document.getElementById('formProdStock').value),
    supplier: document.getElementById('formProdSupplier').value
  };

  // Make sure the required boxes are filled in
  if (formData.productId === '' || formData.name === '') {
    document.getElementById('formProdMessage').textContent = 'Enter a product ID and name.';
    document.getElementById('formProdMessage').className = 'form-message error';
    return;
  }

  // Make sure the number fields are real numbers
  if (isNaN(formData.price) || isNaN(formData.quantityInStock)) {
    document.getElementById('formProdMessage').textContent = 'Enter a number for price and quantity in stock.';
    document.getElementById('formProdMessage').className = 'form-message error';
    return;
  }

  // Make sure the ID doesn't belong to a DIFFERENT product
  // (when editing, skip the item's own position in the array)
  let checkIndex = 0;
  for (const product of products) {
    if (checkIndex !== currentProductEditIndex && product.productId === formData.productId) {
      document.getElementById('formProdMessage').textContent = `${formData.productId} already exists. Use a different ID.`;
      document.getElementById('formProdMessage').className = 'form-message error';
      return;
    }
    checkIndex++;
  }

  if (currentProductEditIndex !== null) {
    // UPDATE: overwrite the existing array element
    products[currentProductEditIndex] = formData;
    console.log("Product updated at index " + currentProductEditIndex);
  } else {
    // CREATE: push the new element to the end of the array
    products.push(formData);
    console.log("Product added! Total array length is now: " + products.length);
  }

  // Cleanup: close the popup and refresh the UI
  closeProductModal();
  renderProducts();
  renderSummary();
}

// C. Close the popup without saving (Cancel)
function closeProductModal() {
  document.getElementById('productModal').style.display = 'none';
  currentProductEditIndex = null;
}

// ---------------- OFFICES ----------------

// A. Open the popup. If an index is passed it's an Edit; if not, it's an Add.
function openOfficeModal(event, index = null) {
  event.stopPropagation(); // don't also trigger click-to-expand

  currentOfficeEditIndex = index;
  const modalTitle = document.getElementById('officeModalTitle');
  document.getElementById('formOfficeMessage').textContent = '';

  if (index !== null) {
    // EDIT MODE: populate the fields with the existing data
    modalTitle.innerText = 'Edit office';
    const office = offices[index];

    document.getElementById('formOfficeId').value = office.officeId;
    document.getElementById('formOfficeName').value = office.officeName;
    document.getElementById('formOfficeCity').value = office.city;
    document.getElementById('formOfficeState').value = office.state;
    document.getElementById('formOfficeEmployees').value = office.employeeCount;
    document.getElementById('formOfficeHq').checked = office.isHeadquarters;
  } else {
    // ADD MODE: clear all fields for a fresh entry
    modalTitle.innerText = 'Add new office';

    document.querySelectorAll('#officeModal input').forEach(input => input.value = '');
    document.getElementById('formOfficeHq').checked = false; // checkbox uses .checked
  }

  // Show the popup
  document.getElementById('officeModal').style.display = 'flex';
}

// B. Save: one function handles both Create and Update
function saveOffice() {
  // Build the object from the form fields
  const formData = {
    officeId: document.getElementById('formOfficeId').value,
    officeName: document.getElementById('formOfficeName').value,
    city: document.getElementById('formOfficeCity').value,
    state: document.getElementById('formOfficeState').value,
    employeeCount: parseInt(document.getElementById('formOfficeEmployees').value),
    isHeadquarters: document.getElementById('formOfficeHq').checked
  };

  // Make sure the required boxes are filled in
  if (formData.officeId === '' || formData.officeName === '') {
    document.getElementById('formOfficeMessage').textContent = 'Enter an office ID and office name.';
    document.getElementById('formOfficeMessage').className = 'form-message error';
    return;
  }

  // Make sure the number fields are real numbers
  if (isNaN(formData.employeeCount)) {
    document.getElementById('formOfficeMessage').textContent = 'Enter a number for employee count.';
    document.getElementById('formOfficeMessage').className = 'form-message error';
    return;
  }

  // Make sure the ID doesn't belong to a DIFFERENT office
  // (when editing, skip the item's own position in the array)
  let checkIndex = 0;
  for (const office of offices) {
    if (checkIndex !== currentOfficeEditIndex && office.officeId === formData.officeId) {
      document.getElementById('formOfficeMessage').textContent = `${formData.officeId} already exists. Use a different ID.`;
      document.getElementById('formOfficeMessage').className = 'form-message error';
      return;
    }
    checkIndex++;
  }

  if (currentOfficeEditIndex !== null) {
    // UPDATE: overwrite the existing array element
    offices[currentOfficeEditIndex] = formData;
    console.log("Office updated at index " + currentOfficeEditIndex);
  } else {
    // CREATE: push the new element to the end of the array
    offices.push(formData);
    console.log("Office added! Total array length is now: " + offices.length);
  }

  // Cleanup: close the popup and refresh the UI
  closeOfficeModal();
  renderOffices();
  renderSummary();
}

// C. Close the popup without saving (Cancel)
function closeOfficeModal() {
  document.getElementById('officeModal').style.display = 'none';
  currentOfficeEditIndex = null;
}
