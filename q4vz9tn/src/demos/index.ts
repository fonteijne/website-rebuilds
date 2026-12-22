import type { ComponentType } from 'react'
import type { DemoProps } from '../ui/primitives'
import * as i from './inhoud'
import * as v from './vragen'
import * as b from './besluiten'
import * as u from './uitvoering'
import * as r from './resultaten'
import * as h from './herstel'

export const demos: Record<string, ComponentType<DemoProps>> = {
  'text-answer': i.TextAnswer, 'structured-answer': i.StructuredAnswer, table: i.Table, 'data-table': i.DataTable, 'code-block': i.CodeBlock, citation: i.Citation, quote: i.Quote, notice: i.Notice, assumption: i.Assumption, image: i.Image, media: i.Media,
  'single-choice': v.SingleChoice, 'multiple-choice': v.MultipleChoice, 'custom-answer': v.CustomAnswer, 'free-text': v.FreeText, 'bundled-questions': v.BundledQuestions, form: v.Form, 'object-picker': v.ObjectPicker, 'date-picker': v.DatePicker, 'file-request': v.FileRequest, ranking: v.Ranking, clarification: v.Clarification,
  'execution-permission': b.ExecutionPermission, 'access-permission': b.AccessPermission, 'action-confirmation': b.ActionConfirmation, 'draft-review': b.DraftReview, 'diff-review': b.DiffReview, 'selective-approval': b.SelectiveApproval, 'bulk-decision': b.BulkDecision, conflict: b.Conflict, authentication: b.Authentication, 'memory-proposal': b.MemoryProposal, 'routine-proposal': b.RoutineProposal,
  'active-run': u.ActiveRun, 'tool-activity': u.ToolActivity, plan: u.Plan, progress: u.Progress, 'parallel-work': u.ParallelWork, 'subagent-card': u.SubagentCard, 'waiting-user': u.WaitingUser, 'waiting-system': u.WaitingSystem, 'background-task': u.BackgroundTask, 'result-stream': u.ResultStream, 'execution-log': u.ExecutionLog,
  'file-card': r.FileCard, 'document-preview': r.DocumentPreview, 'editable-draft': r.EditableDraft, 'change-summary': r.ChangeSummary, 'object-card': r.ObjectCard, 'object-collection': r.ObjectCollection, 'search-results': r.SearchResults, comparison: r.Comparison, 'decision-proposal': r.DecisionProposal, diagram: r.Diagram, chart: r.Chart, timeline: r.Timeline, 'interactive-app': r.InteractiveApp, 'execution-receipt': r.ExecutionReceipt,
  'tool-error': h.ToolError, 'partial-result': h.PartialResult, 'no-results': h.NoResults, 'connection-required': h.ConnectionRequired, 'access-denied': h.AccessDenied, timeout: h.Timeout, 'invalid-input': h.InvalidInput, 'stale-interaction': h.StaleInteraction, 'aborted-run': h.AbortedRun, 'unsupported-view': h.UnsupportedView, 'policy-boundary': h.PolicyBoundary,
}
