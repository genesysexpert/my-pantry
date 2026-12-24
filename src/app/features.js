// The list of features in the app. To add a feature, create a folder in
// src/features with an index.js that exports the shape described in
// ARCHITECTURE.md, then add one line here. To remove one, delete its line.

import inventory from '../features/inventory/index.js';
import alerts from '../features/alerts/index.js';
import shopping from '../features/shopping/index.js';
import itemEditor from '../features/item-editor/index.js';
import staples from '../features/staples/index.js';
import backup from '../features/backup/index.js';
import setupLink from '../features/setup-link/index.js';

export default [inventory, alerts, shopping, itemEditor, staples, backup, setupLink];
