const addBtn = document.getElementById("addBtn");
const salaryInput = document.getElementById("salary");
const incomeDisplay = document.getElementById("incomeAmt");
const salaryError = document.getElementById("salaryError");
const expenseForm = document.getElementById("expenseForm");
const expenseBtn = document.getElementById("expenseBtn")
const expenseFormError = document.getElementById("expenseFormError");
const clearBtn = document.getElementById("clearBtn");
const expenseList = document.getElementById("expenseList");

let isEditing = false;
let expenseEditId = null;

// function to retrieve complete data from local storage
function getBudgetData() {
  const data = localStorage.getItem("budgetData");

  return data
    ? JSON.parse(data)
    : {
      income: 0,
      expenses: [],
      deletedExpenses: []
    };
} 

// function to save complete data in the local storage
function saveBudgetData(data) {
  localStorage.setItem("budgetData", JSON.stringify(data))
}

// Save monthly salary in local storage
function saveIncome(amount) {
  const data = getBudgetData();
  data.income = amount;
  saveBudgetData(data);
}

// Retrieve the above save salary
function getIncome() {
  return getBudgetData().income;
}

// Display the salary to the user
function displayIncome() {
  const income = getIncome();
  incomeDisplay.textContent = income;
}

// Retrieve the expense from the local storage
function getExpenses() {
  return getBudgetData().expenses;
}

// save the expense to storage
function saveExpense(expensesArray) {
  const data = getBudgetData();
  data.expenses = expensesArray;
  saveBudgetData(data);
}

// Here is the temporary js array that store data and creation of every expense object
function addExpense(amount, category, description, date) {
  let expenses = getExpenses();

  if (isEditing) {
    expenses = expenses.map((expense) => {
      if (expense.id === expenseEditId) {
        return {
          ...expense,
          amount: parseFloat(amount),
          category: category,
          description: description,
          date: date
        };
      }
      return expense;
    });

    isEditing = false;
    expenseEditId = null;
    expenseBtn.textContent = "Add Expense";

  } else {
      const newExpense = {
      id: Date.now(),
      amount: parseFloat(amount),
      category: category,
      description: description,
      date: date
    };
    expenses.push(newExpense);
  }

  saveExpense(expenses); 
  displayExpense();
}

// Get the deleted expenses from local storage
function getDeletedExpenses() {
  return getBudgetData().deletedExpenses;
}

// save the deleted expenses in the local storage
function saveDeletedExpenses(deletedArray) {
  const data = getBudgetData();
  data.deletedExpenses = deletedArray;
  saveBudgetData(data);
}

// Now shift the expenses you want to delete to deletedExpenses
function moveToDeleted(expense) {
  const deletedExpenses = getDeletedExpenses();
  
  deletedExpenses.push(expense);
  saveDeletedExpenses(deletedExpenses);
  console.log("Expense Deleted: ", expense);
}

// Function to delete expense
function deleteExpense(expenseId) {
  let expenses = getExpenses();

  const expenseToDelete = expenses.find(expense => expense.id === expenseId);

  if(expenseToDelete) {
    moveToDeleted(expenseToDelete);
  }

  expenses = expenses.filter(expense => expense.id !== expenseId);
  saveExpense(expenses);
}

// Display all the expense which are created
function displayExpense() {
  const expenses = getExpenses();
  expenseList.innerHTML = "";

  expenses.forEach(element => {
    const li = document.createElement("li");
    li.className = "list-group-item";
    li.dataset.id = element.id

    li.innerHTML = `<div class="d-flex justify-content-between"><span>${element.description}</span><span>${element.amount}</span><div><button class="btn edit-btn text-primary sm fw-bold py-0">Edit</button><button class="btn delete-btn text-danger sm fw-bold float-end py-0">Delete</button></div></div>`;
    expenseList.append(li);
  });
}

// Function for updsating the existing expense
function updateExpense(expenseId) {
  let expenses = getExpenses();

  const expenseToEdit = expenses.find(expense => expense.id === expenseId);
  expenseForm.spentAmt.value = expenseToEdit.amount;
  expenseForm.category.value = expenseToEdit.category;
  expenseForm.description.value = expenseToEdit.description;
  expenseForm.date.value = expenseToEdit.date;
  isEditing = true;
  expenseEditId = expenseToEdit.id;
  expenseBtn.textContent = "Update Expense";
}

// added this because everytime I was loading the existing salary wasn't visible only the salary entered at that time was visible
document.addEventListener("DOMContentLoaded", () => {
  displayIncome();
  displayExpense();
});

addBtn.addEventListener("click", () => {
  salaryError.textContent = "";
  const salary = parseFloat(salaryInput.value);

  if (isNaN(salary)) {
    salaryError.textContent = "Please enter valid number";
    return;
  }

  if (salary <= 0) {
    salaryError.textContent = "Salary must be greater than 0";
    return;
  }

  saveIncome(salary);
  displayIncome();
  salaryInput.value = "";
  console.log("Salary Amount: ", salary);
})

// Getting the data from the user
expenseForm.addEventListener("submit", (f) => {
  f.preventDefault();

  const amount = expenseForm.spentAmt.value;
  const category = expenseForm.category.value;
  const description = expenseForm.description.value;
  const date = expenseForm.date.value;

  if (amount === "" || category === "" || description === "" || date === "") {
    expenseFormError.textContent = "All the fields are required. Please fill it.";
    return;
  } 

  if (parseFloat(amount) <= 0) {
    expenseFormError.textContent = "Amount must be greater than zero";
    return;
  }
  
  expenseFormError.textContent = "";
  
  addExpense(amount, category, description, date);
  
  expenseForm.reset();
  displayExpense();
  console.log("Expenses: ", getExpenses());
})



clearBtn.addEventListener("click", () => {
  const data = getBudgetData();

  const isConfirm = confirm("Are you sure you want to delete the data?");

  if (!isConfirm) return;

  if (data.expenses.length === 0) {
    return;
  }
    
  data.deletedExpenses.push(...data.expenses);

  data.expenses = [];

  saveBudgetData(data);
  displayExpense();
})

expenseList.addEventListener("click", (e) => {
  const li = e.target.closest("li");

  if(!li) return;

  const id = Number(li.dataset.id);

  if(e.target.classList.contains("delete-btn")) {
    deleteExpense(id);
    displayExpense();
  }

  if(e.target.classList.contains("edit-btn")) {
    updateExpense(id);
    displayExpense();
  }
})






