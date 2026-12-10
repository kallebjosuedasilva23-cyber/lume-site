import React, { useState } from 'react';
import type { LumeForm } from '../types';
import { LumeBrandMark } from './LumeLogo';

interface PublicFormViewProps {
  form: LumeForm;
  onSubmitResponse: (formId: string, answers: Record<string, string>) => Promise<void> | void;
  onBackToWorkspace?: () => void;
}

export const PublicFormView: React.FC<PublicFormViewProps> = ({
  form,
  onSubmitResponse,
  onBackToWorkspace,
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    for (const field of form.fields) {
      if (field.required && !(answers[field.id] || '').trim()) {
        setError(`Preencha o campo obrigatório: ${field.label}`);
        return;
      }
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmitResponse(form.id, answers);
      setSubmitted(true);
    } catch {
      setError('Não foi possível enviar sua resposta. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-page-margin py-gutter-xl">
      <div className="max-w-xl mx-auto flex flex-col gap-gutter-lg">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-gutter-sm">
            <LumeBrandMark size="md" />
            <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              Lume
            </span>
          </div>
          {onBackToWorkspace && (
            <button
              type="button"
              onClick={onBackToWorkspace}
              className="min-h-[38px] px-gutter-md py-gutter-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:bg-light-surface-container-low font-body text-label-md cursor-pointer inline-flex items-center gap-gutter-xs"
            >
              <span className="material-symbols-outlined text-title-md">arrow_back</span>
              <span>Voltar ao painel</span>
            </button>
          )}
        </header>

        <main className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
          {submitted ? (
            <div className="py-gutter-lg flex flex-col items-center text-center gap-gutter-md">
              <span className="w-12 h-12 rounded-full bg-light-primary/10 text-light-primary dark:text-dark-primary inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">check_circle</span>
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Resposta registrada!
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Obrigado por preencher “{form.title}”.
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setSubmitted(false);
                  }}
                  className="min-h-[42px] px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-md cursor-pointer"
                >
                  Enviar outra resposta
                </button>
                {onBackToWorkspace && (
                  <button
                    type="button"
                    onClick={onBackToWorkspace}
                    className="min-h-[42px] px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-body text-label-md cursor-pointer"
                  >
                    Ver respostas no painel
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-gutter-xs pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
                <h1 className="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface">
                  {form.title}
                </h1>
                {form.description && (
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {form.description}
                  </p>
                )}
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
                {form.fields.map((field) => (
                  <label key={field.id} className="flex flex-col gap-gutter-xs">
                    <span className="font-body text-label-lg text-light-on-surface dark:text-dark-on-surface">
                      {field.label}{' '}
                      {field.required && (
                        <span className="text-light-error dark:text-dark-error">*</span>
                      )}
                    </span>

                    {field.type === 'textarea' ? (
                      <textarea
                        rows={3}
                        value={answers[field.id] || ''}
                        onChange={(e) =>
                          setAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))
                        }
                        required={field.required}
                        className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                      />
                    ) : field.type === 'select' ? (
                      <select
                        value={answers[field.id] || ''}
                        onChange={(e) =>
                          setAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))
                        }
                        required={field.required}
                        className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-sm min-h-[44px] font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                      >
                        <option value="">Selecione uma opção...</option>
                        {(field.options || []).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : field.type === 'checkbox' ? (
                      <span className="inline-flex items-center gap-gutter-sm min-h-[40px]">
                        <input
                          type="checkbox"
                          checked={answers[field.id] === 'Sim'}
                          onChange={(e) =>
                            setAnswers((prev) => ({
                              ...prev,
                              [field.id]: e.target.checked ? 'Sim' : 'Não',
                            }))
                          }
                          className="w-4 h-4 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                        />
                        <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          Sim, confirmar
                        </span>
                      </span>
                    ) : (
                      <input
                        type={field.type === 'email' ? 'email' : 'text'}
                        value={answers[field.id] || ''}
                        onChange={(e) =>
                          setAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))
                        }
                        required={field.required}
                        className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-sm min-h-[44px] font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:outline-none"
                      />
                    )}
                  </label>
                ))}

                {error && (
                  <p role="alert" className="font-body text-label-md text-light-error dark:text-dark-error">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-body text-label-lg cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Enviando...' : 'Enviar resposta'}
                </button>
              </form>
            </>
          )}
        </main>
      </div>
    </div>
  );
};
