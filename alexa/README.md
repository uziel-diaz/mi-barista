# My Barista for Alexa

Use [Amazon Developer Console](https://developer.amazon.com/alexa/console/ask) with the same account as the Echo. You also need AWS access. Check Lambda and CloudWatch pricing before provisioning resources.

1. Create a custom skill with English (US) as the default language. Choose your own hosting and start from scratch. Enable Alexa Presentation Language under Interfaces.
2. In the interaction model JSON editor, load [model-en-US.json](model-en-US.json). Save and build. Add Spanish (Mexico) and build [model-es-MX.json](model-es-MX.json) for that locale. Copy the skill ID from Endpoint.
3. From this directory, run the commands below. Create a Node.js 22.x or 24.x Lambda function in us-east-1 with a basic execution role. Upload lambda.zip and use index.handler. No public function URL is needed.
4. Add the Alexa Skills Kit trigger with skill ID verification enabled. Enter your skill ID. Copy the function ARN to the default endpoint in the Alexa console and the North America field if shown.
5. Set Test to Development. Try both locales in the simulator and then use a device configured for the corresponding language. The web language selector has no effect on Alexa.

```sh
node test.js
zip -j lambda.zip lambda/index.js lambda/catalog.json
```

| English (US) | Spanish (Mexico) |
| --- | --- |
| Alexa, open my barista | Alexa, abre mi barista |
| How do I make Bianco Doppio? | ¿Cómo preparo Bianco Doppio? |
| I want iced coffee | Quiero un café frío |
| Show me decaf | Muéstrame los descafeinados |
| Next | Siguiente |

Strong means intensity 8 or above. Mild covers 1–5. Neither includes unrated capsules. Iced drinks include options with and without milk. Milk quantities are measured before frothing. The skill keeps preferences only during a session. Photos load from Nespresso. Local tests cover handler logic, not Amazon model validation, speech recognition or physical screen layout.

For personal testing, no store submission is needed. Disable testing and remove unused AWS resources when finished.

[Lambda hosting guide](https://developer.amazon.com/en-GB/docs/alexa/custom-skills/host-a-custom-skill-as-an-aws-lambda-function.html) · [Testing guide](https://developer.amazon.com/en-US/docs/alexa/test/test-your-skill-overview.html)
