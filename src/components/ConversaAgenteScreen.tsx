import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import type { ChatMessage, ChatThread, LumeForm, TaskList, UserProfile } from '../types';
import { LumeBrandMark } from './LumeLogo';

interface ConversaAgenteScreenProps {
  user: UserProfile;
  thread: ChatThread;
  forms: LumeForm[];
  activeFormId: string | null;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  onBack: () => void;
  onNewChat: () => void;
  onAppendMessages: (messages: ChatMessage[]) => void;
  onCreateOrUpdateForm: (form: LumeForm) => void;
  onPublishForm: (formId: string) => void;
  onCreateTaskList: (taskList: TaskList) => void;
  onToggleTaskItemInChat: (listId: string, itemId: string) => void;
  onOpenFormModal: (formId: string, tab?: 'campos' | 'respostas' | 'link') => void;
  onGoToTasks: () => void;
}

const QrPreviewCard: React.FC<{
  form: LumeForm;
  onOpenFormModal: (formId: string, tab?: 'campos' | 'respostas' | 'link') => void;
}> = ({ form, onOpenFormModal }) => {
  const [qrUrl, setQrUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const shareUrl = `${window.location.origin}/?form=${encodeURIComponent(form.id)}`;

  useEffect(() => {
    QRCode.toDataURL(shareUrl, {
      width: 180,
      margin: 2,
      color: { dark: '#00454C', light: '#FFFFFF' },
    })
      .then(setQrUrl)
      .catch(() => setQrUrl(''));
  }, [shareUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-md flex flex-col sm:flex-row items-center gap-gutter-md">
      {qrUrl && (
        <img
          src={qrUrl}
          alt={`QR Code de ${form.title}`}
          className="w-28 h-28 rounded border border-light-outline-variant bg-white p-1 shrink-0"
        />
      )}
      <div className="flex flex-col gap-gutter-xs flex-1 min-w-0">
        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
          {form.title}
        </h3>
        <p className="font-mono text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
          {shareUrl}
        </p>
        <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs">
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[36px] px-gutter-md py-gutter-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md cursor-pointer"
          >
            {copied ? 'Link copiado!' : 'Copiar link'}
          </button>
          <button
            type="button"
            onClick={() => onOpenFormModal(form.id, 'link')}
            className="min-h-[36px] px-gutter-md py-gutter-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
          >
            Abrir detalhes
          </button>
        </div>
      </div>
    </div>
  );
};

export const ConversaAgenteScreen: React.FC<ConversaAgenteScreenProps> = ({
  user,
  thread,
  forms,
  activeFormId,
  pendingPrompt,
  onConsumePendingPrompt,
  onBack,
  onNewChat,
  onAppendMessages,
  onCreateOrUpdateForm,
  onPublishForm,
  onCreateTaskList,
  onOpenFormModal,
  onGoToTasks,
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [copiedReminderId, setCopiedReminderId] = useState<string | null>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);
  const sentPendingRef = useRef(false);

  const activeForm = forms.find((f) => f.id === activeFormId) || forms[0] || null;

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [thread.messages.length, isLoading]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const nowTime = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      role: 'user',
      text: trimmed,
      timestamp: nowTime,
    };

    onAppendMessages([userMsg]);
    setInput('');
    setErrorMsg(null);
    setLastFailedPrompt(null);
    setIsLoading(true);

    try {
      const historyPayload = [...thread.messages, userMsg].map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          activeForm,
          userName: user.firstName,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Falha ao conversar com o agente.');
      }

      const replyTime = new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-a`,
        role: 'assistant',
        text: data.reply || 'Pronto! Como posso ajudar a seguir?',
        timestamp: replyTime,
      };

      if (
        (data.actionType === 'create_form' || data.actionType === 'update_form') &&
        data.form &&
        Array.isArray(data.form.fields)
      ) {
        const isUpdate = data.actionType === 'update_form' && activeForm;
        const formId = isUpdate ? activeForm.id : `form-${Date.now().toString(36)}`;
        const nextForm: LumeForm = {
          id: formId,
          title: data.form.title || activeForm?.title || 'Novo Formulário',
          description: data.form.description || activeForm?.description || '',
          status: isUpdate ? activeForm.status : 'Rascunho',
          summaryNote: isUpdate
            ? activeForm.summaryNote
            : 'Rascunho criado pelo Lume. Pronto para revisar e publicar.',
          fields: data.form.fields.map((f: Record<string, unknown>, idx: number) => ({
            id: String(f.id || `campo-${idx + 1}`),
            label: String(f.label || `Campo ${idx + 1}`),
            type: (['text', 'email', 'select', 'textarea', 'checkbox'].includes(
              String(f.type)
            )
              ? f.type
              : 'text') as LumeForm['fields'][number]['type'],
            required: Boolean(f.required),
            options: Array.isArray(f.options)
              ? f.options.map((o) => String(o))
              : undefined,
          })),
          responses: isUpdate ? activeForm.responses : [],
          updatedAt: new Date().toISOString(),
        };

        onCreateOrUpdateForm(nextForm);
        assistantMsg.formId = nextForm.id;
        assistantMsg.formSnapshot = {
          title: nextForm.title,
          status: nextForm.status,
          fields: nextForm.fields,
        };
      } else if (
        data.actionType === 'create_tasks' &&
        data.taskList &&
        Array.isArray(data.taskList.items)
      ) {
        const newList: TaskList = {
          id: `tasks-${Date.now().toString(36)}`,
          title: data.taskList.title || 'Lista de tarefas',
          items: data.taskList.items.map((it: Record<string, unknown>, idx: number) => ({
            id: String(it.id || `task-${Date.now()}-${idx}`),
            text: String(it.text || `Tarefa ${idx + 1}`),
            done: Boolean(it.done),
          })),
          updatedAt: new Date().toISOString(),
        };
        onCreateTaskList(newList);
        assistantMsg.taskListId = newList.id;
        assistantMsg.taskListSnapshot = {
          title: newList.title,
          items: newList.items,
        };
      } else if (data.actionType === 'generate_qr' && activeForm) {
        assistantMsg.qrFormId = activeForm.id;
      } else if (data.actionType === 'reminder_draft' && data.reminderDraft) {
        assistantMsg.reminderDraft = data.reminderDraft;
      }

      onAppendMessages([assistantMsg]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Não foi possível conectar ao servidor.';
      setErrorMsg(message);
      setLastFailedPrompt(trimmed);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt && !sentPendingRef.current) {
      sentPendingRef.current = true;
      const toSend = pendingPrompt;
      onConsumePendingPrompt();
      void sendMessage(toSend);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleCopyReminder = async (msgId: string, body: string) => {
    try {
      await navigator.clipboard.writeText(body);
      setCopiedReminderId(msgId);
      setTimeout(() => setCopiedReminderId(null), 1800);
    } catch {
      setCopiedReminderId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Contextual Header */}
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={onBack}
              aria-label="Voltar ao painel"
              className="inline-flex items-center justify-center w-9 h-9 bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md transition-colors duration-state-change ease-state-change cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <div className="flex flex-col">
              <div className="flex items-center gap-gutter-xs">
                <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Lume
                </span>
                <span className="inline-block w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
              </div>
              <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Agente pessoal ativo
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              sentPendingRef.current = false;
              onNewChat();
            }}
            className="inline-flex items-center gap-gutter-xs bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md px-gutter-sm py-gutter-xs min-h-[36px] font-body text-label-md text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>Nova conversa</span>
          </button>
        </div>
      </header>

      {/* Conversation Thread */}
      <main className="flex-1 px-page-margin pt-gutter-lg pb-44">
        <div className="max-w-3xl mx-auto flex flex-col gap-gutter-md">
          {/* Date separator */}
          <div className="flex items-center justify-center">
            <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded px-gutter-sm py-gutter-xs tabular-nums">
              {thread.dateLabel}
            </span>
          </div>

          {thread.messages.length === 0 && (
            <article className="self-start w-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-gutter-xs">
                <LumeBrandMark size="sm" />
                <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
                  Lume
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                Olá, {user.firstName}! Posso criar um novo formulário, montar sua lista de tarefas ou ajustar qualquer item do painel. O que você precisa agora?
              </p>
            </article>
          )}

          {thread.messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div
                  key={msg.id}
                  className="self-end max-w-[85%] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary rounded p-gutter-md flex flex-col gap-gutter-xs"
                >
                  <p className="font-body text-body-md text-pretty whitespace-pre-wrap">
                    {msg.text}
                  </p>
                </div>
              );
            }

            const linkedForm = msg.formId ? forms.find((f) => f.id === msg.formId) : undefined;
            const formSnapshot = linkedForm || msg.formSnapshot;
            const hasRichCard = Boolean(
              formSnapshot || msg.taskListSnapshot || msg.qrFormId || msg.reminderDraft
            );
            const qrTargetForm = msg.qrFormId
              ? forms.find((f) => f.id === msg.qrFormId) || activeForm
              : null;

            return (
              <article
                key={msg.id}
                className={`self-start ${
                  hasRichCard ? 'w-full' : 'max-w-[92%]'
                } bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-md flex flex-col gap-gutter-md`}
              >
                <header className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-xs">
                    {hasRichCard ? (
                      <LumeBrandMark size="sm" />
                    ) : (
                      <span
                        className="inline-block w-2 h-2 rounded-full bg-accent"
                        aria-hidden="true"
                      />
                    )}
                    <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
                      Lume
                    </span>
                  </div>
                  <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {msg.timestamp}
                  </span>
                </header>

                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty whitespace-pre-wrap">
                  {msg.text}
                </p>

                {/* Embedded form draft card */}
                {formSnapshot && (
                  <>
                    <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {formSnapshot.title}
                        </h3>
                        <span className="font-body text-label-md text-light-primary dark:text-dark-primary">
                          {linkedForm?.status ?? formSnapshot.status}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {formSnapshot.fields
                          .map((f, idx) => `${idx + 1}. ${f.label}`)
                          .join(' · ')}
                      </p>
                    </div>

                    {msg.formId && (
                      <footer className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-end gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => onOpenFormModal(msg.formId!, 'campos')}
                          className="bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md px-gutter-md py-gutter-sm min-h-[38px] font-body text-label-md transition-colors duration-state-change ease-state-change cursor-pointer"
                        >
                          Editar campos
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onPublishForm(msg.formId!);
                            onOpenFormModal(msg.formId!, 'link');
                          }}
                          className="bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md px-gutter-md py-gutter-sm min-h-[38px] font-body text-label-md transition-colors duration-state-change ease-state-change cursor-pointer"
                        >
                          Publicar link
                        </button>
                      </footer>
                    )}
                  </>
                )}

                {/* Embedded Task List card */}
                {msg.taskListSnapshot && (
                  <>
                    <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {msg.taskListSnapshot.title}
                        </h3>
                        <span className="font-body text-label-md text-light-primary dark:text-dark-primary tabular-nums">
                          {msg.taskListSnapshot.items.length} itens
                        </span>
                      </div>
                      <ul className="flex flex-col gap-1 pt-1">
                        {msg.taskListSnapshot.items.map((item) => (
                          <li
                            key={item.id}
                            className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center gap-gutter-xs"
                          >
                            <span className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary">
                              check_box_outline_blank
                            </span>
                            <span>{item.text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <footer className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-end gap-gutter-sm">
                      <button
                        type="button"
                        onClick={onGoToTasks}
                        className="bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container rounded-md px-gutter-md py-gutter-sm min-h-[38px] font-body text-label-md cursor-pointer"
                      >
                        Abrir em Tarefas
                      </button>
                    </footer>
                  </>
                )}

                {/* Embedded QR Code card */}
                {qrTargetForm && (
                  <QrPreviewCard form={qrTargetForm} onOpenFormModal={onOpenFormModal} />
                )}

                {/* Embedded Reminder draft card */}
                {msg.reminderDraft && (
                  <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Para: {msg.reminderDraft.recipientsSummary}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        Assunto: {msg.reminderDraft.subject}
                      </h3>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface whitespace-pre-wrap">
                      {msg.reminderDraft.body}
                    </p>
                    <div className="flex justify-end pt-gutter-xs">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyReminder(
                            msg.id,
                            `Assunto: ${msg.reminderDraft!.subject}\n\n${msg.reminderDraft!.body}`
                          )
                        }
                        className="min-h-[36px] px-gutter-md py-gutter-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md cursor-pointer"
                      >
                        {copiedReminderId === msg.id ? 'Texto copiado!' : 'Copiar lembrete'}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}

          {isLoading && (
            <article className="self-start max-w-[92%] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-md flex items-center gap-gutter-sm">
              <span className="inline-block w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Lume está preparando sua resposta...
              </span>
            </article>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="bg-light-error-container dark:bg-dark-error-container border border-light-error/30 text-light-on-error-container dark:text-dark-on-error-container rounded p-gutter-md flex items-center justify-between gap-gutter-sm"
            >
              <p className="font-body text-body-md">{errorMsg}</p>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={() => void sendMessage(lastFailedPrompt)}
                  className="px-gutter-md py-gutter-xs rounded-md bg-light-error text-light-on-error font-body text-label-md shrink-0 cursor-pointer"
                >
                  Tentar novamente
                </button>
              )}
            </div>
          )}

          <div ref={threadEndRef} />
        </div>
      </main>

      {/* Sticky Bottom Composer */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant px-page-margin pt-gutter-sm pb-gutter-md">
        <div className="max-w-3xl mx-auto flex flex-col gap-gutter-sm">
          {/* Quick suggestions */}
          <div className="flex items-center gap-gutter-xs overflow-x-auto" role="group" aria-label="Ações sugeridas">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => void sendMessage('Gerar link curto e QR Code para compartilhar.')}
              className="shrink-0 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary rounded-md px-gutter-sm py-gutter-xs min-h-[34px] font-body text-label-md text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-50"
            >
              Gerar QR Code
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => void sendMessage('Criar uma lista de tarefas para preparar o encontro.')}
              className="shrink-0 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary rounded-md px-gutter-sm py-gutter-xs min-h-[34px] font-body text-label-md text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-50"
            >
              Criar tarefas
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => void sendMessage('Enviar lembrete por e-mail aos inscritos.')}
              className="shrink-0 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary rounded-md px-gutter-sm py-gutter-xs min-h-[34px] font-body text-label-md text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change ease-state-change cursor-pointer disabled:opacity-50"
            >
              Lembrete automático
            </button>
          </div>

          {/* Input row */}
          <form onSubmit={handleFormSubmit} className="flex items-center gap-gutter-sm">
            <label htmlFor="chat-input" className="sr-only">
              Mensagem para o Lume
            </label>
            <input
              id="chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="Escreva um pedido para o Lume..."
              className="flex-1 bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant focus:border-light-primary dark:focus:border-dark-primary focus:outline-none focus:ring-1 focus:ring-light-primary rounded-md px-gutter-md py-gutter-sm min-h-[42px] font-body text-body-md transition-colors duration-state-change ease-state-change"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Enviar mensagem"
              className="inline-flex items-center justify-center w-10 h-10 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md transition-colors duration-state-change ease-state-change shrink-0 cursor-pointer disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                send
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
