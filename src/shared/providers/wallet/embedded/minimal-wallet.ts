import type { Account, AccountWithSecretKey } from "@aztec/aztec.js/account";
import type { AztecNode } from "@aztec/aztec.js/node";
import type { Aliased } from "@aztec/aztec.js/wallet";
import type { PXE } from "@aztec/pxe/server";

import { AztecAddress } from "@aztec/aztec.js/addresses";
import { BaseWallet } from "@aztec/wallet-sdk/base-wallet";

/**
 * Minimal wallet that bootstraps account creation for the embedded wallet.
 * Required because AccountManager.create() needs a Wallet instance before
 * the account contract exists on-chain.
 */
export class MinimalWallet extends BaseWallet {
  private readonly addressToAccount = new Map<string, AccountWithSecretKey>();

  constructor(pxe: PXE, aztecNode: AztecNode) {
    // BaseWallet constructor accepts PXE but is typed as the base class —
    // cast required because PXE is defined in two separate type locations.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    super(pxe as any, aztecNode);
  }

  addAccount(account: AccountWithSecretKey): void {
    this.addressToAccount.set(account.getAddress().toString(), account);
  }

  protected async getAccountFromAddress(address: AztecAddress): Promise<Account> {
    if (address.equals(AztecAddress.ZERO)) {
      const { SignerlessAccount } = await import("@aztec/aztec.js/account");
      return new SignerlessAccount();
    }

    const account = this.addressToAccount.get(address.toString());
    if (!account) {
      throw new Error(`Account not found for address: ${address.toString()}`);
    }
    return account;
  }

  async getAccounts(): Promise<Aliased<AztecAddress>[]> {
    return Array.from(this.addressToAccount.values()).map((acc) => ({
      alias: "",
      item: acc.getAddress(),
    }));
  }
}
