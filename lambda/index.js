// My Kids — Alexa Skill (Starter, fixed structure)
const Alexa = require('ask-sdk-core');

const LaunchRequestHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'LaunchRequest';
  },
  handle(handlerInput) {
    const speakOutput = 'Welcome to My Kids. Showing your household dashboard.';

    const rb = handlerInput.responseBuilder;
    if (supportsAPL(handlerInput)) {
      rb.addDirective({
        type: 'Alexa.Presentation.APL.RenderDocument',
        token: 'householdToken',
        document: HOUSEHOLD_DASHBOARD_DOC,
        datasources: {
          payload: {
            app: { title: 'Household', subtitle: 'My Kids' },
            children: [
              { name: 'Ali', initials: 'A', points: 40, nextThreshold: 100, status: 'Superstar', rewardsCount: 2, perksCount: 1, punishmentsCount: 0 },
              { name: 'Sara', initials: 'S', points: 75, nextThreshold: 100, status: 'Star',      rewardsCount: 1, perksCount: 2, punishmentsCount: 1 },
              { name: 'Mohamed', initials: 'M', points: 10, nextThreshold: 100, status: 'Starter',   rewardsCount: 0, perksCount: 0, punishmentsCount: 0 }
            ]
          }
        }
      });
    }
    return rb.speak(speakOutput).getResponse();
  }
};

const HelpIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
        && Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.HelpIntent';
  },
  handle(handlerInput) {
    const speakOutput = 'Say, open my kids, to see your dashboard.';
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt(speakOutput)
      .getResponse();
  }
};

const CancelAndStopIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && (Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.CancelIntent'
          || Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.StopIntent');
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder.speak('Goodbye!').getResponse();
  }
};

const SessionEndedRequestHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'SessionEndedRequest';
  },
  handle(handlerInput) {
    return handlerInput.responseBuilder.getResponse();
  }
};

const ErrorHandler = {
  canHandle() { return true; },
  handle(handlerInput, error) {
    console.error(`Error handled: ${error.stack}`);
    return handlerInput.responseBuilder
      .speak('Sorry, I had trouble doing what you asked. Please try again.')
      .getResponse();
  }
};

function supportsAPL(handlerInput) {
  const interfaces = handlerInput.requestEnvelope.context
    && handlerInput.requestEnvelope.context.System
    && handlerInput.requestEnvelope.context.System.device
    && handlerInput.requestEnvelope.context.System.device.supportedInterfaces;
  return interfaces && interfaces['Alexa.Presentation.APL'];
}

const HOUSEHOLD_DASHBOARD_DOC = {
  "type": "APL",
  "version": "1.8",
  "theme": "dark",
  "import": [{ "name": "alexa-layouts", "version": "1.7.0" }],
  "styles": {
    "Tile": { "values": [{ "backgroundColor": "#1c1f22", "borderRadius": "24dp", "padding": "16dp" }] },
    "Badge": { "values": [{ "backgroundColor": "#2a3138", "borderRadius": "12dp", "paddingLeft": "8dp", "paddingRight": "8dp", "paddingTop": "2dp", "paddingBottom": "2dp" }] }
  },
  "layouts": {
    "ChildTile": {
      "parameters": [ "child" ],
      "item": {
        "type": "TouchWrapper",
        "onPress": { "type": "SendEvent", "arguments": [ "childTapped", "${child.name}" ] },
        "item": {
          "type": "Container",
          "style": "Tile",
          "direction": "column",
          "items": [
            {
              "type": "Container",
              "direction": "row",
              "alignItems": "center",
              "items": [
                {
                  "type": "Frame",
                  "width": "64dp",
                  "height": "64dp",
                  "backgroundColor": "#3a7afe",
                  "borderRadius": "32dp",
                  "items": [
                    { "type": "Text", "text": "${child.initials}", "fontSize": "32dp", "textAlign": "center", "color": "white" }
                  ]
                },
                { "type": "Spacer", "width": "12dp" },
                {
                  "type": "Container",
                  "direction": "column",
                  "grow": 1,
                  "items": [
                    { "type": "Text", "text": "${child.name}", "fontSize": "24dp" },
                    { "type": "Text", "text": "${child.status}", "fontSize": "16dp", "color": "#9fb2c8" }
                  ]
                }
              ]
            },
            { "type": "Spacer", "height": "12dp" },
            {
              "type": "AlexaProgressBar",
              "progress": "${(child.points / max(1, child.nextThreshold)) * 100}",
              "secondaryProgress": 0,
              "label": "${child.points} / ${child.nextThreshold} XP"
            },
            { "type": "Spacer", "height": "12dp" },
            {
              "type": "Container",
              "direction": "row",
              "justifyContent": "spaceBetween",
              "items": [
                { "type": "Text", "text": "🎖️ ${child.rewardsCount}" },
                { "type": "Text", "text": "🎁 ${child.perksCount}" },
                { "type": "Text", "text": "⚠️ ${child.punishmentsCount}" }
              ]
            }
          ]
        }
      }
    }
  },
  "mainTemplate": {
    "parameters": [ "payload" ],
    "item": {
      "type": "Container",
      "width": "100vw",
      "height": "100vh",
      "direction": "column",
      "items": [
        { "type": "AlexaHeader", "headerTitle": "${payload.app.title}", "headerSubtitle": "${payload.app.subtitle}", "headerBackButton": false },
        {
          "type": "GridSequence",
          "height": "80vh",
          "columnWidths": [ "1fr", "1fr", "1fr" ],
          "data": "${payload.children}",
          "items": { "type": "ChildTile", "child": "${data}" }
        }
      ]
    }
  }
};

exports.handler = Alexa.SkillBuilders.custom()
  .addRequestHandlers(
    LaunchRequestHandler,
    HelpIntentHandler,
    CancelAndStopIntentHandler,
    SessionEndedRequestHandler
  )
  .addErrorHandlers(ErrorHandler)
  .lambda();
