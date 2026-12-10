export type AuthProvider = 'apple' | 'google' | 'email';

export interface UserProfile {
  name: string;
  firstName: string;
  initials: string;
  email: string;
  provider: AuthProvider;
}

export type FormFieldType = 'text' | 'email' | 'select' | 'textarea' | 'checkbox';

export interface FormField {
  id: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  options?: string[];
}

export interface FormResponse {
  id: string;
  submittedAt: string;
  answers: Record<string, string>;
}

export interface LumeForm {
  id: string;
  title: string;
  description?: string;
  status: 'Ativo' | 'Rascunho';
  summaryNote?: string;
  fields: FormField[];
  responses: FormResponse[];
  updatedAt: string;
}

export interface TaskItem {
  id: string;
  text: string;
  done: boolean;
}

export interface TaskList {
  id: string;
  title: string;
  items: TaskItem[];
  updatedAt: string;
}

export interface ReminderDraft {
  subject: string;
  recipientsSummary: string;
  body: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  formId?: string;
  formSnapshot?: {
    title: string;
    status: 'Ativo' | 'Rascunho';
    fields: FormField[];
  };
  taskListId?: string;
  taskListSnapshot?: {
    title: string;
    items: TaskItem[];
  };
  qrFormId?: string;
  reminderDraft?: ReminderDraft;
}

export interface ChatThread {
  id: string;
  title: string;
  dateLabel: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export type AppScreen = 'auth' | 'dashboard' | 'chat' | 'public-form';
export type DashboardTab = 'inicio' | 'formularios' | 'tarefas';
