export default function Header() {
  return (
    <nav className="navbar">
      <a href="#" className="logo">
        <img src="./src/assets/e-wallet-logo.avif" alt="E-Wallet Logo" onError={(e) => e.target.src = "https://via.placeholder.com/50"}/>
      </a>
      <ul className="nav-links">
        <li><a href="#">Home</a></li>
        <li><a href="#">About</a></li>
        <li><a href="#">Features</a></li>
        <li><a href="#">Contact</a></li>
      </ul>
    </nav>
  )
}