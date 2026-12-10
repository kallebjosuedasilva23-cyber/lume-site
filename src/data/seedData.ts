import type { ChatThread, FormResponse, LumeForm, TaskList, UserProfile } from '../types';

export const DEFAULT_USER: UserProfile = {
  name: 'Marina Almeida',
  firstName: 'Marina',
  initials: 'MA',
  email: 'marina.almeida@exemplo.com.br',
  provider: 'google',
};

const SEEDED_ENCONTRO_RESPONSES: FormResponse[] = [
  { id: 'r-18', submittedAt: '2026-12-10T11:39:00-08:00', answers: { nome: 'Lucas Ferreira', email: 'lucas.f@exemplo.com.br', horario: '19h30', obs: 'Levo bebidas sem álcool.' } },
  { id: 'r-17', submittedAt: '2026-12-10T11:24:00-08:00', answers: { nome: 'Camila Duarte', email: 'camila.duarte@exemplo.com.br', horario: '18h', obs: 'Sem restrições.' } },
  { id: 'r-16', submittedAt: '2026-12-10T11:05:00-08:00', answers: { nome: 'Rafael Nogueira', email: 'rafael.n@exemplo.com.br', horario: '19h30', obs: 'Opção vegetariana se possível.' } },
  { id: 'r-15', submittedAt: '2026-12-10T10:48:00-08:00', answers: { nome: 'Beatriz Monteiro', email: 'bia.monteiro@exemplo.com.br', horario: '19h30', obs: '' } },
  { id: 'r-14', submittedAt: '2026-12-10T10:30:00-08:00', answers: { nome: 'Thiago Costa', email: 'thiago.c@exemplo.com.br', horario: '18h', obs: 'Chego 18h15.' } },
  { id: 'r-13', submittedAt: '2026-12-10T10:12:00-08:00', answers: { nome: 'Juliana Pires', email: 'ju.pires@exemplo.com.br', horario: '19h30', obs: '' } },
  { id: 'r-12', submittedAt: '2026-12-10T09:55:00-08:00', answers: { nome: 'Henrique Salles', email: 'henrique@exemplo.com.br', horario: '18h', obs: 'Intolerância à lactose.' } },
  { id: 'r-11', submittedAt: '2026-12-10T09:41:00-08:00', answers: { nome: 'Fernanda Lopes', email: 'fe.lopes@exemplo.com.br', horario: '19h30', obs: '' } },
  { id: 'r-10', submittedAt: '2026-12-10T09:20:00-08:00', answers: { nome: 'Gabriel Azevedo', email: 'gabriel.a@exemplo.com.br', horario: '19h30', obs: '' } },
  { id: 'r-9', submittedAt: '2026-12-10T09:04:00-08:00', answers: { nome: 'Larissa Ribeiro', email: 'larissa@exemplo.com.br', horario: '18h', obs: '' } },
  { id: 'r-8', submittedAt: '2026-12-09T19:40:00-08:00', answers: { nome: 'André Martins', email: 'andre.m@exemplo.com.br', horario: '19h30', obs: '' } },
  { id: 'r-7', submittedAt: '2026-12-09T19:12:00-08:00', answers: { nome: 'Patrícia Vieira', email: 'patricia@exemplo.com.br', horario: '18h', obs: '' } },
  { id: 'r-6', submittedAt: '2026-12-09T18:50:00-08:00', answers: { nome: 'Bruno Carvalho', email: 'bruno.c@exemplo.com.br', horario: '19h30', obs: 'Vou com +1 convidado.' } },
  { id: 'r-5', submittedAt: '2026-12-09T18:20:00-08:00', answers: { nome: 'Isabela Teixeira', email: 'isabela@exemplo.com.br', horario: '18h', obs: '' } },
  { id: 'r-4', submittedAt: '2026-12-09T17:45:00-08:00', answers: { nome: 'Rodrigo Moura', email: 'rodrigo.m@exemplo.com.br', horario: '19h30', obs: '' } },
  { id: 'r-3', submittedAt: '2026-12-09T17:10:00-08:00', answers: { nome: 'Amanda Silva', email: 'amanda.s@exemplo.com.br', horario: '18h', obs: '' } },
  { id: 'r-2', submittedAt: '2026-12-09T16:33:00-08:00', answers: { nome: 'Daniel Rocha', email: 'daniel.r@exemplo.com.br', horario: '19h30', obs: '' } },
  { id: 'r-1', submittedAt: '2026-12-09T16:00:00-08:00', answers: { nome: 'Carla Mendes', email: 'carla.m@exemplo.com.br', horario: '18h', obs: '' } },
];

export const INITIAL_FORMS: LumeForm[] = [
  {
    id: 'form-encontro-sexta',
    title: 'Inscrição Encontro de Sexta',
    description: 'Confirme sua presença e escolha o melhor horário para o encontro desta sexta-feira.',
    status: 'Ativo',
    summaryNote: 'Última confirmação recebida há 12 min. O agente agrupou os horários preferidos automaticamente.',
    fields: [
      { id: 'nome', label: 'Nome completo', type: 'text', required: true },
      { id: 'email', label: 'E-mail', type: 'email', required: true },
      { id: 'horario', label: 'Horário', type: 'select', required: true, options: ['18h', '19h30'] },
      { id: 'obs', label: 'Observações', type: 'textarea', required: false },
    ],
    responses: SEEDED_ENCONTRO_RESPONSES,
    updatedAt: '2026-12-10T11:41:00-08:00',
  },
  {
    id: 'form-pesquisa-satisfacao',
    title: 'Pesquisa de satisfação',
    description: 'Coleta rápida de impressões após o encontro da equipe.',
    status: 'Rascunho',
    summaryNote: 'Rascunho criado para envio pós-evento.',
    fields: [
      { id: 'q1', label: 'Como você avalia a organização geral?', type: 'select', required: true, options: ['Excelente', 'Boa', 'Regular', 'Precisa melhorar'] },
      { id: 'q2', label: 'O horário escolhido funcionou para você?', type: 'select', required: true, options: ['Sim', 'Parcialmente', 'Não'] },
      { id: 'q3', label: 'O local foi de fácil acesso?', type: 'select', required: true, options: ['Sim', 'Mais ou menos', 'Não'] },
      { id: 'q4', label: 'O que você mais gostou no encontro?', type: 'textarea', required: false },
      { id: 'q5', label: 'Sugestões para o próximo encontro', type: 'textarea', required: false },
      { id: 'q6', label: 'Deseja ajudar a organizar a próxima edição?', type: 'checkbox', required: false },
    ],
    responses: [],
    updatedAt: '2026-12-09T15:20:00-08:00',
  },
];

export const INITIAL_TASK_LISTS: TaskList[] = [
  {
    id: 'tasks-encontro',
    title: 'Lista do encontro',
    updatedAt: '2026-12-10T10:00:00-08:00',
    items: [
      { id: 't1', text: 'Confirmar reserva da mesa para 20 pessoas', done: true },
      { id: 't2', text: 'Enviar link do formulário no grupo', done: true },
      { id: 't3', text: 'Separar lista de restrições alimentares', done: true },
      { id: 't4', text: 'Definir playlist ambiente da noite', done: true },
      { id: 't5', text: 'Checar disponibilidade de opções sem glúten', done: true },
      { id: 't6', text: 'Confirmar horários de chegada (18h e 19h30)', done: true },
      { id: 't7', text: 'Preparar QR Code para check-in na entrada', done: true },
      { id: 't8', text: 'Enviar lembrete na quinta-feira à tarde', done: true },
    ],
  },
];

export const INITIAL_CHAT_THREAD: ChatThread = {
  id: 'thread-encontro-sexta',
  title: 'Inscrição Encontro de Sexta',
  dateLabel: 'Hoje, 11:40',
  updatedAt: '2026-12-10T11:41:00-08:00',
  messages: [
    {
      id: 'm1',
      role: 'user',
      text: 'Preciso de um formulário simples para o encontro de sexta, com nome, e-mail e escolha de horário.',
      timestamp: '11:40',
    },
    {
      id: 'm2',
      role: 'assistant',
      text: 'Criei o rascunho com 4 campos e confirmação automática. Você quer revisar antes de publicar?',
      timestamp: '11:40',
      formId: 'form-encontro-sexta',
      formSnapshot: {
        title: 'Inscrição Encontro de Sexta',
        status: 'Rascunho',
        fields: [
          { id: 'nome', label: 'Nome completo', type: 'text', required: true },
          { id: 'email', label: 'E-mail', type: 'email', required: true },
          { id: 'horario', label: 'Horário (18h ou 19h30)', type: 'select', required: true, options: ['18h', '19h30'] },
          { id: 'obs', label: 'Observações', type: 'textarea', required: false },
        ],
      },
    },
    {
      id: 'm3',
      role: 'user',
      text: 'Adiciona uma pergunta opcional sobre restrições alimentares.',
      timestamp: '11:41',
    },
    {
      id: 'm4',
      role: 'assistant',
      text: 'Pronto! Incluí o campo opcional de restrições alimentares e atualizei o formulário.',
      timestamp: '11:41',
    },
  ],
};
