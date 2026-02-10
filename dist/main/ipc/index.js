"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAllIpc = registerAllIpc;
const party_ipc_1 = require("./party.ipc");
const item_ipc_1 = require("./item.ipc");
const statement_ipc_1 = require("./statement.ipc");
const payment_ipc_1 = require("./payment.ipc");
const preferences_ipc_1 = require("./preferences.ipc");
const trash_ipc_1 = require("./trash.ipc");
function registerAllIpc() {
    (0, party_ipc_1.registerPartyIpc)();
    (0, item_ipc_1.registerItemIpc)();
    (0, statement_ipc_1.registerStatementIpc)();
    (0, payment_ipc_1.registerPaymentIpc)();
    (0, preferences_ipc_1.registerPreferencesIpc)();
    (0, trash_ipc_1.registerTrashIpc)();
}
