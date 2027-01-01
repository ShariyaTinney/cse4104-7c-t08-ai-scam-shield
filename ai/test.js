// Run: node ai/test.js   (uses a fake AI server, no API key or internet needed)
const { analyze } = require("./geminiService");
process.env.GEMINI_API_KEY = "test";
const reply = (status, text) => async () => ({ ok: status === 200, status, json: async () => ({ candidates: [{ content: { parts: [{ text }] } }] }) });
const cases = {
  "Successful response": reply(200, '{"score":95,"flags":[{"en":"**Asks for OTP**","bn":"ওটিপি চায়"},{"en":"Asks for OTP","bn":"x"}]}'),
  "Empty response": reply(200, ""),
  "Invalid response": reply(200, "not json"),
  "Rate limit": reply(429, ""),
  "API error": reply(500, ""),
  "Network failure": async () => { throw new TypeError("fetch failed"); },
  "Timeout": async () => { throw Object.assign(new Error(), { name: "TimeoutError" }); },
};
(async () => {
  const log = console.log;
  console.log = () => {};
  for (const [name, fake] of Object.entries(cases)) {
    global.fetch = fake;
    try { log(`${name}: OK`, JSON.stringify(await analyze("hi"))); }
    catch (e) { log(`${name}: ${e.status} ${e.message}`); }
  }
})();
