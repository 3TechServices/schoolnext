import http from "node:http";
import { URL } from "node:url";
import Provider from "oidc-provider";

const PORT = Number(process.env.OIDC_PORT || 8080);
const ISSUER = process.env.OIDC_ISSUER || `http://127.0.0.1:${PORT}`;

const TEST_USERS = [
  {
    sub: "lvn-manager",
    email: "lvn.manager@bie.edu",
    name: "LVN School Manager",
    preferred_username: "lvn_manager",
    school: "lvn",
    school_type: "bos",
    providerLabel: "Windows AD (BOS)",
  },
  {
    sub: "sis-manager",
    email: "sis.manager@bie.edu",
    name: "SIS School Manager",
    preferred_username: "sis_manager",
    school: "sis",
    school_type: "bos",
    providerLabel: "Windows AD (BOS)",
  },
  {
    sub: "taki-manager",
    email: "taki.manager@bie.edu",
    name: "TAKI School Manager",
    preferred_username: "taki_manager",
    school: "taki",
    school_type: "tcs",
    providerLabel: "Login.gov (TCS)",
  },
  {
    sub: "cola-manager",
    email: "cola.manager@bie.edu",
    name: "COLA School Manager",
    preferred_username: "cola_manager",
    school: "cola",
    school_type: "tcs",
    providerLabel: "Login.gov (TCS)",
  },
];

const oidc = new Provider(ISSUER, {
  clients: [
    {
      client_id: "windows-ad",
      client_secret: "windows-ad-poc-secret",
      redirect_uris: [
        "http://schoolnext.test/openid-connect/windows_ad",
        "https://cms.bieschool.website/openid-connect/windows_ad",
      ],
      response_types: ["code"],
      grant_types: ["authorization_code"],
      token_endpoint_auth_method: "client_secret_post",
    },
    {
      client_id: "login-gov",
      client_secret: "login-gov-poc-secret",
      redirect_uris: [
        "http://schoolnext.test/openid-connect/login_gov",
        "https://cms.bieschool.website/openid-connect/login_gov",
      ],
      response_types: ["code"],
      grant_types: ["authorization_code"],
      token_endpoint_auth_method: "client_secret_post",
    },
  ],
  claims: {
    openid: ["sub"],
    email: ["email", "email_verified"],
    profile: ["name", "preferred_username", "school", "school_type"],
  },
  features: {
    devInteractions: { enabled: false },
  },
  pkce: {
    required: () => false,
  },
  interactions: {
    url(_ctx, interaction) {
      return `/interaction/${interaction.uid}`;
    },
  },
  async findAccount(_ctx, id) {
    const user = TEST_USERS.find((u) => u.sub === id);
    if (!user) return undefined;
    return {
      accountId: user.sub,
      async claims() {
        return {
          sub: user.sub,
          email: user.email,
          email_verified: true,
          name: user.name,
          preferred_username: user.preferred_username,
          school: user.school,
          school_type: user.school_type,
        };
      },
    };
  },
});

const callback = oidc.callback();

function readBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => resolve(body));
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", ISSUER);

  if (url.pathname.startsWith("/interaction/")) {
    const uid = url.pathname.replace("/interaction/", "").split("/")[0];

    if (req.method === "GET") {
      try {
        const details = await oidc.interactionDetails(req, res);
        const clientId = details.params.client_id;
        const isAd = clientId === "windows-ad";
        const title = isAd
          ? "Windows AD / Entra ID (BOS Schools POC)"
          : "Login.gov (TCS Schools POC)";
        const matchingUsers = TEST_USERS.filter((u) =>
          isAd ? u.school_type === "bos" : u.school_type === "tcs"
        );

        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #f3f4f6; margin: 0; padding: 3rem 1rem; }
    .card { max-width: 460px; margin: 0 auto; background: #fff; border-radius: 8px; padding: 2rem; box-shadow: 0 4px 16px rgba(0,0,0,.08); border-top: 5px solid ${isAd ? "#1B2B85" : "#112e51"}; }
    h1 { font-size: 1.25rem; margin-top: 0; color: #111827; }
    p { color: #4b5563; font-size: 0.9rem; }
    .btn { display: block; width: 100%; text-align: left; padding: 0.85rem 1rem; margin: 0.65rem 0; border: 1px solid #d1d5db; border-radius: 6px; background: #f9fafb; cursor: pointer; font-size: 0.95rem; }
    .btn:hover { background: #eef2ff; border-color: #1B2B85; }
    .sub { display: block; font-size: 0.8rem; color: #6b7280; margin-top: 0.2rem; }
  </style>
</head>
<body>
  <div class="card">
    <h1>${title}</h1>
    <p>OIDC POC Login (simulating Keycloak / ${clientId}). Pick a test school manager:</p>
    ${matchingUsers
      .map(
        (u) => `
      <form method="POST" action="/interaction/${uid}/login">
        <input type="hidden" name="sub" value="${u.sub}" />
        <button class="btn" type="submit">
          <strong>${u.name}</strong> (${u.school.toUpperCase()})
          <span class="sub">${u.email} • ${u.providerLabel}</span>
        </button>
      </form>`
      )
      .join("")}
  </div>
</body>
</html>`);
        return;
      } catch (err) {
        res.writeHead(400, { "Content-Type": "text/plain" });
        res.end(`Invalid interaction: ${err.message}`);
        return;
      }
    }

    if (req.method === "POST" && url.pathname.endsWith("/login")) {
      const details = await oidc.interactionDetails(req, res);
      const raw = await readBody(req);
      const params = new URLSearchParams(raw);
      const sub = params.get("sub") || "lvn-manager";
      const grant = new oidc.Grant({
        accountId: sub,
        clientId: details.params.client_id,
      });
      grant.addOIDCScope("openid email profile");
      const grantId = await grant.save();
      await oidc.interactionFinished(
        req,
        res,
        {
          login: { accountId: sub },
          consent: { grantId },
        },
        { mergeWithLastSubmission: false }
      );
      return;
    }
  }

  return callback(req, res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`SchoolNext OIDC POC running at ${ISSUER}`);
});
