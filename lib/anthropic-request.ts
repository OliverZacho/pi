/**
 * Claude models up to the 4.6 generation accept a custom `temperature`; newer
 * ones reject the request with a 400. The model can be changed through env vars
 * without a deploy, so call sites spread this instead of hardcoding the field.
 */
export function temperatureFor(
  model: string,
  temperature: number
): { temperature?: number } {
  return /(haiku|sonnet|opus)-4-[0-6](?!\d)/.test(model) ? { temperature } : {};
}
