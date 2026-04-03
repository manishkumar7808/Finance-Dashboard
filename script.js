// NAVIGATION
function showPage(id){
  document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

// DATA
let transactions = JSON.parse(localStorage.getItem("data")) || [];
let filtered = [...transactions];
let editId=null;
let lineChart, pieChart;

// ADD
function addTransaction(){
  let desc = document.getElementById("desc").value;
  let amount = +document.getElementById("amount").value;
  let type = document.getElementById("type").value;
  let category = document.getElementById("category").value;

  if(!desc || !amount) return alert("Fill all fields");

  transactions.push({
    id:Date.now(),
    desc,
    amount,
    type,
    category,
    date:new Date()
  });

  localStorage.setItem("data",JSON.stringify(transactions));
  filtered=[...transactions];
  render();
}

// FILTER
function filterData(type){
  let now=new Date();

  filtered=transactions.filter(t=>{
    let d=new Date(t.date);

    if(type==="today") return d.toDateString()===now.toDateString();

    if(type==="week"){
      let w=new Date();
      w.setDate(now.getDate()-7);
      return d>=w;
    }

    if(type==="month") return d.getMonth()===now.getMonth();

    return true;
  });

  render();
}

// DELETE
function deleteTx(id){
  transactions=transactions.filter(t=>t.id!==id);
  filtered=[...transactions];
  localStorage.setItem("data",JSON.stringify(transactions));
  render();
}

// RENDER
function render(){
  let list=document.getElementById("list");
  let search=document.getElementById("search").value.toLowerCase();
  list.innerHTML="";

  let income=0,expense=0;

  filtered
    .filter(t=>t.desc.toLowerCase().includes(search))
    .forEach(t=>{
      list.innerHTML+=`
        <tr>
          <td>${t.desc}</td>
          <td>${t.category}</td>
          <td>$${t.amount}</td>
          <td>${t.type}</td>
          <td>
            <button onclick="deleteTx(${t.id})">Delete</button>
          </td>
        </tr>
      `;

      if(t.type==="income") income+=t.amount;
      else expense+=t.amount;
    });

  document.getElementById("balance").innerText=income-expense;
  document.getElementById("income").innerText=income;
  document.getElementById("expense").innerText=expense;

  updateAnalytics(expense);
  updateCharts(income,expense);
}

// ANALYTICS
function updateAnalytics(expense){
  document.getElementById("totalTx").innerText=filtered.length;

  let max=Math.max(...filtered.map(t=>t.type==="expense"?t.amount:0));
  document.getElementById("maxExp").innerText=max||0;

  let avg=expense/(filtered.length||1);
  document.getElementById("avgExp").innerText=avg.toFixed(2);
}

// CHARTS
function updateCharts(income, expense){

  if(lineChart) lineChart.destroy();
  if(pieChart) pieChart.destroy();

  // ✅ CATEGORY PIE CHART
let cat = { Food: 0,
    Travel: 0,
    Bills: 0,
    Shopping: 0};
filtered.forEach(t=>{
  if(t.type==="expense"){
    cat[t.category]  =+ t.amount;
  }
});

let pieCtx = document.getElementById("pieChart").getContext("2d");

pieChart = new Chart(pieCtx,{  
  type:"doughnut",
  data:{
    labels:Object.keys(cat),
    datasets:[{
      data:Object.values(cat),
      backgroundColor:["#4cafef","#ff6384","#ffcd56","#00ffcc","#9966ff"]
    }]
  },
  options:{
    responsive:false,
    maintainAspectRatio:false,

    plugins:{
      tooltip:{ enabled:true }
    }
  }
});


// ✅ LAST 7 DAYS DYNAMIC LINE CHART
let last7 = [4000,0,6000,10000,0,0,0];
let labels = [];

for(let i=6;i>=0;i--){
  let d = new Date();
  d.setDate(d.getDate()-i);
  labels.push(d.toLocaleDateString("en-US",{weekday:"short"}));

  filtered.forEach(t=>{
    let td = new Date(t.date);
    if(td.toDateString()===d.toDateString() && t.type==="expense"){
      last7[6-i] += t.amount;
    }
  });
}

let lineCtx = document.getElementById("lineChart").getContext("2d");

// 🔥 Gradient
let gradient = lineCtx.createLinearGradient(0,0,0,300);
gradient.addColorStop(0,"rgba(0,255,204,0.5)");
gradient.addColorStop(1,"rgba(0,255,204,0)");

lineChart = new Chart(lineCtx,{
  type:"line",
  data:{
    labels: labels,
    datasets:[{
      data: last7,
      borderColor:"#00ffcc",
      backgroundColor: gradient,
      fill:true,
      tension:0.4,
      pointRadius:5,
      pointHoverRadius:7,
      pointBackgroundColor:"#00ffcc"
    }]
  },
  options:{
    responsive:false,
    maintainAspectRatio:false,

    // ✅ HOVER FIX
    interaction:{
      mode:'nearest',
      intersect:false
    },

    plugins:{
      legend:{display:false},
      tooltip:{
        enabled:true,
        backgroundColor:"#111",
        titleColor:"#fff",
        bodyColor:"#00ffcc"
      }
    },

    scales:{
      x:{ticks:{color:"#ccc"}},
      y:{ticks:{color:"#ccc"}}
    }
  }
});
}
let accounts = [
  { name: "Credit Card", balance: 2000 },
  { name: "Bank", balance: 5000 }
];

// Render Accounts
function renderAccounts() {
  const list = document.getElementById("accountList");
  const from = document.getElementById("fromAcc");
  const to = document.getElementById("toAcc");

  list.innerHTML = "";
  from.innerHTML = "";
  to.innerHTML = "";

  let total = 0;

  accounts.forEach((acc, index) => {
    total += acc.balance;

    list.innerHTML += `
      <div class="account">
        <div>💳 ${acc.name} - $${acc.balance}</div>
        <div class="actions">
          <button class="edit" onclick="editAccount(${index})">✏️</button>
          <button class="delete" onclick="deleteAccount(${index})">❌</button>
        </div>
      </div>
    `;

    from.innerHTML += `<option value="${index}">${acc.name}</option>`;
    to.innerHTML += `<option value="${index}">${acc.name}</option>`;
  });

  document.getElementById("totalBalance").innerText = total;
}

// Add Account
function addAccount() {
  const name = document.getElementById("accName").value;
  const balance = Number(document.getElementById("accBalance").value);

  if (!name || balance <= 0) {
    alert("Enter valid data");
    return;
  }

  accounts.push({ name, balance });
  renderAccounts();

  document.getElementById("accName").value = "";
  document.getElementById("accBalance").value = "";
}

// Delete Account
function deleteAccount(index) {
  if (confirm("Delete this account?")) {
    accounts.splice(index, 1);
    renderAccounts();
  }
}

// Edit Account
function editAccount(index) {
  let newName = prompt("Enter new name:", accounts[index].name);
  let newBalance = prompt("Enter new balance:", accounts[index].balance);

  if (newName && newBalance) {
    accounts[index].name = newName;
    accounts[index].balance = Number(newBalance);
    renderAccounts();
  }
}

// Transfer Money
function transferMoney() {
  let from = document.getElementById("fromAcc").value;
  let to = document.getElementById("toAcc").value;
  let amount = Number(document.getElementById("amount").value);

  if (from === to) {
    alert("Same account selected!");
    return;
  }

  if (amount <= 0) {
    alert("Enter valid amount");
    return;
  }

  if (accounts[from].balance < amount) {
    alert("Insufficient balance");
    return;
  }

  accounts[from].balance -= amount;
  accounts[to].balance += amount;

  renderAccounts();
}

// Initial Load
renderAccounts();

// EXPORT
function exportCSV(){
  let csv="Desc,Category,Amount,Type\n";
  transactions.forEach(t=>{
    csv+=`${t.desc},${t.category},${t.amount},${t.type}\n`;
  });

  let blob=new Blob([csv],{type:"text/csv"});
  let a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="finance.csv";
  a.click();
}
// Load saved settings
window.onload = function () {
  const dark = localStorage.getItem("darkMode");
  const theme = localStorage.getItem("theme");
  const currency = localStorage.getItem("currency");

  if (dark === "true") document.body.classList.add("dark");
  if (theme) document.documentElement.style.setProperty("--theme", theme);
  if (currency) window.currency = currency;
};

// Dark Mode
function toggleDark() {
  document.body.classList.toggle("dark");
  localStorage.setItem("darkMode", document.body.classList.contains("dark"));
}

// Theme Color
function changeTheme(color) {
  document.documentElement.style.setProperty("--theme", color);
  localStorage.setItem("theme", color);
}

// Currency
let currency = "$";
function changeCurrency(cur) {
  currency = cur;
  localStorage.setItem("currency", cur);
  alert("Currency Updated!");
}

// Notifications
function toggleNotification(state) {
  localStorage.setItem("notifications", state);
  alert(state ? "Notifications ON" : "Notifications OFF");
}

// Layout Toggle
function toggleLayout() {
  document.body.classList.toggle("compact");
}

// Reset Data
function resetData() {
  if (confirm("Reset all data?")) {
    localStorage.clear();
    location.reload();
  }
}

// INIT
render();