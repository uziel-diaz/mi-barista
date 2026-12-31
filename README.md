# Mi Barista

Explore 44 Vertuo capsules from the December 2026 Mexican catalog. Compare flavor, aroma, roast and cup size, then choose a serving suggestion with milk measurements in US fluid ounces and milliliters.

## Web guide

Open [index.html](index.html) in a browser. The first visit opens in English. Choose **Español** in the language menu to switch to Spanish. The browser remembers your choice when local storage is available. Searches match both languages and switching languages keeps the current filters.

The page works as a standalone file. Photos need internet access and product links open Nespresso Mexico in Spanish. To host the guide, deploy index.html to a static host or serve the root of the main branch with GitHub Pages.

### Netlify deployment and attribution badge

The published guide is available at [mi-barista-vertuo.netlify.app](https://mi-barista-vertuo.netlify.app/).

Netlify can automatically inject the following script at the edge when serving the public site. The deployed markup observed on December 30, 2026, is also explicitly included in the web template and generated HTML for this Netlify deployment:

```html
<script
  async
  src="/.netlify/scripts/hud?variant=public"
  data-nf-variant="public"
  data-netlify-site-id="0ecb6107-c882-4cb0-a1a3-3ce6b15bc9ad"
  data-app-host="app.netlify.com"
  data-account-tier="free"
></script>
```

The script dynamically creates an isolated iframe with the ID `nl-badge-frame`, which renders the "Powered by Netlify" badge and its expandable panel. The `/.netlify/scripts/hud` endpoint is provided by Netlify, not by this repository.

The guide includes a permanent text attribution link labeled "This site is powered by Netlify" at the lower left. It is visible both locally and on hosted domains without JavaScript, independently of the official Netlify badge at the lower right. On narrow screens, the attribution is raised slightly to leave room for the official badge; in print/PDF, it appears in the document flow at the end. It is styled to match Mi Barista and is not the official Netlify widget.

The script is included manually in `web/template.html` and the generated `index.html` at the site owner's request. Automatic edge injection may still duplicate the badge, and the Netlify-specific endpoint may not be available when the guide is hosted elsewhere. The badge is managed through Netlify's project configuration, subject to the hosting plan. See the [official Powered by Netlify badge documentation](https://docs.netlify.com/manage/projects/powered-by-netlify-badge/).

## Alexa

The [Alexa skill](alexa/README.md) supports US English and Mexican Spanish. It runs independently of the website and uses the request locale. Echo Show devices with APL support also display touch controls.

## Development

Use Node.js 22 or later. Edit the shared [catalog](alexa/lambda/catalog.json) and [web template](web/template.html), then run these commands from the repository root.

```sh
node build.js
node alexa/test.js
```

Commit the rebuilt index.html with the source changes. When adding a capsule, update both Alexa models and provide both translations. Include a product link with data corrections. Please follow our [code of conduct](CODE_OF_CONDUCT.md).

## Credits

This independent project is unaffiliated with Nespresso, Starbucks and Amazon. Serving suggestions are original to this project. Product information comes from [Nespresso Mexico](https://www.nespresso.com/mx/es/order/capsules/vertuo). The [MIT license](LICENSE) covers the original code. Trademarks and photos belong to their respective owners. The code of conduct is adapted from Contributor Covenant 2.1.
