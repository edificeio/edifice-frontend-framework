/** Reasons accepted by the moderation API when reporting a content. */
export type ReportReason =
  | 'VIOLENT_SCORNFUL'
  | 'HATRED'
  | 'HARASSMENT'
  | 'NUDITY'
  | 'FAKE_NEWS'
  | 'OTHER';

/** Values of the report form. */
export interface ReportFormValues {
  /** Empty until the user picks a reason */
  reason: ReportReason | '';
  comment: string;
}

/** Body of `POST /moderation/api/v1/cases`. */
export interface CreateCasePayload {
  /** Application answering on the bus (`moderation.{module}.*`), e.g. `conversation` */
  module: string;
  /** Path of the reported resource, e.g. `/conversation/messages/<id>` */
  path: string;
  reason: ReportReason;
  /** Optional details, 250 characters max */
  comment?: string;
}

/** Response of a successful case creation. */
export interface CreateCaseResult {
  /** Id of the case the report was added to */
  id: string;
}

/** Options given to `openReport` to report a content. */
export interface OpenReportOptions {
  /** Application owning the content, also used to pick the modal title */
  module: string;
  /** Path of the reported resource */
  path: string;
  /** Display name of the content author, if any */
  author?: string;
  /** Called once the report has been created */
  onSuccess?: (result: { caseId: string }) => void;
}

/** Contents to check with `useReportedContents`. */
export interface CasesExistPayload {
  /** Application answering on the bus (`moderation.{module}.*`) */
  module: string;
  /** Paths of the resources, same format as for a report */
  paths: string[];
}

/** Whether the current user reported a content, and how. */
export interface ReportedContent {
  /** `true` if the user has a pending report on the current version */
  exists: boolean;
  /** Reason of the report, `null` when `exists` is `false` */
  reason: ReportReason | null;
  /** ISO date of the report, `null` when `exists` is `false` */
  createdAt: string | null;
}
