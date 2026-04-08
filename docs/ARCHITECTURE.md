# 🏗 Technical Architecture — SimpleVault

## Design Pattern

SimpleVault implements the **Checks-Effects-Interactions (CEI)** pattern to prevent reentrancy attacks:

```
1. CHECK    → Verify preconditions (sufficient balance, not paused)
2. EFFECTS  → Update state (reduce balance)
3. INTERACT → Transfer ETH to the user
```

This ensures that even if the receiving contract attempts to call back into `withdraw`, the balance will already have been set to zero.

## Deposit Flow

```
User
  │
  ▼
deposit() / receive()
  │
  ├─ [Check] msg.value > 0
  ├─ [Check] !paused
  │
  ├─ [Effect] balances[msg.sender] += msg.value
  │
  └─ [Event] emit Deposited(...)
```

## Withdrawal Flow

```
User
  │
  ▼
withdraw(amount) / withdrawAll()
  │
  ├─ [Check] amount > 0
  ├─ [Check] !paused
  ├─ [Check] balances[msg.sender] >= amount
  │
  ├─ [Effect] balances[msg.sender] -= amount   ← State updated first
  │
  ├─ [Interact] call{value: amount}(...)       ← Then ETH is transferred
  │
  ├─ [Check] transfer successful
  │
  └─ [Event] emit Withdrawn(...)
```

## Custom Errors vs require Strings

Custom errors (EIP-838) are more gas-efficient:

```solidity
// ❌ Less efficient
require(msg.sender == owner, "Not the owner");

// ✅ More efficient (~50% less gas on revert)
error NotOwner();
if (msg.sender != owner) revert NotOwner();
```

## Estimated Gas per Function

| Function | Approx. Gas |
|----------|------------|
| deploy | ~500,000 |
| deposit | ~45,000 |
| withdraw | ~30,000 |
| withdrawAll | ~28,000 |
| pause/unpause | ~25,000 |
| transferOwnership | ~28,000 |
