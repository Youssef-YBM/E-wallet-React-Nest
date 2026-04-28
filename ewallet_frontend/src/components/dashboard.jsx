// components/Dashboard.jsx
import React, { useState, useEffect, useMemo } from 'react';
import TransferModal from './TransferModal.jsx';
import { formatNumber, isCardExpired } from '../utils/helpers.js';

const Dashboard = ({ userData, database, onUpdateUser }) => {
  const [currentUser, setCurrentUser] = useState(userData);
  const [showModal, setShowModal] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');
  
  // États pour les statistiques (recalculées via useEffect)
  const [totalBalance, setTotalBalance] = useState(0);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [monthlyExpenses, setMonthlyExpenses] = useState(0);
  const [activeCardsCount, setActiveCardsCount] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [currentDate, setCurrentDate] = useState('');

  // Effet : mettre à jour la date courante une seule fois au montage
  useEffect(() => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    setCurrentDate(new Date().toLocaleDateString('fr-FR', options));
  }, []);

  // Effet : recalculer toutes les statistiques lorsque currentUser change
  useEffect(() => {
    if (!currentUser) return;
    
    // 1. Solde total
    let balance = 0;
    for (let card of currentUser.wallet.cards) {
      balance += card.balance;
    }
    setTotalBalance(balance);
    
    // 2. Revenus (transactions credit)
    let income = 0;
    let expenses = 0;
    for (let tx of currentUser.wallet.transactions) {
      if (tx.type === "credit") income += tx.amount;
      else if (tx.type === "debit") expenses += tx.amount;
    }
    setMonthlyIncome(income);
    setMonthlyExpenses(expenses);
    
    // 3. Cartes actives (non expirées selon isCardExpired)
    let activeCards = 0;
    for (let card of currentUser.wallet.cards) {
      if (isCardExpired(card.expiry)) activeCards++;
    }
    setActiveCardsCount(activeCards);
    
    // 4. 5 transactions les plus récentes (tri par date décroissante)
    const sorted = [...currentUser.wallet.transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    setRecentTransactions(sorted.slice(0, 5));
    
  }, [currentUser]);

  // Mise à jour du solde total affiché dans le résumé (déjà fait ci-dessus, plus besoin de fonction séparée)
  
  const handleTransferComplete = (transaction, cardNumber, totalAmount, selectedBeneficiary, fees, amount) => {
    // Mettre à jour les transactions
    const updatedTransactions = [transaction, ...currentUser.wallet.transactions];
    
    // Mettre à jour le solde de la carte
    const updatedCards = currentUser.wallet.cards.map(card => 
      card.numcards === cardNumber 
        ? { ...card, balance: card.balance - totalAmount }
        : card
    );
    
    // Créer l'utilisateur mis à jour
    const updatedUser = {
      ...currentUser,
      wallet: {
        ...currentUser.wallet,
        cards: updatedCards,
        transactions: updatedTransactions
      }
    };
    
    // Mettre à jour les états
    setCurrentUser(updatedUser);
    onUpdateUser(updatedUser);
    
    // Afficher le message de succès
    alert(`Transfert de ${formatNumber(amount)} MAD vers ${selectedBeneficiary.name} effectué avec succès!${fees > 0 ? ' (Frais: ' + formatNumber(fees) + ' MAD)' : ''}`);
    
    // Fermer le modal
    setShowModal(false);
  };

  // Mémorisation du solde total formaté pour éviter des recalculs inutiles dans le rendu
  const formattedTotalBalance = useMemo(() => formatNumber(totalBalance), [totalBalance]);
  const formattedIncome = useMemo(() => formatNumber(monthlyIncome), [monthlyIncome]);
  const formattedExpenses = useMemo(() => formatNumber(monthlyExpenses), [monthlyExpenses]);

  return (
    <>
      <Header />
      <main className="dashboard-main">
        <div className="dashboard-container">
          <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
          
          <div className="dashboard-content">
            {activeSection === 'overview' && (
              <section className="dashboard-section active">
                <div className="section-header">
                  <h2>Bonjour, <span>{currentUser.name}</span> !</h2>
                  <p className="date-display">{currentDate}</p>
                </div>

                <div className="summary-cards">
                  <SummaryCard 
                    icon="wallet" 
                    color="blue" 
                    label="Solde disponible" 
                    value={`${formattedTotalBalance} MAD`}
                  />
                  <SummaryCard 
                    icon="arrow-up" 
                    color="green" 
                    label="Revenus" 
                    value={`${formattedIncome} MAD`}
                  />
                  <SummaryCard 
                    icon="arrow-down" 
                    color="red" 
                    label="Dépenses" 
                    value={`${formattedExpenses} MAD`}
                  />
                  <SummaryCard 
                    icon="credit-card" 
                    color="purple" 
                    label="Cartes actives" 
                    value={activeCardsCount}
                  />
                </div>

                <div className="quick-actions">
                  <h3>Actions rapides</h3>
                  <div className="action-buttons">
                    <button className="action-btn" onClick={() => setShowModal(true)}>
                      <i className="fas fa-paper-plane"></i>
                      <span>Transférer</span>
                    </button>
                    <button className="action-btn">
                      <i className="fas fa-plus-circle"></i>
                      <span>Recharger</span>
                    </button>
                    <button className="action-btn">
                      <i className="fas fa-hand-holding-usd"></i>
                      <span>Demander</span>
                    </button>
                  </div>
                </div>

                <div className="recent-transactions">
                  <div className="section-header">
                    <h3>Transactions récentes</h3>
                  </div>
                  <div className="transactions-list">
                    {recentTransactions.length > 0 ? (
                      recentTransactions.map((transaction, index) => (
                        <TransactionItem key={transaction.id || index} transaction={transaction} />
                      ))
                    ) : (
                      <div className="no-transactions">Aucune transaction récente</div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {activeSection === 'cards' && (
              <section className="dashboard-section active">
                <div className="section-header">
                  <h2>Mes cartes</h2>
                  <button className="btn btn-secondary">
                    <i className="fas fa-plus"></i> Ajouter une carte
                  </button>
                </div>
                
                <div className="cards-grid">
                  {currentUser.wallet.cards.map((card, index) => (
                    <CardItem key={card.numcards || index} card={card} userName={currentUser.name} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      {showModal && (
        <TransferModal
          currentUser={currentUser}
          database={database}
          onClose={() => setShowModal(false)}
          onTransferComplete={handleTransferComplete}
        />
      )}
      <Footer />
    </>
  );
};

// Composants internes (Header, Sidebar, etc.) inchangés, mais conservés dans le même fichier pour l'exemple
const Header = () => (
  <header>
    <nav className="navbar">
      <a href="/" className="logo">
        <img src="../assets/e-Wallet6.gif" alt="Logo E-Wallet" />
      </a>
      <ul className="nav-links"></ul>
    </nav>
  </header>
);

const Sidebar = ({ activeSection, setActiveSection }) => {
  const menuItems = [
    { id: 'overview', icon: 'home', label: 'Vue d\'ensemble' },
    { id: 'transactions', icon: 'exchange-alt', label: 'Transactions' },
    { id: 'cards', icon: 'credit-card', label: 'Mes cartes' },
    { id: 'transfers', icon: 'paper-plane', label: 'Transferts' },
  ];

  return (
    <aside className="dashboard-sidebar">
      <nav className="sidebar-nav">
        <ul>
          {menuItems.map((item) => (
            <li key={item.id} className={activeSection === item.id ? 'active' : ''}>
              <a href={`#${item.id}`} onClick={(e) => {
                e.preventDefault();
                setActiveSection(item.id);
              }}>
                <i className={`fas fa-${item.icon}`}></i>
                <span>{item.label}</span>
              </a>
            </li>
          ))}
          <li className="separator"></li>
          <li>
            <a href="#support">
              <i className="fas fa-headset"></i>
              <span>Aide & Support</span>
            </a>
          </li>
        </ul>
      </nav>
    </aside>
  );
};

const SummaryCard = ({ icon, color, label, value }) => (
  <div className="summary-card">
    <div className={`card-icon ${color}`}>
      <i className={`fas fa-${icon}`}></i>
    </div>
    <div className="card-details">
      <span className="card-label">{label}</span>
      <span className="card-value">{value}</span>
    </div>
  </div>
);

const TransactionItem = ({ transaction }) => {
  const isDebit = transaction.type === 'debit';
  const icon = isDebit ? 'arrow-up' : 'arrow-down';
  const colorClass = isDebit ? 'red' : 'green';

  return (
    <div className="transaction-item">
      <div className={`transaction-icon ${colorClass}`}>
        <i className={`fas fa-${icon}`}></i>
      </div>
      <div className="transaction-details">
        <span className="transaction-desc">
          {transaction.description || (isDebit ? 'Transfert' : 'Réception')}
        </span>
        <span className="transaction-date">{transaction.date}</span>
      </div>
      <span className={`transaction-amount ${colorClass}`}>
        {isDebit ? '-' : '+'}{formatNumber(transaction.amount)} MAD
      </span>
    </div>
  );
};

const CardItem = ({ card, userName }) => {
  const getCardClass = () => {
    if (card.type.toLowerCase() === 'visa') return 'visa';
    if (card.type.toLowerCase() === 'mastercard') return 'mastercard';
    return 'amex';
  };

  return (
    <div className="card-item">
      <div className={`card-preview ${getCardClass()}`}>
        <div className="card-chip"></div>
        <div className="card-number">**** {card.numcards.slice(-4)}</div>
        <div className="card-holder">{userName || 'Titulaire'}</div>
        <div className="card-expiry">Exp: {card.expiry}</div>
        <div className="card-type">{card.type.toUpperCase()}</div>
      </div>
      <div className="card-actions">
        <button className="card-action" title="Définir par défaut">
          <i className="fas fa-star"></i>
        </button>
        <button className="card-action" title="Geler la carte">
          <i className="fas fa-snowflake"></i>
        </button>
        <button className="card-action" title="Supprimer">
          <i className="fas fa-trash"></i>
        </button>
      </div>
    </div>
  );
};

const Footer = () => (
  <footer>
    <p>&copy; 2026 E-Wallet. Tous droits réservés.</p>
  </footer>
);

export default Dashboard;