const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('widget', {
  version: '1.0.0',
});
