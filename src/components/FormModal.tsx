import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { FormField, FormFieldType, LumeForm } from '../types';

interface FormModalProps {
  form: LumeForm;
  initialTab?: 'campos' | 'respostas' | 'link';
  onClose: () => void;
  onUpdateForm: (updated: LumeForm) => void;
  onOpenPublicPreview: (formId: string) => void;
}

export const FormModal: React.FC<FormModalProps> = ({
  form,
  initialTab = 'campos',
  onClose,
  onUpdateForm,
  onOpenPublicPreview,
}) => {
  const [activeTab, setActiveTab] = useState<'campos' | 'respostas' | 'link'>(initialTab);
  const [title, setTitle] = useState(form.title);
  const [description, setDescription] = useState(form.description || '');
  const [fields, setFields] = useState<FormField[]>(form.fields);
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<FormFieldType>('text');
  const [newFieldRequired, setNewFieldRequired] = useState(false);
  const [newFieldOptions, setNewFieldOptions] = useState('');
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const shareUrl = `${window.location.origin}/?form=${encodeURIComponent(form.id)}`;

  useEffect(() => {
    setTitle(form.title);
    setDescription(form.description || '');
    setFields(form.fields);
  }, [form]);

  useEffect(() => {
    QRCode.toDataURL(shareUrl, {
      width: 220,
      margin: 2,
      color: { dark: '#00454C', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [shareUrl]);

  const persistChanges = (nextFields: FormField[], nextStatus = form.status, nextTitle = title, nextDesc = description) => {
    onUpdateForm({
      ...form,
      title: nextTitle.trim() || form.title,
      description: nextDesc.trim(),
      status: nextStatus,
      fields: nextFields,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddField = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newFieldLabel.trim();
    if (!label) return;
    const options =
      newFieldType === 'select'
        ? newFieldOptions
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined;

    const added: FormField = {
      id: `campo-${Date.now().toString(36)}`,
      label,
      type: newFieldType,
      required: newFieldRequired,
      options: options && options.length > 0 ? options : newFieldType === 'select' ? ['Opção 1', 'Opção 2'] : undefined,
    };

    const next = [...fields, added];
    setFields(next);
    persistChanges(next);
    setNewFieldLabel('');
    setNewFieldOptions('');
    setNewFieldRequired(false);
  };

  const handleRemoveField = (fieldId: string) => {
    const next = fields.filter((f) => f.id !== fieldId);
    setFields(next);
    persistChanges(next);
  };

  const handleToggleRequired = (fieldId: string) => {
    const next = fields.map((f) => (f.id === fieldId ? { ...f, required: !f.required } : f));
    setFields(next);
    persistChanges(next);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  // Group counts for select fields
  const selectFields = form.fields.filter((f) => f.type === 'select' && f.options?.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-modal-title"
      className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center sm:p-gutter-md"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[90vh] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-t-xl sm:rounded-lg flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="px-gutter-lg py-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
          <div className="min-w-0">
            <h2
              id="form-modal-title"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface truncate"
            >
              {form.title}
            </h2>
            <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {fields.length} campos · {form.responses.length} respostas · {form.status}
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() =>
                persistChanges(fields, form.status === 'Ativo' ? 'Rascunho' : 'Ativo')
              }
              className={`min-h-[36px] px-gutter-md py-gutter-xs rounded-md border font-body text-label-md cursor-pointer whitespace-nowrap ${
                form.status === 'Ativo'
                  ? 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                  : 'border-light-primary bg-light-primary text-light-on-primary'
              }`}
            >
              {form.status === 'Ativo' ? 'Pausar formulário' : 'Publicar link'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar janela"
              className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md">close</span>
            </button>
          </div>
        </header>

        {/* Tabs */}
        <div className="px-gutter-lg pt-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-lg">
          {(
            [
              { id: 'campos', label: `Campos (${fields.length})` },
              { id: 'respostas', label: `Respostas (${form.responses.length})` },
              { id: 'link', label: 'Link e QR Code' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`pb-gutter-sm font-body text-label-lg border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === t.id
                  ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                  : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-md">
          {activeTab === 'campos' && (
            <>
              <div className="grid grid-cols-1 gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Título do formulário
                  </span>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onBlur={() => persistChanges(fields)}
                    className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Descrição
                  </span>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    onBlur={() => persistChanges(fields)}
                    placeholder="Instruções breves para quem vai preencher..."
                    className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Perguntas configuradas
                </h3>
                <ul className="flex flex-col gap-gutter-xs">
                  {fields.map((field, index) => (
                    <li
                      key={field.id}
                      className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-gutter-sm"
                    >
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                          <span className="tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {index + 1}.{' '}
                          </span>
                          {field.label}
                        </span>
                        <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Tipo: {field.type} · {field.required ? 'Obrigatório' : 'Opcional'}
                          {field.options?.length ? ` · Opções: ${field.options.join(', ')}` : ''}
                        </span>
                      </div>
                      <div className="flex items-center gap-gutter-xs shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleRequired(field.id)}
                          className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container font-body text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer"
                        >
                          {field.required ? 'Obrigatório' : 'Opcional'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveField(field.id)}
                          aria-label={`Remover campo ${field.label}`}
                          className="w-8 h-8 inline-flex items-center justify-center rounded text-light-on-surface-variant hover:text-light-error cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md">delete</span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Add field form */}
              <form
                onSubmit={handleAddField}
                className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm"
              >
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Adicionar novo campo
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                  <input
                    type="text"
                    value={newFieldLabel}
                    onChange={(e) => setNewFieldLabel(e.target.value)}
                    placeholder="Nome do campo"
                    className="sm:col-span-2 bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                  />
                  <select
                    value={newFieldType}
                    onChange={(e) => setNewFieldType(e.target.value as FormFieldType)}
                    className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                  >
                    <option value="text">Texto curto</option>
                    <option value="email">E-mail</option>
                    <option value="select">Lista de opções</option>
                    <option value="textarea">Texto longo</option>
                    <option value="checkbox">Caixa de confirmação</option>
                  </select>
                </div>

                {newFieldType === 'select' && (
                  <input
                    type="text"
                    value={newFieldOptions}
                    onChange={(e) => setNewFieldOptions(e.target.value)}
                    placeholder="Opções separadas por vírgula (ex: Manhã, Tarde, Noite)"
                    className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                  />
                )}

                <div className="flex items-center justify-between gap-gutter-sm">
                  <label className="inline-flex items-center gap-gutter-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newFieldRequired}
                      onChange={(e) => setNewFieldRequired(e.target.checked)}
                      className="w-4 h-4 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                    />
                    <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      Campo obrigatório
                    </span>
                  </label>
                  <button
                    type="submit"
                    className="min-h-[40px] px-gutter-md py-gutter-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md cursor-pointer"
                  >
                    Adicionar campo
                  </button>
                </div>
              </form>
            </>
          )}

          {activeTab === 'respostas' && (
            <div className="flex flex-col gap-gutter-md">
              {selectFields.length > 0 && form.responses.length > 0 && (
                <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Resumo agrupado pelo Lume
                  </h3>
                  {selectFields.map((sf) => {
                    const counts = (sf.options || []).map((opt) => ({
                      opt,
                      count: form.responses.filter((r) => r.answers[sf.id] === opt).length,
                    }));
                    return (
                      <div key={sf.id} className="flex flex-col gap-gutter-xs">
                        <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {sf.label}
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm">
                          {counts.map((c) => (
                            <div
                              key={c.opt}
                              className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-sm flex items-center justify-between"
                            >
                              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                                {c.opt}
                              </span>
                              <span className="font-mono text-label-lg text-light-primary dark:text-dark-primary tabular-nums">
                                {c.count}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {form.responses.length === 0 ? (
                <div className="py-8 text-center flex flex-col items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-3xl text-light-on-surface-variant">
                    inbox
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Nenhuma resposta recebida ainda. Compartilhe o link para começar a coletar.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-gutter-sm">
                  {form.responses.map((resp) => (
                    <article
                      key={resp.id}
                      className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {resp.answers[fields[0]?.id] || resp.answers.nome || 'Participante'}
                        </span>
                        <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {new Date(resp.submittedAt).toLocaleString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-gutter-md gap-y-gutter-xs pt-gutter-xs border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                        {fields.map((f) => {
                          const val = resp.answers[f.id];
                          if (!val) return null;
                          return (
                            <div key={f.id} className="flex flex-col">
                              <dt className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {f.label}
                              </dt>
                              <dd className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                                {val}
                              </dd>
                            </div>
                          );
                        })}
                      </dl>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'link' && (
            <div className="flex flex-col gap-gutter-md">
              <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
                <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Link de compartilhamento
                </span>
                <div className="flex items-center gap-gutter-sm">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="flex-1 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-sm font-mono text-label-md text-light-on-surface dark:text-dark-on-surface"
                  />
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="min-h-[40px] px-gutter-md py-gutter-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md cursor-pointer whitespace-nowrap"
                  >
                    {copied ? 'Copiado!' : 'Copiar link'}
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-gutter-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md">
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt={`QR Code do formulário ${form.title}`}
                    className="w-36 h-36 rounded border border-light-outline-variant bg-white p-1 shrink-0"
                  />
                )}
                <div className="flex flex-col gap-gutter-sm">
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    QR Code pronto para compartilhar
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Escaneie ou envie o link para coletar respostas em tempo real. Você também pode testar o preenchimento agora.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (form.status !== 'Ativo') {
                        persistChanges(fields, 'Ativo');
                      }
                      onOpenPublicPreview(form.id);
                    }}
                    className="self-start min-h-[40px] px-gutter-md py-gutter-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:border-light-primary font-body text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer inline-flex items-center gap-gutter-xs"
                  >
                    <span className="material-symbols-outlined text-title-md">open_in_new</span>
                    <span>Visualizar como visitante</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
