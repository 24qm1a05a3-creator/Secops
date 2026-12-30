import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const app = express();
const port = Number(process.env.PORT) || 3001;
const root = path.dirname(fileURLToPath(import.meta.url));

app.use(express.static(path.join(root, 'dist')));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(root, 'dist', 'index.html'), error => {
    if (error) next(error);
  });
});

app.listen(port, () => {
  console.log(`BlackOps server listening on http://localhost:${port}`);
});
