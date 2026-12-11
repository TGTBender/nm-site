/**
 * Terms of Service and Privacy Policy for Nature's Mastermind Publisher.
 *
 * WHAT THIS IS AND WHAT IT IS NOT. Publisher is the internal tool that
 * posts Nature's Mastermind's own content to its own TikTok accounts.
 * These two documents describe THAT tool. They are not the website's
 * terms and not the website's privacy notice — the site's own notice
 * lives in content/privacy.ts and covers something different: the
 * waitlist form, the addresses people send us, Vercel and Resend.
 *
 * Keeping them apart is the whole point. Publisher's policy says in
 * writing that it is not offered to the public and collects nothing from
 * other TikTok users. Serving that sentence at /privacy would have left
 * the public-facing site with no published policy covering the email
 * addresses it actually collects.
 *
 * SUPPLIED BY THE FOUNDER 2026-12-11, as the text TikTok's app review
 * needs at a public URL. The wording is theirs and is reproduced as
 * given; the one blank in it — the state of organization in clause 9 —
 * was answered as Louisiana on the same day. Treat the wording as
 * copy to publish rather than prose to improve: changing a term here
 * changes what has been promised.
 *
 * NOT LEGALLY REVIEWED, the same caveat content/privacy.ts carries.
 */

/** A paragraph, or a bullet list where the array is the items. */
export type LegalBlock = string | string[];

export type LegalSection = { heading: string; body: LegalBlock[] };

export type LegalDoc = {
  /** The <h1> and the basis of the page title. */
  title: string;
  /** Printed under the heading. Shown as given, not re-formatted. */
  effective: string;
  sections: LegalSection[];
};

export const PUBLISHER_TERMS: LegalDoc = {
  title: "Terms of Service",
  effective: "December 11, 2026",
  sections: [
    {
      heading: "1. About these terms",
      body: [
        "These Terms of Service govern use of Nature's Mastermind Publisher (the \u201cApp\u201d), an internal software tool operated by Nature's Mastermind (\u201cNature's Mastermind,\u201d \u201cwe,\u201d \u201cus\u201d). By connecting a TikTok account to the App or using the App, you agree to these terms.",
      ],
    },
    {
      heading: "2. What the App does",
      body: [
        "The App is used only by Nature's Mastermind and its authorized team members to:",
        [
          "schedule and publish Nature's Mastermind's own brand content to TikTok accounts that Nature's Mastermind owns or manages and that have authorized the App, and",
          "read basic performance information about those posts, such as views, likes, comments and shares.",
        ],
        "The App is not offered to the public. It does not publish content on behalf of anyone other than Nature's Mastermind, and it does not collect data from other TikTok users.",
      ],
    },
    {
      heading: "3. Who may use the App",
      body: [
        "Only Nature's Mastermind and team members it authorizes may use the App. Access may be granted, limited or removed by Nature's Mastermind at any time.",
      ],
    },
    {
      heading: "4. TikTok account authorization",
      body: [
        "The App connects to TikTok through TikTok's official login and authorization process. A TikTok account is connected only when its owner grants permission, and that permission can be revoked at any time from the TikTok app's settings or by contacting us. Use of TikTok through the App is also subject to TikTok's own Terms of Service and Community Guidelines.",
      ],
    },
    {
      heading: "5. Content and responsibility",
      body: [
        "Nature's Mastermind owns or has the rights to all content it publishes through the App and is responsible for that content. Users of the App agree not to publish content that is unlawful, infringing, misleading or in breach of TikTok's rules.",
      ],
    },
    {
      heading: "6. Acceptable use",
      body: [
        "Users of the App agree not to:",
        [
          "use the App to access or collect information about other TikTok users,",
          "try to get around the App's security or TikTok's platform limits, or",
          "use the App for any purpose other than managing Nature's Mastermind's own TikTok presence.",
        ],
      ],
    },
    {
      heading: "7. Availability and changes",
      body: [
        "The App is provided \u201cas is\u201d and \u201cas available.\u201d We may change, suspend or stop the App at any time. We may update these terms, and the effective date above will show when they last changed.",
      ],
    },
    {
      heading: "8. Disclaimer and limitation of liability",
      body: [
        "To the fullest extent the law allows, Nature's Mastermind makes no warranties about the App and is not liable for indirect, incidental or consequential damages arising from its use. Nature's Mastermind is not responsible for the availability or behavior of TikTok's platform.",
      ],
    },
    {
      heading: "9. Governing law",
      body: [
        "These terms are governed by the laws of Louisiana, without regard to its conflict-of-law rules.",
      ],
    },
    {
      heading: "10. Contact",
      body: [
        "Questions about these terms can be sent to naturesmastermind@gmail.com.",
      ],
    },
  ],
};

export const PUBLISHER_PRIVACY: LegalDoc = {
  title: "Privacy Policy",
  effective: "December 11, 2026",
  sections: [
    {
      heading: "1. Overview",
      body: [
        "This Privacy Policy explains what information Nature's Mastermind Publisher (the \u201cApp\u201d) handles and how. The App is an internal tool that Nature's Mastermind uses to publish its own brand content to TikTok accounts it owns or manages. It is not offered to the public.",
      ],
    },
    {
      heading: "2. Information the App handles",
      body: [
        "When a Nature's Mastermind TikTok account is connected, the App may receive:",
        [
          "Account information: the connected account's basic profile details, such as display name, avatar and account identifier.",
          "Authorization tokens: the access and refresh tokens TikTok issues so the App can act for that account.",
          "Content and performance data: the videos and captions Nature's Mastermind publishes, and basic metrics on those posts, such as views, likes, comments and shares.",
        ],
        "The App does not collect personal information from other TikTok users, viewers or commenters, and it does not access private messages.",
      ],
    },
    {
      heading: "3. How the information is used",
      body: [
        "The information is used only to:",
        [
          "publish and schedule Nature's Mastermind's own content,",
          "show Nature's Mastermind how its posts are performing, and",
          "keep the connection to TikTok working and secure.",
        ],
      ],
    },
    {
      heading: "4. Sharing",
      body: [
        "We do not sell, rent or trade any information handled by the App. Information is shared only with service providers that host and run the App for us, under obligations to keep it confidential, or when required by law.",
      ],
    },
    {
      heading: "5. Storage and security",
      body: [
        "Authorization tokens and app credentials are stored in encrypted, access-restricted storage and are never shared in plain text. Access is limited to authorized Nature's Mastermind team members.",
      ],
    },
    {
      heading: "6. Retention and deletion",
      body: [
        "We keep information only as long as a TikTok account remains connected and the information is needed for the purposes above. When an account's authorization is revoked, we delete its stored tokens and stop retrieving its data. Account owners can request deletion of any stored data at any time by contacting us.",
      ],
    },
    {
      heading: "7. Revoking access",
      body: [
        "A connected account can remove the App's access at any time from the TikTok app's settings, under security and permissions for connected apps, or by emailing us.",
      ],
    },
    {
      heading: "8. Children",
      body: [
        "The App is not directed to children and is used only by Nature's Mastermind's adult team members.",
      ],
    },
    {
      heading: "9. Changes to this policy",
      body: [
        "We may update this policy. The effective date above will show when it last changed.",
      ],
    },
    {
      heading: "10. Contact",
      body: [
        "Questions or requests about this policy can be sent to naturesmastermind@gmail.com.",
      ],
    },
  ],
};
