import React, { useState } from 'react';
import type { AuthProvider, UserProfile } from '../types';
import { LumeBrandMark } from './LumeLogo';

interface EntrarScreenProps {
  onSignIn: (user: UserProfile) => void;
}

function buildProfileFromEmail(email: string, provider: AuthProvider): UserProfile {
  const localPart = email.split('@')[0] || 'marina';
  const cleaned = localPart
    .replace(/[._-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const formattedParts = cleaned.map(
    (part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
  );
  const name =
    formattedParts.length > 0 ? formattedParts.join(' ') : 'Marina Almeida';
  const firstName = formattedParts[0] || 'Marina';
  const initials =
    formattedParts.length >= 2
      ? `${formattedParts[0][0]}${formattedParts[1][0]}`.toUpperCase()
      : firstName.slice(0, 2).toUpperCase();

  return {
    name,
    firstName,
    initials,
    email: email.trim(),
    provider,
  };
}

export const EntrarScreen: React.FC<EntrarScreenProps> = ({ onSignIn }) => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [legalModal, setLegalModal] = useState<'termos' | 'privacidade' | null>(null);

  const handleSocialSignIn = (provider: 'apple' | 'google') => {
    onSignIn({
      name: 'Marina Almeida',
      firstName: 'Marina',
      initials: 'MA',
      email: 'marina.almeida@exemplo.com.br',
      provider,
    });
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Informe um endereço de e-mail válido.');
      return;
    }
    setEmailError(null);
    onSignIn(buildProfileFromEmail(trimmed, 'email'));
  };

  return (
    <div className="min-h-screen flex flex-col lg:grid lg:grid-cols-2 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest">
      {/* Upper / Left tinted welcome zone */}
      <header className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b lg:border-b-0 lg:border-r border-light-outline-variant dark:border-dark-outline-variant px-page-margin lg:px-12 pt-gutter-xl pb-gutter-xl lg:py-16 flex flex-col justify-center">
        <div className="w-full max-w-lg mx-auto flex flex-col gap-gutter-lg">
          {/* Brand mark */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-gutter-sm">
              <LumeBrandMark size="md" />
              <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                Lume
              </span>
            </div>
            <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container rounded px-gutter-sm py-gutter-xs whitespace-nowrap shrink-0">
              Assistente pessoal
            </span>
          </div>

          {/* Editorial headline */}
          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              Seu agente pessoal para criar, planejar e resolver.
            </h1>
            <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
              Peça um formulário, organize tarefas ou tire dúvidas em segundos.
            </p>
          </div>

          {/* Conversational preview card */}
          <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-start gap-gutter-sm">
              <span
                className="material-symbols-outlined text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0 mt-gutter-xs"
                aria-hidden="true"
              >
                person
              </span>
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                “Crie um formulário de inscrição para o encontro de sexta.”
              </p>
            </div>
            <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-start gap-gutter-sm">
              <span
                className="inline-block w-2 h-2 rounded-full bg-accent shrink-0 mt-gutter-sm"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-gutter-xs">
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Pronto — 4 campos configurados e link de resposta gerado.
                </p>
                <div className="flex items-center gap-gutter-sm">
                  <span className="font-body text-label-md text-light-primary dark:text-dark-primary">
                    Nome · E-mail · Horário · Confirmação
                  </span>
                </div>
              </div>
            </div>
          </article>
        </div>
      </header>

      {/* Lower / Right crisp auth surface */}
      <main className="flex-1 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-page-margin lg:px-12 pt-gutter-xl pb-gutter-lg lg:py-16 flex flex-col justify-between lg:justify-center">
        <div className="w-full max-w-md mx-auto flex flex-col justify-between flex-1 lg:flex-initial gap-gutter-xl">
          <section className="flex flex-col gap-gutter-md" aria-labelledby="auth-heading">
            <div className="flex flex-col gap-gutter-xs">
              <h2
                id="auth-heading"
                className="font-title text-title-md lg:text-title-lg text-light-on-surface dark:text-dark-on-surface"
              >
                Entre para começar
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Escolha sua conta preferida para acessar seu assistente.
              </p>
            </div>

            {/* Social auth buttons */}
            <div className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => handleSocialSignIn('apple')}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-gutter-sm bg-light-inverse-surface dark:bg-dark-inverse-surface text-light-inverse-on-surface dark:text-dark-inverse-on-surface hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:opacity-80 transition-opacity duration-state-change ease-state-change rounded-md px-gutter-lg py-gutter-md font-body text-label-lg cursor-pointer"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                </svg>
                <span>Continuar com Apple</span>
              </button>

              <button
                type="button"
                onClick={() => handleSocialSignIn('google')}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:bg-light-surface-container transition-colors duration-state-change ease-state-change rounded-md px-gutter-lg py-gutter-md font-body text-label-lg cursor-pointer"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                  />
                </svg>
                <span>Continuar com Google</span>
              </button>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-gutter-md py-gutter-xs">
              <div className="h-px flex-1 bg-light-outline-variant dark:bg-dark-outline-variant" />
              <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ou
              </span>
              <div className="h-px flex-1 bg-light-outline-variant dark:bg-dark-outline-variant" />
            </div>

            {/* Email form */}
            <form onSubmit={handleEmailSubmit} className="flex flex-col gap-gutter-sm" noValidate>
              <label className="w-full flex flex-col gap-gutter-xs">
                <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Seu e-mail
                </span>
                <div className="relative flex items-center">
                  <span
                    aria-hidden="true"
                    className="material-symbols-outlined text-title-lg text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-gutter-md pointer-events-none"
                  >
                    mail
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(null);
                    }}
                    placeholder="voce@exemplo.com.br"
                    inputMode="email"
                    required
                    className="w-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant focus:border-light-primary dark:focus:border-dark-primary focus:outline-none focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary rounded-md pl-10 pr-gutter-md py-gutter-sm min-h-[44px] font-body text-body-md transition-colors duration-state-change ease-state-change"
                  />
                </div>
              </label>

              {emailError && (
                <p role="alert" className="font-body text-label-md text-light-error dark:text-dark-error">
                  {emailError}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-gutter-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change rounded-md px-gutter-lg py-gutter-sm font-body text-label-lg cursor-pointer"
              >
                <span>Entrar com e-mail</span>
              </button>
            </form>
          </section>

          {/* Footer */}
          <footer className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
            <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-center text-pretty">
              Ao continuar, você concorda com os{' '}
              <button
                type="button"
                onClick={() => setLegalModal('termos')}
                className="text-light-primary dark:text-dark-primary underline underline-offset-2 cursor-pointer"
              >
                Termos de Uso
              </button>{' '}
              e a{' '}
              <button
                type="button"
                onClick={() => setLegalModal('privacidade')}
                className="text-light-primary dark:text-dark-primary underline underline-offset-2 cursor-pointer"
              >
                Política de Privacidade
              </button>
              .
            </p>
          </footer>
        </div>
      </main>

      {/* Legal info modal */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-gutter-md"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="w-full max-w-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3
                id="legal-modal-title"
                className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface"
              >
                {legalModal === 'termos' ? 'Termos de Uso' : 'Política de Privacidade'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Fechar"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md">close</span>
              </button>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {legalModal === 'termos'
                ? 'O Lume é um assistente pessoal para criação de formulários, organização de listas de tarefas e apoio em fluxos diários. Os rascunhos e respostas criados ficam salvos localmente no seu navegador.'
                : 'Suas conversas com o Lume são processadas apenas para gerar as respostas e formulários solicitados durante a sessão, sem compartilhamento de dados pessoais com terceiros.'}
            </p>
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="w-full min-h-[44px] bg-light-primary text-light-on-primary rounded-md px-gutter-md py-gutter-sm font-body text-label-lg cursor-pointer"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
