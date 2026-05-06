# Overcast App

Overcast is a privacy-preserving frontend application built on top of the Aztec network. It enables users to generate ZK proofs for various use cases, such as KYC verification, age checks, and sanction list compliance, without revealing their underlying sensitive information.

## Key Features

- **ZK Certificate Management**: View and manage your active and expired ZK Certificates.
- **Privacy-Preserving Proofs**: Generate zero-knowledge proofs for:
  - **KYC Proof**: Verify identity via trusted guardians.
  - **Age Verification**: Prove you meet age requirements privately.
  - **Sanction List Compliance**: Demonstrate you are not on any sanction lists without revealing identity.
- **Guardian System**: Interact with trusted KYC guardians to issue certificates.
- **Aztec Integration**: Seamlessly interface with Aztec smart contracts and the Aztec wallet.

## Tech Stack

- **Frontend**: [React](https://react.dev/) (v19)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Blockchain**: [@aztec/aztec.js](https://github.com/aztec-network/aztec.js) & Aztec Network
- **State Management**: [Zustand](https://github.com/pmndrs/zustand) & [TanStack Query](https://tanstack.com/query/latest)
- **UI Components**: [Radix UI](https://www.radix-ui.com/) & [Lucide React](https://lucide.dev/)

## Project Structure

The project follows a modular architecture (resembling Feature Sliced Design):

- `src/app/`: Application entry point, providers, and global styles.
- `src/pages/`: Route-level components (Guardians, Certificates, Proofs, Dev).
- `src/entities/`: Business logic and UI components for core domain entities (e.g., Guardian, Certificate, Proof).
- `src/shared/`: Reusable utilities, hooks, UI components, and blockchain-specific logic (contracts, providers, etc.).
- `src/shared/target/`: JSON artifacts for Aztec smart contracts.

## Getting Started

### Prerequisites

- [pnpm](https://pnpm.io/)

### Installation

```bash
pnpm install
```

### Development

Start the development server:

```bash
pnpm dev
```

### Build

Build the application for production:

```bash
pnpm build
```

### Error Monitoring

Sentry is enabled in production builds when `VITE_SENTRY_DSN` is set. Source
maps are generated, uploaded, and removed from `dist` when `SENTRY_AUTH_TOKEN`,
`SENTRY_ORG`, and `SENTRY_PROJECT` are available at build time.

### Linting & Type Checking

```bash
pnpm lint
pnpm check-types
```
