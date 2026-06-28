export interface WeekInfo {
  index: number; // 0 to 11
  month: number; // 1, 2, or 3
  theme: string;
  focus: string;
  goal: string;
  weeklyProject: {
    title: string;
    description: string;
    requirements: string[];
  };
}

export interface DayPrompt {
  dayIndex: number;
  weekIndex: number;
  dayOfWeekName: string; // "Monday", etc.
  readingTopic: string;
  readingFocus: string;
  suggestedBook: string;
  sketchTopic: string;
  sketchPrompt: string;
  designChallengeTitle: string;
  designChallengePrompt: string;
  observationHint: string;
  workforceSkillTitle: string;
  workforceSkillPrompt: string;
}

export const WEEKS: WeekInfo[] = [
  // Month 1: Foundation (Weeks 1-4)
  {
    index: 0,
    month: 1,
    theme: "Observation",
    focus: "Week 1: Learning to see and document spatial reality",
    goal: "Think like an architect by understanding immediate environments.",
    weeklyProject: {
      title: "The Garden Restaurant",
      description: "Spend 1 hour drafting a concept and plan for a small 12-table garden restaurant focusing on outdoor circulation and landscape integration.",
      requirements: ["Core Concept Diagram", "Bubble Circulation Diagram", "Floor Plan (1:100)", "Section showing sun/shading", "Perspective sketch"]
    }
  },
  {
    index: 1,
    month: 1,
    theme: "Drawing Basics",
    focus: "Week 2: Mastering volume, shade, perspective, and linework",
    goal: "Translate 3D volumes onto 2D paper accurately and confidently.",
    weeklyProject: {
      title: "The Weekend Villa",
      description: "Design a compact 2-bedroom weekend retreat on a moderate slope, focusing on volumetric composition and structural grids.",
      requirements: ["Volumetric Concept Study", "Zoning Bubble Diagram", "Lower & Upper Floor Plans", "Longitudinal Section", "Two-point Perspective render"]
    }
  },
  {
    index: 2,
    month: 1,
    theme: "Architecture History",
    focus: "Week 3: Chronological evolution of structures and styles",
    goal: "Draw design patterns and principles from classical to contemporary architecture.",
    weeklyProject: {
      title: "The Village Primary School",
      description: "Design a 3-classroom primary school centered around an outdoor learning courtyard, drawing from historic regional architecture.",
      requirements: ["Historical/Regional Concept", "Courtyard Circulation Layout", "Floor Plan with desks", "Transverse Section through courtyard", "Vignette Perspective"]
    }
  },
  {
    index: 3,
    month: 1,
    theme: "Space Planning",
    focus: "Week 4: Functional zoning, dimensions, and human flow",
    goal: "Map ergonomic relationships and clear circulation in small plans.",
    weeklyProject: {
      title: "The Co-Working Office",
      description: "Layout a 150m² collaborative workspace including open desks, focus pods, meeting rooms, and service cores.",
      requirements: ["Flow & Circulation Chart", "Space Utilization Table", "Detailed Floor Plan with dimensions", "Key Section through focus pods", "Interior Perspective sketch"]
    }
  },
  // Month 2: Design Development (Weeks 5-8)
  {
    index: 4,
    month: 2,
    theme: "Materials",
    focus: "Week 5: Tectonic properties, finishes, and material honesty",
    goal: "Express material authenticity (wood, masonry, concrete) in design.",
    weeklyProject: {
      title: "The Lakeside Art Museum",
      description: "Design a small 2-gallery lakeside museum where the choice of material (e.g., rammed earth or raw concrete) interacts with the water.",
      requirements: ["Material Palette Board", "Site Plan showing lake relation", "Floor Plan", "Detailed wall section showing materials", "Atmospheric Exterior Sketch"]
    }
  },
  {
    index: 5,
    month: 2,
    theme: "Structure",
    focus: "Week 6: Structural stability, loads, columns, and spans",
    goal: "Synthesize engineering systems elegantly into architectural form.",
    weeklyProject: {
      title: "The Community Library",
      description: "Design a public neighborhood reading hall featuring a clear structural system (e.g., glulam trusses or column-free spans).",
      requirements: ["Structural Grid Schema", "Truss/Beam Detail Diagram", "Main Floor Plan", "Long Section showing structural spans", "Interior light-filled Perspective"]
    }
  },
  {
    index: 6,
    month: 2,
    theme: "Climate",
    focus: "Week 7: Solar paths, microclimates, and passive cooling/heating",
    goal: "Develop context-sensitive, energy-efficient architecture solutions.",
    weeklyProject: {
      title: "The Eco-Tourism Lodge",
      description: "Design a modular cabin for an off-grid ecological reserve, optimizing for sun, wind, and passive environmental controls.",
      requirements: ["Wind/Sun Path Analysis Diagram", "Passive Strategy Section", "Floor Plan & Roof Plan", "Water Collection Scheme", "Perspective in natural landscape"]
    }
  },
  {
    index: 7,
    month: 2,
    theme: "Human Scale",
    focus: "Week 8: Ergonomics, heights, accessibility, and proportions",
    goal: "Design spaces that fit the physical and psychological scale of humans.",
    weeklyProject: {
      title: "The Wellness Pavilion",
      description: "Design a public park pavilion for meditation, stretching, and water-drinking, optimizing every element for the human touch and height.",
      requirements: ["Ergonomic Dimension study", "Proportion grid (Golden ratio)", "Floor Plan", "Comprehensive Section with human silhouettes", "Sensory Interior Perspective"]
    }
  },
  // Month 3: Professional Architect (Weeks 9-12)
  {
    index: 8,
    month: 3,
    theme: "Construction Details",
    focus: "Week 9: Detailing water barriers, thermal envelopes, and joints",
    goal: "Understand how components assemble safely, durably, and beautifully.",
    weeklyProject: {
      title: "The Mountain Micro-Cabin",
      description: "Design a 20m² high-altitude prefabricated timber cabin, focusing on extreme weather insulation and construction details.",
      requirements: ["Prefab assembly diagram", "Floor Plan & Loft Layout", "Longitudinal Section", "1:10 Wall-to-Roof construction detail", "Dramatic alpine Perspective"]
    }
  },
  {
    index: 9,
    month: 3,
    theme: "Presentation Skills",
    focus: "Week 10: Compelling layouts, visual storytelling, and graphics",
    goal: "Communicate complex spatial concepts clearly and persuasively to clients.",
    weeklyProject: {
      title: "The Architectural Photography Gallery",
      description: "Design a linear gallery path showcasing architecture prints, with layout sheets organized explicitly for a dynamic visual jury.",
      requirements: ["Storyboarding and Presentation layout", "Lighting Diagram", "Exhibition Floor Plan", "Transverse Section showing gallery walls", "3D Eye-level Perspective"]
    }
  },
  {
    index: 10,
    month: 3,
    theme: "Portfolio Development",
    focus: "Week 11: Documenting process, sketches, and design evolution",
    goal: "Curate a cohesive professional story from conceptual sketches to drafts.",
    weeklyProject: {
      title: "The Architect's Personal Studio",
      description: "Design a home-based workshop and model-building studio for yourself, and format the project pages exactly for your future portfolio.",
      requirements: ["Portfolio spread grid design", "Functional studio layout plan", "Model-display shelving section", "Lighting/Daylight Diagram", "Collage or hand-drawn Perspective"]
    }
  },
  {
    index: 11,
    month: 3,
    theme: "Real Project Study",
    focus: "Week 12: Contextual site adaptation, zoning, and public dialogue",
    goal: "Incorporate urban guidelines, client briefs, and real-world site constraints.",
    weeklyProject: {
      title: "The Historic Civic Square Pavilion",
      description: "Design a public information pavilion and plaza addition adjacent to a famous historic building in your city, respecting its scale and history.",
      requirements: ["Contextual site relation plan", "Plaza-to-Pavilion transition section", "Floor Plan", "Material compatibility analysis", "Composite contextual Perspective"]
    }
  }
];

// Helper database of reading suggestions
export const SUGGESTED_BOOKS = [
  "101 Things I Learned in Architecture School by Matthew Frederick",
  "Architecture: Form, Space, and Order by Francis D. K. Ching",
  "The Architecture of Happiness by Alain de Botton",
  "A Pattern Language by Christopher Alexander",
  "Thinking Architecture by Peter Zumthor"
];

// Generate specific prompts for all 84 days based on weeks and days
export function getPromptForDay(dayIndex: number): DayPrompt {
  const weekIndex = Math.max(0, Math.min(11, Math.floor(dayIndex / 7)));
  const dayOfWeek = dayIndex % 7;
  const week = WEEKS[weekIndex];

  const weekdayNames = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
  ];
  const dayOfWeekName = weekdayNames[dayOfWeek];

  // 1. Reading schedules by day of week
  const readingCategories = [
    { cat: "Architecture History", focus: "Understand the cultural context, monumental structures, and spatial shifts of previous centuries." },
    { cat: "Building Materials", focus: "Learn tectonic properties, assembly methods, and the tactile qualities of core materials." },
    { cat: "Structures", focus: "Understand column spacing, beam depth, live/dead loads, and how forces travel to the earth." },
    { cat: "Climate Responsive Design", focus: "Analyze sun angles, prevailing winds, thermal mass, and passive solar design." },
    { cat: "Urban Planning", focus: "Explore zoning, street networks, human-centric plazas, public transit, and civic scales." },
    { cat: "Architect Biography", focus: "Read the mental models, challenges, breakthroughs, and signature philosophies of master builders." },
    { cat: "Case Study Analysis", focus: "Deconstruct a single masterpiece plan, elevation, section, and key architectural detail." }
  ];
  const activeReading = readingCategories[dayOfWeek];

  // Suggested books rotation
  const suggestedBook = SUGGESTED_BOOKS[dayIndex % SUGGESTED_BOOKS.length];

  // 2. Sketching schedules by day of week
  const sketchingCategories = [
    { topic: "Perspective Drawing", prompt: "Draw a 1-point or 2-point perspective study. Focus on horizon line, vanishing points, eye-level accuracy, and depth linework." },
    { topic: "Stair, Door & Window Details", prompt: "Sketch architectural openings or circulation details. Focus on joinery, frames, shadows, and clear structural intersections." },
    { topic: "Trees, People & Entourage", prompt: "Practice quick silhouetted figures, local tree species, and landscape details. Scale and density of entourage define architectural size." },
    { topic: "Building Facades", prompt: "Study a flat facade. Sketch rhythms of solid vs void, window alignment, sun louvers, material joints, and drop shadows." },
    { topic: "Interior Spaces", prompt: "Draw a room interior. Focus on natural light sources, volumetric depth, ceiling beams, furniture scale, and structural planes." },
    { topic: "Furniture, Objects & Textures", prompt: "Focus on industrial details. Sketch classic chairs (e.g. Wassily, Barcelona) or texture swatches like brick, raw timber, or ribbed metal." },
    { topic: "Real Building Memory Sketch", prompt: "Close your eyes and sketch a local cafe, library, or historic building from your memory. Focus on general massing, scale, and entry point." }
  ];
  const activeSketching = sketchingCategories[dayOfWeek];

  // 3. Design Thinking Exercises based on specific dayIndex (84 unique challenges)
  const designChallenges: { title: string; prompt: string }[] = [
    // Week 1
    { title: "The Modular Bus Shelter", prompt: "Design a bus stop utilizing raw steel sheets and a timber bench. Plan for wind shadow, local route maps display, and solar shading." },
    { title: "The Park Tea Stall", prompt: "Design a micro-cabin tea stall (2m x 2.5m) that unfolds to serve customers on three sides. Incorporate dry leaf storage." },
    { title: "The Forest Writing Pod", prompt: "Design a 6m² elevated wooden platform for a writer. Focus on a single glass view window and an integrated writing ledge." },
    { title: "The Minimalist Temple Portal", prompt: "Design an entry portal to a quiet meditation courtyard that uses deep brick columns and a dramatic top-lit canopy." },
    { title: "The Window Alcove Desk", prompt: "Design a reading desk embedded into a deep 600mm masonry wall. Provide a shelf for a mug, book ledges, and a reading light slot." },
    { title: "The Biophilic Bench", prompt: "Design a public park bench that wraps around a native mature tree trunk, incorporating a integrated stone planter and bird feeder." },
    { title: "The Village Milk Collection Shelter", prompt: "Design a rustic shelter for dairy farmers waiting for morning transport, using local bamboo poles and a thatched roof." },

    // Week 2
    { title: "The Cubic Observation Box", prompt: "Design a 3m concrete cube on a cliffside. Cut out three windows to capture morning light, distant peaks, and ground flora." },
    { title: "The Intersecting Planes Pavilion", prompt: "Design a canopy using exactly 4 flat concrete planes intersecting at right angles. Show how they support themselves with balance." },
    { title: "The Over-Stream Bridge Deck", prompt: "Design a small footbridge over a 4m-wide mountain stream. Show support cantilevers on both embankments and a central clear deck." },
    { title: "The Vertical Stair Tower", prompt: "Design a 9-meter observation stair tower with three distinct landing levels, displaying structural steel vertical columns." },
    { title: "The Central Lightwell Courtyard", prompt: "Design a compact 4-room gallery around an open-air central garden (4m x 4m) showing how light enters the interior glass walls." },
    { title: "The Floating Canopy Gate", prompt: "Design a grand entryway for an architectural exhibition. Create a suspended timber trellis that appears to float without central supports." },
    { title: "The Modular Exhibition Display Stall", prompt: "Design an L-shaped display board system using recycled wood frames and canvas tension panels, requiring no floor anchoring." },

    // Week 3
    { title: "The Roman Arch Garden Gate", prompt: "Design a contemporary garden entrance adapting the proportions of a Roman triumphal arch, executed in raw timber slabs." },
    { title: "The Tatami Tea House", prompt: "Design a small 3-tatami-mat garden pavilion. Layout sliding screens (shoji) and a raised alcove (tokonoma) for scroll art." },
    { title: "The Brutalist Picnic Table", prompt: "Design an outdoor concrete table and seating block inspired by brutalist board-formed concrete textures and geometric massing." },
    { title: "The Gothic rib Canopy", prompt: "Design a structural sun shelter using light steel hollow profiles that branch upwards like Gothic pointed vaults." },
    { title: "The Art Deco Storefront", prompt: "Design a boutique bakery facade incorporating symmetry, dark marble plinths, and brass chevron patterns." },
    { title: "The Atrium Courtyard Loft", prompt: "Design a 1-bedroom home based on the layout of a Pompeian domus, with an inward-facing impluvium pool for cooling." },
    { title: "The Prairie-Style Fireplace Hearth", prompt: "Design a central stone fireplace that serves as the anchoring core of an open-plan living space, with low cantilevered ledges." },

    // Week 4
    { title: "The Micro-Apartment Blueprint", prompt: "Zonify a 25m² space for a young architect. Design multi-functional furniture (such as a pull-out bed beneath a raised work platform)." },
    { title: "The Espresso Kiosk Layout", prompt: "Design a 3m x 3m kiosk layout. Arrange the espresso machine, sink, waste, cup storage, and customer pickup to avoid queue conflicts." },
    { title: "The Studio Hot-Desk Unit", prompt: "Design a double-sided hot-desk table for 4 students, integrating central power conduits, trash slots, and desktop partitions." },
    { title: "The Modular Classroom Desk", prompt: "Design a light timber student desk that can be grouped to form a circle, rows, or clusters of 4 for team work." },
    { title: "The Single-User Accessible Restroom", prompt: "Design a public, fully accessible toilet (2.2m x 2.5m) ensuring correct clear turning circles for wheelchairs and grab-bar heights." },
    { title: "The Architect Reception Desk", prompt: "Design a visual statement reception counter utilizing a dark stone base and a cantilevered concrete desk shell." },
    { title: "The Bento Model Exhibition Stand", prompt: "Design a modular display table (1.2m x 1.2m) with pull-out drawers for layout blueprints and acrylic covers for fragile scale models." },

    // Week 5
    { title: "The Yakisugi Sauna Box", prompt: "Design a 6m² lakeside sauna clad in charred cedar wood (Yakisugi) to withstand water, with raw light aspen interiors." },
    { title: "The Rammed Earth Gatehouse", prompt: "Design a small security office for a botanical park using thick, multi-toned rammed earth walls and a flat dark slate roof." },
    { title: "The Brick Masonry Hearth", prompt: "Design a pizza-making workspace showing the brick-laying patterns (Flemish bond) and a brick-arch oven mouth." },
    { title: "The Shipping Container Café", prompt: "Design an outdoor espresso bar utilizing one 20ft container, showing structural cutouts for service windows and a rooftop deck." },
    { title: "The Tensile Membrane Pavilion", prompt: "Design a public performance stage shaded by three organic membrane sails tensioned to heavy steel posts." },
    { title: "The Translucent Glass-Block Wall", prompt: "Design a quiet home office with a complete northern wall built of frosted glass blocks, demonstrating diffuse shadow-free daylight." },
    { title: "The Cast-Concrete Pier", prompt: "Design a lake boarding pier with textured, board-formed concrete columns and modular pre-cast concrete steps." },

    // Week 6
    { title: "The Single-Cantilever Vista Deck", prompt: "Design a mountain observation platform that cantilevers 4 meters past a concrete anchor block. Show structural counterweights." },
    { title: "The Space-Frame Plaza Canopy", prompt: "Design a public market cover (10m x 10m) using a steel diagonal space-frame mesh, supported by only four perimeter posts." },
    { title: "The Cable-Suspended Staircase", prompt: "Design a flight of timber treads that appear to float, suspended by 12mm high-tensile steel cables anchored to the ceiling beam." },
    { title: "The Curved Glulam Truss Hall", prompt: "Design a small tennis court clubhouse. Use curved, laminated timber arches to support a soaring canvas roof span." },
    { title: "The Hyperbolic Concrete Canopy", prompt: "Design a bus terminal canopy composed of a self-supporting, thin-shell concrete saddle structure." },
    { title: "The Tensegrity Garden Trellis", prompt: "Design a decorative climbing plant trellis that utilizes floating wood struts held in compression by perimeter wire ropes." },
    { title: "The Column-Free Sports Studio", prompt: "Design a 12m wide yoga studio using engineered web joists to keep the interior floor entirely column-free." },

    // Week 7
    { title: "The Desert Wind-Catcher Kiosk", prompt: "Design an outdoor juice kiosk in an arid climate, using a traditional mud-brick thermal chimney to draw down cool air." },
    { title: "The Louvered Tropical Hut", prompt: "Design a forest ranger station in a hot-humid zone. Use elevated floors, massive roof overhangs, and operable wood louvers." },
    { title: "The Alpine Ski Cabin Roof", prompt: "Design a steep 45-degree gable roof chalet, showing how structural eaves overhang the windows and divert heavy snow loads." },
    { title: "The Elevated Coastal Pier House", prompt: "Design a lifeguard outpost raised on 3m high concrete stilts, allowing high tides and heavy waves to flow beneath safely." },
    { title: "The Smart Kinetic Facade Module", prompt: "Design a single window facade panel (1.2m x 3m) containing timber fins that pivot dynamically based on solar angles." },
    { title: "The Greenhouse Solarium", prompt: "Design a home-office extension that uses high-performance thermal double-glazing and interior dark stone floors for heat storage." },
    { title: "The Rainwater Bioswale Plaza", prompt: "Design a public square entry courtyard that collects, filters, and drains rainwater using stepped rock pools and native ferns." },

    // Week 8
    { title: "The Ergonomic Concrete Lounger", prompt: "Design a public park bench cast in concrete, curved precisely to support the human pelvis, lumbar spine, and thighs." },
    { title: "The Hidden Staircase Play Loft", prompt: "Design a secret reading loft for kids under a residential wooden staircase. The headroom should range from 1.2m to 1.8m." },
    { title: "The Three-Tier Public Fountain", prompt: "Design a stone drinking fountain with levels at 450mm (for pets), 800mm (for children), and 1050mm (for standing adults)." },
    { title: "The Amphitheater Seating Steps", prompt: "Design a series of grassy plaza steps. Optimize the risers (350mm) and treads (700mm) to double as relaxing casual seats." },
    { title: "The Spatial Compression Gateway", prompt: "Design a pathway entering a grand cathedral. Create a low, narrow timber corridor (2.1m high) that opens suddenly to a sky-high lobby." },
    { title: "The Standing Model-Review Desk", prompt: "Design a workshop counter at a height of 1050mm, allowing multiple architects to stand around, review plans, and write comments." },
    { title: "The Tiny Chapel of Proportions", prompt: "Design a 4m x 6.4m contemplation shelter, using the Golden Ratio (1:1.6) to define the placement of doors and the skylight aperture." },

    // Week 9
    { title: "The Stone-to-Metal Fireplace Joint", prompt: "Detail a wall fireplace where the raw limestone mantel connects with a sleek, black powder-coated steel chimney flue." },
    { title: "The Balcony Glass Guardrail Detail", prompt: "Draw a detail of a glass panel balcony barrier, showing how the tempered glass is bolted to the concrete floor slab with a stainless shoe." },
    { title: "The Pivoting Timber Wall", prompt: "Design a partition system made of vertical oak slats (3m high) that rotate 360 degrees on solid brass floor-embedded pivot pins." },
    { title: "The Roof Garden Drain Connection", prompt: "Draw a sectional detail of a gravel drainage layer, soil filter sheet, waterproof membrane, and drain outlet on a concrete roof deck." },
    { title: "The Glass Mullion Splice", prompt: "Design a structural connection detail showing how two heavy vertical aluminum mullions splice together at a mid-floor concrete slab." },
    { title: "The Metal Roof Skylight Curb", prompt: "Detail a flat skylight sitting on a 150mm high timber frame over a standing-seam zinc roof, with clear neoprene flashing layers." },
    { title: "The Timber Column-Concrete Footing", prompt: "Draw a connection detailing how a 150x150mm pine column anchors into a concrete floor using a raised steel U-shoe to avoid moisture." },

    // Week 10
    { title: "The Storyboard Layout Grid", prompt: "Design a presentation poster layout. Arrange a site plan, 3 diagrams, a main render, and brief text across a clean 4-column grid." },
    { title: "The Circulation Vector Diagram", prompt: "Design a graphic schema for a public library using red arrows for public paths, blue for staff, and dotted yellow for fire exits." },
    { title: "The Exploded Axonometric Cabin", prompt: "Sketch a simple modular cabin with the metal roof, timber frame, and concrete foundation block pulled apart vertically to show layers." },
    { title: "The Spa Material Collage spread", prompt: "Design a booklet page layout combining photos of cedar wood, green slate tiles, brushed brass, water textures, and charcoal textiles." },
    { title: "The Site Analysis Vector Board", prompt: "Design a site map of a windy coastal plot. Use elegant graphic arrows to show winter winds, summer sea breeze, and solar arcs." },
    { title: "The 3D Section Model stand", prompt: "Design a minimalist plywood display stand with integrated LED strip channels to showcase a 1:50 acrylic building section model." },
    { title: "The Interactive Material Selector Slate", prompt: "Design a visual interface layout showing material swatches which, when hovered, highlight technical specifications." },

    // Week 11
    { title: "The Minimalist Portfolio Cover", prompt: "Layout a portfolio cover page. Place your name, 'Selected Works', and the year using different font sizes of a bold sans-serif font." },
    { title: "The Process-vs-Result Spread", prompt: "Design a two-page spread. On the left: three quick, raw pencil sketches. On the right: one clean, professional final CAD elevation." },
    { title: "The Blueprint-Style CV", prompt: "Design a personal resume layout styled like a technical drawing title block, utilizing a cyan-and-white grid structure." },
    { title: "The One-Page Thesis Abstract", prompt: "Layout a research page containing one central representative diagram, a 150-word text summary, and 3 key structural statistics." },
    { title: "The Typographic Project Info Box", prompt: "Design an elegant details box for your portfolio layout containing labels like Client, Area, Location, and Cost with precise alignments." },
    { title: "The 'Process Gallery' layout", prompt: "Design a multi-photo layout showing physical clay models, cardboard laser cutouts, and 3D printing attempts with brief captions." },
    { title: "The Design Journey Timeline", prompt: "Design a horizontal graphic timeline that tracks a single project's life from site visit, to sketch, to model, to final board." },

    // Week 12
    { title: "The Villa Savoye Kiosk", prompt: "Design a ticket booth adjacent to Le Corbusier's famous modern house, mimicking its circular pilotis columns and white plaster walls." },
    { title: "The Tadao Ando Mini-Pavilion", prompt: "Design a small contemplation bench within a concrete wall enclosure. Use Tadao Ando's proportions and form-tie bolt hole patterns." },
    { title: "The Fallingwater Shade Canopy", prompt: "Design a temporary sun canopy for the outdoor terrace of Wright's masterpiece, using light brass struts and canvas sheets." },
    { title: "The Barcelona Pavilion Extension", prompt: "Design a visitor reception desk to sit near Mies van der Rohe's building, utilizing polished green marble and chrome steel columns." },
    { title: "The Salk Institute Water Basin", prompt: "Design an addition to Louis Kahn's courtyard water channel - a small drinking fountain that respects the concrete grid lines." },
    { title: "The Sydney Opera House Pier", prompt: "Design a pedestrian ferry platform near the famous shells, using curved pre-cast concrete arches that match Utzon's tiling geometry." },
    { title: "The Guggenheim Bilbao Pathway", prompt: "Design an information kiosk and walkway shelter leading to Gehry's museum, using flowing titanium scales and light steel trusses." }
  ];

  // In case dayIndex goes beyond 83, cycle back safely
  const activeChallenge = designChallenges[dayIndex % designChallenges.length];

  // 4. Observation hints based on week/day
  const observationHints = [
    "Observe how early morning light enters your living room. What angle is it? Sketch the light beams.",
    "Look closely at the stairs in your building. Measure or estimate the height (riser) and depth (tread). Are they comfortable?",
    "Stand at a street corner. Watch how pedestrians walk around obstacles or take shortcuts. Sketch the paths they carve.",
    "Look at the transition between a pavement and a building wall. Is there a concrete plinth, metal flashing, or soil buffer?",
    "Touch different materials today: brick, timber, steel, plaster. Note their temperatures and surface roughness.",
    "Inspect a building's window from the outside. Note the ratio of glass pane to structural wall area. Is it mostly solid or open?",
    "Look at a roof edge or gutter. How does rainwater travel from the roof to the ground? Sketch the joint.",
    "Observe street furniture: a bench, trash can, or pole. Does it feel scaled for a single human or a group? Is it durable?",
    "Notice where people naturally group or stand when waiting (in shade, under canopies, or near walls).",
    "Identify a structural column. What material is it? Trace how the weight from the ceiling transfers down to the column.",
    "Look at the proportions of a doorway. Is there a transom window above? How does the door knob feel in your hand?",
    "Observe parking layouts. How wide are the bays? How do cars turn? Sketch the ground striping patterns."
  ];
  const observationHint = observationHints[dayIndex % observationHints.length];

  // 5. Workforce skills rotation by day of week (10 Min Daily)
  const workforceSkills = [
    { title: "Communication Skills", prompt: "Draft a 1-minute elevator pitch explaining your weekend project to a non-architect. Avoid jargon, use direct terms, and explain the human benefit." },
    { title: "Presentation Layouts", prompt: "Study typographic hierarchy. Learn to pair a bold display typeface for titles (like Space Grotesk) with a highly legible sans-serif for body text." },
    { title: "Project Management Basics", prompt: "Break down a design project into 5 key phases: Schematic Design, Design Development, Construction Docs, Bidding, and Administration." },
    { title: "Construction Knowledge", prompt: "Understand fire exit regulations. Know why a door in a public path must always swing outwards in the direction of travel." },
    { title: "Software Efficiency Tips", prompt: "Learn 3 new Revit/Rhino keyboard shortcuts today, or practice using parametric grasshopper sliders to explore envelope designs." },
    { title: "Portfolio Improvement", prompt: "Review your current resume layout. Is there too much text? Replace dense paragraphs with elegant, direct visual timelines or bullet lists." },
    { title: "Career & Network Planning", prompt: "Research local AIA chapters or young architect groups. Identify one local firm whose work aligns with your values and research their partners." }
  ];
  const activeWorkforce = workforceSkills[dayOfWeek];

  return {
    dayIndex,
    weekIndex,
    dayOfWeekName,
    readingTopic: activeReading.cat,
    readingFocus: activeReading.focus,
    suggestedBook,
    sketchTopic: activeSketching.topic,
    sketchPrompt: activeSketching.prompt,
    designChallengeTitle: activeChallenge.title,
    designChallengePrompt: activeChallenge.prompt,
    observationHint,
    workforceSkillTitle: activeWorkforce.title,
    workforceSkillPrompt: activeWorkforce.prompt
  };
}
