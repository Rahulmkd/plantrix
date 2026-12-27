export interface IJournalEntry {
  id: string;
  userId: string;
  title: string;
  date: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateJournalEntryPayload {
  title: string;
  date: string;
  description: string;
}

export interface UpdateJournalEntryPayload {
  title?: string;
  date?: string;
  description?: string;
}
