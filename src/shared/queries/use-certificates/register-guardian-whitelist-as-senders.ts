import {
  registerAddressAsSender,
  type SharedPXEInstance,
} from "shared/aztec/aztec-wallet/services/aztec";

import { AztecAddress } from "@aztec/aztec.js/addresses";
import { Fr } from "@aztec/aztec.js/fields";

/**
 * Register all non-zero guardian addresses from the certificate registry
 * whitelist as PXE senders.
 *
 * The contract returns a fixed-size array (zero-padded), so this helper:
 * - skips zero entries,
 * - avoids duplicate registrations using persisted sender storage.
 */
export async function registerGuardianWhitelistAsSenders(
  pxeInstance: SharedPXEInstance,
  guardianWhitelist: bigint[],
  context = "senderRegistration"
): Promise<void> {
  const knownSenders = new Set(pxeInstance.storageService.getSenders());

  for (const guardianField of guardianWhitelist) {
    if (guardianField === 0n) {
      continue;
    }

    const guardianAddress = AztecAddress.fromField(new Fr(guardianField));
    const guardianAddressString = guardianAddress.toString();

    if (knownSenders.has(guardianAddressString)) {
      continue;
    }

    await registerAddressAsSender(
      pxeInstance,
      guardianAddress,
      `${context}:guardianWhitelist`
    );
    knownSenders.add(guardianAddressString);
  }
}
