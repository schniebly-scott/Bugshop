import { z } from 'zod';
import type { Action, ShopRole } from '@bugshop/rules';
import { type CreateOptions, type FeedbackRequest, type ProfileRequest, FEEDBACK_MAX_LENGTH, HANDLE_PATTERN, SETTINGS_OPTIONS } from '@bugshop/protocol';

// Strict schemas: unknown keys are rejected, strings are length-bounded.
// Colyseus disconnects any client whose message fails validation.

const ShopRoleSchema = z.enum(['pawn', 'knight', 'bishop', 'rook', 'queen'] satisfies ShopRole[]);

/** UCI move (`e2e4`, `e7e8q`) or drop (`N@f3`). */
const UciSchema = z.string().max(5).regex(/^(?:[a-h][1-8][a-h][1-8][qrbn]?|[PNBRQ]@[a-h][1-8])$/);

export const ActionSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('move'), uci: UciSchema }),
  z.strictObject({ type: z.literal('buy'), role: ShopRoleSchema }),
  z.strictObject({ type: z.literal('squish') }),
  z.strictObject({ type: z.literal('resign') }),
  z.strictObject({ type: z.literal('offerDraw') }),
  z.strictObject({ type: z.literal('acceptDraw') }),
  z.strictObject({ type: z.literal('declineDraw') }),
]) satisfies z.ZodType<Action>;

/** Exactly one of the allowed preset values. */
const preset = (k: keyof typeof SETTINGS_OPTIONS) => z.literal(SETTINGS_OPTIONS[k]);

/** `create` / `joinOrCreate`: every field required (matchmaking filters on them). */
export const CreateOptionsSchema = z.strictObject({
  mode: z.enum(['public', 'private']),
  secondsPerCoin: preset('secondsPerCoin'),
  squishPrice: preset('squishPrice'),
}) satisfies z.ZodType<CreateOptions>;

/** Any matchmaking request: full create options, or none (`joinById`, `reconnect`). */
export const JoinOptionsSchema = z.union([z.strictObject({}), CreateOptionsSchema]);

/** The `time` request carries no payload. */
export const EmptySchema = z.undefined().or(z.null()).or(z.strictObject({}));

/** POST /api/profile: the player name an account chooses. */
export const ProfileSchema = z.strictObject({
  handle: z.string().max(16).regex(HANDLE_PATTERN),
}) satisfies z.ZodType<ProfileRequest>;

/** POST /api/feedback: free text, stored for the maintainer only. */
export const FeedbackSchema = z.strictObject({
  message: z.string().trim().min(1).max(FEEDBACK_MAX_LENGTH),
}) satisfies z.ZodType<FeedbackRequest>;
