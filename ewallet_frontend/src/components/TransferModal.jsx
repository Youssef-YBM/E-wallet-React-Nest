// components/TransferModal.jsx
import React, { useState, useEffect } from 'react';
import { formatNumber, isCardExpired } from '../utils/helpers.js';

const TransferModal = ({ currentUser, database, onClose, onTransferComplete }) => {
  // États du formulaire
  const [beneficiary, setBeneficiary] = useState('');
  const [sourceCard, setSourceCard] = useState('');
  const [amount, setAmount] = useState('');
  const [instantTransfer, setInstantTransfer] = useState(false);
  const [saveBeneficiary, setSaveBeneficiary] = useState(false);
  
  // États pour les listes déroulantes (mises à jour via useEffect)
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [userCards, setUserCards] = useState([]);
  
  // Effet : mettre à jour la liste des bénéficiaires quand database ou currentUser change
  useEffect(() => {
    const otherUsers = database.users.filter(user => user.email !== currentUser.email);
    setBeneficiaries(otherUsers);
  }, [database, currentUser]);
  
  // Effet : mettre à jour les cartes valides (non expirées) quand currentUser change
  useEffect(() => {
    // Note : la fonction isCardExpired retourne true si la carte est encore valide
    const activeCards = currentUser.wallet.cards.filter(card => isCardExpired(card.expiry));
    setUserCards(activeCards);
    // Réinitialiser la carte source sélectionnée si elle n'est plus dans la liste
    if (sourceCard && !activeCards.some(card => card.numcards === sourceCard)) {
      setSourceCard('');
    }
  }, [currentUser, sourceCard]);
  
  // États pour le résumé (calculés via useMemo pour optimisation)
  const summaryAmount = React.useMemo(() => {
    const amountNum = parseFloat(amount) || 0;
    return `${formatNumber(amountNum)} MAD`;
  }, [amount]);
  
  const summaryFees = React.useMemo(() => {
    const fees = instantTransfer ? 13.4 : 0;
    return `${formatNumber(fees)} MAD`;
  }, [instantTransfer]);
  
  const summaryTotal = React.useMemo(() => {
    const amountNum = parseFloat(amount) || 0;
    const fees = instantTransfer ? 13.4 : 0;
    const total = amountNum + fees;
    return `${formatNumber(total)} MAD`;
  }, [amount, instantTransfer]);

  // Gestionnaire de soumission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation des champs
    if (!beneficiary || !sourceCard || !amount) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }
    
    const amountNum = parseFloat(amount);
    const selectedCard = userCards.find(card => card.numcards === sourceCard);
    const selectedBeneficiary = beneficiaries.find(b => b.email === beneficiary);
    const fees = instantTransfer ? 13.4 : 0;
    const totalAmount = amountNum + fees;
    
    // Étape 1: Vérifier le montant
    if (amountNum <= 0) {
      alert('Le montant doit être supérieur à 0');
      return;
    }
    
    // Étape 2: Vérifier le solde
    if (selectedCard.balance < totalAmount) {
      alert(`Solde insuffisant. Solde disponible: ${formatNumber(selectedCard.balance)} MAD, Montant requis: ${formatNumber(totalAmount)} MAD`);
      return;
    }
    
    // Étape 3: Vérifier l'existence du bénéficiaire
    if (!selectedBeneficiary) {
      alert('Bénéficiaire introuvable');
      return;
    }
    
    // Étape 4: Créer la transaction
    const newTransaction = {
      id: Date.now().toString(),
      type: "debit",
      amount: totalAmount,
      date: new Date().toLocaleDateString('fr-FR').replace(/\//g, '-'),
      from: sourceCard,
      to: selectedBeneficiary.name,
      description: `Transfert vers ${selectedBeneficiary.name}`
    };
    
    // Appeler le callback de complétion
    onTransferComplete(newTransaction, sourceCard, totalAmount, selectedBeneficiary, fees, amountNum);
  };

  return (
    <>
      <div className="modal-overlay" onClick={onClose} style={{ display: 'block' }}></div>
      <div className="modal" style={{ display: 'block' }}>
        <div className="modal-content">
          <div className="modal-header">
            <h3><i className="fas fa-paper-plane"></i> Effectuer un transfert</h3>
            <button className="modal-close" onClick={onClose}>&times;</button>
          </div>
          
          <div className="modal-body">
            <form className="transfer-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="modalBeneficiary">
                  <i className="fas fa-user"></i> Bénéficiaire
                </label>
                <select 
                  id="modalBeneficiary" 
                  value={beneficiary}
                  onChange={(e) => setBeneficiary(e.target.value)}
                  required
                >
                  <option value="" disabled>Sélectionner un bénéficiaire</option>
                  {beneficiaries.map((b) => (
                    <option key={b.email} value={b.email}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="modalSourceCard">
                  <i className="fas fa-credit-card"></i> Depuis ma carte
                </label>
                <select 
                  id="modalSourceCard" 
                  value={sourceCard}
                  onChange={(e) => setSourceCard(e.target.value)}
                  required
                >
                  <option value="" disabled>Sélectionner une carte</option>
                  {userCards.map((card) => (
                    <option key={card.numcards} value={card.numcards}>
                      {card.type.toUpperCase()} - **** {card.numcards.slice(-4)} ({formatNumber(card.balance)} MAD)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="modalAmount">
                  <i className="fas fa-euro-sign"></i> Montant
                </label>
                <div className="amount-input">
                  <input 
                    type="number" 
                    id="modalAmount" 
                    min="1" 
                    step="0.01" 
                    placeholder="0.00" 
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                  <span className="currency">MAD</span>
                </div>
              </div>

              <div className="form-options">
                <div className="checkbox-group">
                  <input 
                    type="checkbox" 
                    id="modalSaveBeneficiary" 
                    checked={saveBeneficiary}
                    onChange={(e) => setSaveBeneficiary(e.target.checked)}
                  />
                  <label htmlFor="modalSaveBeneficiary">Enregistrer ce bénéficiaire</label>
                </div>
                
                <div className="checkbox-group">
                  <input 
                    type="checkbox" 
                    id="modalInstantTransfer" 
                    checked={instantTransfer}
                    onChange={(e) => setInstantTransfer(e.target.checked)}
                  />
                  <label htmlFor="modalInstantTransfer">
                    Transfert instantané <span className="fee-badge">+13.4 MAD</span>
                  </label>
                </div>
              </div>

              <div className="transfer-summary">
                <h4>Récapitulatif</h4>
                <div className="summary-row">
                  <span>Montant :</span>
                  <span>{summaryAmount}</span>
                </div>
                <div className="summary-row">
                  <span>Frais :</span>
                  <span>{summaryFees}</span>
                </div>
                <div className="summary-row total">
                  <span>Total à débiter :</span>
                  <span>{summaryTotal}</span>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={onClose}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary">
                  <i className="fas fa-paper-plane"></i> Transférer
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default TransferModal;