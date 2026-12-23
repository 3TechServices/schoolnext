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
        const sub = clientId === "windows-ad" ? "lvn-manager" : "taki-manager";
        const grant = new oidc.Grant({
          accountId: sub,
          clientId,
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
