import React, { useState } from 'react';
import type { DashboardTab, LumeForm, TaskList, UserProfile } from '../types';
import { LumeBrandMark } from './LumeLogo';

interface PainelPrincipalScreenProps {
  user: UserProfile;
  forms: LumeForm[];
  taskLists: TaskList[];
  activeTab: DashboardTab;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onChangeTab: (tab: DashboardTab) => void;
  onOpenChatWithPrompt: (prompt?: string) => void;
  onOpenFormModal: (formId: string, initialTab?: 'campos' | 'respostas' | 'link') => void;
  onCreateBlankForm: () => void;
  onToggleTaskItem: (listId: string, itemId: string) => void;
  onAddTaskItem: (listId: string, text: string) => void;
  onDeleteTaskItem: (listId: string, itemId: string) => void;
  onCreateTaskList: (title: string) => void;
  onSignOut: () => void;
}

export const PainelPrincipalScreen: React.FC<PainelPrincipalScreenProps> = ({
  user,
  forms,
  taskLists,
  activeTab,
  darkMode,
  onToggleDarkMode,
  onChangeTab,
  onOpenChatWithPrompt,
  onOpenFormModal,
  onCreateBlankForm,
  onToggleTaskItem,
  onAddTaskItem,
  onDeleteTaskItem,
  onCreateTaskList,
  onSignOut,
}) => {
  const [promptInput, setPromptInput] = useState('');
  const [accountOpen, setAccountOpen] = useState(false);
  const [formFilter, setFormFilter] = useState<'todos' | 'Ativo' | 'Rascunho'>('todos');
  const [taskFilter, setTaskFilter] = useState<'todas' | 'pendentes' | 'concluidas'>('todas');
  const [newTaskTexts, setNewTaskTexts] = useState<Record<string, string>>({});
  const [newListTitle, setNewListTitle] = useState('');

  const activeForms = forms.filter((f) => f.status === 'Ativo');
  const highlightedForm = activeForms[0] || forms[0];
  const recentDraftForms = forms.filter((f) => f.id !== highlightedForm?.id);
  const primaryTaskList = taskLists[0];

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = promptInput.trim();
    if (!trimmed) {
      onOpenChatWithPrompt();
      return;
    }
    setPromptInput('');
    onOpenChatWithPrompt(trimmed);
  };

  const filteredForms = forms.filter((f) =>
    formFilter === 'todos' ? true : f.status === formFilter
  );

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* App Header */}
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-md">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onChangeTab('inicio')}
            className="flex items-center gap-gutter-sm shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            <LumeBrandMark size="md" />
            <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              Lume
            </span>
          </button>

          {/* Desktop nav links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 text-label-lg"
          >
            {(
              [
                { id: 'inicio', label: 'Início' },
                { id: 'formularios', label: 'Formulários' },
                { id: 'tarefas', label: 'Tarefas' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                aria-current={activeTab === item.id ? 'page' : undefined}
                className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-state-change ease-state-change border-b-2 ${
                  activeTab === item.id
                    ? 'border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary'
                    : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onOpenChatWithPrompt()}
              className="py-1 whitespace-nowrap shrink-0 cursor-pointer text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface border-b-2 border-transparent transition-colors duration-state-change ease-state-change"
            >
              Agente IA
            </button>
          </nav>

          {/* User profile button */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              aria-label={`Conta de ${user.name}`}
              aria-expanded={accountOpen}
              className="inline-flex items-center gap-gutter-sm bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-full pl-gutter-xs pr-gutter-sm py-gutter-xs transition-colors duration-state-change ease-state-change cursor-pointer min-h-[36px]"
            >
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md">
                {user.initials}
              </span>
              <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                {user.firstName}
              </span>
            </button>

            {accountOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setAccountOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 mt-2 w-64 z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm shadow-lg">
                  <div className="flex flex-col gap-0.5 pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
                    <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                      {user.name}
                    </span>
                    <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {user.email}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onToggleDarkMode();
                      setAccountOpen(false);
                    }}
                    className="w-full min-h-[40px] px-gutter-sm py-gutter-xs rounded-md flex items-center justify-between font-body text-body-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high cursor-pointer"
                  >
                    <span className="flex items-center gap-gutter-sm">
                      <span className="material-symbols-outlined text-title-md">
                        {darkMode ? 'light_mode' : 'dark_mode'}
                      </span>
                      <span>{darkMode ? 'Tema claro' : 'Tema escuro'}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      onSignOut();
                    }}
                    className="w-full min-h-[40px] px-gutter-sm py-gutter-xs rounded-md flex items-center gap-gutter-sm font-body text-body-md text-light-error dark:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/30 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md">logout</span>
                    <span>Sair da conta</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 px-page-margin pt-gutter-lg pb-24 md:pb-12">
        <div className="max-w-5xl mx-auto flex flex-col gap-gutter-lg">
          {activeTab === 'inicio' && (
            <>
              {/* Greeting & Assistant Prompt Composer */}
              <section className="flex flex-col gap-gutter-md" aria-labelledby="greeting-heading">
                <div className="flex flex-col gap-gutter-xs">
                  <h1
                    id="greeting-heading"
                    className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance"
                  >
                    Olá, {user.firstName}. O que vamos criar hoje?
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    Descreva um formulário, tarefa ou pedido para o seu agente.
                  </p>
                </div>

                {/* Prompt Box */}
                <form
                  onSubmit={handlePromptSubmit}
                  className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm"
                >
                  <label htmlFor="assistant-prompt" className="sr-only">
                    Peça algo ao Lume
                  </label>
                  <textarea
                    id="assistant-prompt"
                    rows={2}
                    value={promptInput}
                    onChange={(e) => setPromptInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handlePromptSubmit(e);
                      }
                    }}
                    placeholder="Ex: Crie um formulário de feedback com 5 perguntas..."
                    className="w-full resize-none border-0 bg-transparent p-0 text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:outline-none focus:ring-0 font-body text-body-md"
                  />
                  <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-xs">
                      <span className="inline-block w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
                      <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Agente pronto
                      </span>
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-gutter-xs bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change rounded-md px-gutter-md py-gutter-sm min-h-[40px] font-body text-label-lg whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        auto_awesome
                      </span>
                      <span>Enviar</span>
                    </button>
                  </div>
                </form>

                {/* Quick-action chips */}
                <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Sugestões rápidas">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenChatWithPrompt(
                        'Crie um formulário de inscrição simples com nome, e-mail e confirmação.'
                      )
                    }
                    className="inline-flex items-center gap-gutter-xs bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md px-gutter-sm py-gutter-xs min-h-[36px] font-body text-label-md text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary" aria-hidden="true">
                      description
                    </span>
                    <span>Criar formulário</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenChatWithPrompt(
                        'Organize o meu dia em uma lista de tarefas práticas por ordem de prioridade.'
                      )
                    }
                    className="inline-flex items-center gap-gutter-xs bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md px-gutter-sm py-gutter-xs min-h-[36px] font-body text-label-md text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary" aria-hidden="true">
                      checklist
                    </span>
                    <span>Organizar dia</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenChatWithPrompt(
                        'Me ajude a resumir minhas notas do encontro desta sexta em pontos objetivos.'
                      )
                    }
                    className="inline-flex items-center gap-gutter-xs bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md px-gutter-sm py-gutter-xs min-h-[36px] font-body text-label-md text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary" aria-hidden="true">
                      summarize
                    </span>
                    <span>Resumir notas</span>
                  </button>
                </div>
              </section>

              {/* Desktop 2-column grid for Em andamento + Recentes, single column on mobile */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
                {/* Highlighted Active Form Card */}
                {highlightedForm && (
                  <section
                    className="lg:col-span-7 flex flex-col gap-gutter-sm"
                    aria-labelledby="active-section-heading"
                  >
                    <div className="flex items-center justify-between">
                      <h2
                        id="active-section-heading"
                        className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface"
                      >
                        Em andamento
                      </h2>
                      <span className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {activeForms.length} {activeForms.length === 1 ? 'ativo' : 'ativos'}
                      </span>
                    </div>

                    <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
                      <header className="flex items-start justify-between gap-gutter-sm">
                        <div className="flex flex-col gap-gutter-xs">
                          <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                            {highlightedForm.title}
                          </h3>
                          <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {highlightedForm.fields.length} campos · {highlightedForm.responses.length}{' '}
                            {highlightedForm.responses.length === 1
                              ? 'resposta recebida'
                              : 'respostas recebidas'}
                          </p>
                        </div>
                        <span className="font-body text-label-md text-light-primary dark:text-dark-primary bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant rounded px-gutter-sm py-gutter-xs shrink-0">
                          {highlightedForm.status}
                        </span>
                      </header>

                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                        {highlightedForm.summaryNote ||
                          highlightedForm.description ||
                          'Formulário pronto para receber e organizar respostas automaticamente.'}
                      </p>

                      <footer className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => onOpenFormModal(highlightedForm.id, 'link')}
                          className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary underline-offset-2 hover:underline cursor-pointer text-left"
                        >
                          Link pronto para envio
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenFormModal(highlightedForm.id, 'respostas')}
                          className="bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change rounded-md px-gutter-md py-gutter-sm min-h-[40px] font-body text-label-lg whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>Abrir formulário</span>
                        </button>
                      </footer>
                    </article>
                  </section>
                )}

                {/* Recent Items */}
                <section
                  className="lg:col-span-5 flex flex-col gap-gutter-sm"
                  aria-labelledby="recent-heading"
                >
                  <div className="flex items-center justify-between">
                    <h2
                      id="recent-heading"
                      className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface"
                    >
                      Recentes
                    </h2>
                    <button
                      type="button"
                      onClick={() => onChangeTab('formularios')}
                      className="font-body text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                    >
                      Ver tudo
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-gutter-sm">
                    {recentDraftForms.slice(0, 2).map((form) => (
                      <button
                        key={form.id}
                        type="button"
                        onClick={() => onOpenFormModal(form.id, 'campos')}
                        className="w-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded p-gutter-md flex items-center justify-between gap-gutter-md transition-colors duration-state-change ease-state-change cursor-pointer"
                      >
                        <div className="flex items-center gap-gutter-md min-w-0">
                          <span
                            className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary shrink-0"
                            aria-hidden="true"
                          >
                            assignment
                          </span>
                          <div className="flex flex-col gap-gutter-xs min-w-0">
                            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                              {form.title}
                            </h3>
                            <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                              {form.status} · {form.fields.length} perguntas
                            </p>
                          </div>
                        </div>
                        <span
                          className="material-symbols-outlined text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                          aria-hidden="true"
                        >
                          chevron_right
                        </span>
                      </button>
                    ))}

                    {primaryTaskList && (
                      <button
                        type="button"
                        onClick={() => onChangeTab('tarefas')}
                        className="w-full text-left bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded p-gutter-md flex items-center justify-between gap-gutter-md transition-colors duration-state-change ease-state-change cursor-pointer"
                      >
                        <div className="flex items-center gap-gutter-md min-w-0">
                          <span
                            className="material-symbols-outlined text-title-lg text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                            aria-hidden="true"
                          >
                            task_alt
                          </span>
                          <div className="flex flex-col gap-gutter-xs min-w-0">
                            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                              {primaryTaskList.title}
                            </h3>
                            <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                              {primaryTaskList.items.every((i) => i.done)
                                ? 'Concluída'
                                : `${primaryTaskList.items.filter((i) => i.done).length}/${
                                    primaryTaskList.items.length
                                  } concluídos`}{' '}
                              · {primaryTaskList.items.length} itens
                            </p>
                          </div>
                        </div>
                        <span
                          className="material-symbols-outlined text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
                          aria-hidden="true"
                        >
                          chevron_right
                        </span>
                      </button>
                    )}
                  </div>
                </section>
              </div>
            </>
          )}

          {activeTab === 'formularios' && (
            <section className="flex flex-col gap-gutter-md" aria-labelledby="forms-page-heading">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <h1
                    id="forms-page-heading"
                    className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface"
                  >
                    Seus formulários
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Edite campos, acompanhe respostas recebidas e compartilhe links.
                  </p>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => onOpenChatWithPrompt('Quero criar um novo formulário.')}
                    className="min-h-[40px] px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:border-light-primary font-body text-label-md inline-flex items-center gap-gutter-xs cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-title-md text-light-primary dark:text-dark-primary">
                      auto_awesome
                    </span>
                    <span>Criar com Lume</span>
                  </button>
                  <button
                    type="button"
                    onClick={onCreateBlankForm}
                    className="min-h-[40px] px-gutter-md py-gutter-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-body text-label-md inline-flex items-center gap-gutter-xs cursor-pointer whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-title-md">add</span>
                    <span>Novo formulário</span>
                  </button>
                </div>
              </div>

              {/* Filter tabs */}
              <div className="inline-flex items-center gap-1 p-1 bg-light-surface-container-low dark:bg-dark-surface-container rounded-md self-start border border-light-outline-variant dark:border-dark-outline-variant">
                {(
                  [
                    { id: 'todos', label: `Todos (${forms.length})` },
                    { id: 'Ativo', label: `Ativos (${forms.filter((f) => f.status === 'Ativo').length})` },
                    {
                      id: 'Rascunho',
                      label: `Rascunhos (${forms.filter((f) => f.status === 'Rascunho').length})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFormFilter(tab.id)}
                    className={`px-gutter-md py-gutter-xs rounded text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                      formFilter === tab.id
                        ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Forms grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                {filteredForms.map((form) => (
                  <article
                    key={form.id}
                    className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-md"
                  >
                    <div className="flex flex-col gap-gutter-sm">
                      <div className="flex items-start justify-between gap-gutter-sm">
                        <div className="flex flex-col gap-gutter-xs">
                          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                            {form.title}
                          </h2>
                          <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {form.fields.length} campos · {form.responses.length}{' '}
                            {form.responses.length === 1 ? 'resposta' : 'respostas'}
                          </p>
                        </div>
                        <span
                          className={`font-body text-label-md rounded px-gutter-sm py-gutter-xs border shrink-0 ${
                            form.status === 'Ativo'
                              ? 'text-light-primary dark:text-dark-primary bg-light-surface-container-low dark:bg-dark-surface-container-high border-light-outline-variant dark:border-dark-outline-variant'
                              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                          }`}
                        >
                          {form.status}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                        {form.description || form.summaryNote || 'Sem descrição adicionada.'}
                      </p>
                    </div>

                    <footer className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => onOpenFormModal(form.id, 'link')}
                        className="font-body text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
                      >
                        Compartilhar link
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenFormModal(form.id, 'campos')}
                        className="min-h-[38px] px-gutter-md py-gutter-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-body text-label-md cursor-pointer whitespace-nowrap"
                      >
                        Abrir formulário
                      </button>
                    </footer>
                  </article>
                ))}
              </div>
            </section>
          )}

          {activeTab === 'tarefas' && (
            <section className="flex flex-col gap-gutter-md" aria-labelledby="tasks-page-heading">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <h1
                    id="tasks-page-heading"
                    className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface"
                  >
                    Suas tarefas
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Acompanhe listas criadas por você ou pelo Lume.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenChatWithPrompt('Crie uma nova lista de tarefas para organizar a semana.')
                  }
                  className="min-h-[40px] px-gutter-md py-gutter-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container font-body text-label-md inline-flex items-center gap-gutter-xs cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-title-md">auto_awesome</span>
                  <span>Criar lista com Lume</span>
                </button>
              </div>

              {/* Controls row */}
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="inline-flex items-center gap-1 p-1 bg-light-surface-container-low dark:bg-dark-surface-container rounded-md border border-light-outline-variant dark:border-dark-outline-variant">
                  {(
                    [
                      { id: 'todas', label: 'Todas' },
                      { id: 'pendentes', label: 'Pendentes' },
                      { id: 'concluidas', label: 'Concluídas' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setTaskFilter(f.id)}
                      className={`px-gutter-md py-gutter-xs rounded text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                        taskFilter === f.id
                          ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newListTitle.trim()) return;
                    onCreateTaskList(newListTitle.trim());
                    setNewListTitle('');
                  }}
                  className="flex items-center gap-gutter-xs"
                >
                  <input
                    type="text"
                    value={newListTitle}
                    onChange={(e) => setNewListTitle(e.target.value)}
                    placeholder="Nome de nova lista..."
                    className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-xs min-h-[38px] font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-[38px] px-gutter-md py-gutter-xs rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container hover:border-light-primary font-body text-label-md text-light-on-surface dark:text-dark-on-surface cursor-pointer whitespace-nowrap"
                  >
                    Adicionar lista
                  </button>
                </form>
              </div>

              {/* Task lists */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-start">
                {taskLists.map((list) => {
                  const doneCount = list.items.filter((i) => i.done).length;
                  const visibleItems = list.items.filter((item) => {
                    if (taskFilter === 'pendentes') return !item.done;
                    if (taskFilter === 'concluidas') return item.done;
                    return true;
                  });

                  return (
                    <article
                      key={list.id}
                      className="bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md"
                    >
                      <header className="flex items-center justify-between gap-gutter-sm">
                        <div>
                          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                            {list.title}
                          </h2>
                          <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                            {doneCount} de {list.items.length} concluídas
                          </p>
                        </div>
                        <span className="font-body text-label-md text-light-primary dark:text-dark-primary bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant rounded px-gutter-sm py-gutter-xs">
                          {doneCount === list.items.length && list.items.length > 0
                            ? 'Concluída'
                            : 'Em aberto'}
                        </span>
                      </header>

                      <ul className="flex flex-col divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
                        {visibleItems.length === 0 ? (
                          <li className="py-gutter-md font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            Nenhum item neste filtro.
                          </li>
                        ) : (
                          visibleItems.map((item) => (
                            <li
                              key={item.id}
                              className="py-gutter-sm flex items-center justify-between gap-gutter-sm"
                            >
                              <label className="flex items-center gap-gutter-sm cursor-pointer flex-1 min-w-0 min-h-[36px]">
                                <input
                                  type="checkbox"
                                  checked={item.done}
                                  onChange={() => onToggleTaskItem(list.id, item.id)}
                                  className="w-4 h-4 rounded border-light-outline-variant text-light-primary focus:ring-light-primary cursor-pointer"
                                />
                                <span
                                  className={`font-body text-body-md ${
                                    item.done
                                      ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                                      : 'text-light-on-surface dark:text-dark-on-surface'
                                  }`}
                                >
                                  {item.text}
                                </span>
                              </label>
                              <button
                                type="button"
                                onClick={() => onDeleteTaskItem(list.id, item.id)}
                                aria-label={`Remover tarefa ${item.text}`}
                                className="w-8 h-8 inline-flex items-center justify-center rounded text-light-on-surface-variant hover:text-light-error hover:bg-light-surface-container-low cursor-pointer shrink-0"
                              >
                                <span className="material-symbols-outlined text-title-md">close</span>
                              </button>
                            </li>
                          ))
                        )}
                      </ul>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const val = (newTaskTexts[list.id] || '').trim();
                          if (!val) return;
                          onAddTaskItem(list.id, val);
                          setNewTaskTexts((prev) => ({ ...prev, [list.id]: '' }));
                        }}
                        className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-gutter-sm"
                      >
                        <input
                          type="text"
                          value={newTaskTexts[list.id] || ''}
                          onChange={(e) =>
                            setNewTaskTexts((prev) => ({ ...prev, [list.id]: e.target.value }))
                          }
                          placeholder="Adicionar tarefa..."
                          className="flex-1 bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-md px-gutter-md py-gutter-xs min-h-[38px] font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="min-h-[38px] px-gutter-md py-gutter-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md cursor-pointer whitespace-nowrap"
                        >
                          Adicionar
                        </button>
                      </form>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Bottom Navigation Bar (Mobile) */}
      <nav
        aria-label="Navegação principal"
        className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant px-page-margin py-gutter-sm grid grid-cols-3 gap-gutter-sm"
      >
        {(
          [
            { id: 'inicio', label: 'Início', icon: 'home' },
            { id: 'formularios', label: 'Formulários', icon: 'description' },
            { id: 'tarefas', label: 'Tarefas', icon: 'checklist' },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs transition-colors duration-state-change ease-state-change cursor-pointer ${
                isActive
                  ? 'text-light-primary dark:text-dark-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-title-lg ${
                  isActive ? 'material-symbols-filled' : ''
                }`}
                aria-hidden="true"
              >
                {tab.icon}
              </span>
              <span className="font-body text-label-md">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
