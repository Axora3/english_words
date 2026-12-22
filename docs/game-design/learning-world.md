# Learning world

Open `#world` to browse Green Valley (A1), Enchanted Forest (A2), Mountain Trail (B1), Secret Island (B2) and Knowledge City (C1). The current region defaults to the first available unfinished grammar lesson. A region button changes the illustration and the associated vocabulary and grammar nodes. Zoom controls enlarge the scene up to 200% inside a scrollable viewport.

`worldProgress` in `rabbit-world.js` counts learned vocabulary IDs and completed lesson IDs in each level. It reads the current vocabulary including custom words. Changing the vocabulary can change the denominator. The lesson grid comes from all 100 existing grammar lessons. Only lessons allowed by `availableLessons` link to the lesson page. The first lesson becomes available on enrolment, then one opens every seven calendar days. Opening a word detail or a map region awards nothing. A locked lesson stays locked if the user changes regions.

The map currently uses a shared landscape with changing terrain and buildings and a separate navigable grid of lessons. Multi-stage checkpoints, on-map paths and separate map completion prizes are pending. The learning totals are independent of battle outcomes.