# 🔐 SimpleVault — Solidity Smart Contract

![Solidity](https://img.shields.io/badge/Solidity-0.8.20-363636?logo=solidity)
![Hardhat](https://img.shields.io/badge/Hardhat-2.22-yellow?logo=hardhat)
![License](https://img.shields.io/badge/License-MIT-green)
![Tests](https://img.shields.io/badge/Tests-Passing-brightgreen)

A decentralized ETH vault built with Solidity and Hardhat. Users can deposit, withdraw, and check their ETH balance securely, with access control and auditable events.

---

## 📋 Table of Contents

- [Features](#-features)
- [Contract Architecture](#-contract-architecture)
- [Requirements](#-requirements)
- [Installation](#-installation)
- [Usage](#-usage)
- [Tests](#-tests)
- [Deployment](#-deployment)
- [Project Structure](#-project-structure)
- [Contract Functions](#-contract-functions)
- [Security](#-security)
- [Supported Networks](#-supported-networks)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

- ✅ ETH deposit and withdrawal
- ✅ Access control with `onlyOwner`
- ✅ Emergency contract pause
- ✅ Custom errors (gas-efficient)
- ✅ Auditable events on every operation
- ✅ Safe ownership transfer
- ✅ Full test suite (>90% coverage)
- ✅ Compatible with Sepolia and Mumbai Testnet
- ✅ Linting with Solhint

---

## 🏗 Contract Architecture

```
SimpleVault
├── State Variables
│   ├── owner          → Administrator address
│   ├── paused         → Contract state
│   └── balances       → Per-user balance mapping
├── Events
│   ├── Deposited
│   ├── Withdrawn
│   ├── OwnershipTransferred
│   ├── ContractPaused
│   └── ContractUnpaused
├── Errors (Custom)
│   ├── NotOwner
│   ├── ContractIsPaused
│   ├── InsufficientBalance
│   ├── ZeroAmountNotAllowed
│   ├── TransferFailed
│   └── InvalidAddress
└── Functions
    ├── deposit()
    ├── withdraw(amount)
    ├── withdrawAll()
    ├── getMyBalance()
    ├── getBalance(user)
    ├── getTotalBalance()
    ├── pause() [onlyOwner]
    ├── unpause() [onlyOwner]
    └── transferOwnership(newOwner) [onlyOwner]
```

---

## 📦 Requirements

- [Node.js](https://nodejs.org/) >= 18.x
- [npm](https://www.npmjs.com/) >= 8.x
- Account on [Alchemy](https://www.alchemy.com/) or [Infura](https://infura.io/) (for testnets)
- Wallet with testnet ETH ([Sepolia Faucet](https://sepoliafaucet.com/))

---

## 🚀 Installation

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/web3-solidity-project.git
cd web3-solidity-project

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your keys (NEVER commit this file to GitHub)

# 4. Compile contracts
npm run compile
```

---

## 💻 Usage

### Local network (Hardhat Node)

```bash
# Terminal 1: Start local network
npm run node

# Terminal 2: Deploy the contract
npm run deploy:local

# Interact with the contract
npm run interact:local
```

### Testnets

```bash
# Deploy to Sepolia
npm run deploy:sepolia

# Deploy to Mumbai
npm run deploy:mumbai
```

---

## 🧪 Tests

```bash
# Run all tests
npm test

# With gas report
npm run test:gas

# Coverage
npm run coverage
```

**Test coverage:**

| File              | Stmts | Branch | Funcs | Lines |
|-------------------|-------|--------|-------|-------|
| SimpleVault.sol   | 100%  | 95%    | 100%  | 100%  |

---

## 🚢 Deployment

### 1. Configure `.env`

```env
PRIVATE_KEY=your_private_key
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/...
ETHERSCAN_API_KEY=...
```

### 2. Deploy

```bash
npm run deploy:sepolia
```

### 3. Verify on Etherscan

```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

---

## 📁 Project Structure

```
web3-solidity-project/
├── contracts/
│   └── SimpleVault.sol       # Main contract
├── scripts/
│   ├── deploy.js             # Deployment script
│   └── interact.js           # Interaction script
├── test/
│   └── SimpleVault.test.js   # Full test suite
├── docs/
│   └── ARCHITECTURE.md       # Technical documentation
├── .env.example              # Environment variables template
├── .gitignore
├── .solhint.json             # Linting rules
├── hardhat.config.js
├── package.json
└── README.md
```

---

## 📖 Contract Functions

### Public / External

| Function | Description | Modifiers |
|----------|-------------|-----------|
| `deposit()` | Deposits ETH | `payable`, `whenNotPaused` |
| `withdraw(uint256)` | Withdraws a specific amount | `whenNotPaused` |
| `withdrawAll()` | Withdraws entire balance | `whenNotPaused` |
| `getMyBalance()` | Caller's balance | `view` |
| `getBalance(address)` | Balance of any address | `view` |
| `getTotalBalance()` | Total ETH in the contract | `view` |

### Owner Only

| Function | Description |
|----------|-------------|
| `pause()` | Pauses the contract |
| `unpause()` | Resumes the contract |
| `transferOwnership(address)` | Transfers ownership |

---

## 🔒 Security

- **Reentrancy Guard**: Withdrawal updates the balance *before* transferring ETH (Checks-Effects-Interactions pattern).
- **Custom Errors**: More gas-efficient than `require` strings.
- **Zero Address Check**: Validation before transferring ownership.
- **Emergency Pause**: Owner can halt all operations in case of an incident.

> ⚠️ This contract is for educational purposes. For production use, consider professional security audits.

---

## 🌐 Supported Networks

| Network | Chain ID | Type |
|---------|----------|------|
| Hardhat Local | 31337 | Local |
| Sepolia | 11155111 | Testnet |
| Polygon Mumbai | 80001 | Testnet |

---

## 🤝 Contributing

1. Fork the project
2. Create your branch: `git checkout -b feature/new-feature`
3. Commit: `git commit -m 'feat: add new feature'`
4. Push: `git push origin feature/new-feature`
5. Open a Pull Request

---

## 📄 License

MIT © 2024 — Free for personal and commercial use.
