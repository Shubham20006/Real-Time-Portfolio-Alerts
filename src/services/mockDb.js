export const initDB = async () => {
  if (!localStorage.getItem('appDB')) {
    try {
      const initialState = {
        users: [],
        stocks: [
          { ticker: "RELIANCE", name: "Reliance Industries Ltd." },
          { ticker: "TCS", name: "Tata Consultancy Services Ltd." },
          { ticker: "HDFCBANK", name: "HDFC Bank Ltd." },
          { ticker: "INFY", name: "Infosys Ltd." },
          { ticker: "ITC", name: "ITC Ltd." },
          { ticker: "SBIN", name: "State Bank of India" }
        ],
        portfolios: {},
        alerts: []
      };
      localStorage.setItem('appDB', JSON.stringify(initialState));
    } catch (err) {
      console.error("Failed to init DB", err);
    }
  }
  
  const db = getDB();
  if(!db.stocks || db.stocks.length === 0) {
    db.stocks = [
        { ticker: "RELIANCE", name: "Reliance Industries Ltd." },
        { ticker: "TCS", name: "Tata Consultancy Services Ltd." },
        { ticker: "HDFCBANK", name: "HDFC Bank Ltd." },
        { ticker: "INFY", name: "Infosys Ltd." }
    ];
    saveDB(db);
  }
};

export const getDB = () => JSON.parse(localStorage.getItem('appDB') || '{"users":[],"stocks":[],"portfolios":{},"alerts":[]}');
export const saveDB = (db) => localStorage.setItem('appDB', JSON.stringify(db));

export const registerUser = async (userData) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const db = getDB();
      const exists = db.users.find(u => u.email === userData.email);
      if (exists) return reject(new Error("Email already registered in system."));
      
      const newUser = { 
        id: Date.now().toString(),
        email: userData.email,
        password: userData.password
      };
      db.users.push(newUser);
      saveDB(db);
      resolve({ id: newUser.id, email: newUser.email });
    }, 600);
  });
};

export const loginUser = async (email, password) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const db = getDB();
      const user = db.users.find(u => u.email === email && u.password === password);
      if (!user) return reject(new Error("Invalid email or password. Please try again."));
      resolve({ id: user.id, email: user.email, displayName: user.displayName, token: "mock_jwt_token_" + user.id });
    }, 500);
  });
};

export const getUserPortfolio = async (userId) => {
  return new Promise(resolve => {
    const db = getDB();
    resolve(db.portfolios[userId] || []);
  });
};

export const addOrUpdatePortfolioStock = async (userId, ticker, quantity, buyPrice) => {
  return new Promise(resolve => {
    const db = getDB();
    if (!db.portfolios[userId]) db.portfolios[userId] = [];
    
    const stockInfo = db.stocks.find(s => s.ticker === ticker);
    if (!stockInfo) throw new Error("Invalid stock ticker.");

    const existingIndex = db.portfolios[userId].findIndex(s => s.ticker === ticker);
    if (existingIndex > -1) {
      db.portfolios[userId][existingIndex] = {
        ...db.portfolios[userId][existingIndex],
        quantity: parseInt(quantity),
        buyPrice: parseFloat(buyPrice)
      };
    } else {
      db.portfolios[userId].push({
        ticker,
        name: stockInfo.name,
        quantity: parseInt(quantity),
        buyPrice: parseFloat(buyPrice),
        addedAt: Date.now()
      });
    }
    saveDB(db);
    resolve(db.portfolios[userId]);
  });
};

export const removePortfolioStock = async (userId, ticker) => {
  return new Promise(resolve => {
    const db = getDB();
    if (db.portfolios[userId]) {
      db.portfolios[userId] = db.portfolios[userId].filter(s => s.ticker !== ticker);
      saveDB(db);
    }
    resolve(db.portfolios[userId] || []);
  });
};

export const batchUploadPortfolio = async (userId, importedRows) => {
  return new Promise((resolve, reject) => {
    const db = getDB();
    if (!db.portfolios[userId]) db.portfolios[userId] = [];
    
    const errors = [];
    const validRows = [];

    importedRows.forEach((row, index) => {
      const stockIdentifier = row.ticker || row.Ticker || row.TICKER || row['Stock Name'] || row.name || row.Name || row.Company;
      const quantity = row.quantity || row.Quantity || row.QTY || row['Number of Stocks'] || row.stocks || row.Stocks;
      const buyPrice = row.buyPrice || row.BuyPrice || row.PRICE || row['Buying Price'] || row.price || row.Price;
      
      if (!stockIdentifier || !quantity || !buyPrice) {
        errors.push(`Row ${index + 1}: Missing required fields (Name/Ticker, Quantity, Buy Price).`);
        return;
      }

      const stockInfo = db.stocks.find(s => 
        s.ticker.toUpperCase() === String(stockIdentifier).toUpperCase() || 
        s.name.toUpperCase() === String(stockIdentifier).toUpperCase()
      );

      if (!stockInfo) {
        errors.push(`Row ${index + 1}: Invalid stock name or ticker "${stockIdentifier}".`);
        return;
      }

      validRows.push({ stockInfo, quantity: Number(quantity), buyPrice: Number(buyPrice) });
    });

    if (errors.length > 0) {
      return reject(new Error("Upload failed due to validation errors:\n" + errors.join("\n")));
    }

    // Process valid rows
    validRows.forEach(({ stockInfo, quantity, buyPrice }) => {
      const existingIndex = db.portfolios[userId].findIndex(s => s.ticker === stockInfo.ticker);
      if (existingIndex > -1) {
        db.portfolios[userId][existingIndex].quantity = quantity;
        db.portfolios[userId][existingIndex].buyPrice = buyPrice;
      } else {
        db.portfolios[userId].push({
          ticker: stockInfo.ticker,
          name: stockInfo.name,
          quantity: quantity,
          buyPrice: buyPrice,
          addedAt: Date.now()
        });
      }
    });

    saveDB(db);
    resolve(db.portfolios[userId]);
  });
};

export const updateUserProfile = async (userId, displayName, about) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const db = getDB();
      const userIndex = db.users.findIndex(u => u.id === userId);
      if (userIndex === -1) return reject(new Error("User not found"));
      
      db.users[userIndex] = { ...db.users[userIndex], displayName, about };
      saveDB(db);
      resolve(db.users[userIndex]);
    }, 400);
  });
};

export const changeUserPassword = async (userId, oldPassword, newPassword) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const db = getDB();
      const userIndex = db.users.findIndex(u => u.id === userId);
      if (userIndex === -1) return reject(new Error("User not found"));
      
      if (db.users[userIndex].password !== oldPassword) {
        return reject(new Error("Current password is incorrect."));
      }
      
      db.users[userIndex].password = newPassword;
      saveDB(db);
      resolve({ success: true });
    }, 400);
  });
};

// Alert Methods
export const getUserAlerts = async (userId) => {
  return new Promise(resolve => {
    const db = getDB();
    if (!db.alerts) db.alerts = [];
    resolve(db.alerts.filter(a => a.userId === userId));
  });
};

export const saveUserAlert = async (userId, ticker, upperTrigger, lowerTrigger) => {
  return new Promise(resolve => {
    const db = getDB();
    if (!db.alerts) db.alerts = [];
    
    const existingIndex = db.alerts.findIndex(a => a.userId === userId && a.ticker === ticker);
    const config = {
      id: Date.now().toString(),
      userId,
      ticker,
      upperTrigger: parseFloat(upperTrigger),
      lowerTrigger: parseFloat(lowerTrigger),
      createdAt: Date.now(),
      status: 'active'
    };
    
    if (existingIndex > -1) {
      db.alerts[existingIndex] = { ...db.alerts[existingIndex], ...config };
    } else {
      db.alerts.push(config);
    }
    
    saveDB(db);
    resolve(config);
  });
};

export const logAlertTriggerEvent = async (userId, ticker, message) => {
  return new Promise(resolve => {
    const db = getDB();
    if (!db.alertLogs) db.alertLogs = [];
    const log = {
      id: Date.now().toString(),
      userId,
      ticker,
      message,
      timestamp: Date.now()
    };
    db.alertLogs.unshift(log);
    const existingIndex = db.alerts.findIndex(a => a.userId === userId && a.ticker === ticker);
    if(existingIndex > -1) {
       db.alerts[existingIndex].status = 'triggered';
    }
    saveDB(db);
    resolve(log);
  });
};

export const getAlertLogs = async (userId) => {
  return new Promise(resolve => {
    const db = getDB();
    resolve((db.alertLogs || []).filter(l => l.userId === userId));
  });
};
