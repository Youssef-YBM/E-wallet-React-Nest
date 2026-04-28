export default function Main({ transferData, onTransferChange, onTransfer, userCards, calculateTotal, formatCurrency }) {
  return (
    <div className="transfer-container">
      <form className="transfer-form" onSubmit={onTransfer}>
        <div className="form-group">
          <label>
            <i className="fas fa-user"></i> Bénéficiaire
          </label>
          <input 
            type="text"
            name="beneficiary"
            value={transferData.beneficiary}
            onChange={onTransferChange}
            placeholder="Nom du bénéficiaire"
            required
          />
        </div>

        <div className="form-group">
          <label>
            <i className="fas fa-credit-card"></i> Depuis ma carte
          </label>
          <select 
            name="sourceCard"
            value={transferData.sourceCard}
            onChange={onTransferChange}
            required
          >
            <option value="">Sélectionner une carte</option>
            {userCards.map(card => (
              <option key={card.id} value={card.id}>
                {card.type} - {card.number}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>
            <i className="fas fa-euro-sign"></i> Montant
          </label>
          <div className="amount-input">
            <input 
              type="number"
              name="amount"
              min="1"
              step="0.01"
              placeholder="0.00"
              value={transferData.amount}
              onChange={onTransferChange}
              required
            />
            <span className="currency">MAD</span>
          </div>
        </div>

        <div className="form-options">
          <div className="checkbox-group">
            <input 
              type="checkbox"
              name="saveBeneficiary"
              checked={transferData.saveBeneficiary}
              onChange={onTransferChange}
            />
            <label>Enregistrer ce bénéficiaire</label>
          </div>

          <div className="checkbox-group">
            <input 
              type="checkbox"
              name="instantTransfer"
              checked={transferData.instantTransfer}
              onChange={onTransferChange}
            />
            <label>Transfert instantané <span className="fee-badge">+13.4 MAD</span></label>
          </div>
        </div>

        <div className="transfer-summary">
          <h4>Récapitulatif</h4>
          <div className="summary-row">
            <span>Montant :</span>
            <span>{transferData.amount || 0} MAD</span>
          </div>
          <div className="summary-row">
            <span>Frais :</span>
            <span>{transferData.instantTransfer ? '13.4' : '0'} MAD</span>
          </div>
          <div className="summary-row total">
            <span>Total à débiter :</span>
            <span>{calculateTotal()} MAD</span>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            <i className="fas fa-paper-plane"></i> Transférer
          </button>
        </div>
      </form>
    </div>
  )
}