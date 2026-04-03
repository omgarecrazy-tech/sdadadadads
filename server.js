import express from "express";

const app = express();
const webhook = "https://discord.com/api/webhooks/1489694645515456522/r3Ued_hZl2hWBkY2YWJ5WszsRY8cYz0kwaTHYnp4mAZu6DCm7ShSzSWqJhhWeovn1R9p";

// parse browser + OS
function parseUserAgent(ua) {
  let browser = "Unknown";
  let os = "Unknown";

  if (ua.includes("Chrome")) browser = "Chrome";
  if (ua.includes("Firefox")) browser = "Firefox";
  if (ua.includes("Safari") && !ua.includes("Chrome")) browser = "Safari";
  if (ua.includes("Edg")) browser = "Edge";

  if (ua.includes("Windows")) os = "Windows";
  if (ua.includes("Android")) os = "Android";
  if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS";
  if (ua.includes("Mac")) os = "MacOS";
  if (ua.includes("Linux")) os = "Linux";

  return { browser, os };
}

app.get("/", async (req, res) => {
  try {
    // best-effort IP
    let ip =
      req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
      req.headers["x-real-ip"] ||
      req.socket?.remoteAddress ||
      "Unknown";

    if (ip.includes("::ffff:")) ip = ip.split("::ffff:")[1];

    const ua = req.headers["user-agent"] || "Unknown";
    const { browser, os } = parseUserAgent(ua);
    const referer = req.headers["referer"] || "Direct";
    const lang = req.headers["accept-language"] || "Unknown";

    // geo (best-effort)
    let geo = {};
    try {
      geo = await fetch(`https://ipapi.co/${ip}/json/`).then(r => r.json());
    } catch {}

    const country = geo.country_name || "Unknown";
    const region = geo.region || "Unknown";
    const city = geo.city || "Unknown";
    const isp = geo.org || "Unknown";
    const timezone = geo.timezone || "Unknown";

    // Discord embed
    await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "Aeternyxx Logger",
        embeds: [
          {
            title: "🌐 New Visitor",
            color: 0x00ff99,
            fields: [
              { name: "IP", value: `\`${ip}\``, inline: false },
              {
                name: "Location",
                value: `Country: ${country}\nRegion: ${region}\nCity: ${city}`,
                inline: true
              },
              { name: "ISP", value: isp, inline: true },
              { name: "Timezone", value: timezone, inline: true },
              {
                name: "Device",
                value: `OS: ${os}\nBrowser: ${browser}`,
                inline: true
              },
              { name: "Language", value: lang, inline: true },
              { name: "Referrer", value: referer, inline: false }
            ],
            footer: { text: "Made by Aeternyxx" },
            timestamp: new Date()
          }
        ]
      })
    });

    // clean UI page (no “security check” wording)
    res.send(`<!DOCTYPE html>
<html>
<head>
  <title>Aeternyxx</title>
  <style>
    body {
      margin:0;
      background:#020617;
      color:#e2e8f0;
      font-family:Arial;
      display:flex;
      align-items:center;
      justify-content:center;
      height:100vh;
    }
    .box {
      border:1px solid #1e293b;
      padding:30px 50px;
      border-radius:16px;
      background:#020617;
      box-shadow:0 0 40px rgba(0,255,153,0.15);
      text-align:center;
    }
    h1 { color:#00ff99; margin-bottom:10px; }
    p { opacity:0.7; }
  </style>
</head>
<body>
  <div class="box">
    <h1>Made by Aeternyxx</h1>
    <p>Welcome to my project page.</p>
  </div>
</body>
</html>`);
  } catch (e) {
    console.log(e);
    res.send("Error");
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Running"));