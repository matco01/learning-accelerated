// Short ways to write a first step: at(2)(heading, text, { example }, question, [right, wrong, wrong], why). The right answer comes first, the app shuffles.
const step = where => (h, t, example, q, o, y) => ({ ...where, h, t, ...example, q, o, a: 0, y });
export const at = i => step({ at: i }), after = i => step({ after: i }), sec = j => step({ sec: j });
