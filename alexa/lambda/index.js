const catalog = require("./catalog.json");
const clean = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f®]/g, "")
    .toLowerCase()
    .trim();
const cold = (c) => ["hielo", "fría"].includes(c.mode);
function matches(c, f) {
  const text = clean([c.name, c.notes, c.aroma].join(" "));
  if (f.includes("descafeinado")) return text.includes("decaffeinato");
  if (f.startsWith("intenso"))
    return c.level >= 8 && (!f.includes("leche") || c.milk > 0);
  if (f.startsWith("con leche"))
    return c.milk > 0 && (f === "con leche" || f.endsWith(clean(c.mode)));
  if (/^(frio|con hielos?)$/.test(f)) return cold(c);
  if (f === "caliente") return !cold(c) && c.mode !== "tibia";
  if (f === "solo" || f === "sin leche") return !c.milk;
  if (f === "suave") return c.level > 0 && c.level <= 5;
  if (f.includes("chocolate")) return /chocolate|cacao/.test(text);
  if (f === "vainilla") return text.includes("vainilla");
  return f === "todos" || (!!f && text.includes(f));
}
function slot(s) {
  const v = s?.resolutions?.resolutionsPerAuthority?.find(
    (a) => a.status.code === "ER_SUCCESS_MATCH",
  )?.values[0].value;
  return v || { name: s?.value };
}
const oz = (n) => (n / 29.57353).toFixed(1) + " oz";
const button = (text, action) => ({
  type: "TouchWrapper",
  width: "24%",
  height: "100%",
  onPress: [{ type: "SendEvent", arguments: [action] }],
  item: {
    type: "Frame",
    backgroundColor: "#37554B",
    borderRadius: 18,
    item: {
      type: "Text",
      text,
      color: "white",
      fontSize: "3.6vh",
      textAlign: "center",
      textAlignVertical: "center",
      height: "100%",
    },
  },
});
function display(c, title, detail, recipe, position, es) {
  const line = (text, size, color = "#FFF9EC") => ({
    type: "Text",
    text,
    fontSize: size + "vh",
    color,
    maxLines: 3,
    paddingBottom: "1vh",
  });
  const image = c
    ? [
        {
          type: "Image",
          source: c.image,
          width: "24vw",
          height: "38vh",
          scale: "best-fit",
        },
      ]
    : [];
  return {
    type: "Alexa.Presentation.APL.RenderDocument",
    token: "barista",
    document: {
      type: "APL",
      version: "1.4",
      mainTemplate: {
        items: [
          {
            type: "Frame",
            backgroundColor: "#221C19",
            width: "100vw",
            height: "100vh",
            item: {
              type: "Container",
              paddingLeft: "4vw",
              paddingRight: "4vw",
              paddingTop: "4vh",
              items: [
                line(
                  (es ? "MI BARISTA" : "MY BARISTA") + "    /    " + position,
                  3.4,
                  "#EAC08C",
                ),
                {
                  type: "Container",
                  direction: "row",
                  alignItems: "center",
                  height: "69vh",
                  items: [
                    ...image,
                    {
                      type: "Container",
                      grow: 1,
                      shrink: 1,
                      width: c ? "67vw" : "90vw",
                      items: [
                        line(title, 5.6),
                        line(detail, 3.4, "#EAC08C"),
                        line(recipe, 4.1),
                        line(
                          c?.tip ||
                            (es
                              ? "Di el nombre de una cápsula o toca una opción."
                              : "Say a capsule name or tap a button."),
                          3.6,
                        ),
                      ],
                    },
                  ],
                },
                {
                  type: "Container",
                  direction: "row",
                  height: "14vh",
                  justifyContent: "spaceBetween",
                  items: [
                    button(es ? "Fríos" : "Iced", "frio"),
                    button(es ? "Con leche" : "With milk", "con leche"),
                    button(es ? "Descafeinados" : "Decaf", "descafeinados"),
                    button(es ? "Siguiente" : "Next", "next"),
                  ],
                },
              ],
            },
          },
        ],
      },
    },
  };
}
exports.handler = async (e) => {
  const r = e.request,
    i = r.intent || {},
    a = e.session?.attributes || {};
  if (r.type === "SessionEndedRequest") return { version: "1.0", response: {} };
  if (["AMAZON.CancelIntent", "AMAZON.StopIntent"].includes(i.name))
    return { version: "1.0", response: { shouldEndSession: true } };
  const es = r.locale?.startsWith("es") ?? false;
  const db = catalog.map((c) => ({ ...c, ...c.es }));
  const english = [
    "iced",
    "with ice",
    "cold",
    "with milk",
    "with cold milk",
    "with warm milk",
    "with hot milk",
    "hot",
    "black",
    "without milk",
    "decaf",
    "decaffeinated",
    "strong",
    "strong with milk",
    "mild",
    "chocolate",
    "chocolate notes",
    "caramel",
    "vanilla",
    "fruity",
    "hazelnut",
    "all",
  ];
  const spanish = [
    "frio",
    "con hielo",
    "con hielos",
    "con leche",
    "con leche fria",
    "con leche tibia",
    "con leche caliente",
    "caliente",
    "solo",
    "sin leche",
    "descafeinado",
    "descafeinados",
    "intenso",
    "intenso con leche",
    "suave",
    "chocolate",
    "notas de chocolate",
    "caramelo",
    "vainilla",
    "frutal",
    "avellana",
    "todos",
  ];
  const touch = r.arguments?.[0];
  let f = a.f || "todos",
    idx = a.idx || 0,
    show = true;
  let speech = es
    ? "Bienvenido a Mi Barista. Pide una cápsula, por ejemplo Bianco Doppio, o di, recomiéndame un café frío."
    : "Welcome to My Barista. Say a capsule name like Bianco Doppio or ask for iced coffee.";
  if (["CafeIntent", "CoffeeIntent"].includes(i.name)) {
    const v = slot(i.slots.coffee || i.slots.cafe),
      c = db.find((x) => x.id === v.id || clean(x.name) === clean(v.name));
    if (c) {
      f = "todos";
      idx = db.indexOf(c);
    } else {
      show = false;
      speech = es
        ? "No reconocí esa cápsula. Prueba con Melozio o Bianco Doppio."
        : "I didn’t recognize that capsule. Try Melozio or Bianco Doppio.";
    }
  } else if (
    ["FiltroIntent", "FilterIntent"].includes(i.name) ||
    (touch && touch !== "next")
  ) {
    f = clean(touch || slot(i.slots.filter || i.slots.filtro).name);
    if (!es && !touch) f = spanish[english.indexOf(f)] || f;
    idx = 0;
  } else if (i.name === "AMAZON.NextIntent" || touch === "next")
    idx = a.f ? idx + 1 : 0;
  else if (i.name === "AMAZON.PreviousIntent") idx--;
  else if (i.name !== "AMAZON.RepeatIntent" || !a.f) show = false;
  const list = db.filter((x) => matches(x, f));
  if (!list.length) {
    show = false;
    speech = es
      ? "No encontré esa combinación. Prueba con intenso con leche o descafeinado."
      : "No match. Try strong with milk or decaf.";
  }
  let args = es
    ? [
        null,
        "Tu café de hoy",
        "44 cápsulas  ·  Vertuo",
        "Prueba con “Cómo preparo Bianco Doppio” o “Quiero un café frío”.",
        "MENÚ",
      ]
    : [
        null,
        "Today’s coffee",
        "44 capsules · Vertuo",
        "Try “How do I make Bianco Doppio?” or “I want iced coffee”.",
        "MENU",
      ];
  if (show) {
    idx = ((idx % list.length) + list.length) % list.length;
    const c = list[idx],
      milk = c.milk
        ? "Leche " + c.mode + ": " + c.milk + " ml / " + oz(c.milk)
        : cold(c)
          ? "Con hielo, sin leche"
          : "Caliente, sin leche";
    if (!es) {
      const x = { ...c, ...c.en };
      const serving = c.milk
        ? x.mode + " milk · " + c.milk + " ml / " + oz(c.milk)
        : cold(c)
          ? "Iced without milk"
          : "Hot black coffee";
      args = [
        x,
        x.name,
        x.type +
          " · " +
          x.ml +
          " ml / " +
          oz(x.ml) +
          " · Intensity " +
          (x.level || "—") +
          " · Roast " +
          x.roast +
          "<br>" +
          x.notes,
        serving,
        idx +
          1 +
          " OF " +
          list.length +
          " · " +
          (english[spanish.indexOf(f)] || "coffee").toUpperCase(),
      ];
      speech =
        x.name +
        ". " +
        x.notes +
        ". Brew " +
        x.ml +
        " milliliters of coffee. " +
        (x.milk
          ? "Add " + x.milk + " milliliters of " + x.mode + " milk"
          : serving) +
        ". " +
        x.tip +
        " Say next for another option.";
    } else {
      args = [
        c,
        c.name,
        c.type +
          " · " +
          c.ml +
          " ml / " +
          oz(c.ml) +
          " · Intensidad " +
          (c.level || "—") +
          " · Tueste " +
          c.roast +
          "<br>" +
          c.notes,
        milk,
        idx + 1 + " DE " + list.length + "   ·   " + f.toUpperCase(),
      ];
      speech =
        c.name +
        ". " +
        c.notes +
        ". Prepara " +
        c.ml +
        " mililitros de café. " +
        (c.milk ? "Usa " + c.milk + " mililitros de leche " + c.mode : milk) +
        ". " +
        c.tip +
        " Di siguiente para otra opción.";
    }
  }
  const response = {
    outputSpeech: { type: "PlainText", text: speech },
    reprompt: {
      outputSpeech: {
        type: "PlainText",
        text: es
          ? "Di un nombre, siguiente o salir."
          : "Say a coffee name, next or stop.",
      },
    },
    shouldEndSession: false,
  };
  if (
    e.context?.System?.device?.supportedInterfaces?.["Alexa.Presentation.APL"]
  )
    response.directives = [display(...args, es)];
  return {
    version: "1.0",
    sessionAttributes: show ? { f, idx } : {},
    response,
  };
};
