export const orderStatuses = [
  "draft",
  "created",
  "sent_to_print",
  "printed",
  "shipped",
  "completed",
] as const;

export const orderStatusLabels = {
  draft: {
    label: "Черновик",
    className: "bg-amber-100 text-amber-800",
  },
  created: {
    label: "Создано",
    className: "bg-sky-100 text-sky-800",
  },
  sent_to_print: {
    label: "Отправлено на печать",
    className: "bg-indigo-100 text-indigo-800",
  },
  printed: {
    label: "Напечатано",
    className: "bg-violet-100 text-violet-800",
  },
  shipped: {
    label: "Отправлено клиенту",
    className: "bg-cyan-100 text-cyan-800",
  },
  completed: {
    label: "Завершено",
    className: "bg-emerald-100 text-emerald-800",
  },
} as const;
