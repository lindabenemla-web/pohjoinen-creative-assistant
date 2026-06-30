import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const DEMO_OUTPUT = {
  whatIsWorking: `• **Lifestyle imagery in cold environments** — photos of people actually using the jackets outdoors (ski slopes, snowy forests) outperform studio shots by 2-3x on CTR.
• **Price anchoring with warmth claims** — "Stay warm to -30°C, from €149" hooks perform well in feed placements.
• **UGC-style reels** — raw, authentic video testimonials from real customers in Finnish winter conditions drive strong view-through rates.
• **Urgency around weather events** — ads timed with cold snaps or snowfall forecasts see conversion spikes.`,

  whatIsWeak: `• **Generic winter stock photography** — images that could be from any brand show poor engagement; audiences have seen these before.
• **Feature-list headlines** — copy that leads with technical specs ("800-fill goose down, waterproof shell") before establishing emotional relevance converts poorly.
• **Static carousel without context** — carousel ads work, but only when each frame tells part of a story; random product shots in carousels underperform.
• **Broad audience targeting with lifestyle copy** — messaging aimed at "outdoor enthusiasts" without seasonal specificity lacks urgency.`,

  adHooks: [
    "Your commute isn't meant to feel like a survival challenge.",
    "Finnish winters built this jacket. Finnish winters can't touch you in it.",
    "The warmest thing you'll own this side of a sauna.",
    "Stop layering. Start wearing the one.",
    "Rated for -30°C. Tested in Lapland. Ready for your bus stop.",
    "This is what Pohjoinen people wear when winter gets serious.",
    "POV: You're the only one not shivering at the bus stop.",
    "We didn't design this for Instagram. We designed it for January.",
    "One jacket. Every outdoor plan you've been postponing.",
    "The jacket Finns reach for when tourists are still in denial about the cold.",
  ],

  adCopyVariants: [
    "**Hook-first:** When the temperature drops below -20°C, you need more than a fashion choice. The Arktis Pro is built for Finnish winters — not inspired by them. Shop now and get free shipping on orders over €100.",
    "**Social proof:** Over 4,000 Finns chose the Arktis Pro last winter. Rated 4.8/5 for warmth. Now in new colourways for the season. Limited stock — order before the first freeze.",
    "**Problem/solution:** You know that feeling of stepping outside and immediately regretting your jacket? We built the Arktis Pro so you'd stop having it. Windproof, waterproof, warm to -30°C.",
    "**Seasonal urgency:** The first real cold snap is coming. The Arktis Pro ships in 2-3 days — order now and be ready. Free returns if it's not the warmest jacket you've owned.",
    "**Identity play:** Some people wear winter gear. Pohjoinen people wear gear built for this. The Arktis Pro — for those who live here, not just visit.",
  ],

  creativeConcepts: [
    {
      title: "The Commuter Series",
      platform: "Meta (Reels + Feed)",
      description:
        "Short-form video following a Helsinki commuter through a -20°C morning: bus stop, bike to station, outdoor market stop. The jacket barely registers — that's the point. Voiceover: 'Built so you stop thinking about the cold.' End card: product shot + price.",
    },
    {
      title: "The -30°C Guarantee",
      platform: "TikTok",
      description:
        "Duet-style or reaction format. Side A: influencer in a generic winter jacket visibly cold and layered. Side B: same scenario in Arktis Pro, single layer, relaxed. Text overlay: 'Rated -30°C. This is the difference.' Comment hook: 'Which one is you right now?'",
    },
    {
      title: "Lapland Origin Story",
      platform: "Meta (Stories + Feed)",
      description:
        "3-frame static carousel. Frame 1: aerial shot of Lapland in January with copy 'This is where we test our jackets.' Frame 2: close-up product detail shot 'Every seam. Every fill. Every zip.' Frame 3: lifestyle shot in urban Helsinki 'From there to here. Pohjoinen Arktis Pro.'",
    },
  ],

  designerBriefs: [
    {
      concept: "The Commuter Series",
      brief: `**Format:** 15-30 sec vertical video (9:16)
**Tone:** Realistic, unglamorous, honest — not aspirational travel content
**Visuals:** Real Helsinki locations (Kamppi, Hakaniemi market), natural light, real people not models
**Product role:** Worn naturally throughout — never hero-shot. The ease of movement matters.
**Text overlay:** Minimal. One line max per scene. Use Helsinki Sans or similar clean Nordic typeface.
**End card:** Product on white/light grey, name + price, CTA "Shop now"
**Avoid:** Ski resort backgrounds, dramatic snow storms, overly stylised colour grading`,
    },
    {
      concept: "The -30°C Guarantee",
      brief: `**Format:** 15 sec vertical video (9:16), fast-cut
**Tone:** Confident, slightly humorous — lets the contrast do the talking
**Visuals:** Split-screen or sequential. Left/before should feel relatable and slightly uncomfortable. Right/after: composed, warm, unbothered.
**Text overlays:** Large, high-contrast. Use temperature numbers prominently.
**Audio:** Trending TikTok audio OR simple upbeat track — check what's trending week of shoot
**CTA:** "Link in bio" or TikTok Shop tag if enabled
**Avoid:** Overly scripted dialogue, cheesy acting — keep it dry and Finnish`,
    },
    {
      concept: "Lapland Origin Story",
      brief: `**Format:** 3-frame static carousel, 1:1 or 4:5
**Tone:** Premium, restrained, confident — not loud
**Frame 1:** Landscape photography, wide shot, muted blues and whites. Minimal text, large font.
**Frame 2:** Product macro photography — texture, stitching, zipper pulls. Studio lighting on dark background.
**Frame 3:** Urban lifestyle — person in jacket, city environment, candid feel.
**Typography:** Clean sans-serif, uppercase for headlines, sentence case for body
**Colour palette:** Arctic white, deep navy, warm orange accent (Pohjoinen brand colours)
**Avoid:** Overlapping text on busy backgrounds, more than 20% text coverage per frame`,
    },
  ],

  testingPlan: `**Week 1-2: Hook testing**
Run 3-4 ad hooks as single-image or short static ads against a warm audience (past site visitors + email list). Budget: €15-20/day per variant. Metric to watch: CTR and thumb-stop rate. Kill anything below 1.5% CTR after 3 days.

**Week 3-4: Creative format testing**
Take the top 2 hooks and test them across formats: static image vs. short video (Commuter Series concept) vs. carousel (Lapland Story). Same audience, same copy. Metric: cost per link click and landing page view rate.

**Week 5-6: Audience + placement testing**
Take the winning format and test two audiences: (a) retargeting warm traffic vs. (b) lookalike based on purchasers. Split placements: Feed only vs. Feed + Reels. Metric: cost per add-to-cart and ROAS.

**Ongoing:** Log every test result in a shared sheet with date, variant name, audience, spend, CTR, CPC, ROAS. Review weekly. Never run the same creative more than 3 weeks without a refresh.`,
};

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { category, season, goal, bestAd, worstAd, learnings } = body;

  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ demo: true, result: DEMO_OUTPUT });
  }

  const prompt = `You are a practical paid social creative assistant for Pohjoinen Oy, a Finnish ecommerce company selling outdoor gear, sports equipment, and seasonal apparel. Avoid generic marketing buzzwords. Make all ideas specific, seasonal, and directly useful for Meta and TikTok ads.

The team has provided the following context:
- Product category: ${category}
- Season/timing: ${season}
- Campaign goal: ${goal}
- Best performing ad example: ${bestAd}
- Worst performing ad example: ${worstAd}
- Previous learnings: ${learnings}

Generate a structured creative testing analysis and ideas. Return a JSON object with exactly these keys:

{
  "whatIsWorking": "Bullet-point analysis of what's working based on the best ad and learnings. Be specific.",
  "whatIsWeak": "Bullet-point analysis of what's failing based on worst ad and learnings. Be specific.",
  "adHooks": ["10 short, punchy ad hooks (max 10 words each) tailored to this product/season/goal"],
  "adCopyVariants": ["5 short ad copy variants (2-4 sentences each), each with a different angle: hook-first, social proof, problem/solution, urgency, identity"],
  "creativeConcepts": [
    {
      "title": "Concept name",
      "platform": "Meta or TikTok or both",
      "description": "2-3 sentence description of the creative concept"
    }
  ],
  "designerBriefs": [
    {
      "concept": "Concept name matching creativeConcepts",
      "brief": "Detailed brief for the designer: format, tone, visuals, text, avoid"
    }
  ],
  "testingPlan": "A practical 4-6 week testing plan with specific metrics, budgets, and decision rules. Week by week."
}

creativeConcepts should have exactly 3 items. designerBriefs should have exactly 3 items matching the concepts.`;

  try {
    const client = new Anthropic({ apiKey });

    const message = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 4096,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON in response");

    const result = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ demo: false, result });
  } catch (err) {
    console.error("Claude API error:", err);
    return NextResponse.json({ demo: true, result: DEMO_OUTPUT });
  }
}
