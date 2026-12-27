import { JournalEntryRepository } from "./journal-entry.repository";
import { JournalEntryService } from "./journal-entry.service";

const journalEntryRepository = new JournalEntryRepository();
const journalEntryService = new JournalEntryService(journalEntryRepository);

export { journalEntryService };
