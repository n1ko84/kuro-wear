import { createApp } from './app';

const PORT = Number(process.env.PORT || 4176);
const { app } = createApp();

app.listen(PORT, '127.0.0.1', () => {
  console.log(`[KURO:WEAR API] SQLite storefront backend listening on http://127.0.0.1:${PORT}`);
});
