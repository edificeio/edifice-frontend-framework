/**
 * A book from the library selection RSS feed.
 */
export interface BookLoansSelectionItem {
  /** Unique identifier of the book (RSS `guid`, `link` or generated). */
  id: string;
  /** Title of the book. */
  title: string;
  /** Author of the book. */
  author?: string;
  /** URL of the book cover image. */
  cover?: string;
  /** Link to the book details page. */
  link?: string;
}

/**
 * A book currently borrowed by the user.
 */
export interface BookLoansItem {
  /** Unique identifier of the loan. */
  id: string;
  /** Title of the borrowed book. */
  title: string;
  /** URL of the book cover image. */
  cover?: string;
  /** Date the book must be returned, in ISO format. i.e. "2026-04-30". The due date line is hidden when missing or unparsable. */
  dueDate?: string | null;
  /** Whether the book is overdue, as stated by the library. Computed from the due date when omitted. */
  overdue?: boolean;
}

/**
 * Number of books borrowed by a child, displayed to a relative instead of the
 * detail of the child's loans.
 */
export interface BookLoansChild {
  /** Unique identifier of the child. */
  id: string;
  /** First name of the child. */
  firstName: string;
  /** Number of books currently borrowed by the child. */
  loansCount: number;
  /** Number of those books the child should already have returned. */
  overdueCount: number;
}

/**
 * Loans of the user: the detail of a student's loans, or the number of books
 * borrowed by each child of a relative.
 */
export interface BookLoansResponse {
  /** Books currently borrowed by the user. */
  loans: BookLoansItem[];
  /** Number of books borrowed by each child of the user. */
  children: BookLoansChild[];
}
