/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ConversaAgenteScreen } from './components/ConversaAgenteScreen';
import { EntrarScreen } from './components/EntrarScreen';
import { FormModal } from './components/FormModal';
import { PainelPrincipalScreen } from './components/PainelPrincipalScreen';
import { PublicFormView } from './components/PublicFormView';
import {
  INITIAL_CHAT_THREAD,
  INITIAL_FORMS,
  INITIAL_TASK_LISTS,
} from './data/seedData';
import type {
  AppScreen,
  ChatMessage,
  ChatThread,
  DashboardTab,
  LumeForm,
  TaskList,
  UserProfile,
} from './types';

const STORAGE_KEYS = {
  USER: 'lume_user_v1',
  FORMS: 'lume_forms_v1',
  TASKS: 'lume_tasks_v1',
  THREADS: 'lume_threads_v1',
  DARK_MODE: 'lume_dark_mode_v1',
};

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() =>
    readJsonStorage<UserProfile | null>(STORAGE_KEYS.USER, null)
  );
  const [forms, setForms] = useState<LumeForm[]>(() =>
    readJsonStorage<LumeForm[]>(STORAGE_KEYS.FORMS, INITIAL_FORMS)
  );
  const [taskLists, setTaskLists] = useState<TaskList[]>(() =>
    readJsonStorage<TaskList[]>(STORAGE_KEYS.TASKS, INITIAL_TASK_LISTS)
  );
  const [threads, setThreads] = useState<ChatThread[]>(() =>
    readJsonStorage<ChatThread[]>(STORAGE_KEYS.THREADS, [INITIAL_CHAT_THREAD])
  );
  const [activeThreadId, setActiveThreadId] = useState<string>(
    () => threads[0]?.id || INITIAL_CHAT_THREAD.id
  );
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    readJsonStorage<boolean>(STORAGE_KEYS.DARK_MODE, false)
  );

  // Check if URL points to a public shared form (?form=...)
  const initialSharedFormId = new URLSearchParams(window.location.search).get('form');

  const [screen, setScreen] = useState<AppScreen>(() => {
    if (initialSharedFormId) return 'public-form';
    return user ? 'dashboard' : 'auth';
  });
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('inicio');
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [modalFormState, setModalFormState] = useState<{
    formId: string;
    tab: 'campos' | 'respostas' | 'link';
  } | null>(null);
  const [publicFormId, setPublicFormId] = useState<string | null>(initialSharedFormId);
  const [remotePublicForm, setRemotePublicForm] = useState<LumeForm | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(STORAGE_KEYS.DARK_MODE, JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FORMS, JSON.stringify(forms));
  }, [forms]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(taskLists));
  }, [taskLists]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.THREADS, JSON.stringify(threads));
  }, [threads]);

  // Sync active/published forms to server in-memory store for shared links
  useEffect(() => {
    forms.forEach((f) => {
      if (f.status === 'Ativo') {
        fetch('/api/forms/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(f),
        }).catch(() => {});
      }
    });
  }, [forms]);

  // If viewing a shared ?form=... not in localStorage, attempt server lookup
  useEffect(() => {
    if (screen === 'public-form' && publicFormId) {
      const localMatch = forms.find((f) => f.id === publicFormId);
      if (!localMatch) {
        fetch(`/api/forms/${encodeURIComponent(publicFormId)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data?.form) setRemotePublicForm(data.form);
          })
          .catch(() => {});
      }
    }
  }, [screen, publicFormId, forms]);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) || threads[0] || INITIAL_CHAT_THREAD;

  const handleSignIn = (profile: UserProfile) => {
    setUser(profile);
    setScreen('dashboard');
    setDashboardTab('inicio');
  };

  const handleSignOut = () => {
    setUser(null);
    setScreen('auth');
  };

  const handleOpenChatWithPrompt = (prompt?: string) => {
    if (prompt) {
      setPendingPrompt(prompt);
    }
    setScreen('chat');
  };

  const handleNewChat = () => {
    const now = new Date();
    const label = `Hoje, ${now.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    const newThread: ChatThread = {
      id: `thread-${Date.now().toString(36)}`,
      title: 'Nova conversa',
      dateLabel: label,
      messages: [],
      updatedAt: now.toISOString(),
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
  };

  const handleAppendMessages = (newMessages: ChatMessage[]) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: [...t.messages, ...newMessages],
              updatedAt: new Date().toISOString(),
            }
          : t
      )
    );
  };

  const handleCreateOrUpdateForm = (form: LumeForm) => {
    setForms((prev) => {
      const exists = prev.some((f) => f.id === form.id);
      if (exists) {
        return prev.map((f) => (f.id === form.id ? form : f));
      }
      return [form, ...prev];
    });
  };

  const handlePublishForm = (formId: string) => {
    setForms((prev) =>
      prev.map((f) =>
        f.id === formId
          ? {
              ...f,
              status: 'Ativo',
              summaryNote: 'Link publicado e pronto para receber respostas.',
              updatedAt: new Date().toISOString(),
            }
          : f
      )
    );
  };

  const handleCreateBlankForm = () => {
    const newForm: LumeForm = {
      id: `form-${Date.now().toString(36)}`,
      title: 'Novo formulário',
      description: 'Descreva aqui o objetivo deste formulário.',
      status: 'Rascunho',
      fields: [
        { id: 'nome', label: 'Nome completo', type: 'text', required: true },
        { id: 'email', label: 'E-mail', type: 'email', required: true },
      ],
      responses: [],
      updatedAt: new Date().toISOString(),
    };
    setForms((prev) => [newForm, ...prev]);
    setModalFormState({ formId: newForm.id, tab: 'campos' });
  };

  const handleCreateTaskListFromChat = (list: TaskList) => {
    setTaskLists((prev) => [list, ...prev]);
  };

  const handleCreateTaskList = (title: string) => {
    const newList: TaskList = {
      id: `tasks-${Date.now().toString(36)}`,
      title,
      items: [],
      updatedAt: new Date().toISOString(),
    };
    setTaskLists((prev) => [newList, ...prev]);
  };

  const handleToggleTaskItem = (listId: string, itemId: string) => {
    setTaskLists((prev) =>
      prev.map((list) =>
        list.id === listId
          ? {
              ...list,
              items: list.items.map((item) =>
                item.id === itemId ? { ...item, done: !item.done } : item
              ),
              updatedAt: new Date().toISOString(),
            }
          : list
      )
    );
  };

  const handleAddTaskItem = (listId: string, text: string) => {
    setTaskLists((prev) =>
      prev.map((list) =>
        list.id === listId
          ? {
              ...list,
              items: [
                ...list.items,
                { id: `task-${Date.now().toString(36)}`, text, done: false },
              ],
              updatedAt: new Date().toISOString(),
            }
          : list
      )
    );
  };

  const handleDeleteTaskItem = (listId: string, itemId: string) => {
    setTaskLists((prev) =>
      prev.map((list) =>
        list.id === listId
          ? {
              ...list,
              items: list.items.filter((i) => i.id !== itemId),
              updatedAt: new Date().toISOString(),
            }
          : list
      )
    );
  };

  const handleSubmitPublicResponse = async (
    formId: string,
    answers: Record<string, string>
  ) => {
    const newResponse = {
      id: `resp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      submittedAt: new Date().toISOString(),
      answers,
    };

    setForms((prev) =>
      prev.map((f) =>
        f.id === formId
          ? {
              ...f,
              responses: [newResponse, ...f.responses],
              summaryNote: 'Última confirmação recebida agora há pouco.',
              updatedAt: new Date().toISOString(),
            }
          : f
      )
    );

    await fetch(`/api/forms/${encodeURIComponent(formId)}/responses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers }),
    }).catch(() => {});
  };

  const modalForm = modalFormState
    ? forms.find((f) => f.id === modalFormState.formId) || null
    : null;

  if (screen === 'public-form' && publicFormId) {
    const targetForm =
      forms.find((f) => f.id === publicFormId) || remotePublicForm || forms[0];
    return (
      <PublicFormView
        form={targetForm}
        onSubmitResponse={handleSubmitPublicResponse}
        onBackToWorkspace={
          user
            ? () => {
                window.history.replaceState({}, '', '/');
                setPublicFormId(null);
                setScreen('dashboard');
              }
            : undefined
        }
      />
    );
  }

  if (!user || screen === 'auth') {
    return <EntrarScreen onSignIn={handleSignIn} />;
  }

  return (
    <>
      {screen === 'dashboard' && (
        <PainelPrincipalScreen
          user={user}
          forms={forms}
          taskLists={taskLists}
          activeTab={dashboardTab}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onChangeTab={setDashboardTab}
          onOpenChatWithPrompt={handleOpenChatWithPrompt}
          onOpenFormModal={(formId, tab = 'campos') =>
            setModalFormState({ formId, tab })
          }
          onCreateBlankForm={handleCreateBlankForm}
          onToggleTaskItem={handleToggleTaskItem}
          onAddTaskItem={handleAddTaskItem}
          onDeleteTaskItem={handleDeleteTaskItem}
          onCreateTaskList={handleCreateTaskList}
          onSignOut={handleSignOut}
        />
      )}

      {screen === 'chat' && (
        <ConversaAgenteScreen
          user={user}
          thread={activeThread}
          forms={forms}
          activeFormId={forms[0]?.id || null}
          pendingPrompt={pendingPrompt}
          onConsumePendingPrompt={() => setPendingPrompt(null)}
          onBack={() => setScreen('dashboard')}
          onNewChat={handleNewChat}
          onAppendMessages={handleAppendMessages}
          onCreateOrUpdateForm={handleCreateOrUpdateForm}
          onPublishForm={handlePublishForm}
          onCreateTaskList={handleCreateTaskListFromChat}
          onToggleTaskItemInChat={handleToggleTaskItem}
          onOpenFormModal={(formId, tab = 'campos') =>
            setModalFormState({ formId, tab })
          }
          onGoToTasks={() => {
            setDashboardTab('tarefas');
            setScreen('dashboard');
          }}
        />
      )}

      {modalForm && modalFormState && (
        <FormModal
          form={modalForm}
          initialTab={modalFormState.tab}
          onClose={() => setModalFormState(null)}
          onUpdateForm={handleCreateOrUpdateForm}
          onOpenPublicPreview={(formId) => {
            setModalFormState(null);
            setPublicFormId(formId);
            setScreen('public-form');
          }}
        />
      )}
    </>
  );
}
