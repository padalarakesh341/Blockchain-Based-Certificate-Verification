import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("CertificateLedgerModule", (m) => {
  const ledger = m.contract("CertificateLedger");

  return { ledger };
});
