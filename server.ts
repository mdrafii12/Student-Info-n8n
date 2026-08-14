import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const DEFAULT_WEBHOOK_URL = 'https://akhi90.app.n8n.cloud/webhook/dc06aaa1-8bbf-4fff-b8c8-9da025deb2f0';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON Body Parser for API requests
  app.use(express.json());

  // API Health Check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // API Endpoint: Submit Student Details to Webhook
  app.post('/api/submit', async (req, res) => {
    try {
      const { fullName, email, phoneNumber, age, semesterMarks } = req.body;

      if (!fullName || !email || !phoneNumber || !age || semesterMarks === undefined) {
        return res.status(400).json({
          success: false,
          error: 'All fields (fullName, email, phoneNumber, age, semesterMarks) are required.',
        });
      }

      const webhookUrl = process.env.N8N_WEBHOOK_URL || DEFAULT_WEBHOOK_URL;

      const payload = {
        fullName: String(fullName).trim(),
        email: String(email).trim(),
        phoneNumber: String(phoneNumber).trim(),
        age: Number(age),
        semesterMarks: Number(semesterMarks),
        submittedAt: new Date().toISOString(),
        metadata: {
          userAgent: req.headers['user-agent'] || 'Browser Client',
          ip: req.ip || req.socket.remoteAddress,
        },
      };

      console.log(`[Form Submission] Sending payload to n8n webhook: ${webhookUrl}`);
      console.log(JSON.stringify(payload, null, 2));

      let webhookResponseStatus = null;
      let webhookResponseBody = null;
      let webhookSuccess = true;
      let warningMessage = null;

      try {
        const response = await fetch(webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json, text/plain, */*',
          },
          body: JSON.stringify(payload),
        });

        webhookResponseStatus = response.status;
        const responseText = await response.text();

        try {
          webhookResponseBody = JSON.parse(responseText);
        } catch {
          webhookResponseBody = responseText;
        }

        console.log(`[Webhook Response] Status: ${response.status}`, webhookResponseBody);

        if (!response.ok) {
          console.warn(`[Webhook Notice] n8n returned HTTP ${response.status}. This can occur if n8n test webhook is waiting for 'Test Step' to be clicked in the n8n UI.`);
          warningMessage = `Webhook responded with status ${response.status}. Make sure the n8n workflow is active or listening for test events.`;
        }
      } catch (fetchErr: any) {
        console.error('[Webhook Error] Failed to reach webhook endpoint:', fetchErr?.message || fetchErr);
        webhookSuccess = false;
        warningMessage = fetchErr?.message || 'Could not connect to external webhook endpoint.';
      }

      return res.status(200).json({
        success: true,
        message: 'Form Successfully Submitted.',
        webhookDelivered: webhookSuccess,
        webhookStatus: webhookResponseStatus,
        webhookResponse: webhookResponseBody,
        warning: warningMessage,
        data: payload,
      });
    } catch (err: any) {
      console.error('[Server Error] Exception during submission handling:', err);
      return res.status(500).json({
        success: false,
        error: 'Internal server error while processing student submission.',
      });
    }
  });

  // Vite middleware setup for Development & SPA Serving for Production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Student Information Portal running on http://localhost:${PORT}`);
    console.log(`Configured Webhook: ${DEFAULT_WEBHOOK_URL}`);
  });
}

startServer();
