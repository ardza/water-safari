/* ==========================================================================
   WATER UNIT - DEFAULT WORD LIST   (edit me!)
   --------------------------------------------------------------------------
   This is the ONE data file for all the unit content. You can edit it here,
   or (easier) use  "Edit word list"  inside the app, which saves your changes
   in the browser and can export / import them as a .json file.

   scenes : the three backdrops. id must stay river / ocean / town.
            name and hint are what the teacher sees.
   words  : one entry per vocabulary word.
     id      unique short id (letters, numbers, dashes)
     term    the word shown on the screen
     def     the kid-friendly definition shown big on the projector
     scene   river | ocean | town
     rarity  common | uncommon | rare
     art     which little picture to draw (see ART_IDS list in the editor)
     x, y    optional place on the scene (0-1600 / 0-900). Leave out for auto.
   ========================================================================== */
window.WATER_DEFAULT = {
  title: "Water & Why It Matters",
  scenes: [
    { id: "river", name: "River Journey", hint: "Mountain glacier to the sea" },
    { id: "ocean", name: "Ocean & Sky",   hint: "The water cycle in action" },
    { id: "town",  name: "Water Town",    hint: "Canals, reservoirs & saving water" }
  ],
  words: [
    /* ---------------- River Journey ---------------- */
    { id: "glacier", term: "glacier", scene: "river", rarity: "rare", art: "glacier", x: 325, y: 215,
      def: "A huge, slow-moving river of ice that forms from snow packed down over many years." },
    { id: "stream", term: "stream", scene: "river", rarity: "common", art: "stream", x: 475, y: 410,
      def: "A small, narrow flow of fresh water that runs downhill and often joins others to make a river." },
    { id: "river", term: "river", scene: "river", rarity: "common", art: "river", x: 940, y: 635,
      def: "A large, flowing body of fresh water that travels downhill and empties into a lake or the ocean." },
    { id: "lake", term: "lake", scene: "river", rarity: "common", art: "lake", x: 1095, y: 690,
      def: "A large body of water with land all around it. Most lakes hold fresh water." },
    { id: "runoff", term: "runoff", scene: "river", rarity: "common", art: "runoff", x: 170, y: 470,
      def: "Rain or melted snow that flows over the ground instead of soaking in, carrying water downhill." },
    { id: "freshwater", term: "freshwater", scene: "river", rarity: "common", art: "freshwater", x: 1200, y: 300,
      def: "Water with very little salt in it. It is the water we drink, found in rivers, lakes and glaciers." },
    { id: "infiltration", term: "infiltration", scene: "river", rarity: "uncommon", art: "infiltration", x: 250, y: 690,
      def: "When water soaks down through the soil and seeps into the ground." },
    { id: "groundwater", term: "groundwater", scene: "river", rarity: "uncommon", art: "groundwater", x: 540, y: 690,
      def: "Water that is stored underground in the tiny spaces between soil, sand and rocks." },
    { id: "watershed", term: "watershed", scene: "river", rarity: "uncommon", art: "watershed", x: 760, y: 230,
      def: "All the land where rain and melting snow drain into the same river, lake or stream." },
    { id: "erosion", term: "erosion", scene: "river", rarity: "uncommon", art: "erosion", x: 630, y: 490,
      def: "When wind, water or ice slowly wears away rock and soil and carries it somewhere else." },
    { id: "wetland", term: "wetland", scene: "river", rarity: "uncommon", art: "wetland", x: 1245, y: 560,
      def: "Land that is soaked or covered with water for much of the year, like a marsh or a swamp." },
    { id: "transpiration", term: "transpiration", scene: "river", rarity: "uncommon", art: "transpiration", x: 965, y: 435,
      def: "When plants pull water up through their roots and release it as water vapor from their leaves." },
    { id: "aquifer", term: "aquifer", scene: "river", rarity: "rare", art: "aquifer", x: 785, y: 690,
      def: "An underground layer of rock or sand that holds water. People can pump it up through wells." },
    { id: "flood", term: "flood", scene: "river", rarity: "rare", art: "flood", x: 1400, y: 440,
      def: "When too much water spills over its banks and covers land that is usually dry." },

    /* ---------------- Ocean & Sky ---------------- */
    { id: "ocean", term: "ocean", scene: "ocean", rarity: "common", art: "ocean", x: 470, y: 690,
      def: "A huge body of salty water. Oceans cover more than 70% of Earth's surface." },
    { id: "saltwater", term: "saltwater", scene: "ocean", rarity: "common", art: "saltwater", x: 800, y: 690,
      def: "Water that has lots of salt dissolved in it, like ocean water. It is not safe to drink." },
    { id: "evaporation", term: "evaporation", scene: "ocean", rarity: "common", art: "evaporation", x: 270, y: 440,
      def: "When the sun heats liquid water and it turns into an invisible gas called water vapor." },
    { id: "condensation", term: "condensation", scene: "ocean", rarity: "common", art: "condensation", x: 820, y: 385,
      def: "When water vapor cools down and turns back into tiny drops of liquid water, like on a cold glass." },
    { id: "cloud", term: "cloud", scene: "ocean", rarity: "common", art: "cloud", x: 1085, y: 215,
      def: "A floating group of tiny water drops or ice crystals that formed when water vapor condensed." },
    { id: "rainfall", term: "rainfall", scene: "ocean", rarity: "common", art: "rainfall", x: 1470, y: 385,
      def: "Drops of liquid water that fall from clouds. Rainfall is measured in inches or centimeters." },
    { id: "water-vapor", term: "water vapor", scene: "ocean", rarity: "uncommon", art: "watervapor", x: 540, y: 290,
      def: "Water in the form of a gas. You cannot see it, but it is in the air all around us." },
    { id: "precipitation", term: "precipitation", scene: "ocean", rarity: "uncommon", art: "precipitation", x: 1175, y: 420,
      def: "Any water that falls from clouds to the ground: rain, snow, sleet or hail." },
    { id: "atmosphere", term: "atmosphere", scene: "ocean", rarity: "uncommon", art: "atmosphere", x: 780, y: 185,
      def: "The blanket of air around Earth. It holds water vapor, clouds and the air we breathe." },
    { id: "collection", term: "collection", scene: "ocean", rarity: "uncommon", art: "collection", x: 1130, y: 690,
      def: "When fallen water gathers in oceans, lakes, rivers and underground, ready to start the cycle again." },
    { id: "ice-cap", term: "ice cap", scene: "ocean", rarity: "rare", art: "icecap", x: 1440, y: 650,
      def: "A thick dome of ice and snow that covers land near the North Pole or South Pole." },
    { id: "water-cycle", term: "water cycle", scene: "ocean", rarity: "rare", art: "watercycle", x: 1440, y: 185,
      def: "The never-ending trip water takes: evaporation, condensation, precipitation, then collection." },

    /* ---------------- Water Town ---------------- */
    { id: "canal", term: "canal", scene: "town", rarity: "common", art: "canal", x: 360, y: 690,
      def: "A waterway dug by people so boats can travel, or to carry water to where it is needed." },
    { id: "reservoir", term: "reservoir", scene: "town", rarity: "common", art: "reservoir", x: 570, y: 245,
      def: "A man-made lake where water is stored so a town can use it later." },
    { id: "pollution", term: "pollution", scene: "town", rarity: "common", art: "pollution", x: 1080, y: 500,
      def: "Harmful stuff like trash, oil or chemicals that makes water dirty and unsafe." },
    { id: "channel", term: "channel", scene: "town", rarity: "uncommon", art: "channel", x: 800, y: 690,
      def: "A narrow stretch of water, or the deep path a river cuts, that carries water between two places." },
    { id: "irrigation", term: "irrigation", scene: "town", rarity: "uncommon", art: "irrigation", x: 1440, y: 250,
      def: "Bringing water to crops through ditches, pipes or sprinklers so they can grow." },
    { id: "conservation", term: "conservation", scene: "town", rarity: "uncommon", art: "conservation", x: 700, y: 490,
      def: "Using water wisely and not wasting it, so there is enough for people, plants and animals." },
    { id: "drought", term: "drought", scene: "town", rarity: "uncommon", art: "drought", x: 1200, y: 250,
      def: "A long time with very little rain, so the land and rivers dry up." },
    { id: "dam", term: "dam", scene: "town", rarity: "uncommon", art: "dam", x: 890, y: 250,
      def: "A strong wall built across a river to hold back water and make a reservoir." },
    { id: "water-tower", term: "water tower", scene: "town", rarity: "uncommon", art: "watertower", x: 250, y: 260,
      def: "A tall tank that stores clean water and uses gravity to push it through pipes to homes." },
    { id: "water-treatment", term: "water treatment", scene: "town", rarity: "rare", art: "treatment", x: 340, y: 490,
      def: "A place where dirty water is cleaned with filters so it is safe to drink." }
  ]
};
