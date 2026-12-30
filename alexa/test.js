const { handler } = require("./lambda"),
  assert = require("node:assert/strict"),
  db = require("./lambda/catalog.json");
let locale;
async function run(name, slots = {}, attributes = {}, action, screen = true) {
  const e = {
    session: { attributes },
    request: action
      ? { type: "Alexa.Presentation.APL.UserEvent", arguments: [action] }
      : name
        ? { type: "IntentRequest", intent: { name, slots } }
        : { type: "LaunchRequest" },
    context: {
      System: {
        device: {
          supportedInterfaces: screen ? { "Alexa.Presentation.APL": {} } : {},
        },
      },
    },
  };
  e.request.locale = locale;
  const result = await handler(e);
  assert(JSON.stringify(result).length < 24000);
  return result;
}
(async () => {
  for (locale of ["en-US", "es-MX"]) {
    const es = locale === "es-MX",
      model = require("./model-" + locale + ".json").interactionModel
        .languageModel;
    assert.equal(db.length, 44);
    for (const c of db) {
      const t = await run(model.intents[0].name, {
        [model.intents[0].slots[0].name]: { value: c.name },
      });
      assert(t.response.outputSpeech.text.includes(c[es ? "es" : "en"].tip));
      assert(t.response.outputSpeech.text.startsWith(c.name));
      assert(JSON.stringify(t.response.directives).includes(c.image));
    }
    for (const v of model.types[1].values) {
      const t = await run(model.intents[1].name, {
        [model.intents[1].slots[0].name]: { value: v.name.value },
      });
      assert(t.sessionAttributes.f, v.name.value);
    }
    const t = await run(null, {}, {}, "frio");
    assert.equal(
      (await run(null, {}, t.sessionAttributes, "next")).sessionAttributes.idx,
      1,
    );
    assert(!(await run(null, {}, {}, null, false)).response.directives);
    assert((await run("AMAZON.StopIntent")).response.shouldEndSession);
    console.log("OK", locale, db.length, model.types[1].values.length);
  }
})();
