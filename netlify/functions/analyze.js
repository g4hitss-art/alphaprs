exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const body = JSON.parse(event.body);
    const apiKey = body.apiKey;

    if (!apiKey) {
      return { statusCode: 400, body: JSON.stringify({ error: "Missing API key" }) };
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 400,
        messages: [{
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: body.mediaType,
                data: body.imageData
              }
            },
            {
              type: "text",
              text: `Eres asistente de CrossFit. Analiza la imagen y encuentra todos los ejercicios que involucran levantar peso con barra o mancuerna (barbell, dumbell).
Ejemplos válidos: Snatch, Clean and Jerk, Back Squat, Front Squat, Deadlift, Overhead Press, Clean, Thruster, Hang Clean, Push Press, Bench Press, etc.
NO incluyas: Wall Balls, Burpees, Pull-ups, Push-ups, Box Jumps, ni ejercicios sin peso externo.
Responde SOLO con JSON válido sin markdown:
{"exercises":["Snatch","Back Squat"]}
Si no hay ejercicios con barra o mancuerna: {"exercises":[]}`
            }
          ]
        }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: data })
      };
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    };

  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message })
    };
  }
};
