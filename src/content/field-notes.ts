import type { FieldNote } from "./types";

/*
 * The six independent case studies. Product/UX analyses of products Ali does
 * not work on — NOT client work, and labelled as such wherever they appear.
 *
 * Ported from the long-form write-ups on the previous site and rewritten in
 * this site's voice. One deliberate change from the originals: the survey
 * percentages and "impact projections" (35% conversion lift, 40% churn
 * reduction, and so on) are gone. They had no citable source, and a number
 * that cannot be sourced reads as invented to exactly the reader these are
 * for. Each note instead closes with what it would measure — which is the
 * more honest, and more PM-shaped, answer.
 *
 * A body line starting with "## " renders as a subheading (see ui.tsx Body).
 */

export const fieldNotes: FieldNote[] = [
  {
    /*
     * 2026-12-01. Ali: "write a case study I think that works, something
     * useful, and maybe with UI improvements", then "I need a case study on
     * some UI and improvements". Every claim about the products is sourced
     * in the body and was read on 2026-12-01; the amounts in the drawings are
     * illustrative and the captions say so. The one number from the record
     * (₹32 milk, ₹97 bill) is the arXiv participants' own example.
     */
    slug: "quick-commerce-drip-pricing",
    cover: "/posters/quick-commerce-drip-pricing.webp",
    title: "Drip Pricing in Quick Commerce Checkout",
    kind: "case-study",
    premise: "A ₹32 packet of milk, a ₹97 bill. Redesigning checkout so the price arrives before the decision.",
    published: "2026-12-01",
    keywords: [
      "drip pricing",
      "dark patterns in quick commerce",
      "checkout UX case study",
      "quick commerce UX",
      "Blinkit Zepto Instamart checkout",
    ],
    figures: [
      {
        id: "journey",
        kind: "journey",
        title: "Where the full price first appears",
        steps: ["Home", "Product", "Cart", "Bill summary", "Pay"],
        lanes: [
          {
            label: "Today",
            cells: [
              { text: "Delivery time only", tone: "dim" },
              { text: "₹32" },
              { text: "₹32 item total" },
              { text: "+ delivery, handling, small cart, rain", tone: "fee" },
              { text: "₹97", tone: "fee" },
            ],
          },
          {
            label: "Redesign",
            cells: [
              { text: "Rain fee on now: ₹15", tone: "good" },
              { text: "₹32 · ₹97 to your door with this cart", tone: "good" },
              { text: "₹97 to your door, fees itemised", tone: "good" },
              { text: "Same ₹97, nothing new", tone: "good" },
              { text: "₹97" },
            ],
          },
        ],
        caption:
          "A model, not any one app's flow. The ₹32 to ₹97 jump is the example participants gave in the arXiv study; how the ₹65 splits across fees is illustrative.",
      },
      {
        id: "cart",
        kind: "compare",
        title: "The cart carries the real total",
        before: {
          label: "Today",
          screens: [
            {
              name: "Cart",
              lines: [
                { label: "Milk, 500 ml", value: "₹32" },
                { label: "Item total", value: "₹32", kind: "total" },
                { label: "Proceed to pay", value: "₹32", kind: "button" },
              ],
            },
            {
              name: "Bill summary",
              lines: [
                { label: "Item total", value: "₹32" },
                { label: "Delivery fee", value: "+₹25", tone: "fee" },
                { label: "Handling fee", value: "+₹10", tone: "fee" },
                { label: "Small cart fee", value: "+₹15", tone: "fee" },
                { label: "Rain fee", value: "+₹15", tone: "fee" },
                { label: "To pay", value: "₹97", kind: "total" },
              ],
            },
          ],
        },
        after: {
          label: "Redesign",
          screens: [
            {
              name: "Cart",
              lines: [
                { label: "Milk, 500 ml", value: "₹32" },
                {
                  label: "Add ₹67 more and the small cart fee goes",
                  kind: "meter",
                  fill: 32 / 99,
                  tone: "good",
                  tag: "New",
                },
                { label: "Delivery", note: "A rider for this order", value: "₹25", tone: "fee" },
                { label: "Handling", note: "Picking and packing at the store", value: "₹10", tone: "fee" },
                { label: "Small cart", note: "Orders under ₹99", value: "₹15", tone: "fee" },
                { label: "Rain", note: "On until conditions ease", value: "₹15", tone: "fee" },
                { label: "To your door", value: "₹97", kind: "total", tag: "Was on the bill" },
                { label: "Pay ₹97", kind: "button", tone: "good" },
              ],
            },
          ],
        },
        caption:
          "Illustrative amounts, a composite of the pattern reported across Blinkit, Zepto and Swiggy Instamart. The fees stay; they move to the screen where the user is still choosing, each with its reason and, where there is one, the way to drop it.",
      },
      {
        id: "defaults",
        kind: "compare",
        title: "Defaults the user would choose anyway",
        before: {
          label: "Today",
          screens: [
            {
              name: "Checkout",
              lines: [
                { label: "Membership, 1 month", value: "₹29", kind: "toggle", on: true, tone: "fee" },
                { label: "Tip your rider", value: "₹10", kind: "toggle", on: true, tone: "fee" },
                { label: "Claim free delivery (members)", kind: "toggle", on: false, tone: "dim" },
                { label: "To pay", value: "₹136", kind: "total" },
              ],
            },
          ],
        },
        after: {
          label: "Redesign",
          screens: [
            {
              name: "Checkout",
              lines: [
                { label: "Member benefits apply themselves", note: "No checkbox to claim free delivery", kind: "banner", tone: "good", tag: "New" },
                {
                  label: "Add a membership, 1 month",
                  note: "Would take ₹25 off this order",
                  value: "₹29",
                  kind: "toggle",
                  on: false,
                  tag: "Opt in",
                },
                { label: "Tip your rider", note: "Choose an amount, or none", kind: "toggle", on: false, tag: "Opt in" },
                { label: "To pay", value: "₹97", kind: "total" },
              ],
            },
          ],
        },
        caption:
          "Illustrative amounts. The patterns are on the record: a membership added at checkout (the CCPA's finding against Zepto), a free-delivery benefit that had to be claimed with a checkbox and a tip set as a default (Inc42, 2025). Nothing paid enters the basket without a tap.",
      },
      {
        id: "home",
        kind: "compare",
        title: "Conditions on the home screen, not the bill",
        before: {
          label: "Today",
          screens: [
            {
              name: "Home",
              lines: [
                { label: "Delivery in 14 min", tone: "dim" },
                { label: "Milk, 500 ml", value: "₹32" },
                { label: "Bread, 400 g", value: "₹45" },
                { label: "Add", kind: "button" },
              ],
            },
          ],
        },
        after: {
          label: "Redesign",
          screens: [
            {
              name: "Home",
              lines: [
                {
                  label: "Rain fee on now",
                  note: "Lifts when the rain eases. Orders placed now pay it.",
                  value: "₹15",
                  kind: "banner",
                  tone: "fee",
                  tag: "New",
                },
                { label: "Delivery in 14 min", tone: "dim" },
                { label: "Milk, 500 ml", note: "₹97 to your door as a single item", value: "₹32", tag: "New" },
                { label: "Bread, 400 g", value: "₹45" },
                { label: "Add", kind: "button", tone: "good" },
              ],
            },
          ],
        },
        caption:
          "Illustrative. Rain, surge and late-night fees depend on conditions a user cannot see from the cart. Stated before the first item is chosen, they become information the user can act on, by waiting, instead of a surprise they can only abandon.",
      },
      {
        id: "rollout",
        kind: "journey",
        chip: "Plan",
        title: "How I would ship it, in order",
        steps: ["Honest defaults", "Total in the cart", "A reason on every fee", "Conditions on home", "Threshold meter"],
        lanes: [
          {
            label: "Ships",
            cells: [
              { text: "Nothing paid pre-ticked; benefits apply themselves", tone: "good" },
              { text: "Cart bar and cart show the to-your-door total", tone: "good" },
              { text: "One line of reason and, where one exists, the way to drop it", tone: "good" },
              { text: "Rain, surge and late-night status with the amount", tone: "good" },
              { text: "Progress to the small-cart threshold, in rupees", tone: "good" },
            ],
          },
          {
            label: "Guardrail",
            cells: [
              { text: "Membership renewals, not sign-ups alone" },
              { text: "Carts started and orders per user, against a holdout" },
              { text: "Fee complaints per thousand orders" },
              { text: "Orders placed in surge windows" },
              { text: "Cancellations and complaints on items added to clear it" },
            ],
          },
        ],
        caption:
          "My sequencing, not a plan any of these companies has announced. Each step ships behind a holdout and is judged on its guardrail before the next one goes.",
      },
      {
        id: "try",
        kind: "simulator",
        title: "Build a basket, then pay for it",
        items: [
          { id: "milk", name: "Milk, 500 ml", price: 32, start: 1 },
          { id: "bread", name: "Bread, 400 g", price: 45 },
          { id: "eggs", name: "Eggs, 6", price: 54 },
          { id: "coffee", name: "Coffee, 100 g", price: 180 },
        ],
        fees: { delivery: 25, freeDeliveryFrom: 199, handling: 10, smallCart: 15, smallCartUnder: 99, rain: 15 },
        caption:
          "Illustrative fees, a composite of the pattern, not any app's schedule. In Today, press Proceed to pay to see what the bill adds. The chart plots the north-star metric for your basket: the total each step shows against what you pay.",
      },
      {
        id: "bet",
        kind: "hypotheses",
        title: "The bet, metric by metric",
        weeks: 8,
        metrics: [
          {
            id: "orders",
            name: "Orders per user",
            role: "Success",
            shape: [0, -0.25, -0.2, -0.05, 0.1, 0.2, 0.3, 0.35, 0.4],
            stop: 0,
            stopLabel: "Must end above",
            notes: [
              "A dip here is the cost of the honest cart: some users see the full price and drop the order.",
              "The bet is tested here. Users who stayed order again without bracing for the bill.",
              "Decision point. Below the holdout at week eight, the honest cart is costing more than it earns.",
            ],
          },
          {
            id: "abandon",
            name: "Bill-step abandonment",
            role: "Success",
            shape: [0, 0.5, 0.6, 0.65, 0.7, 0.7, 0.72, 0.72, 0.73],
            stop: 0,
            stopLabel: "Must stay above",
            notes: [
              "With no surprise left on the bill, fewer people should leave there from the first week. Up means fewer leaving.",
              "If this does not move, the bill was not where people were leaving; look earlier in the flow.",
              "A flat, high line is the end state: the bill stops being a second decision.",
            ],
          },
          {
            id: "complaints",
            name: "Fee complaints",
            role: "Success",
            shape: [0, 0.2, 0.4, 0.55, 0.6, 0.65, 0.7, 0.7, 0.7],
            stop: 0,
            stopLabel: "Must stay above",
            notes: [
              "Complaints lag orders by days, so this line moves slowly at first. Up means fewer complaints.",
              "Complaints about charges, per thousand orders, should keep falling as the explanations land.",
              "What remains is the floor: complaints about a fee itself, not about being surprised by it.",
            ],
          },
          {
            id: "carts",
            name: "Carts started",
            role: "Guardrail",
            shape: [0, -0.3, -0.25, -0.2, -0.15, -0.12, -0.1, -0.1, -0.1],
            stop: -0.2,
            stopLabel: "Pause line",
            notes: [
              "Expect a drop: some users see the full price for one item and leave. Still under the pause line after week three, stop and rethink.",
              "It should climb back towards the holdout as users learn the total is the total.",
              "A small, steady gap is acceptable if orders per user end above the holdout. That is the trade.",
            ],
          },
        ],
        caption:
          "A hypothesis, not a result: no test has been run and no values are shown. Each line is the shape I would expect against a holdout if the bet is right; the dotted line is where I would stop. Drag across the chart or use the slider.",
      },
      {
        id: "voices",
        kind: "stats",
        title: "What users say about the bill",
        items: [
          {
            value: "60%",
            label: "of quick commerce users say fees very often (42%) or often (18%) push the bill above what they expected",
            source: "LocalCircles · Oct 2026",
            tone: "fee",
          },
          {
            value: "43%",
            label: "weigh low or no additional charges when choosing a platform for festive shopping",
            source: "LocalCircles · Oct 2026",
          },
          {
            value: "2.5 of 5",
            label: "Blinkit's rating for value and transparency of charges; Amazon Now and Zepto scored 4.5 on transparency",
            source: "LocalCircles via Business Today",
          },
          {
            value: "63%",
            label: "of online payment users meet hidden charges or drip pricing, up from 52% in 2024",
            source: "Datum Intelligence · Q1 2026",
            tone: "fee",
          },
          {
            value: "81% · 85%",
            label: "say they can spot dark patterns · say they have still been misled by them",
            source: "Datum Intelligence · Q1 2026",
          },
          {
            value: "74%",
            label: "say they would pay a premium for an ethical platform",
            source: "Datum Intelligence · Q1 2026",
            tone: "good",
          },
        ],
        caption:
          "Published survey figures, quoted as reported. LocalCircles: over 204,000 responses from quick commerce users in 130 districts. Datum Intelligence: over 2,590 consumers in 50 cities, 12 platforms across e-commerce, quick commerce and travel. Stated intentions, not measured behaviour.",
      },
      {
        id: "scorecard",
        kind: "scorecard",
        title: "How I would know it worked",
        rows: [
          {
            role: "North star",
            metric: "Price gap",
            how: "Final amount paid minus the first to-your-door total shown for that cart",
            target: "₹0 on every order",
          },
          {
            role: "Success",
            metric: "Orders per user",
            how: "Over eight weeks, redesign against a holdout",
            target: "Up",
          },
          {
            role: "Success",
            metric: "Bill-step abandonment",
            how: "Sessions that reach the bill summary and leave without paying",
            target: "Down",
          },
          {
            role: "Success",
            metric: "Fee complaints",
            how: "Support contacts and refund requests about charges, per thousand orders",
            target: "Down",
          },
          {
            role: "Guardrail",
            metric: "Carts started",
            how: "Sessions with a first add, against the holdout",
            target: "Hold",
          },
          {
            role: "Guardrail",
            metric: "Order value, net",
            how: "Average order value after cancellations and returns on items added to clear a threshold",
            target: "Hold or up",
          },
          {
            role: "Guardrail",
            metric: "Membership renewals",
            how: "Second-month renewals, not sign-ups",
            target: "Hold or up",
          },
          {
            role: "Watch",
            metric: "Surge deferrals",
            how: "Users who see a condition fee on home and order after it lifts",
            target: "Know it",
          },
        ],
        caption:
          "Directions, not forecasts. Nothing public would support putting a percentage on any of these before a test, so none is given.",
      },
    ],
    body: [
      "Quick commerce sells one thing above groceries: the sense that nothing stands between you and the shelf. Ten minutes, one tap, done. Checkout is where that promise is kept or broken, and for two years it has mostly been broken in the same way. The price on the product card is not the price you pay. Delivery, handling, small-cart and surge fees arrive on the bill summary, the last screen before payment, after the user has already decided.",
      "In a [CHI 2026 workshop study of students who use Zepto, Blinkit and Swiggy Instamart](https://arxiv.org/abs/2604.02257), participants described a ₹32 packet of milk becoming a ₹97 or ₹132 order at checkout. The same paper names what makes it work. People recognise the pattern and pay anyway, because by the last screen walking away costs more effort than the fee. This note is about those screens, and about a redesign that keeps the fees (most of them pay for something real) and moves the price to where the decision is made.",
      "## In one minute",
      "The problem: the price on the product card is not the price you pay, and the difference appears on the last screen, after the decision.",
      "The fix: keep every fee, move it to where the user is still choosing, give it a reason, and stop pre-ticking anything paid.",
      "The bet: slightly fewer carts on the last screen in exchange for trust that shows up as repeat orders and fewer complaints, tested one change at a time.",
      "## What the record shows",
      "The regulator has a name for it. India's 2023 Guidelines for Prevention and Regulation of Dark Patterns include drip pricing: a lower price shown first, with mandatory charges revealed later in the flow. The Central Consumer Protection Authority [fined Zepto ₹7 lakh](https://www.outlookbusiness.com/news/inside-indias-dark-pattern-crackdown-why-zepto-bookmyshow-and-others-are-under-ccpa-scanner) after finding it showed lower prices first and added handling charges and a membership fee during checkout. It classed the first as drip pricing and the second as basket sneaking. The government later told the Rajya Sabha that Zepto had discontinued the pattern.",
      "It is not one company's habit. [Inc42's reporting on quick commerce dark patterns](https://inc42.com/features/zepto-swiggy-blinkit-dark-patterns-quick-commerce-boom/), from March 2025, described handling and small-cart charges inflating Blinkit bills, a Zepto packaging charge that showed in the bill summary but not the cart, free delivery above ₹99 that a member had to claim with a checkbox, and an Instamart tip set as a default for future orders. Fees and screens change often, so read these as the pattern rather than today's bill.",
      "And there is a date on it now. The [Consumer Protection (E-Commerce) (Amendment) Rules, 2026](https://internetfreedom.in/a-certificate-is-not-compliance-and-the-e-commerce-amendment-rules-2026-forget-that/), notified on 9 September 2026, require every platform to run a yearly self-audit for dark patterns and display a certificate saying it is clean, from 1 January 2027. As the Internet Freedom Foundation puts it, a certificate is not compliance. A checkout that is honest by construction is.",
      "## What users say now",
      "Users notice, and say so. A [LocalCircles study of quick commerce users](https://www.outlookmoney.com/personal-finance/localcircles-study-quick-commerce-fees-can-quietly-stretch-festive-budgets), published in October 2026, found six in ten saying fees often push the bill above what they expected. The same survey [rated platforms on how clearly they show charges](https://www.businesstoday.in/india/story/the-10-minute-delivery-promise-is-losing-its-charm-heres-what-diwali-shoppers-actually-want-563864-2026-10-27), and the spread between them shows transparency is already something customers compare. A [Datum Intelligence report from June 2026](https://www.businesstoday.in/india/story/dark-patterns-cost-indians-up-to-rs28000-cr-a-year-88-of-online-buyers-affected-report-535812-2026-06-09) found most people say they can spot a dark pattern and most say they have been misled by one anyway, the same gap the students described.",
      "@figure voices",
      "## Why the fees land last",
      "My read is that drip pricing is rarely designed in one meeting. It accretes. Each fee is added for a defensible reason (handling pays for the dark store, the small-cart fee pays for a rider on a tiny order, surge pays for rain) and each one is placed where it is cheapest to build: as a new line in the bill summary, the one screen that already adds things up. The cart, the product card and the home screen were designed before the fees existed and were never revisited. That is good news, because a structural problem has a structural fix.",
      "There is a real tension, and a case study that ignores it is not worth much. The fees exist because delivering one item in ten minutes loses money. Hiding them helps conversion on the last screen and spends trust on every order after it. Showing them early may mean fewer carts started. The redesign below bets that the trade is worth making, and the last section is how you would find out.",
      "## The redesign",
      "@figure journey",
      "The quickest way to feel the difference is to use it. Add things to the basket, turn the rain on and off, and switch between today's checkout and the redesign.",
      "@figure try",
      "### One number, from the first tap",
      "Replace the cart's item subtotal with a single figure: the price to your door. It includes every mandatory fee for this cart, right now, and it is the number on the floating cart bar from the first add. The item subtotal stays, one line down. When a fee changes the total, the total changes where the user is already looking, not three screens later.",
      "@figure cart",
      "### Every fee says why, and how to lose it",
      "A fee with no reason reads as a tax. In the redesign each fee line carries one line of reason and, where one exists, the action that removes it. The small-cart threshold becomes a progress meter on the cart, which turns a penalty into a goal. That meter will raise basket sizes, which is exactly why its numbers have to be honest: it shows the amount left, never a vague nudge.",
      "### Conditions before shopping, not at payment",
      "Fees that depend on time or weather, such as surge or late-night charges, belong on the home screen as a status line with the amount, before the first item is chosen. Someone who sees a rain fee at the start can decide to wait. Someone who meets it on the bill can only decide to leave. The product card can carry the same honesty in one quiet line: what this item costs to the door if it is the only thing in the basket.",
      "@figure home",
      "### Defaults the user would choose anyway",
      "Nothing paid goes into the basket without a tap. A membership is offered as an unticked row that says what it would save on this order. A benefit the user already has, like free delivery for members, applies itself. The test for every default is a plain question: would this user pick it if asked? If not, it is not a default.",
      "@figure defaults",
      "## Design principles",
      "Show the full price at the moment of choice. Explain every charge in one line. Turn thresholds into goals with honest numbers. Put conditions before commitment. Make every default the choice the user would make anyway. None of this needs a single fee removed. It needs them moved.",
      "## What it could bring",
      "For the user: no surprise at the last step, a reason for every rupee, and the power to wait out a rain fee or add one more item on purpose rather than by accident. That is the whole point of a ten-minute promise, delivered on the bill as well as the doorstep.",
      "For the business: trust that compounds into repeat orders, fewer support contacts about charges, a checkout that passes the self-audit from 1 January 2027 on its own design rather than on a certificate, and no exposure to the kind of finding Zepto received. And a position on the one dimension users already rate platforms on and the leaders differ on most: how clear the charges are.",
      "What I will not do is put a number on it. No public data would support a forecast of conversion or retention, and a projected lift in a case study is a guess with a percentage sign. The surveys size the problem; the test below sizes the fix.",
      "## How I would ship it",
      "Not all at once, and not in the order the screens appear. Defaults go first: they cost almost nothing to build and they are the change with a regulator's finding behind it. The cart total is next, because it moves no price, only where the price is shown, so it is the cleanest test of the whole bet. The threshold meter goes last. It is the change most likely to lift order value, which is exactly why it needs the most care, and it should be judged on what happens to the items people add to clear it.",
      "@figure rollout",
      "## What I would measure",
      "One number leads: the gap between the first total a user sees for a cart and the amount they pay. Today it is the whole fee stack. After the change it should be zero, and any order where it is not is a bug to fix, not a number to optimise. Success is judged over weeks, not on the day, because the honest version may convert slightly less on day one and keep more customers by week six.",
      "@figure scorecard",
      "And the bet itself, drawn. These are the shapes I would expect each metric to take against the holdout, and the line where I would stop. They are hypotheses to test, so the chart carries no values.",
      "@figure bet",
      "### What would change my mind",
      "If showing the total early cuts carts started by more than it adds in repeat orders over a full quarter, the honest cart is costing more than it earns. Even then, the answer is to look hard at the fees themselves. Hiding them again is not on the list.",
      "## The learning",
      "Most dark patterns are product debt rather than a plot: costs added one line at a time to the only screen that sums them. Regulation will produce certificates. Design can do better, by treating the total price as interface that belongs on every screen where the user is deciding.",
    ],
  },
  {
    slug: "linear-vs-jira",
    cover: "/posters/linear-vs-jira.webp",
    title: "Linear vs Jira",
    kind: "case-study",
    premise: "Two tools for the same job, built on opposite beliefs about what a team is.",
    published: "2024",
    body: [
      "Jira won project management by being able to become anything. Twenty years of plugins, custom fields, workflow schemes and permission matrices mean a Jira instance can model any process a company has ever had, including the ones it should have abandoned. The cost of that flexibility is paid by the people who do not configure it: individual contributors, who open a ticket and wait for a server round-trip, learn a workflow that differs from the team next door, and spend a measurable slice of every day fighting the tool rather than the problem.",
      "Linear made the opposite bet. It decided what a good engineering workflow looks like, encoded it as the default, and refused most of the customisation that would let a team drift away from it. It is faster because it is local-first; it is simpler because it is opinionated; it spread because the first thirty seconds of using it make the contrast with the incumbent obvious. This note is about why that bet worked, and what it says about product management generally.",
      "## The problem Jira actually has",
      "Jira's problem is not that it is slow, though it is. It is that it optimises for the wrong user. The admin who configures a workflow is a different person from the engineer who lives inside it, and Jira's flexibility serves the first at the direct expense of the second. Every custom field is a small tax on every ticket. Every plugin is a small inconsistency between teams. Every week of setup before a team gets value is a week in which the tool is a cost and not yet a benefit.",
      "Two failure modes follow from that. Intake becomes chaos, because a backlog with no opinion about triage accepts everything. And scaling becomes political, because bottom-up adoption by engineers runs into top-down control by admins, and admins own the configuration.",
      "## What Linear did instead",
      "Local-first architecture. Every action (creating an issue, changing status, assigning) happens on the client immediately and syncs to the server afterwards. The perceived speed is not an optimisation of the same design; it is a different design, and it is the single largest reason the product feels the way it does.",
      "Encoded workflow. Cycles roll automatically. Triage is a native inbox, not a plugin. Projects have a shape. The eighty percent of what good engineering teams do by hand in Jira is simply how Linear works out of the box, which turns onboarding from weeks into an afternoon.",
      "Keyboard-first discovery. The command palette is not a power-user feature bolted on later; it is the primary interface, and it makes the product's value discoverable in the first session.",
      "Constraint as strategy. Linear rejects features that would compromise speed. That sounds like a slogan until you notice how many requested features it has publicly declined, and that it has shipped a product this coherent with a very small product team.",
      "Bottom-up scaling. It started as a tool engineers chose for themselves, and added SSO, audit logs and enterprise controls only after teams inside large companies had already adopted it. The enterprise sale was a formality by the time it happened.",
      "## Design principles I take from it",
      "Speed over flexibility: any feature that slows the core loop for the majority is not worth the edge case it serves. Encoded best practice: productise what the best teams do manually, as defaults. Build for the individual contributor, because they are the ones who bring the tool in. Treat a performance budget as a product decision, not an engineering one. And make the value visible in seconds. A product that needs a demo deck to explain itself has already lost to one that does not.",
      "## What I would measure",
      "Time from signup to a team's first real cycle. Median latency of the ten most common actions, measured on the client. Share of teams still using the default workflow after ninety days: the number that tells you whether the opinion held. And qualitative: how a new engineer describes the tool after one week, unprompted.",
      "## The learning",
      "Product managers do not win by saying yes to more. Linear is an argument that ruthless constraint scales faster than infinite flexibility, particularly when the users you constrain are the power users who evangelise inside their own companies. Saying no strategically is the job.",
    ],
  },
  {
    slug: "ai-code-assistant-adoption-paradox",
    cover: "/posters/ai-code-assistant-adoption-paradox.webp",
    title: "The AI Code Assistant Adoption Paradox",
    kind: "case-study",
    premise: "Everyone has one. Fewer people can say what changed.",
    published: "2024",
    body: [
      "The published studies say AI code assistants make developers substantially faster. The developers I have watched use them tell a more complicated story: an initial burst of enthusiasm, then a quiet drift back to writing most things by hand, with the assistant demoted to autocomplete for boilerplate. The productivity is real and the resistance is also real, and the gap between them is a product design problem, not a model quality problem.",
      "## Why developers pull back",
      "Trust. Generated code arrives with no account of why it is shaped the way it is, and a developer who cannot see the reasoning cannot judge the risk. Control. A tool that inserts code faster than you can read it changes who is driving, and experienced engineers notice that immediately and dislike it. Workflow. Most assistants live in a chat window beside the editor rather than inside the flow of writing, reviewing and shipping. Ownership and security. Teams do not have settled answers for who owns generated code, or what leaves the building when a file is sent to a model. Quality anxiety. Every senior engineer has a story about plausible-looking code that was wrong, and each one raises the bar for the next suggestion.",
      "Senior developers resist more than juniors, which is the opposite of what a naive adoption model predicts, and it is the most useful signal in the whole problem: the people with the most judgment are the ones the current designs serve worst.",
      "## What the product should be",
      "Suggest, do not decide. Every suggestion is explicit and accepted deliberately; nothing lands in the file because the developer paused. Explain. Show why this code, what pattern it follows, and, where it matters, how confident the model is. Offer alternatives, not one answer, so the developer is choosing rather than approving. Integrate. The assistant belongs in the editor, in review, and in CI, and its output goes through the same review the rest of the code does. Learn the codebase. Suggestions that respect the team's conventions are the difference between a helpful colleague and a talented stranger. Build trust with evidence: security scanning on generated code, and a visible record of how suggestions performed over time.",
      "The metaphor that fits is pair programming, not autopilot. A good pair explains what they are doing, defers when you disagree, and gets better at working with you specifically. An autopilot asks you to look away.",
      "## Design principles",
      "Developer agency is non-negotiable. Transparency over magic. Verification should be easier than trust. Fit the existing workflow rather than replacing it. Start narrow and earn scope as trust accrues. And treat the assistant as something that teaches, not only something that types.",
      "## What I would measure",
      "Weekly active use at ninety days, split by seniority: the retention curve, not the trial. Acceptance rate of suggestions, and more importantly the edit distance between what was suggested and what shipped. Review time and defect rate on generated versus hand-written changes, from the same team over the same period. And the one that matters most: how often a developer reaches for the tool when the task is hard, not just when it is boring.",
      "## The learning",
      "Adoption is not a feature problem. It is a trust, control and integration problem, and the tools that win will be the ones designed around how expert developers actually work rather than around how impressive a demo can be made to look.",
    ],
  },
  {
    slug: "apple-ecosystem-fragmentation",
    cover: "/posters/apple-ecosystem-fragmentation.webp",
    title: "Apple Ecosystem Fragmentation",
    kind: "case-study",
    premise: "The company most associated with coherence, examined at its seams.",
    published: "2024",
    body: [
      "Apple sells one idea above all others: it just works, and it works the same everywhere. That promise is why people buy the second and third device. It is also, in practice, where the ecosystem is weakest. The same task (sharing a file, managing a notification, finding a setting, moving a piece of work from one screen to another) feels different on iPhone, iPad and Mac, and the difference is not always because the device demands it.",
      "## Where the seams are",
      "Inconsistent mental models. A gesture, a menu location or a name that differs across platforms forces the user to relearn something they already know. Context-switching cost. Moving mid-task from Mac to iPhone means reconstructing where you were, not only reopening the app. Feature parity gaps. Capabilities that exist on one device and not another break the expectation the ecosystem has spent years building. Design language drift. Some divergence is right, since a pointer is not a finger, but a good deal of it is historical accident, the residue of separate teams shipping on separate calendars.",
      "The people who notice most are power users, who develop private workarounds, and new users, who expected the promise and find the seams first. Both groups quietly discount the value of owning the whole set.",
      "## What I would build",
      "A unified interaction language: one set of gestures, animations and feedback patterns, defined once and adapted per input method, so that learned behaviour transfers. A context continuity layer that carries not just the open document but the working state (position, selection, intent) across the hand-off, so that the second device picks up rather than restarts. Adaptive parity: functional equivalence as the rule, with device-specific exceptions made deliberately and explained, not discovered. And progressive disclosure that is consistent across devices, so complexity is revealed on the same schedule whether the screen is six inches or twenty-seven.",
      "## Design principles",
      "Familiarity over novelty: reuse what the user already learned on their other device. Preserve context and intent, not just files. Adapt to the device's strengths without abandoning the shared pattern. And make behaviour predictable: a user who has used a feature on one device should be able to guess how it works on the next.",
      "## What I would measure",
      "Task completion when a task starts on one device and finishes on another, against the same task on a single device. Time to first productive action after a hand-off. Support and search queries of the form 'where is X on iPad': the ecosystem's own confusion, written down by its users. And multi-device engagement over time, because that is the number the promise is supposed to move.",
      "## The learning",
      "Coherence is a product, not a by-product. It has to be owned by someone whose remit crosses the device teams, or it erodes one reasonable local decision at a time. The lesson generalises to any company with more than one surface.",
    ],
  },
  {
    slug: "flipkart-product-discovery",
    cover: "/posters/flipkart-product-discovery.webp",
    title: "Flipkart Product Discovery",
    kind: "case-study",
    premise: "Discovery at catalogue scale, where the shelf is infinite and attention is not.",
    published: "2024",
    body: [
      "A catalogue of well over a hundred million products does not have a search problem; it has a discovery problem, and they are not the same thing. Search assumes the user can name what they want. Most of the interesting shopping, and most of the abandoned sessions, happens when they cannot: they know the job, the budget, the occasion, or a picture in their head, and the platform asks them for a keyword.",
      "## The specific failures",
      "Search overload: a generic query returns too much, and the ranking has to guess an intent the query never expressed. Category ambiguity: the same product lives in several places, so browsing by category is a coin toss. Personalisation gaps: recommendations that ignore region, price sensitivity and the context of the visit feel generic in a market where those three things decide almost everything. Mobile-first reality: patterns inherited from desktop, with its wide filters and long result lists, do not survive a five-inch screen and a patchy connection. Language: a large share of users do not think in English product names, and both text and voice search punish them for it.",
      "## What I would build",
      "An intent layer above search: semantic understanding of the query, visual search from a photo, voice tuned for Indian accents and product vocabulary, and parsing of compound queries that carry several constraints at once. A discovery engine that treats context as a first-class input (location, time, device, budget signals, what similar households nearby actually buy), so that the home surface is a shelf arranged for this person rather than a leaderboard. Progressive navigation: categories that adapt to behaviour, filters with visual previews, one-tap presets for the common jobs, and comparison that does not require opening five tabs. And discovery moments (trending, deals, inspiration, social proof) as editorial surfaces with a point of view, not a carousel of whatever converts.",
      "## Design principles",
      "Intent over keywords. Progressive disclosure: the right few options first, more on demand. Contextual intelligence: adapt to where the user is and what they are doing, not to who they were last month. And reduce the distance between finding and buying at every step, because each step is where the session dies.",
      "## What I would measure",
      "Share of sessions that end in a purchase when they began without a specific product in mind. Search abandonment after the second reformulation: the moment the user has told you the query is not working. Pages viewed before the first add-to-cart. Conversion by language and by region, because an average hides exactly the users this is for. And the lift, if any, from each discovery surface measured against a proper holdout rather than against last week.",
      "## The learning",
      "Scale creates its own problems. At this size, discovery is not a feature of the search box; it is the product, and it has to be designed as a system, with models, information architecture and editorial judgement working together, or the catalogue's size becomes the reason people leave.",
    ],
  },
  {
    slug: "uber-driver-retention",
    cover: "/posters/uber-driver-retention.webp",
    title: "Uber Driver Retention",
    kind: "case-study",
    premise: "A two-sided marketplace where one side can leave on any given Tuesday.",
    published: "2024",
    body: [
      "Ride-hailing spends heavily to recruit drivers and then loses a large share of them within the first few months. The recruiting cost is visible; the cost of churn (service quality, surge volatility, the constant reset of a workforce that never becomes experienced) is spread across the whole business and easy to ignore. The driver app is where the relationship is actually conducted, and it is designed for the transaction rather than for the person doing the work.",
      "## What drivers are dealing with",
      "Earnings they cannot predict, which makes planning a week impossible. A sense of being managed by an algorithm they cannot see, with incentives and surge rules they do not understand. Support that is slow when it is needed most. No help managing time, so burnout is the default. No visibility into whether this work adds up over a year. And safety concerns that the product acknowledges without really addressing. New drivers, on top of all of that, meet an interface built for people who already know how it works.",
      "## What I would build",
      "Earnings transparency: predicted earnings by time and zone, live tracking with a breakdown by ride type, history that shows when and where the work pays, and goals a driver can set and be coached toward. Work management: suggested hours, preferred zones, break prompts, and an honest accommodation of the fact that many drivers run more than one app. Empowerment: more say over which rides to take, two-way ratings, a community that is not a subreddit, and material that actually improves earnings. Support that is in-app, fast, and routed by problem type, with experienced drivers as advocates for new ones. And financial wellness: forecasting, expense tracking so that net earnings are visible, tax help, and savings goals.",
      "## Design principles",
      "Transparency first: show how the system decides. Control and choice: give drivers levers that matter. Financial clarity: earnings should be predictable and legible. Respect: the product should treat drivers as partners because the business depends on them behaving like partners. And growth: help drivers succeed at the work, not only complete the next ride.",
      "## What I would measure",
      "Retention at ninety days and at six months, cohort by cohort, before and after each change. The gap between predicted and actual earnings: the trust metric. Support resolution time and ticket volume per active driver. Hours worked per retained driver, which tells you whether the ones who stay are also the ones who thrive. And churn reasons, collected at exit and coded, so the product hears what the drivers say rather than what the dashboard implies.",
      "## The learning",
      "A marketplace has to balance its own efficiency against the well-being of the people supplying it. Transparency, control and support are how a transactional relationship becomes a durable one, and the full journey of the supply side deserves the same design attention the demand side has always had.",
    ],
  },
  {
    slug: "the-logistics-visibility-gap",
    cover: "/notes/the-logistics-visibility-gap.jpg",
    title: "The Logistics Visibility Gap",
    kind: "case-study",
    premise: "Everything is tracked. Very little is actually visible.",
    published: "2024",
    body: [
      "Modern logistics generates an enormous amount of tracking data and very little visibility. The shipper sees one system, the carrier another, the customer a status page that updates when someone remembers to scan. Nobody can confidently answer the only question anyone asks (where is it, and when will it arrive?), and so a large share of customer service is people asking that question by hand. This is the domain I work in day to day, which is why the gap is so visible to me: the data exists; the product that would make it useful mostly does not.",
      "## Where visibility breaks",
      "Manual updates, so information arrives hours after the event. Silos: each party has its own truth and no one has the whole picture. No prediction: delays are discovered, not anticipated, even when the signals were there. No shared channel, so a problem becomes a chain of phone calls. The last mile, which matters most to the recipient, is the least instrumented stretch of the whole journey. Exceptions with no owner and no path. And multi-carrier shipments, where the hand-offs are exactly where the tracking goes dark.",
      "## What I would build",
      "A real-time layer: vehicle and package telemetry feeding automatic status without a human scan, unified across carriers behind one interface. A predictive layer: models that flag a likely delay before it is late, continuously refined ETAs, route adjustments, and anomaly detection that raises the exception instead of waiting for a complaint. One communication surface: a shared dashboard where shipper, carrier and recipient see the same shipment; proactive notifications that fire on events people care about and stay quiet otherwise; self-service for the questions that do not need a person. Visibility layers on the shipment itself: live location and ETA, milestones, condition monitoring for sensitive goods, and proof of delivery. And exception management with automatic detection, clear resolution paths, escalation when a path stalls, and root-cause review so the same failure does not recur.",
      "## Design principles",
      "Transparency over obscurity. Proactive over reactive. One system and one truth for many stakeholders. Automated over manual wherever a human is only relaying a fact. And contextual: the right information at the right moment, which for a recipient is usually 'it is late, here is why, here is the new time'.",
      "## What I would measure",
      "Share of support contacts that are 'where is my order': the metric that should go to near zero. Median time between a shipment event and the status reflecting it. ETA accuracy, and the share of delays flagged before they occurred. Exception resolution time. And satisfaction on delayed shipments specifically, because a late delivery that was communicated well is a different experience from one that was not.",
      "## The learning",
      "Visibility is what turns logistics from a black box into something that can be managed. Telemetry and prediction are necessary; the product that puts them in front of the right person at the right moment is what actually closes the gap, and it has to be designed across the whole stakeholder set, not just for whoever pays for it.",
    ],
  },
];

export function getFieldNote(slug: string) {
  return fieldNotes.find((n) => n.slug === slug);
}
