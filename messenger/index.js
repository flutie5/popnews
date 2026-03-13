require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sendHandler } = require('./routes/send');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', provider: process.env.MESSENGER_PROVIDER || 'twilio' });
});

app.post('/send', sendHandler);

const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`Pop News Messenger listening on port ${port}`);
});
