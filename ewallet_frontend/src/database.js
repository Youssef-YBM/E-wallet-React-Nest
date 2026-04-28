// database.js
const database = {
  users: [
    {
      id: "1",
      name: "Ali",
      email: "Ali@example.com",
      password: "1232",
      wallet: {
        balance: 12457,
        currency: "MAD",
        cards: [
          { numcards: "124847", type: "visa", balance: 14712, expiry: "14-08-27", vcc: "147" },
          { numcards: "124237", type: "visa", balance: 14712, expiry: "19-08-12", vcc: "147" },
          { numcards: "124478", type: "mastercard", balance: 1470, expiry: "14-08-28", vcc: "257" },
        ],
        transactions: [
          { id: "1", type: "credit", amount: 140, date: "14-08-25", from: "Ahmed", to: "124847" },
          { id: "2", type: "debit", amount: 200, date: "13-08-25", from: "124847", to: "Amazon" },
          { id: "3", type: "credit", amount: 250, date: "12-08-25", from: "Ahmed", to: "124478" },
        ]
      }
    },
    {
      id: "2",
      name: "Fatima Zahra",
      email: "fatima.z@example.com",
      password: "fatima2024",
      wallet: {
        balance: 34500,
        currency: "MAD",
        cards: [
          { numcards: "567890", type: "visa", balance: 25000, expiry: "22-05-26", vcc: "321" },
          { numcards: "567891", type: "mastercard", balance: 15000, expiry: "18-11-25", vcc: "654" },
        ],
        transactions: [
          { id: "4", type: "credit", amount: 5000, date: "10-08-25", from: "Salary", to: "567890" },
          { id: "5", type: "debit", amount: 350, date: "09-08-25", from: "567890", to: "Marjane" },
          { id: "6", type: "debit", amount: 1200, date: "05-08-25", from: "567891", to: "ElectroShop" },
        ]
      }
    },
    {
      id: "3",
      name: "Youssef Errami",
      email: "youssef.errami@example.com",
      password: "youssef123",
      wallet: {
        balance: 8900,
        currency: "MAD",
        cards: [
          { numcards: "789012", type: "visa", balance: 4500, expiry: "30-09-26", vcc: "987" },
          { numcards: "789013", type: "mastercard", balance: 3200, expiry: "15-03-25", vcc: "876" },
          { numcards: "789014", type: "amex", balance: 5000, expiry: "20-12-27", vcc: "765" },
        ],
        transactions: [
          { id: "7", type: "credit", amount: 3000, date: "15-08-25", from: "Freelance", to: "789012" },
          { id: "8", type: "debit", amount: 450, date: "14-08-25", from: "789013", to: "Restaurant" },
          { id: "9", type: "debit", amount: 800, date: "12-08-25", from: "789014", to: "Carrefour" },
          { id: "10", type: "credit", amount: 200, date: "11-08-25", from: "Omar", to: "789012" },
        ]
      }
    }
  ]
};

// Sauvegarder dans sessionStorage
if (!sessionStorage.getItem("database")) {
  sessionStorage.setItem("database", JSON.stringify(database));
}

const findUserByMail = (mail, password) => {
  return database.users.find((u) => u.email === mail && u.password === password);
}

export default findUserByMail;
export { database };