import { v4 as uuidv4 } from 'uuid'

// Unique per JS module load — stays constant for the lifetime of this tab,
// but is NOT copied when a tab is duplicated (each new JS context gets a fresh value).
export const TAB_ID = uuidv4()
