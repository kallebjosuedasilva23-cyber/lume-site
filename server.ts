import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// In-memory store for published forms shared via link during runtime
interface SharedFormField {
  id: string;
  label: string;
  type: 'text' | 'email' | 'select' | 'textarea' | 'checkbox';
  required: boolean;
  options?: string[];
}

interface SharedFormResponse {
  id: string;
  submittedAt: string;
  answers: Record<string, string>;
}

interface SharedForm {
  id: string;
  title: string;
  description?: string;
  status: 'Ativo' | 'Rascunho';
  fields: SharedFormField[];
  responses: SharedFormResponse[];
  updatedAt: string;
}

const sharedFormsStore = new Map<string, SharedForm>();

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Sync or retrieve published forms for live share links
  app.post('/api/forms/sync', (req, res) => {
    const form = req.body as SharedForm | undefined;
    if (!form || !form.id || !form.title || !Array.isArray(form.fields)) {
      res.status(400).json({ error: 'Dados do formulário inválidos.' });
      return;
    }
    const existing = sharedFormsStore.get(form.id);
    const mergedResponses = existing
      ? [
          ...form.responses,
          ...existing.responses.filter(
            (r) => !form.responses.some((fr) => fr.id === r.id)
          ),
        ]
      : form.responses || [];

    sharedFormsStore.set(form.id, {
      ...form,
      responses: mergedResponses,
      updatedAt: new Date().toISOString(),
    });
    res.json({ form: sharedFormsStore.get(form.id) });
  });

  app.get('/api/forms/:id', (req, res) => {
    const form = sharedFormsStore.get(req.params.id);
    if (!form) {
      res.status(404).json({ error: 'Formulário não encontrado.' });
      return;
    }
    res.json({ form });
  });

  app.post('/api/forms/:id/responses', (req, res) => {
    const form = sharedFormsStore.get(req.params.id);
    if (!form) {
      res.status(404).json({ error: 'Formulário não encontrado.' });
      return;
    }
    const answers = (req.body?.answers ?? {}) as Record<string, string>;
    const newResponse: SharedFormResponse = {
      id: `resp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      submittedAt: new Date().toISOString(),
      answers,
    };
    form.responses = [newResponse, ...form.responses];
    form.updatedAt = new Date().toISOString();
    sharedFormsStore.set(form.id, form);
    res.json({ response: newResponse, totalResponses: form.responses.length });
  });

  // Gemini AI Agent endpoint
  app.post('/api/chat', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Chave da API Gemini não configurada no servidor. Configure GEMINI_API_KEY nas variáveis de ambiente.',
      });
      return;
    }

    const {
      message,
      history = [],
      activeForm,
      userName = 'Marina',
      recentTasksSummary = '',
    } = req.body as {
      message?: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
      activeForm?: SharedForm | null;
      userName?: string;
      recentTasksSummary?: string;
    };

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'A mensagem não pode estar vazia.' });
      return;
    }

    const activeFormContext = activeForm
      ? `Formulário em contexto atual:
- ID: ${activeForm.id}
- Título: ${activeForm.title}
- Status: ${activeForm.status}
- Campos atuais: ${activeForm.fields
          .map(
            (f, i) =>
              `${i + 1}. ${f.label} (tipo: ${f.type}, ${
                f.required ? 'obrigatório' : 'opcional'
              }${f.options?.length ? `, opções: ${f.options.join(', ')}` : ''})`
          )
          .join(' | ')}
- Total de respostas: ${activeForm.responses?.length ?? 0}`
      : 'Nenhum formulário ativo selecionado no momento.';

    const conversationHistoryText =
      history.length > 0
        ? history
            .slice(-8)
            .map((m) => `${m.role === 'user' ? userName : 'Lume'}: ${m.text}`)
            .join('\n')
        : 'Início da conversa.';

    const systemInstruction = `Você é Lume, um assistente pessoal elegante, objetivo e prestativo em português do Brasil.
Você ajuda ${userName} a criar e editar formulários, organizar listas de tarefas, resumir notas, gerar QR Codes para formulários e redigir lembretes para inscritos.

Regras de comportamento:
1. Responda sempre em português do Brasil claro, natural e conciso (2 a 4 frases no campo "reply").
2. Classifique a intenção em "actionType":
   - "create_form": quando o usuário pedir para criar um novo formulário (ex: inscrição, pesquisa, feedback, RSVP, cadastro). Preencha "form" com título, descrição curta e 3 a 8 campos bem estruturados.
   - "update_form": quando o usuário pedir para adicionar, alterar ou remover perguntas/campos de um formulário existente no contexto. Preencha "form" com a lista COMPLETA e atualizada de campos (mantendo os campos anteriores e aplicando a mudança pedida).
   - "create_tasks": quando o usuário pedir para organizar o dia, criar checklist ou lista de tarefas. Preencha "taskList" com um título e 4 a 8 itens práticos.
   - "generate_qr": quando o usuário pedir link curto ou QR Code para compartilhar o formulário ativo.
   - "reminder_draft": quando o usuário pedir para enviar ou redigir um lembrete por e-mail aos inscritos. Preencha "reminderDraft" com subject, recipientsSummary e body.
   - "none": para dúvidas gerais, resumos de notas ou conversas que não exigem criar/editar artefatos.
3. Nunca invente dados falsos como se fossem confirmados; para lembretes por e-mail, deixe claro que o rascunho está pronto para revisão e envio.
4. Use tipos de campo válidos: "text", "email", "select", "textarea", "checkbox".`;

    const promptPayload = `${activeFormContext}
${recentTasksSummary ? `Tarefas recentes: ${recentTasksSummary}\n` : ''}
Histórico recente:
${conversationHistoryText}

Nova mensagem de ${userName}:
${message.trim()}`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptPayload,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: 'Resposta conversacional clara e amigável do Lume para o usuário.',
              },
              actionType: {
                type: Type.STRING,
                description:
                  'Uma das opções: none, create_form, update_form, create_tasks, generate_qr, reminder_draft',
              },
              form: {
                type: Type.OBJECT,
                description: 'Preencher quando actionType for create_form ou update_form.',
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  fields: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        label: { type: Type.STRING },
                        type: { type: Type.STRING },
                        required: { type: Type.BOOLEAN },
                        options: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                        },
                      },
                      required: ['id', 'label', 'type', 'required'],
                    },
                  },
                },
                required: ['title', 'fields'],
              },
              taskList: {
                type: Type.OBJECT,
                description: 'Preencher quando actionType for create_tasks.',
                properties: {
                  title: { type: Type.STRING },
                  items: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        text: { type: Type.STRING },
                        done: { type: Type.BOOLEAN },
                      },
                      required: ['id', 'text', 'done'],
                    },
                  },
                },
                required: ['title', 'items'],
              },
              reminderDraft: {
                type: Type.OBJECT,
                description: 'Preencher quando actionType for reminder_draft.',
                properties: {
                  subject: { type: Type.STRING },
                  recipientsSummary: { type: Type.STRING },
                  body: { type: Type.STRING },
                },
                required: ['subject', 'recipientsSummary', 'body'],
              },
            },
            required: ['reply', 'actionType'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'O modelo retornou uma resposta vazia.' });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { reply: rawText, actionType: 'none' };
      }

      res.json(parsed);
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: number })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const msg =
        err instanceof Error
          ? err.message
          : 'Erro ao consultar o agente Gemini.';
      console.error('Gemini API error:', err);
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: msg });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Lume server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start Lume server:', err);
  process.exit(1);
});
