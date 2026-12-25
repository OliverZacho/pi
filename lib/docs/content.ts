/**
 * Documentation content registry.
 *
 * Single source of truth for the `/docs` site (branded "Learn"): it powers the
 * left-hand sidebar, the article pages (`/docs/[slug]`), and the right-hand
 * "On this page" table of contents.
 *
 * The library is organised around what Pirol can actually show you. The
 * "Benchmarks" articles quote LIVE aggregates from the captured-email archive —
 * any paragraph may contain `{{token}}` placeholders and any section may carry a
 * `figure`, both resolved at render time by `app/docs/[slug]/page.tsx` from
 * `lib/docs/insights.ts`. Articles flagged `insight` load that dataset; the
 * tokens/figures fall back to neutral prose if the data is briefly unavailable.
 *
 * Every article here is fully written. The `draft` flag remains supported — a
 * draft article is badged in the UI and hidden from the sitemap/llms.txt — but
 * nothing is currently flagged.
 */

import type { FigureData } from "./article-insights";

/** Which archive dataset an article needs (see `lib/docs/insights.ts`). */
export type DocInsightKey =
  | "esp"
  | "sendTime"
  | "cadence"
  | "discount"
  | "contentMix";

/** A server-rendered, static figure embedded in a section. */
export type DocFigure = {
  /** The visual treatment (see `components/docs/InsightFigure`). */
  kind: "statStrip" | "shareBar" | "heatStrip" | "table" | "rangeBars" | "pairedBars";
  /** Selects which prepared figure to render (built by the page from the insight). */
  dataKey: string;
};

/** A figure whose numbers were measured once and are dated in the copy. */
export type DocStaticFigure = FigureData;

/** A list where each item leads with a bold phrase. */
export type DocList = {
  ordered?: boolean;
  items: { title: string; body: string }[];
};

/** A question/answer pair — rendered as an FAQ block and as FAQPage JSON-LD. */
export type DocFaq = { question: string; answer: string };

export type DocSection = {
  /** Stable id used for the in-page anchor and the TOC link. */
  id: string;
  heading: string;
  /** One or more paragraphs of body copy; may contain `{{token}}` placeholders. */
  body: string[];
  /** Optional list rendered after the paragraphs. */
  list?: DocList;
  /** Optional live figure rendered after the paragraphs. */
  figure?: DocFigure;
  /** Optional figure with fixed numbers, for one-off measurements. */
  staticFigure?: DocStaticFigure;
  /** Optional call-to-action link rendered at the end of the section. */
  cta?: { label: string; href: string };
};

export type DocArticle = {
  slug: string;
  title: string;
  /** Short lead paragraph shown under the title and used as the meta description. */
  description: string;
  /** Roughly how long the finished article will take to read. */
  readingTime: string;
  /** Date of the last editorial change (YYYY-MM-DD). */
  updated?: string;
  /** Set while the article is still seed copy so we can badge it as a draft. */
  draft?: boolean;
  /** Names the live dataset to load; enables `{{token}}` + `figure` resolution. */
  insight?: DocInsightKey;
  sections: DocSection[];
  /** Optional FAQ block; answers may use `{{token}}` placeholders too. */
  faqs?: DocFaq[];
};

export type DocCategory = {
  id: string;
  title: string;
  /** Short blurb shown on the docs landing page. */
  blurb: string;
  articles: DocArticle[];
};

export const DOC_CATEGORIES: DocCategory[] = [
  {
    id: "benchmarks",
    title: "Benchmarks",
    blurb:
      "What the brands we track actually do: live numbers from the archive, updated as more email lands.",
    articles: [
      {
        slug: "which-esp-do-brands-use",
        title: "Which email platforms do brands actually use?",
        description:
          "Klaviyo, Salesforce, Braze, Mailchimp? See the email platforms real consumer brands send with, by share and by industry, detected from their emails.",
        readingTime: "4 min read",
        updated: "2026-12-24",
        insight: "esp",
        sections: [
          {
            id: "short-answer",
            heading: "What is the most popular email platform among brands?",
            body: [
              "{{topEsp}}, by a wide margin. It is the main platform for {{topEspShare}} of the brands where we could identify one. {{secondEsp}} comes next with {{secondEspShare}}.",
              "These numbers don't come from a survey or a vendor's customer page. Every email carries technical traces of the platform that sent it, and we read those traces in the emails brands send to their subscribers."
            ],
            figure: { kind: "shareBar", dataKey: "espShare" }
          },
          {
            id: "by-industry",
            heading: "Which platform is most common in your industry?",
            body: [
              "The leader looks like this in the largest industries we follow: {{espByIndustry}}",
              "The percentage matters as much as the name. A high share means most brands like yours have settled on the same tool, so agencies, templates and experienced hires are easier to find. A lower share means the field is still split and your own needs should decide."
            ],
            figure: { kind: "rangeBars", dataKey: "espIndustries" }
          },
          {
            id: "what-it-means",
            heading: "Does popular mean better?",
            body: [
              "No. It means many brands made the same choice, often for practical reasons: it connected to their shop, their agency knew it, or a colleague had used it before.",
              "The ranking also has a tilt. We mostly follow consumer brands with an online shop, which is the customer Klaviyo is built for. A ranking of software companies or publishers would look different."
            ]
          },
          {
            id: "check-a-brand",
            heading: "How can you tell which platform a brand uses?",
            body: [
              "You can check a single email yourself in about a minute."
            ],
            list: {
              ordered: true,
              items: [
                {
                  title: "Open the original message.",
                  body: "In Gmail, open the three-dot menu on the email and choose Show original."
                },
                {
                  title: "Look at the links.",
                  body: "Hover over a button or the unsubscribe link. Many platforms route clicks through a domain of their own, such as klclick.com for Klaviyo or list-manage.com for Mailchimp."
                },
                {
                  title: "Read the DKIM signature.",
                  body: "The lines that start with DKIM-Signature name the domains that signed the email. One of them often belongs to the platform."
                },
                {
                  title: "Check more than one email.",
                  body: "Order confirmations and newsletters often come from different systems, so look at a few marketing emails before you conclude anything."
                }
              ]
            }
          },
          {
            id: "use-it",
            heading: "What should you do with this?",
            body: [
              "If you are choosing a platform, use the list to build a shortlist, then test it against your own needs with our [guide to choosing an email platform](/learn/which-esp-should-you-choose).",
              "If you are studying competitors, look for the brands you admire and check what they run. The platform is shown on each [brand page](/brands), next to how often and when the brand sends."
            ],
            cta: { label: "Look up a brand →", href: "/brands" }
          }
        ],
        faqs: [
          {
            question: "What is the most popular email platform for ecommerce brands?",
            answer:
              "{{topEsp}}. It is the main platform for {{topEspShare}} of the brands we could identify, ahead of {{secondEsp}} with {{secondEspShare}}."
          },
          {
            question: "What is an ESP?",
            answer:
              "ESP stands for email service provider. It is the software a company uses to store its subscriber list, design and send emails, run automated messages and measure results."
          },
          {
            question: "How accurate is the detection?",
            answer:
              "We only count a brand when its emails carry clear technical traces of a platform, and we assign it to the one behind most of its emails. Brands without a clear answer are left out."
          }
        ]
      },
      {
        slug: "best-time-to-send-email",
        title: "Best time to send marketing emails, by hour and day",
        description:
          "When do brands send marketing emails? See the busiest hours and days of the week, by country and industry, measured from real campaigns in local time.",
        readingTime: "4 min read",
        updated: "2026-12-24",
        insight: "sendTime",
        sections: [
          {
            id: "short-answer",
            heading: "What is the best time to send marketing emails?",
            body: [
              "The most common time is around {{peakHour}} local time, and the busiest day is {{topDay}}. That comes from {{sendCount}} marketing emails sent by the consumer brands Pirol tracks.",
              "Treat that as a starting point. It shows when brands choose to send, not when people open or buy. The best time for your list is the one that wins when you test it."
            ],
            figure: { kind: "statStrip", dataKey: "sendTimeStats" }
          },
          {
            id: "best-hour",
            heading: "What time of day do brands send emails?",
            body: [
              "The busiest hour runs from {{peakHour}} to {{peakHourEnd}}, with {{peakShare}} of all emails. The next busiest start at {{secondHour}} and {{thirdHour}}.",
              "Between 6am and noon, brands send {{morningShare}} of their email. The afternoon, from noon to 5pm, holds {{afternoonShare}}, and the evening, from 5pm to 10pm, holds {{eveningShare}}."
            ],
            figure: { kind: "heatStrip", dataKey: "sendHeat" }
          },
          {
            id: "best-day",
            heading: "What is the best day of the week to send marketing emails?",
            body: [
              "{{topDay}} is the most popular day, with {{topDayShare}} of emails, followed by {{secondDay}} with {{secondDayShare}}. {{quietDay}} is the quietest, with {{quietDayShare}}.",
              "If every day were equal, each would hold about 14%. The further a day sits from that number, the more brands are choosing it or avoiding it on purpose."
            ],
            figure: { kind: "rangeBars", dataKey: "sendDays" }
          },
          {
            id: "by-country",
            heading: "Do send times differ by country?",
            body: [
              "They can, in both the hour and the day. Compare the percentages in the last two columns: when they are close, brands in that country spread their email evenly across the week. When they are far apart, some days are much more crowded than others."
            ],
            figure: { kind: "table", dataKey: "sendCountries" }
          },
          {
            id: "by-industry",
            heading: "What is the best time to send emails in your industry?",
            body: [
              "Your subscribers compare you with the other brands in their inbox, so your own industry is a better guide than the overall average. Some brands belong to more than one industry and count in each."
            ],
            figure: { kind: "table", dataKey: "sendIndustries" }
          },
          {
            id: "find-your-time",
            heading: "How do you find the best send time for your brand?",
            body: [
              "Start where your industry sends, then test one change at a time. Split your list at random, send the same email at two different times, and repeat it over several campaigns before you decide. Judge it on clicks and orders, because privacy features in some email apps make open rates unreliable.",
              "A quieter slot is worth including in the test. During the working day, the fewest emails go out in the hour from {{quietHour}}, with {{quietHourShare}} of the total. Less competition does not guarantee more sales, but it is a clear alternative to the morning rush.",
              "It also helps to know when your closest competitors send. In Pirol you can put brands side by side and see the hours and days each one uses, and which ones they leave open."
            ],
            cta: { label: "See when your competitors send →", href: "/features/comparisons" }
          },
          {
            id: "method",
            heading: "How we measured this",
            body: [
              "Pirol subscribes to brand newsletters and records when each email was sent. This page counts marketing emails and leaves out welcome emails, which are triggered by a signup.",
              "Each email is counted in the local time of the brand's main market. Countries with several time zones use one, so brands in the United States and Canada are counted in Eastern time. Brands without a known main market are left out.",
              "We only see the copy sent to us, so if a brand sends the same email to different subscribers at different times, we record just one of them. The brands we track are mostly consumer brands, with more from Denmark than from any other country. Countries and industries are listed only when we have enough brands and emails for a reliable picture."
            ]
          }
        ],
        faqs: [
          {
            question: "What is the best time to send marketing emails?",
            answer:
              "The most common time is around {{peakHour}} local time, when brands tracked by Pirol send {{peakShare}} of their email. There is no single best time for every list, so use it as a starting point and test it against another slot."
          },
          {
            question: "What is the best day to send marketing emails?",
            answer:
              "{{topDay}} is the most popular day, with {{topDayShare}} of emails from tracked brands. {{quietDay}} is the quietest, with {{quietDayShare}}."
          },
          {
            question: "Should I send email in the morning or the evening?",
            answer:
              "Morning is more common: brands send {{morningShare}} of their email between 6am and noon, and {{eveningShare}} between 5pm and 10pm. The evening is less crowded, so it is a good alternative to test."
          },
          {
            question: "How can I see when my competitors send?",
            answer:
              "Pirol records when each tracked email was sent and lets you compare brands side by side, so you can see which hours and days your competitors use."
          }
        ]
      },
      {
        slug: "how-often-to-email",
        title: "How often should you send marketing emails?",
        description:
          "Most brands send fewer marketing emails than you think. See how many emails a week is normal, by industry, and how to find the right number for your list.",
        readingTime: "5 min read",
        updated: "2026-12-24",
        insight: "cadence",
        sections: [
          {
            id: "short-answer",
            heading: "How many marketing emails a week is normal?",
            body: [
              "The typical brand sends {{medianPerWeek}} emails a week. Half of all brands fall between {{p25}} and {{p75}}. That is based on brands whose newsletters we have followed for at least four weeks.",
              "If your inbox feels far busier than that, it is because a small group does most of the shouting. Only {{dailyShare}} of brands send seven or more emails a week, but they are the ones you notice."
            ],
            figure: { kind: "statStrip", dataKey: "cadenceStats" }
          },
          {
            id: "spread",
            heading: "Is it normal to send less than two emails a week?",
            body: [
              "Yes. {{underTwoShare}} of brands send fewer than two a week, and {{fourPlusShare}} send four or more. If you send one good newsletter a week, you are in good company."
            ],
            figure: { kind: "rangeBars", dataKey: "cadenceSpread" }
          },
          {
            id: "by-industry",
            heading: "How often do brands in your industry send?",
            body: [
              "What you sell changes the answer. People buy moisturiser and T-shirts many times a year, and a sofa or a car very rarely. The sending pattern follows: {{busiestIndustry}} brands are at the top with {{busiestPerWeek}} emails a week, and {{calmestIndustry}} brands are at the bottom with {{calmestPerWeek}}."
            ],
            figure: { kind: "table", dataKey: "cadenceIndustries" }
          },
          {
            id: "peak-season",
            heading: "Should you send more during Black Friday and Christmas?",
            body: [
              "Many do, but not everyone. We followed the same group of brands through the autumn of 2026. In September and October they averaged about two emails a week each. In Black Friday week the average jumped to 3.3.",
              "Behind the average, two out of three brands sent more than usual that week, and about three in ten at least doubled their volume. But 18% sent nothing at all. If you plan to send more in November, decide in advance which week you go back to normal."
            ],
            staticFigure: {
              kind: "rangeBars",
              caption: "Average emails per brand per week, autumn 2026",
              keepOrder: true,
              items: [
                { label: "Week of 19 Oct", value: 1.95, display: "2.0" },
                { label: "Week of 26 Oct", value: 2.03, display: "2.0" },
                { label: "Week of 2 Nov", value: 2.05, display: "2.1" },
                { label: "Week of 9 Nov", value: 2.09, display: "2.1" },
                { label: "Week of 16 Nov", value: 2.45, display: "2.5" },
                { label: "Week of 23 Nov", value: 3.34, display: "3.3" },
                { label: "Week of 30 Nov", value: 2.74, display: "2.7" },
                { label: "Week of 7 Dec", value: 2.52, display: "2.5" },
                { label: "Week of 14 Dec", value: 2.29, display: "2.3" }
              ]
            }
          },
          {
            id: "find-your-number",
            heading: "How do you find the right number for your list?",
            body: [
              "A benchmark tells you what is common, not what works for you. To find your own number, change one thing and watch what happens."
            ],
            list: {
              ordered: true,
              items: [
                {
                  title: "Start with what you have to say.",
                  body: "List the emails you could send next month that a subscriber would be glad to get. If you run out at four, send four."
                },
                {
                  title: "Add one email a week for part of the list.",
                  body: "Keep a random group on the old schedule so you have something fair to compare with. Run it for at least a month."
                },
                {
                  title: "Compare revenue per subscriber, not per email.",
                  body: "More emails nearly always lower the result of each one. What matters is whether the group as a whole bought more."
                },
                {
                  title: "Count what you lost.",
                  body: "Compare unsubscribes and spam complaints between the groups. A few extra sales are a poor trade for a list that shrinks every week."
                },
                {
                  title: "Let people choose.",
                  body: "Offer a weekly or monthly option on the unsubscribe page. Some of the people about to leave only want less."
                }
              ]
            }
          },
          {
            id: "too-much",
            heading: "How do you know when you send too much?",
            body: [
              "Watch the trend, not a single campaign. Unsubscribes that climb month after month, clicks that fall while volume rises, and more spam complaints all point the same way. Gmail asks senders to keep [spam complaints below 0.3%](https://support.google.com/a/answer/81126), and staying far under that is wise.",
              "It also helps to know what else lands in your subscribers' inbox. If three close competitors each send daily, a calm weekly email can be the one that stands out."
            ],
            cta: { label: "How comparing brands works →", href: "/features/comparisons" }
          }
        ],
        faqs: [
          {
            question: "How many marketing emails should you send per week?",
            answer:
              "One to three a week is a sound place to start. The typical brand we follow sends {{medianPerWeek}}, and half of all brands send between {{p25}} and {{p75}}. From there, test one more or one fewer on part of your list."
          },
          {
            question: "Is it bad to email your list every day?",
            answer:
              "Not always, but it is unusual. {{dailyShare}} of the brands we follow send seven or more emails a week. It can work for shops with many products and new arrivals, and it raises the risk of unsubscribes and complaints for everyone else."
          },
          {
            question: "Which industry sends the most marketing emails?",
            answer:
              "{{busiestIndustry}} brands, with a typical {{busiestPerWeek}} emails a week. {{calmestIndustry}} brands send the least, with {{calmestPerWeek}}."
          }
        ]
      },
      {
        slug: "how-much-brands-discount",
        title: "How often do brands discount, and by how much?",
        description:
          "Some brands never run a sale by email. Others do it in almost every email. See how often brands discount, which percentages they use, and what changes in November.",
        readingTime: "5 min read",
        updated: "2026-12-24",
        insight: "discount",
        sections: [
          {
            id: "short-answer",
            heading: "How often do brands send discounts?",
            body: [
              "Less than you might expect. In the typical brand's newsletter, {{medianShare}} of emails name a percentage off. And {{neverShare}} of the brands we looked at have never named one at all.",
              "Then there is the other end: {{overHalfShare}} of brands put a discount in more than half of their emails. For their subscribers, full price is the exception."
            ],
            figure: { kind: "statStrip", dataKey: "discountStats" }
          },
          {
            id: "how-much",
            heading: "What is the most common discount?",
            body: [
              "{{topDepth}} off. Among brands that discount, {{topDepthShare}} have used it at least once, followed by {{secondDepth}} with {{secondDepthShare}}.",
              "Almost everyone picks a round number. That is good news if you want to stand out: when fashion brand [AllSaints](/brands/allsaints) ran 22% off for Singles' Day in November 2026, the odd figure made a familiar offer look like an event."
            ],
            figure: { kind: "rangeBars", dataKey: "discountDepths" }
          },
          {
            id: "by-industry",
            heading: "Which industries discount the most?",
            body: [
              "{{topIndustry}} leads: the typical brand there names a discount in {{topIndustryShare}} of its emails. Look at the bottom of the table too. Those are the categories where subscribers rarely expect a deal, so a brand that starts offering one changes the rules for everybody."
            ],
            figure: { kind: "table", dataKey: "discountIndustries" }
          },
          {
            id: "black-friday",
            heading: "How much does Black Friday change things?",
            body: [
              "Completely, but briefly. We followed the same group of brands through the autumn of 2026. In a normal week, about one email in five named a discount. In Black Friday week it was two out of three.",
              "The build-up started the week before, and by mid December the level was back to normal. A discount sent in the third week of November met more than twice as many rival offers as one sent in October."
            ],
            staticFigure: {
              kind: "rangeBars",
              caption: "Share of emails that name a discount, autumn 2026",
              keepOrder: true,
              items: [
                { label: "Week of 19 Oct", value: 18, display: "18%" },
                { label: "Week of 26 Oct", value: 21, display: "21%" },
                { label: "Week of 2 Nov", value: 20, display: "20%" },
                { label: "Week of 9 Nov", value: 24, display: "24%" },
                { label: "Week of 16 Nov", value: 42, display: "42%" },
                { label: "Week of 23 Nov", value: 65, display: "65%" },
                { label: "Week of 30 Nov", value: 38, display: "38%" },
                { label: "Week of 7 Dec", value: 28, display: "28%" },
                { label: "Week of 14 Dec", value: 22, display: "22%" }
              ]
            },
            cta: { label: "Read the Black Friday report →", href: "/black-friday" }
          },
          {
            id: "without-discounts",
            heading: "What do brands send when they never discount?",
            body: [
              "Plenty. The jewelry brand [Foundrae](/brands/foundrae) had sent more than 150 marketing emails by December 2026 without naming a percentage off, and [Asket](/brands/asket), [Jacquemus](/brands/jacquemus) and [La Mer](/brands/la-mer) each had more than 50. New products, materials, people and stories fill the space.",
              "That is worth studying even if you do run sales. The weeks between two campaigns are where most newsletters run out of ideas."
            ]
          },
          {
            id: "set-your-own",
            heading: "How should you plan your own discounts?",
            body: ["Four questions settle most of it."],
            list: {
              items: [
                {
                  title: "Can you name the reason?",
                  body: "A season, a birthday, the last sizes. An offer with a reason ends when the reason ends. An offer without one tends to come back next week."
                },
                {
                  title: "What does it cost at your margin?",
                  body: "With a 60% margin, a 20% discount removes a third of your profit on each sale. You need 50% more orders to earn the same."
                },
                {
                  title: "Will the deadline hold?",
                  body: "In our archive, 17% of brands have told subscribers that an offer was extended. Every extension teaches people to ignore the next deadline."
                },
                {
                  title: "Who else is on sale that week?",
                  body: "Check what your closest competitors did at the same time last season, both the percentage and the start date."
                }
              ]
            },
            cta: { label: "See what a brand page shows →", href: "/features/brands" }
          }
        ],
        faqs: [
          {
            question: "What is a typical discount in marketing emails?",
            answer:
              "{{topDepth}} off is the most widely used. {{topDepthShare}} of the discounting brands we follow have offered it at least once, and {{secondDepthShare}} have offered {{secondDepth}}. Headlines such as up to {{secondDepth}} off are included."
          },
          {
            question: "How often should a brand offer discounts?",
            answer:
              "There is no fixed rule, but the typical brand names a discount in {{medianShare}} of its emails, and {{neverShare}} of brands never do. If more than half of your emails carry an offer, you are in a small minority."
          },
          {
            question: "When do brands start their Black Friday sales?",
            answer:
              "In 2026 the clear rise came the week before. The share of emails with a discount went from 24% in the week of 9 November to 42% in the week of 16 November and 65% in Black Friday week."
          }
        ]
      },
      {
        slug: "content-mix-benchmarks",
        title: "What to send in a newsletter: what brands really send",
        description:
          "Stuck on what to put in your newsletter? See the mix of product, sale, launch and story emails that real brands send, plus ideas worth borrowing.",
        readingTime: "5 min read",
        updated: "2026-12-24",
        insight: "contentMix",
        sections: [
          {
            id: "short-answer",
            heading: "What kinds of emails do brands send?",
            body: [
              "Mostly emails about products. We sorted {{sampleSize}} marketing emails by what they were mainly about. The largest group, \"{{topType}}\", makes up {{topTypeShare}}, followed by \"{{secondType}}\" with {{secondTypeShare}}.",
              "Stories, guides and other editorial emails are a small slice. That makes them one of the easier ways to be different."
            ],
            figure: { kind: "shareBar", dataKey: "contentMix" }
          },
          {
            id: "by-industry",
            heading: "Does it depend on what you sell?",
            body: [
              "Yes. Here is the most common type in the largest industries: {{contentByIndustry}}",
              "One thing to know when you read the numbers: emails tied to a date, such as Black Friday or Christmas, count as seasonal even when they carry an offer. If you want to know how often brands discount, see [how often brands discount](/learn/how-much-brands-discount)."
            ]
          },
          {
            id: "two-brands",
            heading: "What does a good mix look like?",
            body: [
              "Compare two clothing brands in the same three weeks of November 2026. [AllSaints](/brands/allsaints) built nearly everything around the offer. Subject lines included \"30% Off Selected Styles\", \"Everything Now 30% Off Or More\" and \"Coats Up To 50% Off\".",
              "[ARKET](/brands/arket) spent most of the month talking about something else: \"The art of table setting\", \"Winter boots that you actually want to wear\" and \"Knitwear expert Laura Vidrequin on winter dressing\". Its Black Friday sale took four days at the end of the month.",
              "Neither is wrong. AllSaints gives you a reason to buy today. ARKET gives you a reason to open the next one when you don't need anything. The question is which of the two your own newsletter is missing."
            ]
          },
          {
            id: "ideas",
            heading: "Eight newsletter ideas that are not a sale",
            body: ["Three of them come straight from ARKET's newsletter."],
            list: {
              ordered: true,
              items: [
                {
                  title: "The most popular list.",
                  body: "ARKET sent \"Most popular in menswear\". You already have the data, and people like to know what others pick."
                },
                {
                  title: "One product, properly explained.",
                  body: "Choose a single item and show the material, the fit and who it suits."
                },
                {
                  title: "An expert's opinion.",
                  body: "ARKET asked a knitwear expert how she dresses for winter. A chef, a designer or your own shop staff works just as well."
                },
                {
                  title: "The care guide.",
                  body: "How to wash wool, season a pan or clean silver. It gets saved, and it sells the next purchase quietly."
                },
                {
                  title: "Behind the making.",
                  body: "One workshop, one person, one decision that was hard to get right."
                },
                {
                  title: "The return of a favourite.",
                  body: "Back in stock is news to everyone who missed it."
                },
                {
                  title: "The question.",
                  body: "Ask subscribers something you want to know, then share the answers in a later email."
                },
                {
                  title: "The season, without the offer.",
                  body: "ARKET marked the winter solstice with a simple \"Happy winter solstice\"."
                }
              ]
            }
          },
          {
            id: "check-yours",
            heading: "How do you check your own mix?",
            body: [
              "Open your last 20 emails and give each one a single label: product, sale, launch, story or other. Count them. Most teams are surprised by the result, because the sales they remember planning are fewer than the ones they sent.",
              "Then do the same for two competitors. If all three of you send the same mix, the empty space is easy to spot. You can count by hand, or open a [brand page](/brands) where the split is already worked out."
            ],
            cta: { label: "Browse emails by type →", href: "/explore" }
          }
        ],
        faqs: [
          {
            question: "What should I put in a newsletter?",
            answer:
              "Start with your products, since that is what most subscribers signed up for, and add emails that are useful without a purchase: advice, care guides, popular lists, expert opinions and stories about how things are made."
          },
          {
            question: "What type of marketing email is most common?",
            answer:
              "Emails about products and collections, new launches and sales are the most common. In our sorting, \"{{topType}}\" is the largest group with {{topTypeShare}}, followed by \"{{secondType}}\" with {{secondTypeShare}}."
          },
          {
            question: "How many newsletters should be sales emails?",
            answer:
              "Emails that are mainly about a sale make up {{saleShare}} of what brands send, not counting Black Friday and other seasonal emails. If yours is far above that, check whether your full-price emails still get opened."
          }
        ]
      },
      {
        slug: "email-subject-line-statistics",
        title: "Email subject line statistics: length, emoji and offers",
        description:
          "We measured 15,227 marketing emails from consumer brands. See how long subject lines are, how many use emoji, and how often they mention an offer.",
        readingTime: "5 min read",
        updated: "2026-12-24",
        sections: [
          {
            id: "short-answer",
            heading: "What does a typical subject line look like?",
            body: [
              "Short, plain and without emoji. We measured the subject lines of 15,227 marketing emails that consumer brands sent between 15 September and 15 December 2026.",
              "The numbers show what brands do, not what gets the most opens. But they tell you what your email will be sitting next to."
            ],
            staticFigure: {
              kind: "statStrip",
              items: [
                { value: "30", label: "Characters in the typical subject line" },
                { value: "18%", label: "Use an emoji" },
                { value: "17%", label: "Mention a percentage or the word off" }
              ]
            }
          },
          {
            id: "length",
            heading: "How long should a subject line be?",
            body: [
              "Half of all subject lines are 30 characters or shorter, and 81% stay within 40. That is about five to seven words. Only 2% go past 60.",
              "Phones are one good reason. A narrow screen cuts long lines, so whatever comes last may never be read. Put the word that matters most at the start."
            ],
            staticFigure: {
              kind: "rangeBars",
              caption: "Share of subject lines by number of characters",
              keepOrder: true,
              items: [
                { label: "1 to 20", value: 19, display: "19%" },
                { label: "21 to 30", value: 33, display: "33%" },
                { label: "31 to 40", value: 30, display: "30%" },
                { label: "41 to 50", value: 13, display: "13%" },
                { label: "51 to 60", value: 4, display: "4%" },
                { label: "Over 60", value: 2, display: "2%" }
              ]
            }
          },
          {
            id: "emoji",
            heading: "Should you use emoji in subject lines?",
            body: [
              "Most brands don't. Among brands with at least ten emails in the period, 59% never used one. Another 24% used them now and then, and 17% in at least half of their emails.",
              "The industry gap is large. Half of the emails from baby and kids brands have an emoji, against 4% in fashion. An emoji that looks friendly in one inbox looks out of place in another."
            ],
            staticFigure: {
              kind: "table",
              caption: "Subject lines by industry, autumn 2026",
              columns: ["Industry", "Typical length", "With emoji", "Mention an offer"],
              rows: [
                ["Baby & Kids", "29 characters", "51%", "12%"],
                ["Retail", "32 characters", "36%", "23%"],
                ["Beauty & Skincare", "33 characters", "29%", "24%"],
                ["Jewelry", "27 characters", "13%", "11%"],
                ["Home & Living", "30 characters", "12%", "17%"],
                ["Sport & Active", "30 characters", "10%", "17%"],
                ["Fashion", "26 characters", "4%", "17%"]
              ]
            }
          },
          {
            id: "examples",
            heading: "Three styles worth studying",
            body: [
              "Numbers only take you so far. These three brands each have a voice you would recognise without the logo."
            ],
            list: {
              items: [
                {
                  title: "The label.",
                  body: "[AllSaints](/brands/allsaints) writes subject lines like shop signs: \"New Coats\", \"Party Edit: Extra 20% Off Everything\". You know exactly what is inside. It works when the offer or the product is the news."
                },
                {
                  title: "The magazine headline.",
                  body: "[ARKET](/brands/arket) leaves a little unsaid: \"Half zip, full obsession\", \"The power of a good coat\". The email has to deliver on the mood it sets."
                },
                {
                  title: "The voice.",
                  body: "[Charlotte Tilbury](/brands/charlotte-tilbury) talks to you like the founder would: \"Midnight? The Magic Doesn't Stop There!\". Hard to copy, which is the point."
                }
              ]
            }
          },
          {
            id: "write-yours",
            heading: "How do you write a better subject line?",
            body: ["Before you send, try this."],
            list: {
              ordered: true,
              items: [
                {
                  title: "Finish the sentence \"Open this because\".",
                  body: "If you can't, the problem is the email and not the subject line."
                },
                {
                  title: "Write ten, then cut each one to 40 characters.",
                  body: "The first three are usually the ones everybody else would write."
                },
                {
                  title: "Let the preview text do half the work.",
                  body: "Use it to continue the thought, not to repeat it. Our guide to [preview text](/learn/preheader-padding-trick) shows how to control what appears there."
                },
                {
                  title: "Read it next to your competitors'.",
                  body: "Put your line in a list with five of theirs from the same week. If you can't pick yours out, rewrite it."
                },
                {
                  title: "Test two different ideas, not two wordings.",
                  body: "Product against story teaches you something. \"Now\" against \"today\" rarely does. Judge it on clicks, because opens are unreliable."
                }
              ]
            },
            cta: { label: "Browse subject lines from real brands →", href: "/explore" }
          },
          {
            id: "method",
            heading: "How we measured this",
            body: [
              "We counted each marketing email once and left out welcome emails. Brands that send often weigh more in the totals. About a third of the emails are from Danish brands, and many of those are written in Danish. The lengths were similar across the largest countries: 31 characters in Denmark and the United Kingdom, 30 in the United States and 25 in Sweden."
            ]
          }
        ],
        faqs: [
          {
            question: "What is the ideal subject line length?",
            answer:
              "There is no single ideal, but brands keep it short. The typical subject line has 30 characters, and 81% have 40 or fewer. Put the most important words first in case the line is cut off."
          },
          {
            question: "Do emojis in subject lines work?",
            answer:
              "It depends on your brand and audience, so test it. Only 18% of the subject lines we measured have one, and the share runs from 4% in fashion to 51% among baby and kids brands."
          },
          {
            question: "How many marketing emails mention a discount in the subject line?",
            answer:
              "17% mention a percentage or the word off. The share is highest in beauty and skincare with 24% and lowest in jewelry with 11%."
          }
        ]
      }
    ]
  },
  {
    id: "competitive-strategy",
    title: "Competitive strategy",
    blurb: "Turn a feed of competitor email into an actual edge.",
    articles: [
      {
        slug: "competitor-email-teardown",
        title: "Competitor email analysis: a step by step guide",
        description:
          "Learn how to analyse a competitor's newsletter in an afternoon. Five things to look for, a real example with two fashion brands, and what to do next.",
        readingTime: "6 min read",
        updated: "2026-12-24",
        sections: [
          {
            id: "short-answer",
            heading: "What can you learn from a competitor's emails?",
            body: [
              "More than from almost any other channel. Subscribe to a brand and it will tell you its launches, its prices, its sale dates and what it thinks customers care about, week after week, for free.",
              "One email won't show you much. Twenty will. A competitor email analysis is simply reading enough of them to see the pattern, then deciding what you will do about it."
            ]
          },
          {
            id: "example",
            heading: "A real example: two brands, one Black Friday",
            body: [
              "Here are AllSaints and ARKET in November and December 2026. Both sell clothes and both ran a Black Friday sale. Reading their subject lines in order tells you how differently they think."
            ],
            staticFigure: {
              kind: "table",
              caption: "From the subject lines and preview texts of each brand's emails",
              columns: ["Date", "AllSaints", "ARKET"],
              rows: [
                ["Early Nov", "\"Black Friday Warm-Up\"", "New coats and knitwear"],
                ["10 to 11 Nov", "Singles' Day, 22% off", "An expert on winter dressing"],
                ["13 to 18 Nov", "Preview, 30% off selected", "Pyjamas and loungewear"],
                ["19 Nov", "30% or more off everything", "Winter boots and accessories"],
                ["26 Nov", "Same offer continues", "Black Friday opens, 20% off"],
                ["29 Nov", "\"Ending Soon\"", "\"Ends tonight\""],
                ["1 Dec", "\"Ends Tonight\"", "A story about winter light"],
                ["7 Dec", "Winter sale, up to 50% off", "Down coats and party clothes"],
                ["18 Dec", "Extra 20% off everything", "Winter sale opens"]
              ]
            }
          },
          {
            id: "read-it",
            heading: "What does the example tell you?",
            body: [
              "AllSaints was on offer in some form for most of the period. The deals changed name, from warm-up to Singles' Day to preview to Black Friday to winter sale, and each was a new reason to buy now. A subscriber who missed one didn't wait long for the next.",
              "ARKET's emails kept to full price until 26 November, apart from a small offer on ornaments. Then it gave 20% and stopped after four days. The rest of the time it wrote about clothes, gifts and the home.",
              "Now imagine you compete with both. You can't out-discount AllSaints in mid November without starting even earlier. But the first days of December look different: one had just closed a big sale and the other was telling stories. That is the kind of opening an analysis should give you."
            ]
          },
          {
            id: "five-things",
            heading: "What should you look for?",
            body: [
              "Collect at least 20 emails, or two months, and note five things for each brand. For every one of them there is a benchmark that shows whether the brand is unusual or just normal."
            ],
            list: {
              ordered: true,
              items: [
                {
                  title: "How often they send.",
                  body: "Count emails per week, and mark the weeks that are busier. Compare with [what is normal](/learn/how-often-to-email)."
                },
                {
                  title: "When they send.",
                  body: "Note the day and hour. A fixed slot is a habit you can plan around. See [when most brands send](/learn/best-time-to-send-email)."
                },
                {
                  title: "What they offer.",
                  body: "Write down the percentage, the start date and the end date. Did it really end? See [how often brands discount](/learn/how-much-brands-discount)."
                },
                {
                  title: "What they talk about.",
                  body: "Label each email product, sale, launch or story. See [the usual mix](/learn/content-mix-benchmarks)."
                },
                {
                  title: "How they sound.",
                  body: "Copy ten subject lines into a list and read them aloud. The voice comes through quickly. See [subject line statistics](/learn/email-subject-line-statistics)."
                }
              ]
            }
          },
          {
            id: "how-to-collect",
            heading: "How do you collect the emails?",
            body: [
              "For one or two brands, a separate email address and a spreadsheet are enough. Sign up today, because you can only see what arrives from now on. Next November you will be glad you did.",
              "The manual way has two limits. You can't go back in time, and the counting gets dull around brand number four. That is the gap we built [Pirol](/features/brands) to fill: past emails are already there, and sending days, offers and email types are counted for you."
            ]
          },
          {
            id: "act",
            heading: "What do you do with the result?",
            body: [
              "End with three sentences, not a slide deck. One thing they do better than you, and what you will learn from it. One thing you will deliberately do differently. One date in the calendar where you will act before they do.",
              "Then repeat it before your next big season. Plans change slowly, so last year's emails are a good guide to this year's."
            ],
            cta: { label: "Look up a competitor →", href: "/brands" }
          }
        ],
        faqs: [
          {
            question: "How do I see my competitors' email campaigns?",
            answer:
              "Subscribe to their newsletters with a separate address, or use an email archive that already collects them. Subscribing only shows future emails, while an archive also lets you look back at earlier seasons."
          },
          {
            question: "How many emails do you need to analyse?",
            answer:
              "At least 20 emails or two months per brand. With fewer, one sale or one launch can make a brand look very different from how it normally behaves."
          },
          {
            question: "Is it legal to analyse competitors' newsletters?",
            answer:
              "Reading and analysing newsletters that a brand sends to anyone who signs up is ordinary market research. Copying their text, images or design into your own emails is a different matter, because that material is protected by copyright."
          }
        ]
      },
      {
        slug: "find-send-time-gaps",
        title: "Should you send emails when competitors don't?",
        description:
          "Most brands send in the morning. Is it smarter to pick a quiet hour? See when the inbox is emptiest and how to test an unusual send time safely.",
        readingTime: "4 min read",
        updated: "2026-12-24",
        insight: "sendTime",
        sections: [
          {
            id: "short-answer",
            heading: "Is a quiet hour better than a busy one?",
            body: [
              "Sometimes. A quiet hour gives your email less company, but hours can be quiet for a good reason. Hardly any brand sends at 4 in the morning, and nobody is missing out.",
              "The useful gaps are the hours when people are awake and brands are not. There are a few of them, and they are worth a test."
            ]
          },
          {
            id: "where-crowded",
            heading: "When is the inbox most crowded?",
            body: [
              "In the morning. Brands send {{morningShare}} of their email between 6am and noon, with the peak at {{peakHour}}. The darker the cell below, the more emails go out in that hour."
            ],
            figure: { kind: "heatStrip", dataKey: "sendHeat" }
          },
          {
            id: "gaps",
            heading: "Where are the useful gaps?",
            body: ["Three places stand out in the numbers."],
            list: {
              items: [
                {
                  title: "Early afternoon.",
                  body: "In the working day, the hour from {{quietHour}} is the calmest, with {{quietHourShare}} of all emails. The peak hour has {{peakShare}}."
                },
                {
                  title: "The evening.",
                  body: "From 5pm to 10pm brands send {{eveningShare}} of their email, less than half of what they send in the morning. For products people browse from the sofa, that is a natural fit."
                },
                {
                  title: "The quiet day.",
                  body: "{{quietDay}} gets {{quietDayShare}} of the week's email, against {{topDayShare}} on {{topDay}}. If your product is something people do at the weekend, try it."
                }
              ]
            }
          },
          {
            id: "your-market",
            heading: "Does this hold for your own market?",
            body: [
              "Not necessarily. Your subscribers don't get email from the average brand. They get it from the handful of brands they signed up for, and those may all send on Sunday evening.",
              "So make a small version of the picture above for your own field. Choose five brands your customers also buy from, and write down the day and hour of their last ten emails. The empty squares are your candidates. If you would rather not collect the times by hand, you can put the brands [side by side in Pirol](/features/comparisons) and see the quiet zones they share."
            ]
          },
          {
            id: "test",
            heading: "How do you test a new send time?",
            body: ["Send time is easy to test badly. This version is simple and fair."],
            list: {
              ordered: true,
              items: [
                {
                  title: "Split the list at random.",
                  body: "Half gets the email at your normal time, half at the new one. Same email, same day if you can."
                },
                {
                  title: "Wait two full days before you count.",
                  body: "An evening email collects clicks the next morning. If you count too early, the morning group wins by default."
                },
                {
                  title: "Compare clicks and orders.",
                  body: "Opens can be triggered by software without anybody reading the email."
                },
                {
                  title: "Repeat it with four or five campaigns.",
                  body: "One result can be luck, especially on a small list."
                }
              ]
            }
          },
          {
            id: "when-not",
            heading: "When should you stay with the crowd?",
            body: [
              "When the email is tied to a moment. A sale that opens at 9 should be announced at 9. And if your new time wins by a hair, keep the old one: a habit your readers know has a value of its own.",
              "For the full picture of hours and days, by country and industry, see [the best time to send marketing emails](/learn/best-time-to-send-email)."
            ]
          }
        ],
        faqs: [
          {
            question: "When is the inbox least crowded?",
            answer:
              "During the working day, the hour from {{quietHour}} has the fewest marketing emails, with {{quietHourShare}} of the total. {{quietDay}} is the quietest day, with {{quietDayShare}}."
          },
          {
            question: "Is it better to send email when competitors don't?",
            answer:
              "It can be, if your subscribers are awake and likely to look. Test it: send the same email to two random halves of your list at the two times, and compare clicks and orders over several campaigns."
          },
          {
            question: "Is it bad to send marketing emails in the evening?",
            answer:
              "No. Brands send {{eveningShare}} of their email between 5pm and 10pm. It is less common than the morning, which makes it a good time to test."
          }
        ]
      },
      {
        slug: "living-swipe-file",
        title: "How to build an email swipe file you will use",
        description:
          "Most swipe files are folders nobody opens. Learn what to save, how to label it and how to turn good emails into ideas for your own next campaign.",
        readingTime: "4 min read",
        updated: "2026-12-24",
        sections: [
          {
            id: "short-answer",
            heading: "What is an email swipe file?",
            body: [
              "A swipe file is a collection of emails you want to learn from. You open it when you have a campaign to write and nothing in your head.",
              "Most of them fail in the same way. Everything goes in, nothing gets a label, and after two months it is a folder with 300 screenshots that nobody opens. The fix is to save less and write one sentence about each email."
            ]
          },
          {
            id: "what-to-save",
            heading: "What should you save?",
            body: ["Save an email when you can say what it solved. These six groups cover most of what a brand has to write in a year."],
            list: {
              items: [
                {
                  title: "First emails.",
                  body: "What a new subscriber gets on day one, and what comes next."
                },
                {
                  title: "Launches.",
                  body: "How a brand builds up to a new product, and what it says a week later when the news is old."
                },
                {
                  title: "Sales.",
                  body: "The opening, the reminder and the last day. Save all three, because the reminder is the hard one."
                },
                {
                  title: "Emails with nothing to sell.",
                  body: "Guides, stories and opinions. These are the first you will need and the hardest to find."
                },
                {
                  title: "Subject lines.",
                  body: "Keep them as plain text in one list, so you can read fifty in a minute."
                },
                {
                  title: "The dull ones done well.",
                  body: "Delivery deadlines, apologies, surveys. ARKET sent \"Correction: Last day to order has passed\" in December 2026. You will need that email one day."
                }
              ]
            }
          },
          {
            id: "label",
            heading: "How do you label emails so you can find them?",
            body: [
              "By the job, not by the brand. When you are stuck you think \"I need a reminder that doesn't nag\", not \"I need something from Patagonia\".",
              "Then add one sentence that starts with \"It works because\". For example: it works because the whole email is one product and one button. That sentence is the most valuable part. A year later the screenshot reminds you what it looked like, but the sentence reminds you what to do."
            ]
          },
          {
            id: "use-it",
            heading: "How do you use one without copying?",
            body: [
              "Take the structure and leave the words. Write down the order of the email in five lines: big image, one sentence, three products, a quote, a button. Now fill the same skeleton with your own product and your own voice. By the time you are done it looks nothing like the original.",
              "It also helps to look outside your field. If you sell skincare, a furniture brand's launch will give you a fresher idea than your closest rival's."
            ]
          },
          {
            id: "keep-alive",
            heading: "How do you keep it from going stale?",
            body: [
              "Give it a date. Fifteen minutes every Friday: add two emails, delete one. A file with 40 good examples beats one with 400.",
              "Or let the collecting happen without you, and spend the fifteen minutes on the sentence. In Pirol you can describe what you want, such as launch emails from beauty brands, and a [collection](/features/collections) keeps filling itself as new ones arrive."
            ],
            cta: { label: "Find your first ten emails →", href: "/explore" }
          }
        ],
        faqs: [
          {
            question: "What is a swipe file in email marketing?",
            answer:
              "A collection of emails saved as inspiration, sorted so you can find the right example when you have to write a campaign of your own."
          },
          {
            question: "What should an email swipe file contain?",
            answer:
              "First emails to new subscribers, launches, sale openings and reminders, emails with nothing to sell, subject lines, and practical messages such as delivery deadlines and apologies."
          },
          {
            question: "Is using a swipe file the same as copying?",
            answer:
              "No, as long as you borrow the structure and the idea. Text, photos and design belong to the brand that made them, so write and design your own."
          }
        ]
      }
    ]
  },
  {
    id: "choosing-an-esp",
    title: "Choosing an ESP",
    blurb: "Frameworks for picking a platform, grounded in what brands actually run.",
    articles: [
      {
        slug: "which-esp-should-you-choose",
        title: "How to choose an email marketing platform",
        description:
          "Skip the 50-row feature list. Five questions that narrow down the right email marketing platform, and a two-week test to run before you sign.",
        readingTime: "5 min read",
        updated: "2026-12-24",
        insight: "esp",
        sections: [
          {
            id: "short-answer",
            heading: "Which email platform should you choose?",
            body: [
              "The one that connects cleanly to where your customer data already lives, that your team can run without help, and that you can afford at twice your current size. In that order.",
              "Most comparison guides start with features. That is the wrong end, because every serious platform can send a good newsletter. The five questions below usually cut a long list down to two."
            ]
          },
          {
            id: "questions",
            heading: "Five questions that narrow the list",
            body: ["Answer these before you book a single demo."],
            list: {
              ordered: true,
              items: [
                {
                  title: "Where are your orders?",
                  body: "If you run an online shop, the platform must read orders, products and customers from it without custom work. Ask to see it working with your shop system, not a slide about it."
                },
                {
                  title: "Who will use it on a Tuesday?",
                  body: "One marketer with many other tasks needs something simple. A team with a developer can get value from something bigger."
                },
                {
                  title: "Which three automations do you need first?",
                  body: "For most shops: a welcome series, an abandoned cart reminder and a follow-up after purchase. Judge platforms on those three, not on the hundred you won't build."
                },
                {
                  title: "Do you need more than email?",
                  body: "If text messages, push and in-app messages are a real plan for this year, look for them now. If they are a maybe, don't pay for them."
                },
                {
                  title: "How hard is it to leave?",
                  body: "Ask how you export contacts, consent records and results. You may never need it, but the answer tells you a lot."
                }
              ]
            }
          },
          {
            id: "types",
            heading: "What types of platforms are there?",
            body: ["The names change, but nearly all of them belong to one of four groups."],
            staticFigure: {
              kind: "table",
              columns: ["Type", "Fits", "Examples"],
              rows: [
                ["Built for online shops", "Brands selling direct to consumers", "Klaviyo, Omnisend"],
                ["All-round", "Small businesses and mixed needs", "Mailchimp, Brevo"],
                ["Customer engagement", "Large brands and apps, many channels", "Braze, Salesforce"],
                ["Publishing", "Newsletters that are the product", "Substack, beehiiv"]
              ]
            }
          },
          {
            id: "peers",
            heading: "What do brands like yours use?",
            body: [
              "This is the shortcut few guides mention. Among the brands we follow, {{topEsp}} is the main platform for {{topEspShare}}, and {{secondEsp}} for {{secondEspShare}}. The split changes by industry, and you can see it in [which platforms brands use](/learn/which-esp-do-brands-use).",
              "Don't copy the choice blindly. But if ten brands of your size and type run the same tool, ask why. And if none of them use the one on your shortlist, ask the vendor for a customer like you."
            ],
            cta: { label: "See what a brand runs →", href: "/brands" }
          },
          {
            id: "trial",
            heading: "How do you test a platform before you commit?",
            body: ["Two weeks is enough if you do real work in it."],
            list: {
              ordered: true,
              items: [
                {
                  title: "Rebuild your last newsletter.",
                  body: "Time it. If it takes an afternoon now, it will take an afternoon every week."
                },
                {
                  title: "Connect your shop and check ten customers.",
                  body: "Compare their orders in both systems. Wrong data is the most expensive problem to find late."
                },
                {
                  title: "Build one automation from start to finish.",
                  body: "The abandoned cart reminder is a good choice, because it touches products, timing and conditions."
                },
                {
                  title: "Send support a real question.",
                  body: "Note how long it takes and whether the answer helps."
                },
                {
                  title: "Work out the price at twice your list.",
                  body: "Our guide to [email platform pricing](/learn/esp-pricing-explained) shows how, and where the surprises hide."
                }
              ]
            }
          }
        ],
        faqs: [
          {
            question: "What is the best email marketing platform for a small business?",
            answer:
              "One that connects to your shop or website without custom work and that one person can run. Test two options by rebuilding your last newsletter in each, and compare the price at twice your current list size."
          },
          {
            question: "What is the best email platform for ecommerce?",
            answer:
              "{{topEsp}} is the most used among the consumer brands we follow, with {{topEspShare}}. That makes it a natural one to test, but check the price as your list grows and compare it with at least one alternative."
          },
          {
            question: "How long does it take to switch email platforms?",
            answer:
              "Plan in weeks, not days. Moving contacts is quick. Rebuilding automations, setting up your sending domain and increasing volume gradually takes most of the time, so avoid switching just before your peak season."
          }
        ]
      },
      {
        slug: "comparing-esps",
        title: "Klaviyo vs Mailchimp vs Braze: which one fits you?",
        description:
          "Klaviyo, Mailchimp and Braze solve different problems. Compare who each one is for, how each one charges, and which to pick for your kind of business.",
        readingTime: "5 min read",
        updated: "2026-12-24",
        insight: "esp",
        sections: [
          {
            id: "short-answer",
            heading: "The short answer",
            body: ["These three turn up in the same searches, but they rarely compete for the same customer."],
            list: {
              items: [
                {
                  title: "Pick Klaviyo",
                  body: "if you sell products online and want emails based on what people browse and buy."
                },
                {
                  title: "Pick Mailchimp",
                  body: "if you are a small business that needs good newsletters, forms and a few simple automations."
                },
                {
                  title: "Pick Braze",
                  body: "if you have an app or a large customer base, several channels, and people whose job it is to run them."
                }
              ]
            }
          },
          {
            id: "side-by-side",
            heading: "Klaviyo, Mailchimp and Braze side by side",
            body: [
              "We checked each company's own pricing pages in December 2026. Prices and limits change often, so confirm before you decide."
            ],
            staticFigure: {
              kind: "table",
              columns: ["", "Klaviyo", "Mailchimp", "Braze"],
              rows: [
                ["Made for", "Online shops", "Small businesses", "Large consumer brands and apps"],
                ["You pay for", "Active profiles", "Contacts", "Monthly active users, plus credits"],
                ["Price list", "Public", "Public", "By quote"],
                ["Free plan", "250 profiles, 500 emails", "250 contacts, 500 emails", "None"]
              ]
            }
          },
          {
            id: "billing",
            heading: "The difference that surprises people: who counts",
            body: [
              "Two platforms with the same price can send very different bills, because they count people differently.",
              "[Mailchimp](https://mailchimp.com/help/about-mailchimp-pricing-plans/) includes unsubscribed and non-subscribed contacts in your total. Only archived, cleaned and deleted ones are left out. So a list with 10,000 readers and 4,000 people who have left counts as 14,000 until you archive them.",
              "[Klaviyo](https://www.klaviyo.com/pricing) charges for active profiles, which it describes as any profile that can be emailed. That includes people who are not subscribers but have interacted with your shop. [Braze](https://www.braze.com/pricing) counts monthly active users, so an app with many users and few emails pays for the users."
            ]
          },
          {
            id: "in-the-wild",
            heading: "What do brands choose in practice?",
            body: [
              "Among the brands where we could identify the platform, {{topEsp}} leads with {{topEspShare}}, followed by {{secondEsp}} with {{secondEspShare}}. We mostly follow consumer brands with an online shop, so this says more about shops than about small businesses in general.",
              "The brands at the end of this page are among the busiest on the two largest platforms. Open a few and look at their emails. You will notice that you can't tell the platform from the design: the good ones look good everywhere."
            ],
            figure: { kind: "shareBar", dataKey: "espShare" }
          },
          {
            id: "switching",
            heading: "When is it worth switching?",
            body: ["Switching costs weeks of work, so have a better reason than a nicer editor."],
            list: {
              items: [
                {
                  title: "Good reasons:",
                  body: "you can't use your order data, you pay for many people you never email, or your team works around the tool every week."
                },
                {
                  title: "Weak reasons:",
                  body: "opens are falling, or a competitor uses something else. A new platform rarely fixes either."
                }
              ]
            }
          },
          {
            id: "decide",
            heading: "How do you make the final choice?",
            body: [
              "Take your two best candidates and do the same job in both: rebuild one newsletter and one automation. Then price both at twice your list. Our guide to [choosing an email platform](/learn/which-esp-should-you-choose) has the full two-week test.",
              "And talk to someone who uses it. Find three brands like yours that run the platform you are considering and ask them what annoys them. People are surprisingly happy to answer."
            ],
            cta: { label: "Find brands and their platforms →", href: "/brands" }
          }
        ],
        faqs: [
          {
            question: "Is Klaviyo better than Mailchimp?",
            answer:
              "For an online shop, Klaviyo is usually the stronger fit because it is built around order and product data. For a small business that mainly sends newsletters, Mailchimp can be simpler. Compare the price at your list size, since the two count contacts differently."
          },
          {
            question: "Does Mailchimp charge for unsubscribed contacts?",
            answer:
              "Yes. Mailchimp's help pages say subscribed, unsubscribed and non-subscribed contacts all count. Archived, cleaned and deleted contacts don't, so archive people who have left."
          },
          {
            question: "How much does Braze cost?",
            answer:
              "Braze doesn't publish prices. Its pricing page says the cost scales with monthly active users, and that sending in the different channels draws on a shared pool of credits. You have to ask for a quote."
          }
        ]
      },
      {
        slug: "esp-pricing-explained",
        title: "Email marketing pricing: what you really pay for",
        description:
          "Why does the email bill keep growing? See the four ways email platforms charge, a worked example, and five ways to cut the cost without sending less.",
        readingTime: "5 min read",
        updated: "2026-12-24",
        sections: [
          {
            id: "short-answer",
            heading: "How do email platforms charge?",
            body: [
              "Most charge for how many people you store, and include a set number of emails. That means your bill can grow in two ways: more people, or more emails to the same people.",
              "The price on the front page usually assumes a tiny list. To compare platforms, you need to know which of these four models you are looking at."
            ],
            staticFigure: {
              kind: "table",
              columns: ["You pay per", "Good when", "Watch out for"],
              rows: [
                ["Contact", "You email often", "Paying for people who left"],
                ["Email sent", "Big list, few emails", "Busy months such as November"],
                ["Credit", "You send now and then", "Credits that expire"],
                ["Active user", "Most users are active", "Paying for users you never email"]
              ]
            }
          },
          {
            id: "example",
            heading: "An example: 20,000 people, three emails a week",
            body: [
              "Say you have 20,000 contacts and send all of them three emails a week. That is about 13 emails per person a month, or 260,000 emails in total.",
              "Now look at the allowance. On Mailchimp's Standard plan, the monthly limit is [12 times your contacts](https://mailchimp.com/help/about-mailchimp-pricing-plans/), here 240,000. You would be over it, on a list that fits the plan perfectly. On Essentials, where the limit is 10 times, you would pass it earlier still.",
              "So there is a simple rule for plans like these. With 10 emails per contact, you can send everyone just over two emails a week. The typical brand [sends about two](/learn/how-often-to-email), which is close to the edge already. Then comes November."
            ]
          },
          {
            id: "why-it-grows",
            heading: "Why does the bill keep growing?",
            body: ["Four things usually explain it."],
            list: {
              items: [
                {
                  title: "People who are gone still count.",
                  body: "On some platforms, unsubscribed contacts stay in your total until you archive them."
                },
                {
                  title: "One busy week sets the price.",
                  body: "Mailchimp, for example, bills extra contacts on the [highest total during the period](https://mailchimp.com/help/about-additional-charges/). Cleaning up on the last day doesn't help."
                },
                {
                  title: "You move up a step, not a little.",
                  body: "Prices rise in brackets. One contact too many can cost the same as a thousand."
                },
                {
                  title: "The feature you need is one plan up.",
                  body: "Check which plan includes the automations and reports you will use in a year, not only today."
                }
              ]
            }
          },
          {
            id: "cut-cost",
            heading: "How can you lower the cost?",
            body: ["Start at the top. The first two are free and often enough."],
            list: {
              ordered: true,
              items: [
                {
                  title: "Archive people who have unsubscribed.",
                  body: "Keep the record of their opt-out, so they are never emailed again by mistake."
                },
                {
                  title: "Say goodbye to the silent ones.",
                  body: "Find people who haven't clicked or bought in a year. Send one honest email asking if they want to stay, then remove those who don't answer. It is good for [reaching the inbox](/learn/avoiding-the-spam-folder) too."
                },
                {
                  title: "Send some emails to fewer people.",
                  body: "The third email of the week can go only to those who clicked recently."
                },
                {
                  title: "Look at the plan again after peak season.",
                  body: "It is easy to upgrade in November and forget it in January."
                },
                {
                  title: "Ask.",
                  body: "On larger lists the price can often be negotiated, especially with a quote from a competitor in hand."
                }
              ]
            }
          },
          {
            id: "compare",
            heading: "How do you compare two offers fairly?",
            body: [
              "Put three numbers in a spreadsheet: your contacts today, your contacts in a year, and the emails you send in your busiest month. Price every platform on the last two. The cheapest one today often loses.",
              "Not sure what your busiest month will look like? See how much brands in your field increase their volume in November, and plan for something similar."
            ],
            cta: { label: "Compare Klaviyo, Mailchimp and Braze →", href: "/learn/comparing-esps" }
          }
        ],
        faqs: [
          {
            question: "How much does email marketing software cost?",
            answer:
              "Several platforms have a free plan for a few hundred contacts, and paid plans start at around 20 dollars a month. The price then follows your number of contacts and emails, so work it out for the list you expect in a year."
          },
          {
            question: "Why is my email marketing bill so high?",
            answer:
              "Usually because you pay for people you no longer email, because you passed the monthly send limit, or because a feature you need sits in a higher plan. Archiving unsubscribed and inactive contacts is the quickest fix."
          },
          {
            question: "Is it cheaper to pay per contact or per email?",
            answer:
              "Per contact is usually cheaper if you email often. Per email is usually cheaper if you have a large list and send once or twice a month."
          }
        ]
      }
    ]
  },
  {
    id: "email-craft",
    title: "Email craft",
    blurb: "How marketing emails are actually built, from the preview line down.",
    articles: [
      {
        slug: "preheader-padding-trick",
        title: "Why email previews show &#8199;&#847; (the preheader padding trick)",
        description:
          "Ever seen a string of &#8199;&#847; codes in an email preview? That is preheader padding, a trick most brands use to control the preview line. Here is how it works and how to use it.",
        readingTime: "6 min read",
        updated: "2026-12-24",
        sections: [
          {
            id: "what-is-a-preheader",
            heading: "What is an email preheader?",
            body: [
              "The preheader is the snippet of text an inbox shows after the subject line, the grey line in Gmail, Apple Mail and Outlook that gives a campaign its second sentence. Technically it is nothing special: mailbox providers simply take the first readable text they find in the body of the email and print it next to the subject.",
              "That mechanical behaviour is the whole problem. Left alone, the preview line fills with whatever happens to sit at the top of the message, which is rarely what the sender would choose. \"View this email in your browser\" has sold very few products, yet it has opened millions of campaigns."
            ]
          },
          {
            id: "the-invisible-trick",
            heading: "What is the preheader padding trick?",
            body: [
              "To control the preview, email designers place their chosen teaser in a hidden element at the very top of the HTML, then pad the end of it with dozens or hundreds of invisible characters. The inbox reads the teaser, runs into the wall of invisible padding, and never reaches the body text behind it. The sender gets a preview line that says exactly what they wrote and nothing more.",
              "The padding itself is a repeating pair of obscure Unicode characters, most often written as the HTML entities &#8199; and &#847;. The first is a figure space, a blank exactly as wide as a digit. The second is a combining grapheme joiner, a character with no width and no appearance at all. Alternated a few hundred times they form a string that renders as pure nothing, yet counts as real text to the software deciding what to show. Older templates use zero-width non-joiners or plain non-breaking spaces for the same purpose.",
              "This is not a fringe hack. When we checked the brands we track in December 2026, 81% of them padded the preview line in at least half of their emails."
            ]
          },
          {
            id: "why-brands-do-it",
            heading: "Why do brands pad their preview text?",
            body: [
              "Because the preview line is prime real estate, and without padding the sender does not own it. The sender name, the subject and the preheader are all a subscriber sees before deciding whether to open.",
              "Padding solves a specific failure: a short teaser followed by leaked body text. Write a crisp six-word preheader without padding and the inbox will happily append the navigation links, the \"shop now\" button text, or the legal footer to fill the space. The invisible characters act as a buffer that keeps the line clean, so a deliberate ellipsis or elegant silence follows the teaser instead of \"Unsubscribe | View in browser\".",
              "Some brands take the silence all the way. Zara Home, for instance, hides nothing but its own name in front of the padding wall, so the inbox shows the subject line and then a blank preview. An empty preview line is itself a choice: it concentrates the whole pitch into the subject and trusts the sender name to carry the rest, which only works for brands confident the name alone earns the open.",
              "It is also a small detail worth noting when you [study a competitor's emails](/learn/competitor-email-teardown). A preview line full of menu links usually means nobody is looking at it."
            ]
          },
          {
            id: "how-to-do-it",
            heading: "How do you pad a preheader properly?",
            body: [
              "The standard implementation is a single hidden element placed immediately after the opening body tag, before any visible content. It contains your teaser sentence followed by the repeating invisible pair, and it is hidden with the belt-and-braces stack email clients respect: display none, zero font size, zero line height, zero max-height, and mso-hide for Outlook.",
              "Keep the visible part of the teaser to roughly 40 to 90 characters. Inboxes truncate at different lengths, mobile clients most aggressively, so the working rule is to front-load the message and let the padding protect whatever space remains. And write the teaser as a continuation of the subject rather than a repeat of it; the two are read as one line, and the strongest pairs hand off mid-thought.",
              "If you use a mainstream email platform, check before you build: most inject the hidden preheader and its padding automatically from the preview-text field in the campaign editor, and adding your own on top can produce a doubled or garbled preview."
            ]
          },
          {
            id: "when-it-shows",
            heading: "When does the trick become visible?",
            body: [
              "The padding is only invisible when everything downstream decodes it correctly. Forward an email through certain clients, view one as plain text, or run it through a tool that reads the raw HTML without converting entities, and the curtain slips: the preview fills with literal &#8199;&#847; codes, the entity notation printed as text instead of rendered as invisible characters. If a preview is cut mid-entity you get a dangling fragment like &#81, which is the giveaway that a string of padding was truncated rather than written.",
              "So if you have ever wondered whether a string of &#8199;&#847; in a preview meant an email was broken, it did not. The email was built exactly to spec; the software displaying it simply showed the machinery instead of the effect.",
              "Recovering the intended teaser takes more than decoding the codes, which is a subtlety that catches even tools built by people who know the trick. Decoded, the entities just become invisible characters that still sit in the text, and everything past the wall is the body copy the sender meant to hide. Software that wants to show the preview as the sender designed it has to cut the text at the first run of padding and discard the rest. Pirol itself briefly printed the raw codes in its preview lines before learning that rule, so this article is written from experience.",
              "There is one genuine cost to weigh. Some screen readers announce what sighted users never see, reading out long runs of padding characters or the hidden preheader twice. Keeping the padding modest, a few hundred characters rather than thousands, and keeping the teaser meaningful limits the annoyance for subscribers listening rather than looking."
            ]
          },
          {
            id: "see-it-at-scale",
            heading: "How can you study competitors' preheaders?",
            body: [
              "Read many of them in a row. Take ten emails from one brand and look only at the subject and the preview: which previews continue the thought, which repeat the subject, and which waste the line?",
              "Your own inbox will do for a start. In Pirol you can scan the subject and the cleaned preview text of a brand's past emails as a list, which makes the habits easy to spot. Our [subject line statistics](/learn/email-subject-line-statistics) show what the other half of the line usually looks like."
            ],
            cta: { label: "Browse real subject and preview lines →", href: "/explore" }
          }
        ],
        faqs: [
          {
            question: "Why does an email preview show &#8199;&#847;?",
            answer:
              "Those are HTML entity codes for invisible padding characters, a figure space and a combining grapheme joiner, that senders repeat after their preview text to stop inbox previews from pulling in body text. When software displays the raw codes instead of decoding them, the normally invisible padding becomes visible. The email is not broken; the trick is simply showing."
          },
          {
            question: "Why do some emails show no preview text at all?",
            answer:
              "The sender padded the line with invisible characters straight after a very short teaser, sometimes nothing more than the brand name. The inbox reads the teaser, hits the padding wall and stops, so the preview stays blank. It is a deliberate move that concentrates the whole pitch into the subject line."
          },
          {
            question: "What characters are used to pad a preheader?",
            answer:
              "Most templates alternate a figure space (U+2007, written &#8199;) with a combining grapheme joiner (U+034F, written &#847;). Older templates use zero-width non-joiners or non-breaking spaces. All render as nothing while still counting as text to the inbox preview."
          },
          {
            question: "How long should preheader text be?",
            answer:
              "Aim for roughly 40 to 90 characters of visible teaser, front-loaded so the message survives aggressive mobile truncation, followed by invisible padding to keep body text out of the remainder of the line."
          },
          {
            question: "Do I need to add preheader padding myself?",
            answer:
              "Usually not. Most major email platforms add the hidden preheader element and its padding automatically when you fill in the preview-text field. Only hand-built templates need the technique implemented manually."
          }
        ]
      }
    ]
  },
  {
    id: "deliverability",
    title: "Deliverability & Compliance",
    blurb: "Stay out of the spam folder and on the right side of the law.",
    articles: [
      {
        slug: "avoiding-the-spam-folder",
        title: "Why emails go to spam, and how to fix it",
        description:
          "Emails landing in spam? Find the cause in the right order, see what Gmail, Yahoo and Outlook require, and use a short checklist before you send.",
        readingTime: "5 min read",
        updated: "2026-12-24",
        sections: [
          {
            id: "short-answer",
            heading: "Why do your emails go to spam?",
            body: [
              "Nearly always for one of three reasons. The mailbox can't verify that the email is from you, too many people have marked your emails as spam, or you keep writing to people who never react.",
              "Notice what is not on the list: the word \"free\" in your subject line. Single words matter far less than who you send to and how they respond."
            ]
          },
          {
            id: "find-the-cause",
            heading: "How do you find out what is wrong?",
            body: ["Go through these in order and stop when you find the problem."],
            list: {
              ordered: true,
              items: [
                {
                  title: "Send yourself an email in Gmail and choose Show original.",
                  body: "SPF, DKIM and DMARC should all say PASS. If one doesn't, fix it first, because nothing else helps until you do. Here is [what the three mean](/learn/spf-dkim-dmarc)."
                },
                {
                  title: "Look up your spam rate.",
                  body: "Google Postmaster Tools is free and shows how often Gmail users report you. Above 0.3% you are in trouble."
                },
                {
                  title: "Check when it started.",
                  body: "Compare the date with what changed: a new platform, an imported list, a much larger send."
                },
                {
                  title: "Compare the mailboxes.",
                  body: "If only Outlook is a problem, the cause is probably your reputation there and not the email itself."
                }
              ]
            }
          },
          {
            id: "requirements",
            heading: "What do Gmail, Yahoo and Outlook require?",
            body: [
              "The large mailbox providers now ask for much the same. These rules are for bulk senders, which Google and Microsoft define as more than 5,000 emails a day to their users."
            ],
            staticFigure: {
              kind: "table",
              columns: ["Requirement", "Gmail", "Yahoo", "Outlook"],
              rows: [
                ["SPF and DKIM", "Yes", "Yes", "Yes"],
                ["DMARC policy", "Yes, none is enough", "Yes, none is enough", "Yes, none is enough"],
                ["Spam rate", "Below 0.3%", "Below 0.3%", "Not stated"],
                ["One-click unsubscribe", "Yes", "Yes", "Visible link recommended"]
              ]
            }
          },
          {
            id: "sources",
            heading: "What if you send less than that?",
            body: [
              "Smaller senders need at least SPF or DKIM, but set up all three anyway. The full rules are published by [Google](https://support.google.com/a/answer/81126), [Yahoo](https://senders.yahooinc.com/best-practices/) and [Microsoft](https://techcommunity.microsoft.com/blog/microsoftdefenderforoffice365blog/strengthening-email-ecosystem-outlook%E2%80%99s-new-requirements-for-high%E2%80%90volume-senders/4399730).",
              "One-click unsubscribe is a hidden instruction that lets the mailbox show its own unsubscribe button. It is standard by now: of 8,308 marketing emails we received between 1 November and 14 December 2026, 99% had it. If yours don't, you are the exception."
            ]
          },
          {
            id: "get-back",
            heading: "How do you get out of the spam folder?",
            body: ["Slowly. Mailboxes judge you on what people do, so give them good days to look at."],
            list: {
              ordered: true,
              items: [
                {
                  title: "Stop writing to everyone.",
                  body: "For two to four weeks, send only to people who clicked or bought in the last 60 days."
                },
                {
                  title: "Send your best emails.",
                  body: "This is not the time for the third reminder. Choose the ones people usually click."
                },
                {
                  title: "Widen the circle step by step.",
                  body: "Add those active in the last 90 days, then 180. Pause if complaints rise."
                },
                {
                  title: "Let the rest go.",
                  body: "People who have ignored you for a year are the reason you ended up here."
                }
              ]
            }
          },
          {
            id: "checklist",
            heading: "A checklist before you send",
            body: ["Thirty seconds, every time."],
            list: {
              items: [
                { title: "Permission.", body: "Everyone on the list asked for this, and nobody was bought or scraped." },
                { title: "Sender.", body: "The name is one they recognise, and replies reach a person." },
                { title: "Subject.", body: "It says what is inside. A fake \"Re:\" gets the open and then the complaint." },
                { title: "Text.", body: "The email makes sense with images turned off." },
                { title: "Exit.", body: "The unsubscribe link is easy to find. Leaving should be easier than reporting spam." },
                { title: "Volume.", body: "It is close to what you normally send. If it is far larger, build up over some days." }
              ]
            }
          },
          {
            id: "frequency",
            heading: "Can sending too often put you in spam?",
            body: [
              "Not directly. But people who feel flooded complain, and complaints do. If you are planning a busy season, see [how often other brands send](/learn/how-often-to-email) before you decide how much is reasonable."
            ]
          }
        ],
        faqs: [
          {
            question: "Why are my emails suddenly going to spam?",
            answer:
              "Look for what changed: a new platform or domain, an old list you imported, or a much larger send than usual. Then check that SPF, DKIM and DMARC pass, and look up your spam rate in Google Postmaster Tools."
          },
          {
            question: "What spam complaint rate is too high?",
            answer:
              "Google and Yahoo ask senders to stay below 0.3%, and Google recommends keeping it under 0.1%. That is one complaint for every thousand delivered emails."
          },
          {
            question: "Do spam trigger words still matter?",
            answer:
              "Much less than people think. Authentication, complaints and engagement weigh more. Avoid misleading subject lines because they lead to complaints, not because a certain word is banned."
          }
        ]
      },
      {
        slug: "spf-dkim-dmarc",
        title: "SPF, DKIM and DMARC explained in plain English",
        description:
          "What SPF, DKIM and DMARC do, how to check yours in two minutes, and how real brands have set them up. No technical background needed.",
        readingTime: "5 min read",
        updated: "2026-12-24",
        sections: [
          {
            id: "short-answer",
            heading: "What are SPF, DKIM and DMARC?",
            body: [
              "They are three settings on your domain that prove your emails come from you. Without them, anyone can put your address in the sender field, and mailboxes have good reason to doubt the real emails too.",
              "Think of a parcel."
            ],
            list: {
              items: [
                {
                  title: "SPF is the list of couriers.",
                  body: "It says which services may deliver email for your domain."
                },
                {
                  title: "DKIM is the seal.",
                  body: "It is a digital signature that shows the email is yours and that nobody changed it on the way."
                },
                {
                  title: "DMARC is the instruction.",
                  body: "It tells the mailbox what to do with a parcel that fails: let it in, set it aside or send it away."
                }
              ]
            }
          },
          {
            id: "check",
            heading: "How do you check if yours work?",
            body: [
              "Send one of your marketing emails to a Gmail address. Open it, click the three-dot menu and choose Show original. At the top you will see SPF, DKIM and DMARC, each with PASS or FAIL.",
              "Three times PASS means the basics are in order. Do the same with an order confirmation, because it often comes from another system that somebody forgot."
            ]
          },
          {
            id: "what-brands-do",
            heading: "How have real brands set up DMARC?",
            body: [
              "DMARC has three levels. With \"none\" you only watch. With \"quarantine\" emails that fail go to spam. With \"reject\" they are refused.",
              "In July 2026 we looked up the setting for the brands we track. Well over half ask mailboxes to act on fakes. But almost four in ten are still only watching, and 3% had no policy we could find. If a scammer copies their address, nothing in the policy asks the mailbox to stop it."
            ],
            staticFigure: {
              kind: "rangeBars",
              caption: "DMARC policy of consumer brands, July 2026",
              keepOrder: true,
              items: [
                { label: "Reject", value: 37, display: "37%" },
                { label: "Quarantine", value: 21, display: "21%" },
                { label: "None", value: 39, display: "39%" },
                { label: "No policy", value: 3, display: "3%" }
              ]
            }
          },
          {
            id: "set-up",
            heading: "How do you set them up?",
            body: ["You need access to your domain's DNS settings, usually where you bought the domain. If a colleague or agency looks after it, send them this list."],
            list: {
              ordered: true,
              items: [
                {
                  title: "List everything that sends email for you.",
                  body: "The newsletter platform, the shop, customer service, invoices. This is the step people skip, and the reason things break."
                },
                {
                  title: "Add SPF.",
                  body: "One record that names those services. You can only have one, and it may trigger at most ten lookups, so remove services you no longer use."
                },
                {
                  title: "Turn on DKIM in each service.",
                  body: "The service gives you a record to copy into DNS. Choose a 2048-bit key if you are asked."
                },
                {
                  title: "Add DMARC with the policy none.",
                  body: "Include an address for reports, so you can see who sends in your name."
                },
                {
                  title: "Read the reports for a few weeks, then tighten.",
                  body: "When all your real emails pass, move to quarantine and then to reject."
                }
              ]
            }
          },
          {
            id: "alignment",
            heading: "Why does DMARC fail when SPF and DKIM pass?",
            body: [
              "Because the domains don't match. DMARC asks for one more thing: that the domain in SPF or DKIM belongs to the address your readers see. If you send from yourbrand.com but the platform signs with its own domain, both checks can pass and DMARC still fails.",
              "The fix is to set up a sending domain of your own in the email platform. It is often called domain authentication or branded sending."
            ]
          },
          {
            id: "logo",
            heading: "What about the logo next to the email?",
            body: [
              "That is BIMI, a fourth setting that can show your logo beside your emails in some inboxes. It only works once DMARC is on quarantine or reject. It is still rare: 11% of the brands we checked had it in place.",
              "Curious how a certain brand does it? Its [brand page](/brands) shows whether the domain is protected and whether the logo is verified."
            ],
            cta: { label: "Look up a brand →", href: "/brands" }
          },
          {
            id: "next",
            heading: "Is that enough to stay out of spam?",
            body: [
              "It is the entrance ticket, not the seat. The three settings prove who you are. Whether people want your emails is decided by what you send and to whom. That is covered in [why emails go to spam](/learn/avoiding-the-spam-folder)."
            ]
          }
        ],
        faqs: [
          {
            question: "Do I need SPF, DKIM and DMARC?",
            answer:
              "Yes. Gmail, Yahoo and Outlook require all three from bulk senders, and Gmail and Yahoo require at least SPF or DKIM from everyone. They are free to set up."
          },
          {
            question: "What is the difference between SPF and DKIM?",
            answer:
              "SPF lists which services may send email for your domain. DKIM adds a signature to each email that shows it is genuine and unchanged. DMARC builds on both."
          },
          {
            question: "Which DMARC policy should I start with?",
            answer:
              "Start with none and turn on reports. When the reports show that all your real emails pass, move to quarantine and then to reject. In our July 2026 check, 37% of brands had reached reject."
          }
        ]
      },
      {
        slug: "gdpr-and-can-spam",
        title: "Email marketing laws: GDPR and CAN-SPAM made simple",
        description:
          "Do you need consent to send marketing emails? What the rules say in the EU, the UK and the US, when customers are an exception, and what to do first.",
        readingTime: "5 min read",
        updated: "2026-12-24",
        sections: [
          {
            id: "short-answer",
            heading: "Do you need consent to send marketing emails?",
            body: [
              "In the EU and the UK, usually yes. There is one important exception for your own customers. In the US, no, but you must let people leave and be honest about who you are.",
              "What generally counts is where your subscribers are, not only where you are. A shop in Texas with customers in Berlin needs to think about both. This guide gives you the overview. It is not legal advice, so ask a lawyer when something important depends on it."
            ],
            staticFigure: {
              kind: "table",
              columns: ["", "EU and UK", "US"],
              rows: [
                ["Consent first", "Yes, with an exception for customers", "No"],
                ["Unsubscribe", "In every email", "In every email"],
                ["Time to stop", "Promptly", "Within 10 business days"],
                ["Postal address", "Company details, varies by country", "Yes, in every email"]
              ]
            }
          },
          {
            id: "which-law",
            heading: "Which law says what?",
            body: [
              "Many people think GDPR is the law about newsletters. It is only half of it. In the EU, the rule that you need permission to send marketing emails comes from the ePrivacy Directive, which each country has turned into its own law. GDPR decides what a valid permission looks like and how you look after the data.",
              "In the UK the same rule is found in PECR. In the US it is the CAN-SPAM Act, and some states have rules of their own."
            ]
          },
          {
            id: "existing-customers",
            heading: "Can you email customers who never signed up?",
            body: [
              "Often, yes. This is the exception, known as the soft opt-in. In the UK version, which [the ICO explains in detail](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-direct-marketing-using-electronic-mail/how-do-we-comply-with-the-pecr-electronic-mail-marketing-rules/), all of these must be true."
            ],
            list: {
              items: [
                { title: "They bought from you,", body: "or were in the middle of doing so, when you got the address." },
                { title: "You are the one writing,", body: "not a partner or a sister company." },
                { title: "It is about similar products.", body: "Someone who bought running shoes can hear about running clothes." },
                { title: "They could say no from the start,", body: "with an easy way to opt out when you collected the address and in every email since." }
              ]
            }
          },
          {
            id: "country-differences",
            heading: "Is the exception the same everywhere in Europe?",
            body: [
              "No. EU countries have similar exceptions, but the details differ, so check the ones you sell to. A person who only made an account or left a basket is a grey area at best."
            ]
          },
          {
            id: "valid-consent",
            heading: "What does a valid sign-up look like?",
            body: ["Under GDPR, consent has to be an active and informed choice. In practice, look at your sign-up form."],
            list: {
              items: [
                { title: "The box is empty.", body: "A box that is ticked in advance is not consent." },
                { title: "It is separate.", body: "Accepting the terms and getting the newsletter are two different questions." },
                { title: "It says what they get.", body: "\"News and offers from us by email\" is clear. \"Updates\" is not." },
                { title: "You can prove it.", body: "Save the date, the form and the wording that was shown." },
                { title: "Leaving is as easy as joining.", body: "No login and no survey first." }
              ]
            }
          },
          {
            id: "can-spam",
            heading: "What does CAN-SPAM require in the US?",
            body: [
              "Less about permission and more about honesty. The sender and subject line must not mislead, the email needs a valid postal address, and it must have a clear way to opt out. You have ten business days to stop, and you can't ask for a fee or for more than an email address.",
              "The [Federal Trade Commission's guide](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business) lists penalties of up to $53,088 for each email that breaks the rules. You are also responsible if an agency sends for you."
            ]
          },
          {
            id: "do-first",
            heading: "What should you do first?",
            body: ["If you have an hour, spend it on this."],
            list: {
              ordered: true,
              items: [
                { title: "Sign up for your own newsletter.", body: "Read the form as a customer. Is it clear what you agreed to?" },
                { title: "Unsubscribe again.", body: "Count the clicks, and check that the emails stop." },
                { title: "Ask where your oldest contacts came from.", body: "If nobody knows, don't send to them." },
                { title: "Check your tracking.", body: "France and Italy now have separate rules for open tracking. See [email tracking and the law](/learn/email-tracking-links)." }
              ]
            }
          }
        ],
        faqs: [
          {
            question: "Is it illegal to send marketing emails without consent?",
            answer:
              "In the EU and the UK it usually is, unless the person is an existing customer and you meet the conditions of the soft opt-in. In the US you can email without consent as long as you follow CAN-SPAM."
          },
          {
            question: "Does GDPR apply to US companies?",
            answer:
              "It can. GDPR also covers companies outside the EU when they offer goods or services to people in the EU or monitor their behaviour there."
          },
          {
            question: "How fast do you have to remove someone who unsubscribes?",
            answer:
              "CAN-SPAM allows up to ten business days, and Yahoo asks bulk senders to do it within two days. Make it automatic and immediate, and you meet both."
          }
        ]
      },
      {
        slug: "email-tracking-links",
        title: "Email tracking links: how they work and where the law now stands",
        description:
          "Tracking links rewrite every URL in your email through a redirect that records who clicked. Here is how they work, what France and Italy actually changed in 2026, and how to keep measuring clicks lawfully.",
        readingTime: "8 min read",
        updated: "2026-12-24",
        sections: [
          {
            id: "what-is-a-tracking-link",
            heading: "What is an email tracking link?",
            body: [
              "A tracking link is a rewritten URL. When you paste a link into a campaign, most email platforms quietly swap it for a redirect hosted on their own domain, or on a tracking subdomain of yours. The recipient clicks, lands on the platform's server for a few milliseconds while it logs the event, and is then forwarded to the real destination. In that instant the platform can record who clicked, which campaign the link belonged to, the timestamp, the destination URL, the device, and often an approximate location derived from the IP address.",
              "UTM parameters are the milder cousin. Instead of routing the click through a redirect, you append tags to the destination URL, such as utm_source and utm_campaign, and the analytics on your landing page read them on arrival. A campaign-level UTM identifies the email that sent the visitor. It does not, by itself, identify the visitor.",
              "Both are different animals from the tracking pixel. A pixel is a tiny invisible image that fires the moment an email is opened, with no action from the recipient at all. A tracking link fires only when someone deliberately clicks. That distinction between passive observation and voluntary action used to be a technical footnote. In 2026 it became the legally significant line."
            ]
          },
          {
            id: "what-changed-in-2026",
            heading: "What did France and Italy change in 2026?",
            body: [
              "On 14 April 2026, France's data protection authority, the CNIL, published [a recommendation](https://www.cnil.fr/fr/recommandation-pixel-suivi-courriels) treating email tracking pixels the way the law already treats cookies. Using a pixel to measure individual opens for marketing analytics, profiling, or send-time optimisation now requires the recipient's prior, specific consent, collected at the point the email address is gathered. Narrow exemptions cover security, authentication, and measurement strictly necessary for deliverability. Senders had until 14 July 2026 to inform their existing lists, and the rules applied immediately to newly collected addresses.",
              "Italy's Garante adopted binding guidelines three days later, published at the end of April, and gave companies until [29 October 2026](https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/10303585) to comply. That date has passed, so the rules now apply in full. The Italian position reaches the same destination with two notable differences: tracking consent may be bundled with marketing consent if the wording is neutral and clear, and recipients must be offered granular withdrawal, meaning they can refuse tracking while continuing to receive the emails themselves.",
              "Neither ruling stops you emailing contacts in France or Italy. The email remains lawful. What is no longer lawful is silently watching whether an identifiable person opened it. Consent to receive a newsletter, both regulators agree, is not consent to be measured reading it. The wider consent rules that sit underneath all of this are covered in our guide to [GDPR and CAN-SPAM](/learn/gdpr-and-can-spam)."
            ]
          },
          {
            id: "are-tracking-links-covered",
            heading: "Are tracking links covered by the new rules?",
            body: [
              "Here is a detail that is easy to miss: neither the French recommendation nor the Italian guidelines mentions tracked links, redirects, or UTM parameters. Both texts are scoped to open-tracking pixels. Click tracking sits outside the explicit scope of the 2026 rulings.",
              "That is not the same as a green light. A click event tied to a named or identifiable recipient is still personal data under GDPR, and the principles behind the pixel rulings, transparency and a valid legal basis for behavioural measurement, apply to any technique that builds a profile of what an individual does with your emails. A redirect that logs which specific person clicked which specific link is engagement analytics, whichever mechanism produces it.",
              "The defensible ground is easy to describe. Campaign-level measurement, such as a UTM tag that says this visit came from the July newsletter, identifies the campaign rather than the person and carries low risk. Recipient-level measurement, such as a subscriber ID, hashed email, or lead score embedded in the URL, turns the same click into individual tracking and deserves the same consent treatment as a pixel. The practical rule: measure the campaign by default, and measure the person only where you have consent to. This is orientation, not legal advice; for anything consequential, consult a qualified professional."
            ]
          },
          {
            id: "clicks-beat-opens",
            heading: "Why are clicks the better metric anyway?",
            body: [
              "Open rate was a broken instrument long before a regulator touched it. Apple's Mail Privacy Protection began preloading images in 2021, firing tracking pixels whether or not a human ever looked at the message, and other clients followed with image proxying and caching of their own. An open has meant little more than an image request for years. The 2026 rulings did not kill a healthy metric. They retired an injured one.",
              "A click is different in kind, not just in reliability. It is a decision. Someone read enough to act, and clicks, replies, demo requests, and form fills sit far closer to revenue than any open ever did. Automations keyed to opens, such as resending to non-openers or scoring engagement by open count, were built on noise. Rebuilding them on clicks improves them regardless of what any regulator says.",
              "The same logic applies to list hygiene. Sunset policies and engagement segments that relied on opens should key on clicks and conversions instead, which also keeps your sender reputation honest, as covered in the [deliverability checklist](/learn/avoiding-the-spam-folder)."
            ]
          },
          {
            id: "measure-clicks-lawfully",
            heading: "How do you keep measuring clicks without crossing the line?",
            body: [
              "Start where consent actually works: the sign-up form. Ask for tracking consent at the moment the address is collected, in plain language, separate from the consent to receive email in France, bundled but clearly worded in Italy. Asking inside the first email is too late, because a pixel fires before the recipient can answer. And treat silence as what it is. A re-permission blast that counts its own opens as agreement fails twice: silence is not consent, and the counting email tracked people who had not yet agreed to be tracked.",
              "Then adjust the plumbing. Turn off open tracking for French and Italian contacts who have not consented, and swap open-based triggers in your automations for click-based ones. Keep UTMs campaign-level and free of anything that maps to a person. Serve tracked links from your own branded tracking domain rather than a shared platform domain, which recipients can read, filters trust more, and which keeps your authentication aligned, as explained in [SPF, DKIM, and DMARC](/learn/spf-dkim-dmarc). Finally, offer the granular exit Italy requires everywhere, letting people refuse measurement without leaving the list.",
              "And if open rates were your main guide to what works, find a second one. Looking at what other brands keep sending, month after month, needs no tracking of anyone: emails that stop working tend to disappear."
            ],
            cta: { label: "See what other brands keep sending →", href: "/explore" }
          }
        ],
        faqs: [
          {
            question: "Are email tracking links illegal in France or Italy?",
            answer:
              "No. The 2026 rulings from France's CNIL and Italy's Garante are scoped to open-tracking pixels and do not mention tracked links or UTM parameters. But click data tied to an identifiable recipient is still personal data under GDPR, so recipient-level click profiling needs a lawful basis. Campaign-level measurement carries far lower risk."
          },
          {
            question: "Do tracking pixels now require consent in the EU?",
            answer:
              "In France and Italy, yes, for marketing analytics. France's CNIL recommendation applied from 14 July 2026 for existing lists and immediately for new sign-ups; Italy's Garante guidelines had to be followed by 29 October 2026. Narrow exemptions cover security, authentication, and measurement strictly necessary for deliverability."
          },
          {
            question: "What should I measure instead of open rates?",
            answer:
              "Clicks, replies, demo requests, form fills, and conversions. Opens have been unreliable since Apple Mail Privacy Protection began preloading images in 2021, and they now require consent in France and Italy. Click-based triggers also make automations and sunset policies more accurate, because a click reflects a real decision."
          }
        ]
      }
    ]
  }
];

/** Flat lookup of every article by slug, built once at module load. */
const ARTICLES_BY_SLUG = new Map<string, { article: DocArticle; category: DocCategory }>();
for (const category of DOC_CATEGORIES) {
  for (const article of category.articles) {
    ARTICLES_BY_SLUG.set(article.slug, { article, category });
  }
}

export function getArticle(slug: string) {
  return ARTICLES_BY_SLUG.get(slug) ?? null;
}

export function getAllArticleSlugs(): string[] {
  return [...ARTICLES_BY_SLUG.keys()];
}
