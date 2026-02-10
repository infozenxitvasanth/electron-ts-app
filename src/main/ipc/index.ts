import { registerPartyIpc } from './party.ipc';
import { registerItemIpc } from './item.ipc';
import { registerStatementIpc } from './statement.ipc';
import { registerPaymentIpc } from './payment.ipc';
import { registerPreferencesIpc } from './preferences.ipc';
import { registerTrashIpc } from './trash.ipc';

export function registerAllIpc(): void {
  registerPartyIpc();
  registerItemIpc();
  registerStatementIpc();
  registerPaymentIpc();
  registerPreferencesIpc();
  registerTrashIpc();
}
